(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const picks = [...document.querySelectorAll('.pick')];
  const labels = [...document.querySelectorAll('[data-zh]')];
  const languageButtons = document.querySelectorAll('.language');
  const description = $('meta[name="description"]');
  const englishDescription = description.content;
  const image = $('.picture img');
  const preview = $('#preview');
  const copyClip = $('#copy-clip');
  const copyText = $('#copy-text');
  const message = $('#result');
  const defaults = picks.map(isPicked);
  let copying = false;
  let revision = 0;

  function isPicked(element) {
    return element.getAttribute('aria-pressed') === 'true';
  }

  function setPicked(element, selected) {
    element.setAttribute('aria-pressed', String(selected));
  }

  function t(english, zh) {
    return ReadingLanguage.current === 'zh-CN' ? zh : english;
  }

  function labelButton(button, hint) {
    button.title = hint;
    button.setAttribute('aria-label', hint);
  }

  // This sample has a fixed set of blocks. Keep the same page order and
  // clipboard formats as the extension without scanning the visitor's page.
  function block(element) {
    let markdown = element.textContent.trim();
    const images = [];
    if (element.id === 'heading') markdown = '# ' + markdown;
    if (element.id === 'snippet') markdown = '```js\n' + markdown + '\n```';
    if (element.id === 'figure') {
      markdown = t('[Image: ', '[图片 ') + image.alt + ']';
      images.push({el: image, src: image.currentSrc || image.src, alt: image.alt});
    }
    return {markdown, images};
  }

  function updateButtons() {
    const n = picks.filter(isPicked).length;
    const withImage = isPicked($('#figure'));
    copyClip.disabled = copying || !n;
    copyText.disabled = copying;
    copyText.hidden = !withImage || n === 1;
    $('#copy-clip span').textContent = copying ? t('Copying…', '复制中…') :
      !withImage ? t('Copy text', '复制文字') :
      n === 1 ? t('Images only', '只复制图片') : t('Copy text & images', '复制图文');
  }

  function render() {
    revision++;
    const selected = picks.filter(isPicked);
    const n = selected.length;
    $('#count').textContent = t(n + (n === 1 ? ' item' : ' items') + ' selected', '已选 ' + n + ' 项');
    $('#all').textContent = n ? t('Clear', '清空') : t('Select article', '选正文');
    $('#add-title').hidden = !n || isPicked($('#heading'));
    message.textContent = '';
    preview.replaceChildren();
    for (const [index, element] of selected.entries()) {
      const row = document.createElement('li');
      if (element.id === 'figure') {
        row.append(image.cloneNode());
      } else {
        const text = document.createElement(element.id === 'snippet' ? 'code' : 'span');
        text.textContent = block(element).markdown;
        row.append(text);
      }
      const remove = document.createElement('button');
      remove.textContent = '×';
      labelButton(remove, t('Remove item ' + (index + 1), '移除第 ' + (index + 1) + ' 项'));
      remove.onclick = () => {
        setPicked(element, false);
        render();
        const buttons = preview.querySelectorAll('button');
        (buttons[index] || buttons[index - 1] || $('#all')).focus({preventScroll: true});
      };
      row.append(remove);
      preview.append(row);
    }
    if (!n) {
      const row = document.createElement('li');
      row.textContent = t('Pick something in the article to start a clip.', '点选文章里的内容，就会出现在这里。');
      preview.append(row);
    }
    updateButtons();
  }

  async function copy(mode) {
    const version = revision;
    const blocks = picks.filter(isPicked).map(block);
    copying = true;
    updateButtons();
    message.textContent = '';
    try {
      const note = await ReadingCopy.copy(blocks, mode, ReadingLanguage.current);
      if (version === revision) message.textContent = note;
    } catch {
      if (version === revision) message.textContent = t('Copy failed. Allow clipboard access in Chrome and try again.', '复制失败，请允许 Chrome 写入剪贴板后重试。');
    } finally {
      copying = false;
      updateButtons();
    }
  }

  picks.forEach(element => {
    element.onclick = () => {
      setPicked(element, !isPicked(element));
      render();
    };
  });
  $('#restart').onclick = () => {
    picks.forEach((element, index) => setPicked(element, defaults[index]));
    render();
  };
  $('#add-title').onclick = () => {
    setPicked($('#heading'), true);
    render();
    preview.scrollTop = 0;
    preview.querySelector('button').focus({preventScroll: true});
  };
  $('#all').onclick = () => {
    const select = !picks.some(isPicked);
    picks.forEach(element => setPicked(element, select));
    render();
  };
  copyClip.onclick = () => {
    if (!isPicked($('#figure'))) return copy('text');
    return copy(picks.filter(isPicked).length === 1 ? 'images' : 'mixed');
  };
  copyText.onclick = () => copy('text');

  $('.address').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('.address code').textContent);
      $('#address-note').textContent = t('Copied', '已复制');
    } catch {
      $('#address-note').textContent = t('Select the address to copy manually.', '请选中地址手动复制。');
    }
  };

  labels.forEach(label => { label.dataset.en = label.textContent; });
  function applyLanguage() {
    document.documentElement.lang = ReadingLanguage.current;
    description.content = t(englishDescription, description.dataset.zhContent);
    labels.forEach(label => { label.textContent = t(label.dataset.en, label.dataset.zh); });
    languageButtons.forEach(button => {
      labelButton(button, t('English · Switch to Simplified Chinese', '简体中文 · 切换到英语'));
    });
    image.alt = t('Blue ridges beyond a forest lake at sunset', '夕阳下，林间的湖泊和远处的蓝色山脊');
    preview.setAttribute('aria-label', t('Preview', '预览'));
    labelButton($('.address'), t('Copy chrome://extensions/', '复制 chrome://extensions/'));
    $('#address-note').textContent = '';
    render();
  }
  languageButtons.forEach(button => {
    button.onclick = () => {
      ReadingLanguage.set(t('zh-CN', 'en'));
      applyLanguage();
    };
  });
  applyLanguage();
})();
