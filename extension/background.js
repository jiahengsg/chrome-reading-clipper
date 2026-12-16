// Only inject after the user clicks the toolbar icon or uses its shortcut.
chrome.action.onClicked.addListener(async ({id: tabId}) => {
  try {
    await chrome.scripting.executeScript({
      target: {tabId},
      files: ['extract/extract.js', 'copy.js', 'panel.js']
    });
    await chrome.action.setBadgeText({tabId, text: ''});
    await chrome.action.setTitle({tabId, title: ''});
  } catch (error) {
    console.warn('摘读无法打开', error.message);
    await chrome.action.setBadgeText({tabId, text: '!'});
    await chrome.action.setTitle({tabId, title: '请在普通网页使用。打开本地文件需要先允许访问文件网址。'});
  }
});
