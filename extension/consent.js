// Injected only by the extension, before panel.js accesses page content.
globalThis.ReadingConsent = async function (language) {
  'use strict';
  const storage = chrome.storage.local;
  const saved = await storage.get('clippingConsent').catch(() => ({}));
  if (saved.clippingConsent === true) return true;

  return new Promise(resolve => {
    const host = document.createElement('div');
    host.setAttribute('data-reading-clipper', 'consent');
    const root = host.attachShadow({mode: 'closed'});
    const style = new CSSStyleSheet();
    style.replaceSync(`
      :host {all:initial!important;position:fixed!important;z-index:2147483647!important;
        top:16px!important;right:16px!important;display:block!important;color-scheme:light!important}
      section {box-sizing:border-box;width:min(374px,100vw - 32px);max-height:calc(100dvh - 32px);
        overflow:auto;background:white;color:#193d36;border:1px solid #d5ded8;border-radius:17px;
        padding:18px 20px;box-shadow:0 10px 48px #0c342927,0 2px 6px #0e352314;
        font:14px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
      header,footer {display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
      strong {font-size:17px;letter-spacing:-.02em}
      p {margin:12px 0}
      a,button {color:#116654;font:inherit;cursor:pointer}
      button {border:0;background:#edf5f1;padding:8px 14px;border-radius:9px;font-weight:550}
      button:hover {background:#ddece5}
      header button {padding:4px 8px;font-size:13px}
      footer {margin-top:18px;justify-content:flex-end}
      footer button:last-child {background:#116654;color:white}
      footer button:last-child:hover {background:#095443}
      :focus-visible {outline:2px solid #1e9376;outline-offset:2px}
    `);
    root.adoptedStyleSheets = [style];
    function add(parent, tag) {
      const node = document.createElement(tag);
      parent.append(node);
      return node;
    }
    const box = add(root,'section');
    box.setAttribute('role','dialog');
    box.setAttribute('aria-labelledby','title');
    const header = add(box,'header');
    const title = add(header,'strong');
    title.id = 'title';
    const toggle = add(header,'button');
    const intro = add(box,'p');
    const images = add(box,'p');
    const memory = add(box,'p');
    const policy = add(box,'a');
    policy.target = '_blank';
    policy.rel = 'noopener noreferrer';
    const footer = add(box,'footer');
    const cancel = add(footer,'button');
    const agree = add(footer,'button');
    function translate() {
      const zh = language.current === 'zh-CN';
      box.lang = language.current;
      title.textContent = zh ? '开始使用摘读' : 'Before you clip';
      toggle.textContent = zh ? 'English' : '简体中文';
      toggle.lang = zh ? 'en' : 'zh-CN';
      intro.textContent = zh
        ? '你打开摘读时，它会在本机读取当前页的网址、文字、链接、图片和选区，根据鼠标操作标出范围，把你选的内容复制到剪贴板。'
        : 'When you open Reading Clipper, it reads the page URL, text, links, images and selections locally. It uses your mouse actions to highlight and copy what you choose to your clipboard.';
      images.textContent = zh
        ? '复制图片时，浏览器可能向原图片服务器重新请求图片。摘读不会把文章发给开发者或 AI。'
        : 'To copy an image, your browser may request it again from its original server. Reading Clipper never sends articles to the developer or to AI.';
      memory.textContent = zh
        ? '本机只记住语言和本次同意。以后在其他网页打开摘读时也适用。'
        : 'Only your language and consent are saved on this device. This choice also applies when you open the extension on other pages.';
      policy.href = 'https://reading-clipper.pages.dev/privacy/#' + box.lang;
      policy.textContent = zh ? '隐私政策' : 'Privacy policy';
      cancel.textContent = zh ? '暂不使用' : 'Not now';
      agree.textContent = zh ? '同意并开始' : 'Agree and start';
    }
    function finish(accepted = false) {
      window.removeEventListener('keydown', escape, true);
      window.removeEventListener('pagehide', dismiss);
      host.remove();
      delete globalThis.dismissReadingClipper;
      resolve(accepted);
    }
    function dismiss() { finish(false); }
    function escape(event) { if (event.key === 'Escape') dismiss(); }
    // Preserve a sentence the user highlighted before opening the extension.
    box.addEventListener('mousedown', event => event.preventDefault());
    toggle.onclick = () => {
      language.set(toggle.lang).catch(() => {});
      translate();
    };
    cancel.onclick = dismiss;
    agree.onclick = async () => {
      // If saving fails, ask again on the next launch.
      await storage.set({clippingConsent:true}).catch(() => {});
      if (host.isConnected) finish(true);
    };
    globalThis.dismissReadingClipper = dismiss;
    window.addEventListener('keydown', escape, true);
    window.addEventListener('pagehide', dismiss, {once:true});
    translate();
    document.documentElement.append(host);
  });
};
