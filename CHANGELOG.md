# Reading Clipper

[English](#english) · [简体中文](#简体中文)

## English

Dates use UTC. [All releases and downloads](https://github.com/jiahengsg/chrome-reading-clipper/releases)

### [0.4.2][v042] · 2026-12-17

- The extension now asks for consent before it reads a page for the first time. It remembers your choice locally and uses the same four permissions.
- Image retries now require HTTPS. Already loaded images can still be copied when the browser allows it.
- Read the [privacy policy](https://reading-clipper.pages.dev/privacy/) or check your installation on the [sample article](https://reading-clipper.pages.dev/sample/).

### Website · 2026-12-17

- [Watch the 19-second demo](https://reading-clipper.pages.dev/#film) to see how to expand a paragraph selection to the whole article and paste it into ChatGPT. Click anywhere on the preview to play it in place. The English page adds subtitles to the Chinese recording.
- The language button reads **简体中文** on the English page and **English** on the Chinese page. The installation guide explains how to open the extension if Chrome leaves the shortcut unassigned.
- These changes require no extension update.

### [0.4.1][v041] · 2026-12-17

- [Try a clip](https://reading-clipper.pages.dev/#demo) now uses the extension’s selection, preview and copy code. You can try it on the sample article with a mouse or touchscreen.
- Fixed a copy failure when images took several seconds to convert to PNG.
- The install ZIP now contains only the extension and its MIT license. The offline demo remains in the source download.

### [0.4.0][v040] · 2026-12-17

- Open the clipper with nothing preselected. Hover to see what a click will copy. Press **↑** to expand the outline or **↓** to shrink it.
- Click once to copy, or **Shift-click** to start collecting multiple items. Large selections skip recognized ads, navigation and sidebars. If some images fail to copy, your selection stays available for a retry.

### [0.3.0][v030] · 2026-12-16

- Switch between English and Simplified Chinese without losing your selection or changing the article’s language. The extension, website and offline demo each remember your choice locally.

### [0.2.0][v020] · 2026-12-16

- Drag across paragraphs, headings and code to preserve Markdown structure, indentation and explicit code language labels. Add parent headings to give an excerpt context.
- Improved filtering of marked ads and inline promotions.

### [0.1.0][first] · 2026-12-16

The initial source version selected the main article by default. You could adjust the selection, preview Markdown and copy text and images in page order. The first packaged GitHub release was 0.2.0.

## 简体中文

日期按世界协调时（UTC）记录。[查看各版本和下载文件](https://github.com/jiahengsg/chrome-reading-clipper/releases)

### [0.4.2][v042] · 2026-12-17

- 首次使用摘读时，先征得你的同意，再读取网页。选择保存在本机，没有新增权限。
- 图片需要重新请求时只使用原 HTTPS 地址。浏览器允许时，仍可直接复制网页已加载的图片。
- 官网上可以查看[隐私政策](https://reading-clipper.pages.dev/privacy/#zh-CN)，也可以打开[测试文章](https://reading-clipper.pages.dev/sample/zh/)检查安装结果。

### 官网更新 · 2026-12-17

- [19 秒演示](https://reading-clipper.pages.dev/#film)展示了如何从一段文字扩大到整篇文章，再粘贴到 ChatGPT。点击封面任意位置就能在首页播放。视频用中文录制，英文页提供英文字幕。
- 英文页的语言按钮显示「简体中文」，中文页显示「English」。安装说明补充了 Chrome 没有分配快捷键时打开插件的方法。
- 本次只更新了官网和说明，无需更新插件。

### [0.4.1][v041] · 2026-12-17

- [在线试读](https://reading-clipper.pages.dev/#demo)和插件共用选择、预览和复制代码。可以用鼠标或触屏操作样文。
- 修复图片转成 PNG 耗时较长时可能复制失败的问题。
- 安装包只保留插件运行文件和 MIT 许可证。离线试读仍可从源码包获取。

### [0.4.0][v040] · 2026-12-17

- 打开时不再默认选中整篇文章。鼠标指到哪里，就框出点击后会复制的范围。按 **↑** 扩大范围，按 **↓** 缩小。
- 单击即可复制，按住 **Shift** 点击第一处可开始多选。选中大块内容时会跳过能识别的广告、导航和侧栏。图片没复制全时，保留选区以便重试。

### [0.3.0][v030] · 2026-12-16

- 支持英文和简体中文。切换界面语言时保留选区和原文。插件、官网和离线试读分别在本机记住语言偏好。

### [0.2.0][v020] · 2026-12-16

- 跨段划选时保留 Markdown 标题层级、代码缩进和网页标明的代码语言。摘录片段时可用「补标题」带上所属章节。
- 改进对带标记的广告和文中推广的过滤。

### [0.1.0][first] · 2026-12-16

首版源码默认选中正文，可以手动增删内容、预览 Markdown，再按原文顺序复制图文。GitHub 从 0.2.0 开始提供正式发布的安装包。

[v042]: https://github.com/jiahengsg/chrome-reading-clipper/releases/tag/v0.4.2
[v041]: https://github.com/jiahengsg/chrome-reading-clipper/releases/tag/v0.4.1
[v040]: https://github.com/jiahengsg/chrome-reading-clipper/releases/tag/v0.4.0
[v030]: https://github.com/jiahengsg/chrome-reading-clipper/releases/tag/v0.3.0
[v020]: https://github.com/jiahengsg/chrome-reading-clipper/releases/tag/v0.2.0
[first]: https://github.com/jiahengsg/chrome-reading-clipper/tree/e8858c8c5330d61a1a2dad9dd8a97462c8976bdb
