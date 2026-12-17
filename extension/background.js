importScripts('language.js');

async function language() {
  const {language} = await chrome.storage.local.get('language');
  return ReadingLanguage.resolve(chrome.i18n.getUILanguage(), language);
}

async function updateTitle() {
  await chrome.action.setTitle({title: (await language()) === 'zh-CN'
    ? '摘读 · 选择当前网页内容' : 'Reading Clipper · Select content on this page'});
}
chrome.runtime.onInstalled.addListener(updateTitle);
chrome.runtime.onStartup.addListener(updateTitle);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.language) updateTitle();
});

// Only inject after the user clicks the toolbar icon or uses the shortcut.
chrome.action.onClicked.addListener(async ({id: tabId}) => {
  try {
    await chrome.scripting.executeScript({
      target: {tabId},
      files: ['language.js', 'consent.js', 'extract/extract.js', 'copy.js', 'panel.js']
    });
    await chrome.action.setBadgeText({tabId, text: ''});
    await chrome.action.setTitle({tabId, title: ''});
  } catch (error) {
    console.warn('Reading Clipper', error.message);
    await chrome.action.setBadgeText({tabId, text: '!'});
    const title = (await language()) === 'zh-CN'
      ? '请在普通网页使用。打开本地文件需要先允许访问文件网址。'
      : 'Open a web page to use Reading Clipper. For local files, enable access to file URLs first.';
    await chrome.action.setTitle({tabId, title});
  }
});
