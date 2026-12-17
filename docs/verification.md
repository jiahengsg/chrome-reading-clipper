# 摘读的取舍与测试记录

2026 年 12 月 16 日，用 macOS 上的 Google Chrome for Testing 157.0.8103.38 验证。这里只记录实际检查过的内容。网页会变，找到指定句子也不能证明整篇一字不漏。

## 0.4.2 的商店准备

常规 ZIP 的插件文件在 `extension/` 里，商店 ZIP 根目录可直接看到 `manifest.json`。运行 `python3 package.py`、`python3 package.py --check` 和 `python3 tests/check_packages.py` 核对两份压缩包、截图及图标。两个包使用相同的 13 个运行文件和一份许可证。权限仍为 activeTab、scripting、clipboardWrite 和 storage。

在 Chrome for Testing 中加载了原样解压的商店包，确认后台脚本成功启动。自动化环境未能触发工具栏按钮。为测试面板，另用一份仅在本机样文上自动注入同一组脚本的测试副本，正式包不含自动注入配置。实测拒绝或按 Esc 退出、同意前不显示选框、同意后保留原先划选的句子、再次打开不重复询问。商店截图也来自这个测试副本。

按[审核测试说明](../store/review.txt)在样文上选择导语、配图和代码，补标题、预览、切换语言后仍有 5 项。粘贴检查页收到两级标题、带缩进的 JavaScript、1 张内嵌图和 1 张 1,392 × 464 的 PNG。尚未验证商店安装、真实工具栏点击或商店审核结果。

## 0.4.1 的官网试读与安装包

官网试读、离线试读和扩展使用同一份选择、提取和复制代码。电脑上从段落扩大到章节和整篇，再缩回章节，边框和范围提示同步变化。试读面板点「选正文」只选中示例文章中的 6 块内容。按住 Shift 选择、拖选句子、补标题、切换语言后保留选区、按 Esc 退出和重新开始均已实测。

测试中，图片转成 PNG 有时需要约 6.7 秒。此前等图片处理完再请求写入，浏览器会拒绝。改为先请求写入并在 PNG 就绪后交给浏览器。人为延迟至 6.7 秒后复测，粘贴页收到了图注、一张内嵌图和一张 1,392 × 464 的 PNG。

在 Chrome 模拟的 390 像素宽触屏上，实测了轻点文字和图片、打开多选、预览、重新开始和中英文切换。没有用实体手机测试。

安装包只含 `extension/` 下的 12 个运行文件和根目录的 `LICENSE`。复查时对照 `git ls-files extension LICENSE` 与 `unzip -Z1 reading-clipper-0.4.1.zip` 的文件列表，再核对解压后各文件的内容。

## 0.4.0 的快速复制与多选

在 Chrome 测试实例里运行同一份面板脚本。打开试读文章时没有预选内容。鼠标移到图、图注、链接或代码上时，只有当前范围带边框。在段落上按 ↑ 可以扩大到文章，按 ↓ 可以回到段落。单击代码块后面板退出，粘贴得到带语言标记和缩进的 Python 代码。

在中英文试读文章中从导语扩大到整篇，单击复制到本地粘贴页。两次都保留了文章标题、4 个二级标题、Python 代码、表格和两张内嵌图，并附有一张 1,440 × 1,416 的拼合 PNG。另一次按住 Shift 点图，松开后点导语，粘贴页收到文字、一张内嵌图和一张 PNG。拖选半句话时只保留了划过的部分。

在 [16 个真实网页](../tests/samples.json) 上，用相同网页分别运行 0.3.0 和 0.4.0 的提取脚本。新版本从目标片段所在的元素出发，沿可选层级逐个检查，16 页都能从至少一层提取到指定片段。点「选正文」用到的自动识别逻辑仍命中 15 页。Hacker News 的目标片段在评论里，需要手动选择。这里测的是提取结果，未逐页实测鼠标和剪贴板。

本地检查覆盖单击、多选、层级切换、图文顺序、标题和广告过滤，也模拟图片复制不完整的情况，确认面板保留选区。没有在个人 Chrome 里验证安装或快捷键，没有向外部 AI 应用发送内容。

## 0.3.0 的语言和界面检查

本地检查共 32 项，包括语言判断、手动选择优先、切换后保留选区和预览，以及之前的正文、标题、代码、图片和广告过滤检查。默认语言判断用不同的语言代码测试，实际运行的 Chrome 界面为英文。

在 Chrome 测试实例里加载扩展，用临时扩展页面运行面板。英文面板下选中中文文章，切换后 30 项内容仍在，预览保持展开。重新打开另一篇文章时，面板和工具栏提示都使用上次选择的语言。检查扩展本地存储时，只有语言偏好。临时页面不随安装包分发。这次没有重新验证普通网页的快捷键唤起。

用中文面板复制英文样文、英文面板复制中文样文，在本地粘贴页检查。两次都保留了原文标题、4 个二级标题、Python 代码缩进和表格，收到 2 张 HTML 内嵌图和 1 张 1,440 × 1,416 的拼合 PNG。未向外部 AI 对话框提交内容。

在桌面和手机宽度下检查官网。选择图片、正文、代码并补标题，切换界面后 4 项仍在。官网示例的图片只有说明，点「只复制文字」时提示「已复制文字」。

## 0.2.0 的格式检查

在同一个网页上，分别运行 0.1.0 和 0.2.0 的提取脚本。16 个网页中，两个版本都自动选中了 15 个目标片段。Hacker News 的目标片段在评论里，需要手动选择。

其中 9 页的选区可以从标题开始，一直划到后面的代码块。用浏览器的 Range 设置相同边界，比较划选结果和整块复制的结果。旧版没有同时保留起始标题标记和末尾的完整代码块，新版 9 页都保留了。测试覆盖 MDN 的 HTTP 缓存、Python、PostgreSQL、GitHub、Hello 算法、Go、现代 JavaScript 教程、Rust 和 CSS-Tricks。其余 7 页没有满足这个条件的选区。

- [Rust 教程](https://doc.rust-lang.org/book/ch03-03-how-functions-work.html) 检出了 4 个标题和 16 个代码块。
- [CSS-Tricks](https://css-tricks.com/snippets/css/a-guide-to-flexbox/) 检出了 41 个标题、22 个代码块和 22 个图片引用。这里只验证了提取。图片复制仍有单次 12 张等限制。
- [web.dev](https://web.dev/learn/images/responsive-images) 和 [MDN 的 picture 文档](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/picture) 保留了小标题。没有把嵌入式编辑器当作普通代码块验证。

把新版试读文章的第三节从小标题划到 Python 代码末尾，点「补标题」，复制到本地粘贴检查页。只出现了文章标题和第三节标题，代码带有 Python 语言标记和原缩进。另一次复制全文，粘贴页收到 2 张 HTML 内嵌图和一张 1,440 × 1,416 的 PNG。

本地测试还覆盖了左右侧栏和带 sponsored-content 标记的文中推广。没有明确标记的广告仍可能进入选区。只选一部分表格时，优先保留选中的内容，表格布局可能丢失。划选边界落在链接内部时，可能只保留选中文字。下面的接收端记录来自 0.1.0，未重新验证外部 AI 应用。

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

## 0.1.0 的真实网页记录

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

1. 从项目源码中用 Chrome 打开 [smoke.html](../tests/smoke.html)，它用本地样本直接运行源码，无需安装任何工具。应该显示 56 项通过。
2. 打开 [try.html](../try.html)，把鼠标移到导语，按 ↑ 扩大到整篇文章并单击，等复制成功后在 [粘贴检查页](../tests/paste.html) 粘贴。应看到文字、2 张内嵌图和 1 张拼合 PNG。原文包含两个相对链接，实际字符数会随打开方式变化。
3. 验证真实插件时，按 README 安装。打开 Go 博客，按 ⌥⇧U，确认没有预选内容。按住 Shift 点一段文字，松开后再选图，点「预览」。先试图文，再试单独复制文字和图片。按 Esc 时面板和高亮应一起消失。
4. 本地试读文章里，试着从文中拖出半句话、反向点选标题和代码，再按「加载下一条评论」和「重新识别」。新评论应当可以单选。

0.1.0 在本机通过 HTTP 打开试读文章并运行已安装的插件，复制到本地检查页后得到 2,551 字符、2 张 HTML 内嵌图，以及一张 1,440 × 1,416 的 PNG。实测保留了 Python 缩进、表格和链接，未带入隐藏校验文字或评论。直接从磁盘打开免安装试读页时为 2,487 字符，链接保留页内位置，没有带上本地用户目录。
