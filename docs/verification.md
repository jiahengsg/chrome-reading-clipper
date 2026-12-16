# 摘读 0.1.0 的取舍与测试记录

2026 年 12 月 16 日，用 macOS 上的 Google Chrome for Testing 157.0.8103.38 验证。这里只记录实际检查过的内容。网页会变，找到指定句子也不能证明整篇一字不漏。

## 为什么同时提供三种复制方式

[MDN 的剪贴板说明](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/write) 解释了一个限制。复制的一份内容可以提供多种格式，接收端自行挑选。即便复制成功，目标应用也可能只取其中一种。第一版同时写入 Markdown 文字、带内嵌图片的 HTML 和一张 PNG。图片较多时，PNG 按原顺序拼接并标上序号。这样做会牺牲一部分分辨率，特别重要的图适合单独选择。

[ChatGPT 图片说明](https://help.openai.com/en/articles/8400551-chatgpt-image-inputs-faq) 和 [Claude 文件说明](https://support.claude.com/en/articles/8241126-upload-files-to-claude) 都提到粘贴图片。它们没有保证一次粘贴同时接收所有文字和图片。请先在输入框里确认正文和附件都出现，再发送。

| 接收端 | 实际检查 | 仍需确认 |
| --- | --- | --- |
| 本地 Chrome 粘贴页 | 一次粘贴收到纯文本、带图片的 HTML 和 PNG。两个单独复制按钮也分别收到预期的内容。 | 其他应用会选择哪种格式。 |
| ChatGPT 网页版 | 在未登录的空白输入框里粘贴自制的图文测试样本，确认出现测试文字。未提交对话。 | 图片是否能随文字作为有效附件，登录后的表现。 |
| Claude 网页版 | 专用测试浏览器进入了登录页面，没有进入编辑器。 | 所有实际粘贴行为。 |
| Codex 桌面端 | 电脑操作工具禁止控制该客户端，没有往已有对话或草稿中粘贴。 | 所有实际粘贴行为。 |

## 为什么直接在原网页上选择

[Obsidian Web Clipper](https://obsidian.md/clipper) 提供在页面上划重点和保留 Markdown 的思路。[Mozilla Readability](https://github.com/mozilla/readability) 可用于提取文章，官方示例中也有先复制页面再解析的做法。这个项目希望点击原文中的代码、评论或图片就能增删选区，所以用自己的小段脚本保留每段内容与原网页元素的对应关系。安装时没有第三方依赖。代价是正文识别要持续用不同页面验证，尤其是旧式排版和论坛。

## 真实网页

每页预先选了一小段文字，记录在 [samples.json](../tests/samples.json) 的 `needle` 字段。把相同的提取脚本放到 Chrome 的独立脚本环境，逐页检查该片段能否从正文或可手选内容中找到。11 页自动选中，剩下一页的句子在评论区，可手选。只在 Go 博客和本地文章上完整验证了图文复制与粘贴。

| 样本 | 检查结果 |
| --- | --- |
| [阮一峰 · Docker 入门教程](https://www.ruanyifeng.com/blog/2018/02/docker-tutorial.html) | 正文命中，末尾保留「完」，排除文章后的日期和版权区。 |
| [Paul Graham · Maker’s Schedule](https://www.paulgraham.com/makersschedule.html) | 标题、题记、正文共 3 块，约 6,693 字符，排除了装饰图。文章大部分仍是一个块，局部可拖选。 |
| [MDN · HTTP 缓存](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Guides/Caching) | 正文命中，自动选择从文章标题开始，排除了翻译提示和反馈区。 |
| [Python 控制流教程](https://docs.python.org/3/tutorial/controlflow.html) | 找到了目标句和 55 个代码块，保留缩进。 |
| [PostgreSQL 数值类型](https://www.postgresql.org/docs/current/datatype-numeric.html) | 正文命中。smallint 和 2 bytes 位于同一行，顶部新闻和底部反馈未选中。 |
| [Wikipedia · Normal distribution](https://en.wikipedia.org/wiki/Normal_distribution) | 正文命中，从页面提供的公式源文恢复了数学标记。没有逐个核对公式，也未精简参考文献。 |
| [Hacker News 讨论](https://news.ycombinator.com/item?id=8863) | 默认选主帖。识别 71 条带作者的可单选评论，目标句位于其中。 |
| [GitHub · Requests](https://github.com/psf/requests) | README 命中，含 4 个代码块。徽章也会被当作配图。 |
| [Hello 算法 · 归并排序](https://www.hello-algo.com/chapter_sorting/merge_sort/) | 正文命中，识别出 2 个 SVG 图示地址。未验证这两张图的文件复制。 |
| [Go Slices](https://go.dev/blog/slices-intro) | 已加载的插件复制后，本地粘贴页收到 11,298 字符、26 个代码块、5 个图片链接、5 张内嵌图和 1 张拼合 PNG。 |
| [现代 JavaScript 教程 · 事件委托](https://zh.javascript.info/event-delegation) | 正文命中，含 8 个代码块。 |
| [Mechanical Watch](https://ciechanow.ski/mechanical-watch/) | 开篇文字命中。交互式时钟用画布绘制，不会作为图片复制。 |

## 如何复查

1. 用 Chrome 打开 [smoke.html](../tests/smoke.html)，它用本地样本直接运行源码，无需安装任何工具。应该显示 12 项通过。
2. 打开 [try.html](../try.html)，点「复制图文」，等复制成功后在 [粘贴检查页](../tests/paste.html) 粘贴。应看到文字、2 张内嵌图和 1 张拼合 PNG。原文包含两个相对链接，实际字符数会随打开方式变化。
3. 验证真实插件时，按 README 安装。打开 Go 博客，按 ⌥⇧U，检查绿色选区和预览。先试图文，再试单独复制文字和图片。按 Esc 时面板和高亮应一起消失。
4. 本地试读文章里，试着从文中拖出半句话、反向点选标题和代码，再按「加载下一条评论」和「重新识别」。新评论应当可以单选。

在本机通过 HTTP 打开试读文章并运行已安装的插件，复制到本地检查页后得到 2,551 字符、2 张 HTML 内嵌图，以及一张 1,440 × 1,416 的 PNG。实测保留了 Python 缩进、表格和链接，未带入隐藏校验文字或评论。直接从磁盘打开免安装试读页时为 2,487 字符，链接保留页内位置，没有带上本地用户目录。
