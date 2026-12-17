# Reading Clipper

English · [Simplified Chinese](README.zh-CN.md) · [Live demo](https://reading-clipper.pages.dev/#demo) · [Download ZIP](https://github.com/jiahengsg/chrome-reading-clipper/releases/latest/download/reading-clipper.zip) · [Changelog](CHANGELOG.md#english)

Reading Clipper is a Chrome extension for copying web content into AI chats or notes. Copy a passage in one click, or collect sentences, code and diagrams from across the page and preview them in Markdown in their original order.

Free and open source under the [MIT license](LICENSE).

![Only the paragraph under the pointer is outlined, with the quick copy toolbar at the top right](docs/quick-copy-en.png)

## Language

If your browser's interface is in Simplified Chinese, Reading Clipper opens in Simplified Chinese by default. For all other browser languages, it opens in English.

Click the globe at the top of the panel or website to switch languages. The website, offline demo and extension each save your preference on this device. Switching the interface language leaves the original text you selected unchanged.

## Try it without installing

[Watch the 19-second demo](https://reading-clipper.pages.dev/#film) to see how to select a whole article and paste it into ChatGPT.

[Try Reading Clipper online](https://reading-clipper.pages.dev/#demo). The demo uses the extension’s panel and the same code for selecting and copying content. You can only select content within the sample article.

On a computer, hover over the last paragraph. Press **↑** once to include the whole section and again to include the entire article. Press **↓** to shrink the selection. Click to copy. After a successful copy, the panel closes. Click **Try again** to reopen it.

To collect several passages, click **Select multiple** or hold **Shift** while clicking the first passage, then release **Shift** and click the rest. On a phone, tap a passage to copy it or tap **Select multiple** to pick several.

For the offline sample and paste test, [download the source code](https://github.com/jiahengsg/chrome-reading-clipper/archive/refs/heads/main.zip), unzip it and open [try.html](try.html) in Chrome. Both languages share this one file in the top-level folder. On first use, your browser's interface language determines the language of both the sample article and the panel. After switching the panel language, reload the demo to read the sample in that language.

1. Hold **Shift** and click the first diagram. Release **Shift**, then drag across a sentence above the diagram.
2. Click **Preview**. The sentence comes first, even though you picked the diagram first.
3. Click **Copy text & images** and wait for copying to finish before switching tabs. Open the bilingual [tests/paste.html](tests/paste.html) locally and press **⌘V** or **Ctrl+V** to check what you copied.

## Install in Chrome

[Download the ZIP](https://github.com/jiahengsg/chrome-reading-clipper/releases/latest/download/reading-clipper.zip) and extract it to a permanent location. The install ZIP contains only the `extension` folder and the MIT license. Chrome loads the files directly from that folder, with no build step.

1. Enter `chrome://extensions/` in the address bar.
2. Turn on **Developer mode** and click **Load unpacked**.
3. Inside the extracted folder, choose the [extension](extension/) folder that contains `manifest.json`. Leave Developer mode on.
4. Open Chrome's **Extensions** menu and pin Reading Clipper. Open the [sample article](https://reading-clipper.pages.dev/sample/) and click the Reading Clipper icon. On first use, review the [privacy policy](https://reading-clipper.pages.dev/privacy/) and choose **Agree and start** to enable clipping. **Not now** closes the panel without reading the article.

Chrome uses its own interface language for the extension name and description on the Extensions page, regardless of your panel language.

The default shortcut is **Option+Shift+U** on macOS or **Alt+Shift+U** on Windows and Linux. If nothing happens, click the toolbar icon to open Reading Clipper. Check or assign a shortcut at `chrome://extensions/shortcuts`. Press **Esc** to exit.

**To update**, extract the latest ZIP and replace the contents of the original `extension` folder with the contents of the new one. Click **Reload** on the extension card at `chrome://extensions/`, then refresh the article.

## Choose what to keep

**Quick copy.** Reading Clipper opens with a small floating toolbar and nothing selected by default. Hover over a passage, code block or image. A separate outline shows what a click would copy. Press **↑** to expand the outline one level or **↓** to shrink it. Click to copy and exit automatically. If the area includes images, Reading Clipper tries to copy them with the text.

**Multiple selections.** Hold **Shift** and click the first item, then release **Shift**. You can also click **Select multiple** before you start. Both open the full panel. Dragging across text or opening Reading Clipper with text already highlighted also opens the full panel with that text selected.

- Click items on the page to add or remove them. Green marks whole blocks. Drag over a sentence to replace a selected paragraph with just that excerpt, highlighted in yellow.
- Drag across headings, paragraphs and code to keep the selected text in Markdown. Heading levels, code fences and indentation survive the selection. An explicit language tag such as `language-python` is retained.
- Click **Add headings** to include the headings leading to each selected passage in the main article. You can remove them individually.
- Click **Select article** to automatically select the main text. Use **Rescan** after more paragraphs or comments load.
- Open **Preview** to review links, tables and code in Markdown. Click **×** beside an entry to remove it.
- Click **Clear** to remove all selections and return to quick copy.

<details>
<summary>See the preview for multiple selections</summary>

![Selected passages and a diagram beside the Reading Clipper panel in English](docs/clipper-en.png)

</details>

## Paste text and images

The receiving app chooses which clipboard formats to use. **Check the text and attachments before sending.**

| Button | What goes on the clipboard |
| --- | --- |
| Copy text & images | Markdown as plain text, HTML with embedded images and one PNG. Multiple images stack vertically in page order in the PNG. |
| Text & image links | Markdown with available image URLs. Embedded images may have only a description. |
| Images only | One PNG containing the selected images. |

If an image fails to copy, the panel keeps your selection for a retry. If anything is missing after a successful one-click copy, reopen Reading Clipper and use **Select multiple** to pick the content again. If only text appears, click **Images only** and paste again. If only the image appears, use **Text & image links** to add the text. With no images selected, the main button reads **Copy text**.

Reading Clipper tries to copy up to 12 images in page order. Time and pixel limits can reduce that number. Try smaller batches if images are missing. Large images may shrink, so copy detailed diagrams individually.

If a site blocks image access, try right-clicking the original image to copy it. Use HTTPS when possible. Plain HTTP pages may only support text.

## Permissions and privacy

- `activeTab` and `scripting` let the extension read the current tab and show the panel when you click the icon or use the shortcut.
- `clipboardWrite` lets it write your selection. It never reads your clipboard.
- `storage` remembers your language and clipping consent on this device.

Reading Clipper processes selections in memory on the page. It never uploads the article or sends a message. When copying images, it tries loaded images first. Chrome may request an image again from its original HTTPS URL. The image server can see the request, including the image URL and your IP address. Check the preview for private links or access tokens before sharing.

## Contributing

Start with [article extraction](extension/extract/extract.js), [selection and preview](extension/panel.js) or [clipboard handling](extension/copy.js). After editing, reload the extension at `chrome://extensions/` and refresh the article.

Open [tests/smoke.html](tests/smoke.html) in Chrome to run the local checks. See the [verification notes in Chinese](docs/verification.md) for sample pages and paste results.

Run `python3 package.py` from the repository root to refresh the offline demo, sync the website’s clipper script, language script, icon and version numbers, and build two ZIPs. Use the regular ZIP for local installation. The `-store.zip` with `manifest.json` at the root is for the [Chrome Web Store submission](store/README.md) only. Run `python3 package.py --check` to list outdated files without writing anything. It exits with a nonzero status if any files need updating.

To preview the website, run this from the repository root.

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory site
```

Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/).

## Credits and license

The project is released under [MIT](LICENSE). The site uses [Newsreader](https://github.com/productiontype/Newsreader), distributed under the [SIL Open Font License](site/assets/OFL.txt). The kingfisher and mountain illustrations were generated with OpenAI image generation for this project. Short excerpts in [the test samples](tests/samples.json) belong to their respective authors and are included for matching against the linked pages.
