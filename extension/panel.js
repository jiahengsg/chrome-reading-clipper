(() => {
  'use strict';
  if (globalThis.dismissReadingClipper) {
    globalThis.dismissReadingClipper();
    return;
  }

  const {collect, fromRange} = globalThis.ReadingExtract;
  const {copy, plain} = globalThis.ReadingCopy;
  const startingRange = selectedRange();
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
    [data-rc-hover] { outline: 2px solid #158567 !important; outline-offset: 3px !important }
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
    section {display:flex;flex-direction:column;width:min(340px, 100vw - 32px);max-height:calc(100dvh - 32px);
      overflow:auto;border:1px solid #d5ded8;border-radius:17px;background:#fff;
      box-shadow:0 10px 48px #0c342927,0 2px 6px #0e352314;color:#193d36;
      font:14px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;
      color-scheme:light;letter-spacing:0;text-align:left;overscroll-behavior:contain}
    header, .row, .sub, .line, .meta, .main {display:flex;align-items:center}
    header {padding:13px 13px 10px 17px;gap:5px}
    strong {font-size:17px;letter-spacing:1px;margin-left:4px;font-weight:700}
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
    .row {margin:3px 16px 0;gap:6px;font-size:13px}
    .row button {background:#f0f5f2;flex:1;padding:7px 4px}
    .row button:not(:disabled):hover, .sub button:not(:disabled):hover {background:#deefe7}
    p {margin:0}
    .help {padding:10px 17px 14px;color:#536b64;font-size:12px}
    .meta {margin:0 16px;border-top:1px solid #e2ebe6;padding:11px 0 9px;gap:4px}
    .meta b {font-variant-numeric:tabular-nums;color:#126854;font-size:14px}
    .meta span {font-size:12px;color:#5c716a}
    .meta button {color:#136c56;font-size:13px;margin-left:auto;padding:4px 5px}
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
    .sub {margin:6px 16px 0;gap:6px;font-size:13px}
    .sub button {flex:1;border:1px solid #dbe4e0}
    output {margin:10px 17px 15px;font-size:12px;color:#587068;display:block;min-height:18px}
    output[data-notice] {color:#0b604e;font-weight:500}
    .compact {width:auto;border-radius:14px}
    .compact header {padding:8px 10px 8px 12px}
    .compact > :not(header),.compact .move {display:none}
  `);
  root.adoptedStyleSheets = [style];

  // Only local labels and textContent enter the panel. Never replay page HTML.
  function make(parent, tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    parent.append(el);
    return el;
  }
  const paths = {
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
  function button(parent, label, handler, symbol, cls) {
    const btn = make(parent,'button',cls);
    btn.type = 'button';
    btn.title = label;
    btn.setAttribute('aria-label',label);
    if (symbol) icon(btn,symbol);
    if (!cls?.includes('icon')) make(btn,'span','',label);
    btn.addEventListener('click',handler);
    return btn;
  }
  const panel = make(root,'section');
  panel.lang = 'zh-CN';
  panel.setAttribute('aria-label','摘读');
  const head = make(panel,'header');
  icon(head,'book');
  make(head,'strong','','摘读');
  const mini = make(head,'span');
  make(head,'div','spacer');
  button(head,'换到另一侧',()=>host.toggleAttribute('data-left'),'move','icon move');
  const fold = button(head,'收起面板',()=>{
    const small = panel.classList.toggle('compact');
    fold.title = small ? '展开面板' : '收起面板';
    fold.setAttribute('aria-label',fold.title);
    fold.querySelector('path').setAttribute('d', paths[small ? 'expand' : 'shrink']);
    mini.hidden = !small;
  },'shrink','icon');
  mini.hidden = true;
  button(head,'退出摘读 (Esc)',close,'close','icon');
  const row = make(panel,'div','row');
  button(row,'选正文',()=>scan(true),'select');
  const addTitles = button(row,'补标题',addHeadings);
  addTitles.title = '补标题 · 加入所选正文的上级标题';
  button(row,'重新识别',()=>scan(false),'scan').title = '重新识别新加载的内容，保留已选段落';
  button(row,'清空',()=>{ picked.clear(); render(); });
  make(panel,'p','help','点击选整段，拖选摘几句。点「补标题」带上章节。');
  const meta = make(panel,'div','meta');
  const count = make(meta,'b');
  const stats = make(meta,'span');
  const preview = button(meta,'预览',()=>{
    list.hidden = !list.hidden;
    preview.setAttribute('aria-expanded',String(!list.hidden));
    preview.querySelector('span').textContent = list.hidden ? '预览' : '收起';
    preview.querySelector('path').setAttribute('d',paths[list.hidden ? 'down' : 'up']);
    render();
  },'down');
  preview.setAttribute('aria-expanded','false');
  const list = make(panel,'div','list');
  list.hidden = true;
  const main = make(panel,'div','main');
  const mixed = button(main,'复制图文',()=>write('mixed'),'copy','primary');
  const sub = make(panel,'div','sub');
  const text = button(sub,'文字和图片链接',()=>write('text'));
  const images = button(sub,'只复制图片',()=>write('images'));
  const status = make(panel,'output');
  status.setAttribute('aria-live','polite');

  const picked = new Set();
  let blocks = new Map();
  let hover, busy = false;

  function selectedRange() {
    const selection = getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return;
    const r = selection.getRangeAt(0);
    if (r.commonAncestorContainer.getRootNode() !== document) return;
    return r.cloneRange();
  }

  function scan(reset) {
    const all = collect();
    blocks = new Map(all.map(b=>[b.el,b]));
    const previous = [...picked];
    previous.forEach(b=>b.el?.removeAttribute('data-rc-picked'));
    picked.clear();
    if (reset) {
      for (const b of all) if (b.auto) picked.add(b);
    } else {
      for (const old of previous) {
        const current = old.range ? old : blocks.get(old.el);
        if (current) picked.add(current);
      }
    }
    render(reset ? '' : '已重新识别页面，点击新段落即可加入。');
  }

  // Walk the main article once, keeping just the current section's ancestors.
  // Added headings are regular picks so the user can remove any of them.
  function addHeadings() {
    const ranges = [...picked].filter(b => b.range).map(b => b.range);
    const trail = [];
    const before = picked.size;
    for (const block of blocks.values()) {
      if (!block.auto) continue;
      const included = picked.has(block) || ranges.some(r => r.intersectsNode(block.el));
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
    render(added ? '已补上 ' + added + ' 个标题，可在预览中移除。' : '没有需要补充的正文标题。');
  }

  function ordered() {
    const anchor = b=>b.range?.startContainer || b.el;
    return [...picked].sort((a,b)=>{
      if (a.range && b.range) return a.range.compareBoundaryPoints(Range.START_TO_START,b.range);
      return anchor(a).compareDocumentPosition(anchor(b)) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
  }
  function message(value) {
    status.textContent = value || '内容在本机处理，由你粘贴到对话框。';
    status.toggleAttribute('data-notice',!!value);
  }
  function render(note) {
    const selected = ordered();
    const n = selected.reduce((sum,b)=>sum+b.images.length,0);
    for (const b of blocks.values()) b.el.toggleAttribute('data-rc-picked',picked.has(b));
    if (CSS.highlights) {
      const highlight = new Highlight();
      selected.forEach(b=>{ if (b.range) highlight.add(b.range); });
      CSS.highlights.set('reading-clipper-selection',highlight);
    }
    count.textContent = mini.textContent = selected.length + ' 段';
    stats.textContent = '· ' + plain(selected).length.toLocaleString() + ' 字符 · ' + n + ' 图';
    mixed.querySelector('span').textContent = n ? '复制图文' : '复制文字';
    mixed.setAttribute('aria-label',mixed.title = mixed.querySelector('span').textContent);
    addTitles.disabled = text.disabled = mixed.disabled = busy || !selected.length;
    images.disabled = busy || !n;
    sub.hidden = !n;
    preview.disabled = !selected.length && list.hidden;
    list.replaceChildren();
    if (!list.hidden) {
      if (!selected.length) make(list,'p','help','点击网页上的一段文字，或用鼠标划选。');
      for (const block of selected) {
        const item = make(list,'div','line');
        make(item,'pre','',block.markdown);
        button(item,'移除此段',()=>{picked.delete(block); render();},'close','icon');
      }
    }
    message(note);
  }

  async function write(mode) {
    if (busy || !picked.size) return;
    busy = true;
    const selection = ordered();
    render(mode === 'text' ? '正在复制…' : '正在准备内容，请保持当前标签页打开。');
    let note;
    try { note = await copy(selection,mode); }
    catch { note = '复制失败，请保持本页在前台重试，或单独复制文字。'; }
    busy = false;
    if (!signal.aborted) render(note);
  }

  function addRange(range) {
    const images = [];
    const markdown = fromRange(range, images);
    if (!markdown.trim()) return false;
    // Selecting part of an auto-picked paragraph replaces that paragraph.
    for (const b of picked) {
      const overlaps = b.range
        ? range.compareBoundaryPoints(Range.END_TO_START,b.range) < 0 &&
          range.compareBoundaryPoints(Range.START_TO_END,b.range) > 0
        : range.intersectsNode(b.el);
      if (overlaps) picked.delete(b);
    }
    picked.add({range, markdown, images});
    getSelection().removeAllRanges();
    render('已摘取划选文字。可在预览中移除。');
    return true;
  }

  function targetBlock(event) {
    if (event.target === host || event.altKey || event.ctrlKey || event.metaKey) return;
    for (const el of event.composedPath()) {
      if (el.isContentEditable || el.matches?.('button,input,textarea,select,[role=button]')) return;
      if (blocks.has(el)) return blocks.get(el);
    }
  }
  function setHover(el) {
    if (hover === el) return;
    hover?.removeAttribute('data-rc-hover');
    hover = el;
    hover?.setAttribute('data-rc-hover','');
  }
  function on(type,handler) {
    window.addEventListener(type,handler,{capture:true,signal});
  }
  function close() {
    listeners.abort();
    setHover();
    for (const b of picked) b.el?.removeAttribute('data-rc-picked');
    CSS.highlights?.delete('reading-clipper-selection');
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(s=>s!==marks);
    host.remove();
    delete globalThis.dismissReadingClipper;
  }
  globalThis.dismissReadingClipper = close;
  document.documentElement.append(host);
  on('keydown',e=>{ if (e.key==='Escape') close(); });
  on('mouseover',e=>setHover(targetBlock(e)?.el));
  on('pagehide',close);
  let dragged = false;
  on('mousedown',()=>{dragged=false;});
  on('mouseup',e=>{
    if (e.button || e.target===host || e.target.isContentEditable || e.ctrlKey || e.metaKey) return;
    const range = selectedRange();
    if (range) dragged = addRange(range);
  });
  on('click',e=>{
    if (e.target===host) return;
    const b = targetBlock(e);
    if (!b && !dragged) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (dragged) { dragged=false; return; }
    if (!picked.delete(b)) {
      for (const other of picked) if (other.range?.intersectsNode(b.el)) picked.delete(other);
      picked.add(b);
    }
    render();
  });
  scan(!startingRange);
  if (startingRange && !addRange(startingRange)) scan(true);
})();
