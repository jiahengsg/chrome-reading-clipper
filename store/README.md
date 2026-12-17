# Reading Clipper · Chrome Web Store

The intended first release is **Free** and **Unlisted**. Anyone with the store link can install it and forward the link. Keep the link off the public homepage unless the publisher chooses wider distribution.

## Package and listing

Run `python3 package.py` followed by `python3 package.py --check` and `python3 tests/check_packages.py` at the repository root. Upload **only** the archive ending in `-store.zip`. Its root contains `manifest.json`, the extension’s other runtime files and the license. The ZIP on the website has a separate `extension/` folder for manual installations.

| Dashboard field | Value |
| --- | --- |
| Names and short summaries | Read from [English](../extension/_locales/en/messages.json) and [Simplified Chinese](../extension/_locales/zh_CN/messages.json) in the package |
| English, default | [Description](description.en.txt) and [three screenshots](screenshots/en/) in numeric order |
| Simplified Chinese | [Description](description.zh-CN.txt) and [three screenshots](screenshots/zh-CN/) in numeric order |
| Category | Workflow & Planning |
| Icon | [128 × 128 PNG](icon.png) with a 96 × 96 mark |
| Promotional images, shared between languages | [Small](small.png) and [marquee](marquee.png) |
| Homepage | https://reading-clipper.pages.dev/ |
| Support | https://github.com/jiahengsg/chrome-reading-clipper/issues |
| Privacy policy | https://reading-clipper.pages.dev/privacy/ |
| Distribution | Free, Unlisted, all supported regions |
| Test instructions | [Copy this text](review.txt). No credentials or special hardware are needed. |

The optional YouTube field can remain empty. The homepage hosts the demo video. The [artwork source](artwork.html) uses the project’s own landscape. The [English](https://reading-clipper.pages.dev/sample/) and [Chinese](https://reading-clipper.pages.dev/sample/zh/) sample articles contain no scripts. Use these for screenshots and installation tests. The interactive homepage demo has its own panel.

## Privacy practices

### Single purpose

Reading Clipper lets users select text, links, code and images from the current page and copy the selection to their clipboard in page order.

### Permission justifications

| Permission | Text for the reviewer |
| --- | --- |
| activeTab | Grants temporary access to the active tab when the user invokes the extension from the toolbar or shortcut. Reading Clipper uses that tab to find the article and the content the user chooses. |
| scripting | Injects the packaged consent notice, selection panel, extractor and clipboard code into the current tab on demand. No scripts run persistently across websites. |
| clipboardWrite | Writes user-selected Markdown, HTML and PNG data to the system clipboard when the user clicks an outlined item or a copy button. The extension does not read the clipboard. |
| storage | Stores only the user’s language selection and consent flag in chrome.storage.local. Clips and browsing history are never saved by the extension. |

**Remote code** — No. All executable code is packaged. When a loaded image cannot be reused, the browser may retry its HTTPS address as an image, without a referrer. The extension does not fetch code to run.

### Data usage

Review these proposed disclosures against the actual field definitions when the dashboard opens. The extension handles data locally even though the developer operates no collection server.

- **Website content** covers the text, code, links, images and selections used for clipping.
- **Web history** covers the current page address and resource URLs if the field includes individual page URLs. These resolve links, support site-specific extraction and locate images. There is no history API access or record of past visits.
- **User activity** covers pointer moves, clicks, drags and selection keys while the panel is open. These control the outline and the selection. The extension does not log or transmit interaction events.
- If the form asks about IP addresses or other identifiers, disclose the original image host’s receipt of network information as described in the policy. The extension does not look up a user’s location or identity. It does not request credentials, payment, health or demographic information. Arbitrary pages and URLs may still contain sensitive text.

The developer does not sell user data, use or transfer it for unrelated purposes, or use it for lending or credit assessment. The publisher should review each certification and the actual policy before attesting. Keep publisher identity, verification and billing details out of this repository.

## Before submission

1. Verify that the developer account, public publisher name and contact email belong to the intended publisher. The publisher chooses their trader status and completes the applicable verification.
2. In the [Developer Dashboard](https://chrome.google.com/webstore/devconsole), create the item once. Upload future builds to that same item with a higher manifest version.
3. Check both language previews, privacy entries, sample links and **Unlisted** again. Save the draft. Submit for review only when authorized. Use deferred publishing if the publisher wants to check the listing after approval.
4. After publication, test the actual listing link and installation with a separate browser profile before sharing.

Google’s guidance covers [packaging](https://developer.chrome.com/docs/webstore/prepare), [graphics](https://developer.chrome.com/docs/webstore/images), [privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy), [local processing and consent](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq) and [visibility](https://developer.chrome.com/docs/webstore/cws-dashboard-distribution).
