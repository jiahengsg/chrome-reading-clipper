(async () => {
  'use strict';
  if (globalThis.dismissReadingClipper) {
    globalThis.dismissReadingClipper();
    return;
  }

  // The website embeds the same panel beside a single sample article.
  const embed = globalThis.ReadingClipperEmbed;
  const {fromRange, targets, within} = globalThis.ReadingExtract;
  const collect = () => globalThis.ReadingExtract.collect(embed?.article);
  const {copyResult, plain} = globalThis.ReadingCopy;
  const language = globalThis.ReadingLanguage;
  if (language.ready) await language.ready;
  // The extension asks before even looking at a pre-existing selection.
  // The standalone demos only run on their own sample articles.
  if (globalThis.ReadingConsent && !await globalThis.ReadingConsent(language)) return;
  const startingRange = selectedRange();
  const t = (en, zh) => language.current === 'zh-CN' ? zh : en;
  const host = document.createElement('div');
  host.setAttribute('data-reading-clipper', '');
  const root = host.attachShadow({mode: 'open'});
  const listeners = new AbortController();
  const {signal} = listeners;
  const marks = new CSSStyleSheet();
  marks.replaceSync(`
    [data-rc-picked] {
      outline: 1px solid #15957570 !important; outline-offset: 2px !important;
      box-shadow: -5px 0 #0f9574, inset 0 0 0 100vmax #40c99c12 !important;
    }
    [data-rc-hover], [data-rc-hover] * {cursor: pointer !important}
    [data-rc-hover] { outline: 2px solid #158567 !important; outline-offset: 2px !important;
      box-shadow: inset 0 0 0 100vmax #28b28a10 !important }
    [data-rc-picked][data-rc-hover] { outline-color: #d27e32 !important }
    ::highlight(reading-clipper-selection) { background: #ffe39e; color:#302b1a }
  `);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, marks];
  const style = new CSSStyleSheet();
  style.replaceSync(`
    :host {all:initial!important;position:fixed!important;z-index:2147483647!important;
      top:16px!important;right:16px!important;display:block!important;color-scheme:light!important}
    :host([data-left]) {left:16px!important;right:auto!important}
    * {box-sizing:border-box}
    [hidden] {display:none!important}
    section {display:flex;flex-direction:column;width:min(352px, 100vw - 32px);max-height:calc(100dvh - 32px);
      overflow:auto;border:1px solid #d5ded8;border-radius:17px;background:#fff;
      box-shadow:0 10px 48px #0c342927,0 2px 6px #0e352314;color:#193d36;
      font:14px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;
      color-scheme:light;letter-spacing:0;text-align:left;overscroll-behavior:contain}
    header, .row, .sub, .line, .meta, .main {display:flex;align-items:center}
    header {padding:13px 13px 10px 17px;gap:5px}
    strong {font-size:17px;letter-spacing:-.02em;margin-left:4px;white-space:nowrap;font-weight:700}
    svg {width:17px;height:17px;display:block;flex:none;stroke:currentColor;fill:none;stroke-width:1.8;
      stroke-linecap:round;stroke-linejoin:round}
    header>svg {width:25px;height:25px;background:#116654;padding:4px;border-radius:7px;color:#fff}
    button {font:inherit;display:inline-flex;align-items:center;justify-content:center;color:inherit;
      border:0;border-radius:8px;padding:6px 9px;background:none;cursor:pointer;gap:6px;white-space:nowrap}
    button:disabled {opacity:.46;cursor:default}
    button:not(:disabled):hover {background:#eaf2ef;color:#085d4b}
    button:focus-visible {outline:2px solid #1e9376;outline-offset:-2px}
    button.icon {height:28px;width:28px;padding:0;color:#516760;flex:none}
    .spacer {flex:1}
    .row {margin:3px 16px 0;gap:5px;font-size:13px;flex-wrap:wrap}
    .row button {background:#f0f5f2;flex:1 0 auto;padding:7px 5px}
    .row .clear {background:none;color:#526961}
    section:lang(en) .row svg {display:none}
    .row button:not(:disabled):hover, .sub button:not(:disabled):hover {background:#deefe7}
    p {margin:0}
    .help {padding:10px 17px 12px;color:#536b64;font-size:13px;text-wrap:pretty}
    .meta {margin:0 16px;border-top:1px solid #e2ebe6;padding:10px 0;gap:4px;flex-wrap:wrap}
    .meta b {font-variant-numeric:tabular-nums;color:#126854;font-size:14px}
    .meta span {font-size:12px;color:#5c716a}
    .meta button {color:#105945;background:#edf5f1;font-size:13px;font-weight:600;margin-left:auto;padding:5px 8px}
    .list {margin:0 15px 12px;min-height:min(100px,22vh);max-height:42vh;overflow:auto;
      overscroll-behavior:contain;border:1px solid #dce6e1;border-radius:9px;background:#f8faf9}
    .line {gap:5px;padding:9px 6px 9px 11px;align-items:flex-start}
    .line+.line {border-top:1px solid #e0e8e4}
    .line pre {flex:1;margin:3px 0;overflow-wrap:anywhere;min-width:0;white-space:pre-wrap;
      font:12px/1.65 ui-monospace,"PingFang SC",monospace;color:#27463e}
    .line .icon {width:24px;height:24px}
    .line .icon svg {width:14px}
    .main {margin:0 16px;gap:6px}
    .primary {background:#116654;color:#fff;height:41px;flex:1;font-weight:600}
    button.primary:not(:disabled):hover {background:#095443;color:#fff}
    .sub {margin:6px 16px 0;gap:6px;font-size:13px;flex-wrap:wrap}
    .sub button {flex:1 0 auto;border:1px solid #dbe4e0}
    output {margin:10px 17px 15px;font-size:12px;color:#587068;display:block;min-height:18px}
    output[data-notice] {color:#0b604e;font-weight:500}
    .quick {width:min(344px, 100vw - 32px);border-radius:15px}
    .quick header {padding:9px 10px 5px 13px}
    .quick strong {font-size:15px}
    .quick .row {margin:2px 12px 12px;display:flex;align-items:center;gap:6px}
    .quick .row button {padding:6px 7px;flex:none;font-size:12px;font-weight:550;color:#115d50}
    .quick .row svg {display:none}
    .quick .scope {margin-left:auto;font-size:12px;color:#4b6862}
    .quick .scope b {margin-right:4px;color:#116654;font-size:14px}
    .quick .meta,.quick .help,.quick .main,.quick .sub,.quick .list,.quick .extra,
    .quick output:not([data-notice]),section:not(.quick) .quick-only {display:none}
    .toast {background:#105c4e;color:white;font:14px/1.45 -apple-system,BlinkMacSystemFont,sans-serif;
      padding:12px 18px;border-radius:13px;box-shadow:0 5px 24px #12382520;max-width:min(344px,90vw)}
    .compact {width:fit-content;max-width:calc(100vw - 32px);border-radius:14px}
    .compact strong {display:none}
    @media (max-width:385px) {
      header {gap:2px;padding:10px}
      strong {font-size:15px}
      .row {display:grid;grid-template-columns:1fr 1fr}
      .meta {margin-inline:10px}
    }
    @media (max-width:375px) {
      .quick:lang(en) .scope span {display:none}
    }
    @media (max-width:340px) {
      header>svg {display:none}
      header {flex-wrap:wrap}
    }
    .compact header {padding:8px 10px 8px 12px}
    .compact > :not(header),.compact .move {display:none}
  `);
  root.adoptedStyleSheets = embed ? [style, embed.style] : [style];

  // Only local labels and textContent enter the panel. Never replay page HTML.
  function make(parent, tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    parent.append(el);
    return el;
  }
  const paths = {
    globe: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3 12h18M12 3c-5 4-5 14 0 18 5-4 5-14 0-18Z',
    book: 'M4 5q4-2 8 1 4-3 8-1v14q-4-2-8 1-4-3-8-1ZM12 6v14',
    move: 'M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4',
    close: 'M6 6l12 12M18 6 6 18', shrink: 'M5 12h14', expand:'M5 12h14M12 5v14',
    copy: 'M8 8h12v13H8zM15 5V3H3v13h2', down: 'M6 9l6 6 6-6', up:'M6 15l6-6 6 6',
    scan: 'M4 9a8 8 0 1 1 0 7M4 4v5h5', select:'M4 6h16M4 12h16M4 18h9'
  };
  function icon(parent, name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const path = document.createElementNS(ns,'path');
    path.setAttribute('d',paths[name]);
    svg.append(path);
    parent.append(svg);
    return path;
  }
  const labels = {
    language: ['Switch to Simplified Chinese', '切换为英文'],
    move: ['Move to the other side', '换到另一侧'],
    collapse: ['Collapse panel', '收起面板'],
    expand: ['Expand panel', '展开面板'],
    close: ['Close Reading Clipper (Esc)', '退出摘读 (Esc)'],
    select: ['Select article', '选正文'],
    multi: ['Select multiple', '多选'],
    headings: ['Add headings', '补标题'],
    scan: ['Rescan', '重新识别'],
    clear: ['Clear', '清空'],
    preview: ['Preview', '预览'],
    hide: ['Hide', '收起'],
    mixed: ['Copy text & images', '复制图文'],
    copy: ['Copy text', '复制文字'],
    links: ['Text & image links', '文字和图片链接'],
    images: ['Images only', '只复制图片'],
    remove: ['Remove this item', '移除此段']
  };

  function label(btn, key) {
    const value = t(...labels[key]);
    btn.setAttribute('aria-label', value);
    btn.title = value;
    const span = btn.querySelector('span');
    if (span) span.textContent = value;
  }
  function button(parent, key, handler, symbol, cls) {
    const btn = make(parent,'button',cls);
    btn.type = 'button';
    btn.dataset.action = key;
    if (symbol) icon(btn,symbol);
    if (!cls?.includes('icon')) make(btn,'span');
    label(btn, key);
    btn.addEventListener('click',handler);
    return btn;
  }
  const panel = make(root,'section');
  panel.dir = 'ltr';
  const head = make(panel,'header');
  icon(head,'book');
  const brand = make(head,'strong');
  const mini = make(head,'span');
  make(head,'div','spacer');
  const switcher = button(head,'language',switchLanguage,'globe','icon');
  button(head,'move',()=>host.toggleAttribute('data-left'),'move','icon move');
  const fold = button(head,'collapse',()=>{
    const small = panel.classList.toggle('compact');
    label(fold, small ? 'expand' : 'collapse');
    fold.querySelector('path').setAttribute('d',paths[small ? 'expand' : 'shrink']);
    mini.hidden = !small;
  },'shrink','icon');
  fold.classList.add('extra');
  mini.hidden = true;
  button(head,'close',close,'close','icon');
  const row = make(panel,'div','row');
  const multi = button(row,'multi',()=>{ multiple = true; render(); },null,'quick-only');
  const shortcut = make(multi,'b',null,'⇧');
  shortcut.setAttribute('aria-hidden','true');
  multi.prepend(shortcut);
  const select = button(row,'select',selectArticle,'select');
  const scope = make(row,'div','scope quick-only');
  make(scope,'b',null,'↑↓');
  const scopeName = make(scope,'span');
  const addTitles = button(row,'headings',addHeadings);
  const rescan = button(row,'scan',()=>refresh(true),'scan');
  const clear = button(row,'clear',()=>{
    picked.clear();
    multiple = false;
    list.hidden = true;
    preview.setAttribute('aria-expanded','false');
    preview.querySelector('path').setAttribute('d',paths.down);
    render();
  },null,'clear');
  for (const action of [addTitles,rescan,clear]) action.classList.add('extra');
  const hint = make(panel,'p','help');
  const meta = make(panel,'div','meta');
  const count = make(meta,'b');
  const stats = make(meta,'span');
  const preview = button(meta,'preview',()=>{
    list.hidden = !list.hidden;
    preview.setAttribute('aria-expanded',String(!list.hidden));
    preview.querySelector('path').setAttribute('d',paths[list.hidden ? 'down' : 'up']);
    render();
  },'down');
  preview.setAttribute('aria-expanded','false');
  const list = make(panel,'div','list');
  list.hidden = true;
  const main = make(panel,'div','main');
  const mixed = button(main,'mixed',()=>write('mixed'),'copy','primary');
  const sub = make(panel,'div','sub');
  const text = button(sub,'links',()=>write('text'));
  const images = button(sub,'images',()=>write('images'));
  const status = make(panel,'output');
  status.setAttribute('aria-live','polite');

  function translate() {
    panel.lang = language.current;
    panel.setAttribute('aria-label',t('Reading Clipper','摘读'));
    brand.title = t('Reading Clipper','摘读');
    panel.querySelectorAll('button').forEach(btn => label(btn, btn.dataset.action));
    if (panel.classList.contains('compact')) label(fold,'expand');
    addTitles.title = t('Add the section headings for your selection', '补标题 · 加入所选正文的上级标题');
    rescan.title = t('Find new content and keep your selection', '重新识别新加载的内容，保留已选段落');
    multi.title = t('Shift + click to start selecting multiple items', '按住 Shift 点击，开始多选');
    scope.title = t('Hover, then press ↑ to expand or ↓ to narrow the selection', '悬停时按 ↑ 扩大范围，按 ↓ 缩小');
    hint.textContent = t('Click to add or remove. Drag to pick text. Use ↑ ↓ to adjust the scope.',
      '单击增删，拖选摘句。按 ↑ 扩大范围，按 ↓ 缩小。');
  }

  async function switchLanguage() {
    const save = language.set(t('zh-CN', 'en'));
    if (!embed) localize();
    try { await save; }
    catch { message(t('Could not save the language for next time.', '未能保存这次语言选择。')); }
  }

  function localize() {
    translate();
    refresh(false);
  }

  const picked = new Set();
  const marked = new Set();
  let multiple = false, busy = false;
  let hover, origin, chain = [], depth = 0;

  function selectedRange() {
    const selection = getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return;
    const r = selection.getRangeAt(0);
    if (r.commonAncestorContainer.getRootNode() !== document) return;
    if (embed && !embed.article.contains(r.commonAncestorContainer)) return;
    return r.cloneRange();
  }

  // Selecting a container is a single choice. Keep its parts in order so
  // that each embedded image stays next to the right paragraph on copy.
  function itemFor(el) {
    const parts = within(el);
    if (!parts.length) return;
    return {el, parts, markdown: plain(parts), images: parts.flatMap(b => b.images)};
  }

  function selectArticle() {
    const article = collect().filter(b => b.auto);
    if (!article.length) {
      message(t('No article found. Pick a block instead.', '没找到正文，请手动点选。'));
      return;
    }
    multiple = true;
    picked.clear();
    article.forEach(b => picked.add(b));
    render();
  }

  function refresh(announce) {
    const previous = [...picked];
    const blocks = previous.some(b => b.el && !b.parts)
      ? new Map(collect().map(b => [b.el,b])) : null;
    picked.clear();
    for (const old of previous) {
      if (old.range) {
        const images = [];
        const markdown = fromRange(old.range, images);
        if (markdown.trim()) picked.add({range: old.range, markdown, images});
      } else if (old.el.isConnected) {
        const next = old.parts ? itemFor(old.el) : blocks.get(old.el);
        if (next) picked.add(next);
      }
    }
    render(announce ? t('Selection refreshed. Click to add more.', '已重新识别，点选即可加入。') : '');
  }

  // Walk the main article once, keeping just the current section's ancestors.
  // Added headings are regular picks so the user can remove any of them.
  function addHeadings() {
    const selected = [...picked];
    const trail = [];
    const before = picked.size;
    for (const block of collect()) {
      if (!block.auto) continue;
      const included = selected.some(b => b.range ? b.range.intersectsNode(block.el)
        : b.el.contains(block.el) || block.el.contains(b.el));
      const {level} = block;
      if (level) {
        while (trail.length && trail.at(-1).level >= level) trail.pop();
      }
      if (included) {
        for (const entry of trail) if (!entry.included) picked.add(entry.block);
      }
      if (level) trail.push({block, level, included});
    }
    const added = picked.size - before;
    render(added ? t('Added ' + added + (added === 1 ? ' heading.' : ' headings.') + ' Remove any in Preview.',
      '已补上 ' + added + ' 个标题，可在预览中移除。') : t('No additional headings found.', '没有需要补充的正文标题。'));
  }

  function ordered() {
    const anchor = b=>b.range?.startContainer || b.el;
    return [...picked].sort((a,b)=>{
      if (a.range && b.range) return a.range.compareBoundaryPoints(Range.START_TO_START,b.range);
      return anchor(a).compareDocumentPosition(anchor(b)) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
  }
  function message(value) {
    status.textContent = value || t('Processed locally. You choose where to paste.', '内容在本机处理，由你粘贴到对话框。');
    status.toggleAttribute('data-notice',!!value);
  }
  function render(note) {
    panel.classList.toggle('quick',!multiple);
    brand.textContent = multiple ? t('Reading Clipper','摘读') : t('Click to copy','单击复制');
    updateScope();
    const selected = ordered();
    embed?.onSelection(multiple, selected.length);
    const n = selected.reduce((sum,b)=>sum+b.images.length,0);
    for (const el of marked) el.removeAttribute('data-rc-picked');
    marked.clear();
    for (const {el} of selected) if (el) {
      el.setAttribute('data-rc-picked','');
      marked.add(el);
    }
    if (CSS.highlights) {
      const highlight = new Highlight();
      selected.forEach(b=>{ if (b.range) highlight.add(b.range); });
      CSS.highlights.set('reading-clipper-selection',highlight);
    }
    const number = n => n.toLocaleString(language.current);
    const size = plain(selected).length;
    count.textContent = mini.textContent = number(selected.length) + t(selected.length === 1 ? ' item' : ' items',' 段');
    stats.textContent = '· ' + number(size) + t(size === 1 ? ' char' : ' chars', ' 字符') +
      ' · ' + number(n) + t(n === 1 ? ' image' : ' images', ' 图');
    label(mixed, n ? 'mixed' : 'copy');
    label(preview, list.hidden ? 'preview' : 'hide');
    switcher.disabled = select.disabled = multi.disabled = clear.disabled = rescan.disabled = busy;
    addTitles.disabled = text.disabled = mixed.disabled = busy || !selected.length;
    images.disabled = busy || !n;
    sub.hidden = !n;
    preview.disabled = !selected.length && list.hidden;
    list.replaceChildren();
    if (!list.hidden) {
      if (!selected.length) make(list,'p','help',t('Click a block or highlight text on the page.', '点击网页上的一段文字，或用鼠标划选。'));
      for (const block of selected) {
        const item = make(list,'div','line');
        make(item,'pre','',block.markdown).dir = 'auto';
        button(item,'remove',()=>{picked.delete(block); render();},'close','icon').disabled = busy;
      }
    }
    message(note);
  }

  async function write(mode, quickPick) {
    if (busy || (!quickPick && !picked.size)) return;
    const selection = (quickPick ? [quickPick] : ordered()).flatMap(b => b.parts || [b]);
    busy = true;
    render(t('Copying… Keep this tab open.', '正在复制，请保持当前标签页打开。'));
    let result;
    try { result = await copyResult(selection,mode); }
    catch {
      result = {complete:false, note:t('Copy failed. Keep this tab active and try again.',
        '复制失败，请保持本页在前台重试。')};
    }
    busy = false;
    if (signal.aborted) return;
    if (quickPick) {
      if (result.complete) {
        close();
        if (embed) {
          embed.copied(result.note);
          return;
        }
        panel.remove();
        host.dataset.readingClipper = "notice";
        const toast = make(root,'div','toast',result.note);
        toast.setAttribute('role','status');
        host.style.setProperty('pointer-events','none','important');
        document.documentElement.append(host);
        setTimeout(()=>host.remove(),2200);
        return;
      }
      // Keep the original selection for a retry, even if only one image failed.
      multiple = true;
      picked.add(quickPick);
    }
    render(result.note);
  }

  function addRange(range) {
    const images = [];
    const markdown = fromRange(range, images);
    if (!markdown.trim()) return false;
    // A passage replaces any overlapping selections.
    for (const b of picked) {
      const overlaps = b.range
        ? range.compareBoundaryPoints(Range.END_TO_START,b.range) < 0 &&
          range.compareBoundaryPoints(Range.START_TO_END,b.range) > 0
        : range.intersectsNode(b.el);
      if (overlaps) picked.delete(b);
    }
    multiple = true;
    picked.add({range, markdown, images});
    getSelection().removeAllRanges();
    render(t('Selection added. You can remove it in Preview.', '已摘取划选文字。可在预览中移除。'));
    return true;
  }

  const names = {
    article:['Article','文章'], main:['Main','正文'], section:['Section','章节'], p:['Paragraph','段落'],
    pre:['Code','代码'], img:['Image','图片'], figure:['Figure','图文'], figcaption:['Caption','图注'],
    a:['Link','链接'], li:['Item','列表项'], ol:['List','列表'], ul:['List','列表'],
    blockquote:['Quote','引用'], table:['Table','表格']
  };
  function scopeLabel(el) {
    const name = names[el.localName] ||
      (el.matches('h1,h2,h3,h4,h5,h6,[role=heading]') ? ['Heading','标题'] : ['Block','区块']);
    return t(...name);
  }
  function updateScope() {
    scopeName.textContent = hover ? scopeLabel(hover) : t('Scope','范围');
    embed?.onScope(hover ? chain.map(scopeLabel) : [], depth);
  }
  function setHover(el) {
    if (hover === el) return;
    hover?.removeAttribute('data-rc-hover');
    hover = el;
    hover?.setAttribute('data-rc-hover','');
    updateScope();
  }
  function point(el) {
    origin = el;
    chain = el && el !== host && (!embed || embed.article.contains(el)) ? targets(el) : [];
    depth = 0;
    setHover(chain[depth]);
  }
  function toggle(item) {
    for (const old of picked) {
      if (old.el === item.el) {
        picked.delete(old);
        render();
        return;
      }
      // A larger selection supersedes a smaller one, and vice versa.
      if (old.range ? old.range.intersectsNode(item.el)
          : old.el.contains(item.el) || item.el.contains(old.el)) picked.delete(old);
    }
    picked.add(item);
    render();
  }
  function on(type,handler) {
    window.addEventListener(type,handler,{capture:true,signal});
  }
  function close() {
    listeners.abort();
    setHover();
    for (const el of marked) el.removeAttribute('data-rc-picked');
    CSS.highlights?.delete('reading-clipper-selection');
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(s=>s!==marks);
    host.remove();
    delete globalThis.dismissReadingClipper;
    embed?.onSelection(false, 0);
  }
  globalThis.dismissReadingClipper = close;
  (embed?.mount || document.documentElement).append(host);
  if (embed) on('reading-clipper-language', localize);
  on('keydown',e=>{
    if (e.key === 'Escape') { close(); return; }
    if (!hover || busy || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
        e.target.isContentEditable || e.target.matches?.('input,textarea,select')) return;
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    depth = Math.max(0,Math.min(chain.length-1,depth + (e.key === 'ArrowUp' ? 1 : -1)));
    setHover(chain[depth]);
  });
  on('mouseover', e=>point(e.target));
  // A keyboard launch can start with the pointer already inside a paragraph.
  on('mousemove', e=>{ if (e.target !== origin) point(e.target); });
  on('mouseout', e=>{ if (!e.relatedTarget) point(); });
  on('pagehide',close);
  let dragged = false;
  on('mousedown',e=>{
    dragged = false;
    if (e.target !== origin) point(e.target);
    if (hover && e.shiftKey && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.altKey) e.preventDefault();
  });
  on('mouseup',e=>{
    if (busy || e.button || e.target===host || e.target.isContentEditable ||
        e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const range = selectedRange();
    if (range) dragged = addRange(range);
  });
  on('click',e=>{
    if (e.target===host || e.altKey || e.ctrlKey || e.metaKey || e.button) return;
    if (embed && !embed.article.contains(e.target)) return;
    if (e.target !== origin) point(e.target);
    if (!hover && !dragged) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (dragged || busy) { dragged=false; return; }
    const item = itemFor(hover);
    if (!item) {
      message(t('Nothing to copy here. Try another block.', '这里没有可复制的内容，请换一块。'));
      return;
    }
    if (!multiple && !e.shiftKey) return write('mixed',item);
    multiple = true;
    toggle(item);
  });
  translate();
  if (!startingRange || !addRange(startingRange)) render();
})();
