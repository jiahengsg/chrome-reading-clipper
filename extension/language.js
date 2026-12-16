(() => {
  'use strict';

  // The extension must never read from or write to a visited site's storage.
  const extension = Boolean(globalThis.chrome?.runtime?.id);
  const webKey = !extension && document.documentElement.hasAttribute('data-demo')
    ? 'reading-clipper-demo-language' : 'reading-clipper-language';

  function resolve(locale, saved) {
    if (saved === 'en' || saved === 'zh-CN') return saved;
    const tag = String(locale).replaceAll('_', '-').toLowerCase();
    return /^zh-(hans|cn|sg)(-|$)/.test(tag) ? 'zh-CN' : 'en';
  }

  const locale = extension ? chrome.i18n.getUILanguage() : navigator.language;
  let current = resolve(locale);
  let ready;
  if (extension) {
    ready = chrome.storage.local.get('language').then(({language}) => {
      current = resolve(locale, language);
    }).catch(() => {}); // With storage unavailable, use the browser UI language.
  } else {
    try { current = resolve(locale, localStorage.getItem(webKey)); } catch {}
  }

  function set(language) {
    current = resolve(locale, language);
    if (extension) return chrome.storage.local.set({language: current});
    try { localStorage.setItem(webKey, current); } catch {}
    window.dispatchEvent(new Event('reading-clipper-language'));
  }

  globalThis.ReadingLanguage = {get current() { return current; }, resolve, ready, set};
})();
