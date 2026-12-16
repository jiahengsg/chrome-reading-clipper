# Reading Clipper · 摘读

English · [简体中文](README.zh-CN.md) · [Live demo](https://reading-clipper.pages.dev/#demo) · [Download ZIP](https://github.com/jiahengsg/chrome-reading-clipper/releases/latest/download/reading-clipper.zip)

Reading Clipper is a Chrome extension for copying web articles into AI chats or notes. Take the whole article or pick a few sentences, a code block and a diagram. Preview the Markdown and paste your picks in their original order.

Free and open source under the [MIT license](LICENSE). The extension panel is currently in Simplified Chinese.

![A Chinese article about spinning wheels with selected paragraphs and a diagram outlined in green beside the Reading Clipper panel](docs/clipper.png)

## Try it without installing

[Try the interactive sample](https://reading-clipper.pages.dev/#demo) on a phone or computer. Select an image, paragraph or code block, then click **Add title** to include the article title.

To try the full panel, unzip the download and double-click [try.html](try.html) in the top-level folder to open it in Chrome. The GitHub link shows the source code. The local file runs the clipper on a sample article in Chinese.

1. Click **清空** (Clear). Click the first diagram, then drag across a sentence above it.
2. Open **预览** (Preview). The sentence comes first, even though you picked the diagram first.
3. Click **复制图文** (Copy text and images). Wait for copying to finish before switching tabs. Open [tests/paste.html](tests/paste.html) locally and press **⌘V** or **Ctrl+V** to check what you copied.

## Install in Chrome

Extract the ZIP to a permanent location. Chrome loads the files directly from that folder, with no build step.

1. Enter `chrome://extensions/` in the address bar.
2. Turn on **Developer mode** and click **Load unpacked**.
3. Choose the [extension](extension/) folder containing `manifest.json`. Leave Developer mode on.
4. Pin **摘读 · Reading Clipper** from the Extensions menu. Open a web article and click the toolbar icon.

Use **Option+Shift+U** on macOS or **Alt+Shift+U** on Windows and Linux to toggle the panel. Press **Esc** to exit. Change the shortcut at `chrome://extensions/shortcuts`.

**Updating an unpacked installation** — Replace the contents of your existing extension folder with the new version. Click Reload on the extension card at `chrome://extensions/`, then refresh the article.

## Choose what to keep

If you highlight text before opening the panel, Reading Clipper starts with that selection. Otherwise it selects the main article.

- Click a paragraph, code block or image to add or remove it. Green marks whole blocks. Drag over a sentence to replace a selected paragraph with just that excerpt, highlighted in yellow.
- Drag across headings, paragraphs and code to keep the selected text in Markdown. Heading levels, code fences and indentation survive the selection. An explicit language tag such as `language-python` is retained.
- Click **补标题** (Add headings) to include the headings leading to each selected passage in the main article. You can remove them individually.
- Use **选正文** (Select article) to start over with the main text. Use **重新识别** (Rescan) after more paragraphs or comments load.
- Open **预览** to review links, tables and code in Markdown. Click **×** beside an entry to remove it.

## Paste text and images

The receiving app chooses which clipboard formats to use. **Check the text and attachments before sending.**

| Button | What goes on the clipboard |
| --- | --- |
| 复制图文 · Copy text and images | Markdown as plain text, HTML with embedded images and one PNG. Multiple images stack vertically in page order in the PNG. |
| 文字和图片链接 · Copy text and image links | Markdown with available image URLs. Embedded images may have only a description. |
| 只复制图片 · Copy images only | One PNG containing the selected images. |

If only text appears, click **只复制图片** and paste again. If only the image appears, use **文字和图片链接** to add the text. With no images selected, the main button reads **复制文字** (Copy text).

Reading Clipper tries to copy up to 12 images in page order. Time and pixel limits can reduce that number. Try smaller batches if images are missing. Large images may shrink, so copy detailed diagrams individually.

If a site blocks image access, try right-clicking the original image to copy it. Use HTTPS when possible. Plain HTTP pages may only support text.

## Permissions and privacy

- `activeTab` and `scripting` let the extension read the current tab and show the panel when you click the icon or use the shortcut.
- `clipboardWrite` lets it write your selection. It never reads your clipboard.

Reading Clipper processes selections in memory on the page. It never uploads the article or sends a message. When copying images, it tries loaded images first. Chrome may request an image again from its original URL. Check the preview for private links or access tokens before sharing.

## Contributing

Start with [article extraction](extension/extract/extract.js), [selection and preview](extension/panel.js) or [clipboard handling](extension/copy.js). After editing, reload the extension at `chrome://extensions/` and refresh the article.

Open [tests/smoke.html](tests/smoke.html) in Chrome for 25 local checks. See the [verification notes in Chinese](docs/verification.md) for sample pages and paste results. Run `python3 package.py` from the repository root to refresh the demo, sync the site’s copy script and icon, and build a local ZIP.

To preview the website, run this from the repository root.

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory site
```

Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/). The site opens in English and offers a Simplified Chinese option.

## Credits and license

The project is released under [MIT](LICENSE). The site uses [Newsreader](https://github.com/productiontype/Newsreader), distributed under the [SIL Open Font License](site/assets/OFL.txt). The kingfisher and mountain illustrations were generated with OpenAI image generation for this project. Short excerpts in [the test samples](tests/samples.json) belong to their respective authors and are included for matching against the linked pages.
