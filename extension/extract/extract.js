(() => {
  "use strict";

  const ignore = [
    "[data-reading-clipper]", "[hidden]", "[aria-hidden=true i]", "[inert]",
    "script", "style", "noscript", "template", "svg", "canvas", "iframe", "object",
    "nav", "menu", "footer", "dialog", "button", "input", "textarea", "select",
    '[contenteditable=""]', "[contenteditable=true i]", "[contenteditable=plaintext-only i]",
    "[role=navigation]", "[role=contentinfo]", "[role=button]", "[role=toolbar]",
    "[role=menu]", "[role=dialog]", "[role=search]", "[role=textbox]",
    ".site-header", ".site-nav", ".navbar", ".breadcrumb", ".breadcrumbs",
    ".navheader", ".navfooter", ".pg-shout-box", ".votelinks", ".votearrow",
    ".ad", ".ads", ".advert", ".advertisement", ".adsbygoogle", "[data-ad-slot]",
    ".ad-container", ".ad-wrapper", ".ad-unit", "[data-ad-unit]", "[data-ad-client]",
    ".sponsored-content", ".sponsored-links", '[aria-label="Advertisement" i]', '[aria-label="广告"]',
    ".share-buttons", ".social-share", ".sr-only", ".ha-sr-only", ".visually-hidden", ".MathJax_Preview"
  ].join(",");
  const manual = [
    "aside", "[role=complementary]", ".sidebar", "#sidebar", ".related-posts",
    ".article-footer", ".translation-banner", ".asset-footer",
    "#docComments", "#comments", ".comments", ".comments-area", ".comment", ".comment-list", ".comment-body",
    "[id^=comment-]", "[itemprop=comment]", ".comtr", ".replies", ".reply", ".reactions"
  ].join(",");
  const article = "article, [role=article]";
  const content = ".sect1, .markdown-body, [itemprop=articleBody], .post-content, .entry-content, .post-body";
  const main = "main, [role=main]";
  const heading = "h1,h2,h3,h4,h5,h6,[role=heading]";
  const math = ".katex-display, .katex, mjx-container, .MathJax, math";
  const unit = `p,pre,blockquote,figure,ul,ol,table,img,a,${heading},${math}`;
  const defaultIgnore = ignore + ",#docComments";
  const pickIgnore = ignore + ",[role=checkbox],[role=switch],[role=radio],[role=combobox],option";
  const target = `${unit},figcaption,li,section,aside,${article},${content},${main},[role=img],.commtext`;

  function excluded(el, filter = defaultIgnore) {
    if (el.matches(filter)) return true;
    const style = getComputedStyle(el);
    return style.display === "none" || style.visibility === "hidden" ||
      style.visibility === "collapse" || style.contentVisibility === "hidden";
  }

  function hiddenBranch(el, filter) {
    for (; el; el = el.parentElement) if (excluded(el, filter)) return true;
    return false;
  }

  function children(el, filter) {
    return Array.from(el.childNodes).filter(n =>
      n.nodeType === 3 || (n.nodeType === 1 && !excluded(n, filter)));
  }

  function targets(el) {
    if (el?.nodeType !== 1) return [];
    // The visible glyphs can be aria-hidden or SVG inside an accessible formula.
    let mathRoot = el.closest(math);
    while (mathRoot) {
      el = mathRoot;
      mathRoot = el.parentElement?.closest(math);
    }
    const result = [];
    let reachedBoundary = false;
    for (; el; el = el.parentElement) {
      if (excluded(el, pickIgnore)) return [];
      if (reachedBoundary || el.matches("body,html")) continue;
      // Don't inspect table descendants on pointer moves. Known layout tables
      // should leave their articles and individual comments selectable.
      if (el.localName === "table" && (el.matches("[role=presentation],[role=none],#hnmain") ||
          el.closest(".comment-tree,.fatitem"))) continue;
      if (el.matches("pre,table")) result.length = 0;
      if (!el.matches(target)) {
        if (el.localName !== "div" || !el.firstChild) continue;
        // A div wrapping just the previous target adds no selection level.
        if (result.length && el.firstElementChild === el.lastElementChild &&
            !Array.prototype.some.call(el.childNodes, n => n.nodeType === 3 && /\S/.test(n.data))) continue;
      }
      result.push(el);
      // Stop before page-wide wrappers and unrelated posts. Keep checking
      // ancestors so a hidden region or ad can still veto the whole chain.
      reachedBoundary = el.matches(article) || el.matches(main);
    }
    return result;
  }

  function isBlock(el) {
    return el.matches("div,section,article,main,header,p,pre,blockquote,figure,figcaption,ul,ol,li,table,tr,hr," + heading) ||
      /^(block|flex|grid|list-item|flow-root)$/.test(getComputedStyle(el).display);
  }

  function absolute(el, value) {
    if (!value?.trim()) return "";
    try {
      const url = new URL(value, el.baseURI);
      // Local demos should never put an absolute home directory in a chat.
      if (url.protocol === "file:" && el.localName === "a") return value.startsWith("#") ? value : "";
      if (/^(https?|file):$/.test(url.protocol) ||
          (el.localName === "img" && /^(data|blob):$/.test(url.protocol)) ||
          (el.localName === "a" && /^(mailto|tel):$/.test(url.protocol))) return url.href;
    } catch {
      // Keep the label if the page supplied a malformed URL.
    }
    return "";
  }

  function destination(url) {
    return url.replaceAll("(", "%28").replaceAll(")", "%29");
  }

  function picture(el, images, source) {
    const lazy = el.dataset.src || el.dataset.original || el.dataset.lazySrc;
    const current = source || el.currentSrc || el.getAttribute("src");
    const placeholder = /(?:^|\/)(?:spacer|pixel|blank|transparent|trans_1x1|1x1)\.(?:gif|png)(?:[?#]|$)/i;
    const tiny = el.naturalWidth === 1 || el.naturalHeight === 1 ||
      ["width", "height"].some(k => /^[01]$/.test(el.getAttribute(k)));
    const useLazy = lazy && (tiny || !current || /^data:/i.test(current) || placeholder.test(current));
    const src = (useLazy && absolute(el, lazy)) || absolute(el, current) || absolute(el, lazy);
    if (placeholder.test(src) || (tiny && !useLazy)) return "";
    const alt = el.alt.replace(/\s+/g, " ").trim();
    if (!src) return alt;
    images.push({ el, src, alt });
    const label = alt.replace(/[\\[\]]/g, "\\$&");
    const imageName = globalThis.ReadingLanguage?.current === 'zh-CN' ? "图片" : "Image";
    return /^(data|blob|file):/.test(src) ? `[${imageName}${label ? " " + label : ""}]` :
      `![${label}](${destination(src)})`;
  }

  function textValue(node, range) {
    if (!range) return node.data;
    const start = node === range.startContainer ? range.startOffset : 0;
    const end = node === range.endContainer ? range.endOffset : node.length;
    return node.data.slice(start, end);
  }

  // Read original text nodes so indentation survives syntax highlighting.
  function literal(node, range, images) {
    if (range && !range.intersectsNode(node)) return "";
    if (node.nodeType === 3) return textValue(node, range);
    if (node.localName === "br") return "\n";
    if (range && node.localName === "img") return picture(node, images);
    let result = "";
    let afterBlock = false;
    for (const child of children(node)) {
      const part = literal(child, range, images);
      if (!part) continue;
      const block = child.nodeType === 1 && isBlock(child);
      if ((afterBlock || block) && result && !result.endsWith("\n") && !part.startsWith("\n")) {
        result += "\n";
      }
      result += part;
      afterBlock = block;
    }
    return result;
  }

  function fromRange(range, images = []) {
    if (!range || range.collapsed) return "";
    const root = range.commonAncestorContainer;
    const el = root.nodeType === 1 ? root : root.parentElement;
    if (hiddenBranch(el)) return "";
    // A selection inside a highlighted span still belongs to the enclosing pre.
    const wrapper = el?.closest("pre") || el?.closest(heading + ",code");
    if (wrapper) return render(wrapper, images, { range });
    if (root.nodeType === 3) return literal(root, range, images);
    return (el ? render(el, images, { range }) : contents(root, images, { range })).trim();
  }

  // KaTeX and MathJax can include both accessible MathML and visual glyphs.
  function formula(el) {
    const source = el.querySelector('annotation[encoding="application/x-tex" i]');
    const mml = el.matches("math") ? el : el.querySelector("math");
    let tex = source && !source.closest("[data-reading-clipper]") && literal(source).trim();
    if (!tex && mml?.matches("math.mwe-math-element[data-mw]") && !mml.closest("[data-reading-clipper]")) {
      try {
        const raw = JSON.parse(mml.getAttribute("data-mw"))?.body?.extsrc;
        if (typeof raw === "string") tex = raw.trim();
      } catch {
        // Fall back to the existing MathML rendering.
      }
    }
    const display = el.matches('.katex-display,[display="block"],[display="true"]');
    if (tex) return display ? `$$\n${tex}\n$$` : `$${tex}$`;
    if (mml && !mml.closest("[data-reading-clipper]")) {
      return mml.getAttribute("alttext") || literal(mml).trim();
    }
    return el.getAttribute("aria-label") || literal(el).trim();
  }

  function code(el, images, range) {
    const value = literal(el, range, images);
    if (!value.trim()) return "";
    const inline = el.localName === "code";
    let width = inline ? 1 : 3;
    for (const run of value.matchAll(/`+/g)) width = Math.max(width, run[0].length + 1);
    const fence = "`".repeat(width);
    if (!inline) {
      // Only use explicit language hints, never infer a language from the code.
      const classes = [el.className, el.querySelector("code")?.className].join(" ");
      const language = classes.match(/(?:^|\s)(?:language|lang)-([\w+#.-]+)(?=\s|$)/i)?.[1] || "";
      return fence + language + "\n" + value + (value.endsWith("\n") ? "" : "\n") + fence;
    }
    const pad = /^`|`$/.test(value) ? " " : "";
    return fence + pad + value + pad + fence;
  }

  function list(el, images, options) {
    const { range, filter } = options;
    let number = el.start;
    return children(el, filter).filter(n => n.localName === "li").map(li => {
      if (li.hasAttribute("value")) number = li.value;
      const prefix = el.localName === "ol" ? `${number++}. ` : "- ";
      if (range && !range.intersectsNode(li)) return "";
      const body = contents(li, images, options).trim();
      return body ? prefix + body.replace(/\n/g, "\n" + " ".repeat(prefix.length)) : "";
    }).filter(Boolean).join("\n");
  }

  function layoutTable(el) {
    if (el.matches("[role=presentation],[role=none]")) return true;
    if (el.caption || el.tHead || el.rows.length !== 1 || el.matches("[role=table],[role=grid]")) return false;
    return !Array.from(el.rows[0].cells).some(cell => cell.localName === "th") &&
      el.querySelector("table,article,main,font br");
  }

  function table(el, images, filter) {
    const options = { filter };
    const caption = el.caption && !excluded(el.caption, filter) ? contents(el.caption, images, options).trim() : "";
    const rows = Array.from(el.rows).filter(row => !excluded(row, filter) && !excluded(row.parentElement, filter))
      .map(row => Array.from(row.cells).filter(cell => !excluded(cell, filter)).map(cell =>
        contents(cell, images, options).trim().replace(/\|/g, "\\|").replace(/\n+/g, "<br>")))
      .filter(row => row.length);
    const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
    if (!width) return caption;
    rows.splice(1, 0, Array(width).fill("---"));
    const lines = rows.map(row => {
      while (row.length < width) row.push("");
      return "| " + row.join(" | ") + " |";
    });
    return [caption, lines.join("\n")].filter(Boolean).join("\n\n");
  }

  function contents(el, images, options, nodes = children(el, options.filter)) {
    const { range } = options;
    let result = "";
    let afterBlock = false;
    for (const child of nodes) {
      if (range && !range.intersectsNode(child)) continue;
      if (child.localName === "br") {
        result += "  \n";
        continue;
      }
      const text = child.nodeType === 3;
      const value = text ? textValue(child, range).replace(/[\t\r\n ]+/g, " ") : render(child, images, options);
      if (!value) continue;
      const block = !text && isBlock(child);
      if (block || afterBlock) {
        if (!value.trim()) continue;
        result = result.trimEnd();
        if (result) result += "\n\n";
      }
      result += value;
      afterBlock = block;
    }
    return result;
  }

  function headingLevel(el) {
    const level = Number(el.getAttribute("aria-level") || el.localName[1]);
    return Number.isInteger(level) && level >= 1 && level <= 6 ? level : 2;
  }

  function render(el, images, options) {
    const { range } = options;
    // Whole-element renderers can read labels, URLs or cells outside a cut.
    const partial = range && (range.comparePoint(el, 0) !== 0 ||
      range.comparePoint(el, el.childNodes.length) !== 0);
    if (partial && el.localName === "a") return literal(el, range, images);
    if (!partial && el.matches(math)) return formula(el);
    switch (el.localName) {
      case "img": return picture(el, images);
      case "pre": case "code": return code(el, images, range);
      case "ul": case "ol": return list(el, images, options);
      case "table":
        return partial || layoutTable(el) ? contents(el, images, options) : table(el, images, options.filter);
    }
    if (!partial && el.matches("[role=img]")) {
      // Some diagrams expose alternate SVG objects under a single image role.
      // Keep the URL in metadata only. Assigning img.src would start a request.
      const svg = el.querySelector(':scope > object[type="image/svg+xml"][data]:not([data-reading-clipper])');
      if (svg) {
        const image = document.createElement("img");
        image.alt = el.getAttribute("aria-label") || literal(svg);
        return picture(image, images, svg.getAttribute("data"));
      }
    }
    const raw = contents(el, images, options);
    const body = raw.trim();
    if (!body) return "";
    if (el.matches(heading)) return "#".repeat(headingLevel(el)) + " " + body;
    if (el.localName === "blockquote") return "> " + body.replace(/\n/g, "\n> ");
    if (el.localName === "a") {
      if (el.getAttribute("href")?.startsWith("#") && el.closest(heading)) {
        return /^[¶#§]$/.test(body) ? "" : body;
      }
      const url = absolute(el, el.getAttribute("href"));
      if (url) return `[${body}](${destination(url)})`;
    }
    if (el.matches("strong,b")) return "**" + body + "**";
    if (el.matches("em,i")) return "*" + body + "*";
    return raw;
  }

  function kind(el, images) {
    if (el.matches(heading)) return "heading";
    if (el.matches("pre,code")) return "code";
    if (el.matches("ul,ol")) return "list";
    if (el.matches("table")) return "table";
    if (el.matches("blockquote")) return "quote";
    if (images.length && (el.matches("figure,img") || !literal(el).trim())) return "image";
    return "text";
  }

  // Group the title, cover image and inner content under the same article.
  function markBody(blocks) {
    const scores = new Map();
    const candidates = blocks.filter(b => !b.el.closest(manual));
    for (const { el, markdown } of candidates) {
      const root = el.closest(article) || el.closest(content) || el.closest(main);
      if (!root) continue;
      const weight = root.matches(main) ? 1 : 2;
      const previous = scores.get(root) || 0;
      scores.set(root, previous + weight * Math.min(markdown.length, 2000));
    }
    let best = 0;
    let chosen = document.body;
    for (const [root, score] of scores) {
      if (score > best) {
        best = score;
        chosen = root;
      }
    }
    for (const block of candidates) {
      const { el } = block;
      const header = el.closest("header");
      const intro = header && header.parentElement === chosen.parentElement &&
        (header.parentElement.matches(main) || header.querySelector("h1"));
      const pageTitle = el.matches("h1") && !el.closest(article) && el.closest(main) === chosen.closest(main);
      block.auto = chosen.contains(el) || pageTitle || Boolean(intro);
    }
  }

  function scan(root, filter) {
    const options = { filter };
    const blocks = [];
    function add(el, nodes, prefix = "") {
      const images = [];
      const markdown = (nodes ? contents(el, images, options, nodes) : render(el, images, options)).trim();
      if (!markdown) return;
      // A mixed inline run shares its parent with other blocks. Don't scan
      // the entire parent again to classify each run containing images.
      const type = filter && nodes ? "text" : kind(el, images);
      const block = { el, markdown: prefix + markdown, auto: false, kind: type, images };
      if (block.kind === "heading") block.level = headingLevel(el);
      blocks.push(block);
    }

    function visit(el) {
      if (el.matches("table#hnmain") && el.querySelector(".fatitem,.comment-tree")) {
        for (const item of el.querySelectorAll(".fatitem .titleline, .fatitem .toptext, .comtr .commtext")) {
          if (hiddenBranch(item, filter)) continue;
          const author = item.closest(".comtr")?.querySelector('.comhead a[href^="user?id="]');
          const name = author && !hiddenBranch(author, filter) && literal(author).trim();
          add(item, null, name ? `**${name}**\n\n` : "");
        }
        return;
      }
      if (el.localName === "table" && /(^|\.)paulgraham\.com$/.test(document.location?.hostname) && el.querySelector("img[usemap]")) {
        const story = el.querySelector("td > img[alt] ~ font");
        if (story && !hiddenBranch(story, filter)) {
          const title = story.parentElement.querySelector("img[alt]");
          if (!hiddenBranch(title, filter) && title.alt.trim()) {
            blocks.push({ el: title, markdown: "# " + title.alt.trim(), auto: true, kind: "heading", level: 1, images: [] });
          }
          for (let node = story; node; node = node.nextElementSibling) {
            if (!excluded(node, filter)) visit(node);
          }
          return;
        }
      }
      if (el.localName === "table" && layoutTable(el)) {
        for (const row of el.rows) {
          if (excluded(row, filter) || excluded(row.parentElement, filter)) continue;
          for (const cell of row.cells) if (!excluded(cell, filter)) visit(cell);
        }
        return;
      }
      if (!filter && el.matches("ul,ol") && el.matches(manual)) {
        children(el, filter).filter(n => n.localName === "li").forEach(visit);
        return;
      }
      if (el.matches(unit) || (filter && el.matches("figcaption,li,[role=img]"))) return add(el);
      const nodes = children(el, filter);
      if (filter) {
        // Keep inline runs together, even when bare text surrounds a heading
        // or another block. Each node belongs to exactly one run or subtree.
        let start = 0;
        function flush(end) {
          if (start === end) return;
          const run = nodes.slice(start, end);
          const parts = run.filter(n => n.nodeType === 1 || n.data.trim());
          if (parts.length === 1 && parts[0].nodeType === 1) add(parts[0]);
          else if (parts.length) add(el, run);
        }
        nodes.forEach((node, i) => {
          if (node.nodeType !== 1 || !isBlock(node)) return;
          flush(i);
          visit(node);
          start = i + 1;
        });
        flush(nodes.length);
        return;
      }
      const elements = nodes.filter(n => n.nodeType === 1);
      const ownText = nodes.some(n => n.nodeType === 3 && n.data.trim());
      const hasBlocks = elements.some(isBlock);
      if (!ownText && (hasBlocks || el.matches("body,main,article,section,header"))) {
        elements.forEach(visit);
        return;
      }
      // Bare text needs its parent as the selection target. Keep surrounding
      // block siblings separate, without rendering any child twice.
      if (ownText && hasBlocks) {
        const inline = n => n.nodeType === 3 ? n.data.trim() : !isBlock(n);
        const first = nodes.findIndex(inline);
        const last = nodes.findLastIndex(inline);
        nodes.slice(0, first).filter(n => n.nodeType === 1).forEach(visit);
        add(el, nodes.slice(first, last + 1));
        nodes.slice(last + 1).filter(n => n.nodeType === 1).forEach(visit);
        return;
      }
      add(el);
    }
    visit(root);
    return blocks;
  }

  function collect(root = document.body) {
    if (!document.body || excluded(document.documentElement) || excluded(document.body)) return [];
    const blocks = scan(root);
    markBody(blocks);
    return blocks;
  }

  function within(el) {
    if (el?.nodeType !== 1 || el.matches("body,html") || hiddenBranch(el, pickIgnore)) return [];
    // A comment or sidebar is included only when explicitly targeted inside it.
    return scan(el, el.closest(manual) ? pickIgnore : pickIgnore + "," + manual);
  }

  globalThis.ReadingExtract = { collect, fromRange, targets, within };
})();
