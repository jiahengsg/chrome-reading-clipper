(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const sample = $('#sample');
  const panel = $('#panel');
  const trail = $('#trail');
  const description = $('meta[name="description"]');
  const englishDescription = description.content;
  const labels = [...document.querySelectorAll('[data-zh]')];
  const t = (en, zh) => ReadingLanguage.current === 'zh-CN' ? zh : en;
  let hasPicks = false;

  // Keep the extension's controls inside the sample window on every screen.
  const style = new CSSStyleSheet();
  style.replaceSync(`
    :host([data-reading-clipper]) { position:static!important; z-index:auto!important }
    section { max-width:100%; margin:auto }
    .compact { margin-inline:0 }
    .quick .row button { padding-inline:6px }
    @media (hover:none) {
      .quick .scope, .quick .row b, .help { display:none }
      .quick .row button { flex:1; min-height:36px }
      .meta { margin-top:10px }
    }
    @media (max-width:900px) {
      .move { display:none }
      section { max-height:60dvh; box-shadow:0 3px 12px #0c342912 }
      .quick, .compact { margin:auto }
    }
    @media (max-width:430px) {
      .quick:lang(en) .scope span { display:none }
      header { padding-inline:10px; gap:2px }
      strong { font-size:15px }
      .quick .row { margin-inline:8px; gap:4px }
    }
    @media (max-width:370px) {
      .quick .scope { display:none }
      .row, .main, .sub, .meta { margin-inline:9px }
      header { flex-wrap:wrap }
    }
  `);

  globalThis.ReadingClipperEmbed = {
    article: sample, mount: panel, style,
    onScope(names, depth) {
      $('#sample-label').hidden = names.length > 0;
      trail.replaceChildren(...names.map((name, index) => {
        const part = document.createElement(index === depth ? 'strong' : 'span');
        part.textContent = name;
        return part;
      }));
    },
    onSelection(multiple, count) {
      panel.toggleAttribute('data-multiple', multiple);
      hasPicks = count > 0;
      if (!hasPicks && sample.lang !== ReadingLanguage.current) localizeSample();
    },
    copied(note) { $('#result').textContent = note; }
  };

  const video = $('#film video');
  const watch = $('#watch');
  watch.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    video.src = watch.href;
    video.controls = true;
    watch.hidden = true;
    video.textTracks[0].mode = t('showing', 'disabled');
    video.play().catch(() => {}); // Native controls stay available if playback needs another tap.
    video.focus({preventScroll: true});
    const rect = video.getBoundingClientRect();
    if (rect.top < 80 || rect.bottom > innerHeight) video.scrollIntoView({block: 'center'});
  };
  // Exiting full screen should leave the sample clipper open.
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.fullscreenElement === video) event.stopImmediatePropagation();
  }, true);

  function restart() {
    globalThis.dismissReadingClipper?.();
    $('#result').textContent = '';
    toggleClipper();
  }
  $('#restart').onclick = $('#again').onclick = restart;

  $('.address').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('.address code').textContent);
      $('#address-note').textContent = t('Copied', '已复制');
    } catch {
      $('#address-note').textContent = t('Select the address to copy manually.', '请选中地址手动复制。');
    }
  };

  function labelButton(button, hint) {
    button.title = hint;
    button.setAttribute('aria-label', hint);
  }
  function localize(label) {
    label.textContent = t(label.dataset.en, label.dataset.zh);
  }
  function localizeSample() {
    sample.lang = ReadingLanguage.current;
    sample.querySelectorAll('[data-zh]').forEach(localize);
    $('figure img').alt = t('Blue ridges beyond a forest lake at sunset', '夕阳下，林间的湖泊和远处的蓝色山脊');
  }
  function applyLanguage() {
    document.documentElement.lang = ReadingLanguage.current;
    description.content = t(englishDescription, description.dataset.zhContent);
    labels.filter(label => !sample.contains(label)).forEach(localize);
    // Replacing text nodes would destroy a highlighted sentence.
    if (!hasPicks && sample.lang !== ReadingLanguage.current) localizeSample();
    $('#privacy').href = t('privacy/', 'privacy/#zh-CN');
    $('#test-article').href = t('sample/', 'sample/zh/');
    $('#language span').lang = t('zh-CN', 'en');
    labelButton($('#language'), t('简体中文 · Switch to Simplified Chinese', 'English · 切换为英文'));
    labelButton(watch, t('Play 19-second demo', '播放 19 秒演示') + ' · ' + $('#film-title').textContent);
    if (video.src) video.textTracks[0].mode = t('showing', 'disabled');
    labelButton($('.address'), t('Copy chrome://extensions/', '复制 chrome://extensions/'));
    $('#address-note').textContent = $('#result').textContent = '';
  }
  labels.forEach(label => { label.dataset.en = label.textContent; });
  $('#language').onclick = () => ReadingLanguage.set(t('zh-CN', 'en'));
  window.addEventListener('reading-clipper-language', applyLanguage);
  applyLanguage();
  restart();
  // Restore the demo when the browser brings this page back from its cache.
  window.addEventListener('pageshow', event => { if (event.persisted) restart(); });
})();
