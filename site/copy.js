(() => {
  'use strict';

  // A paste target can pick just one representation. Put the full Markdown
  // in plain text, embed images in HTML, and offer one PNG to file inputs.
  const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

  function raster(image, src) {
    const w = image.naturalWidth, h = image.naturalHeight;
    if (!w || !h) throw Error('empty image');
    // An SVG with just a viewBox may report a tiny default intrinsic size.
    const vector = /^data:image\/svg\+xml|\.svg(?:[?#]|$)/i.test(src);
    const scale = Math.min(vector ? 1440 / w : 1, 1800 / w, 2600 / h);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    ctx.getImageData(0, 0, 1, 1); // Reject a canvas Chrome disallows reading.
    return canvas;
  }

  async function load({el, src}, timeout) {
    if (el.complete && (el.currentSrc || el.src) === src) {
      try { return raster(el, src); } catch { /* Try a public CORS-enabled image. */ }
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.src = src;
    let timer;
    try {
      await Promise.race([img.decode(), new Promise((_, reject) => {
        timer = setTimeout(() => reject(Error('timeout')), timeout);
      })]);
      return raster(img, src);
    } finally {
      clearTimeout(timer);
      img.removeAttribute('src');
    }
  }

  function asPNG(canvas) {
    return new Promise((resolve, reject) => canvas.toBlob(blob =>
      blob ? resolve(blob) : reject(Error('无法生成图片')), 'image/png'));
  }

  function sheet(images) {
    if (images.length === 1) return images[0].canvas;
    const width = Math.max(640, ...images.map(i => i.canvas.width));
    const height = images.reduce((n, i) => n + i.canvas.height + 54, 0);
    const scale = Math.min(1, 7800 / height);
    const result = document.createElement('canvas');
    result.width = Math.ceil(width * scale);
    result.height = Math.ceil(height * scale);
    const ctx = result.getContext('2d');
    ctx.scale(scale, scale);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, width, height);
    ctx.font = 'bold 21px system-ui';
    let y = 0;
    for (const {canvas, index} of images) {
      ctx.fillStyle = '#175749';
      ctx.fillText('图 ' + index, 12, y + 31);
      ctx.drawImage(canvas, (width - canvas.width) / 2, y + 42);
      y += canvas.height + 54;
    }
    return result;
  }

  function plain(blocks) {
    return blocks.map(b => b.markdown).join('\n\n');
  }

  async function textOnly(text) {
    if (navigator.clipboard) return navigator.clipboard.writeText(text);
    // Non-HTTPS pages have no async Clipboard API.
    const input = document.createElement('textarea');
    input.value = text;
    input.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    input.setAttribute('data-reading-clipper', '');
    document.body.append(input);
    try {
      input.select();
      if (!document.execCommand('copy')) throw Error('无法复制');
    } finally { input.remove(); }
  }

  async function copy(blocks, mode) {
    const text = plain(blocks);
    const pictures = blocks.flatMap(b => b.images);
    if (mode === 'text' || !pictures.length) {
      await textOnly(text);
      return pictures.length ? '已复制文字和可用的图片链接。' : '已复制文字。';
    }
    if (!navigator.clipboard?.write) {
      if (mode === 'images') return '此页不支持复制图片，请在 HTTPS 网页使用。';
      await textOnly(text);
      return '此页不支持复制图片，已复制文字和图片链接。';
    }
    // Bound the amount of decoded image data kept in memory on very long posts.
    const images = [];
    const deadline = performance.now() + 9000;
    let area = 0;
    for (const [i, picture] of pictures.slice(0, 12).entries()) {
      const remaining = deadline - performance.now();
      if (area > 12000000 || remaining <= 0) break;
      try {
        const canvas = await load(picture, Math.min(4500, remaining));
        images.push({picture, canvas, index: i + 1});
        area += canvas.width * canvas.height;
      } catch { /* The matching Markdown remains in the text. */ }
    }
    const missing = pictures.length - images.length;
    if (!images.length) {
      if (mode === 'images') return '图片无法读取。可试试右键复制原图。';
      await textOnly(text);
      return '图片无法读取，已复制文字和可用的图片链接。';
    }
    const data = {'image/png': await asPNG(sheet(images))};
    if (mode === 'mixed') {
      const byPicture = new Map(images.map(i => [i.picture, i]));
      const html = blocks.map(b => {
        const tags = b.images.map(p => {
          const item = byPicture.get(p);
          return item ? '<img alt="' + escape(p.alt) + '" src="' + item.canvas.toDataURL() + '">' : '';
        }).join('');
        return '<div style="white-space:pre-wrap">' + escape(b.markdown) + '</div>' + tags;
      }).join('<br>');
      data['text/plain'] = new Blob([text], {type:'text/plain'});
      data['text/html'] = new Blob([html], {type:'text/html'});
    }
    await navigator.clipboard.write([new ClipboardItem(data)]);
    const label = mode === 'mixed' ? '已复制文字和 ' : '已复制 ';
    const note = missing ? '，另有 ' + missing + ' 张未复制，可分批选择或右键复制原图。'
      : mode === 'mixed' ? '。粘贴后若缺图或文字，可单独补复制。' : '。';
    return label + images.length + ' 张图' + (images.length > 1 ? '（PNG 已拼合）' : '') + note;
  }

  globalThis.ReadingCopy = {plain, copy};
})();
