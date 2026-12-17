# Reading Clipper

## Picking up the project

- Before starting work, read `.lead/STATUS.md` if it exists. Check `git status` and recent commits for newer work. In a fresh clone, start with [CHANGELOG.md](CHANGELOG.md) and [the verification notes](docs/verification.md).
- After a meaningful change, refresh the local handoff in `.lead/STATUS.md` if present. Keep it short and in Chinese. Record what changed, what was verified, what remains open, and which changes reached GitHub and the live site. Keep `.lead/` private.
- At each release, update both languages in [CHANGELOG.md](CHANGELOG.md). Record significant website-only updates separately so readers can tell when an extension update is needed.

## Website and packaging

Keep the website in sync with the extension in the same change.

- Whenever a user-facing feature changes, compare it with **Try a clip**, the homepage, FAQ, install instructions and both READMEs. Update affected English and Simplified Chinese text, examples and screenshots together.
- Keep selection, extraction, panel and clipboard behavior in `extension/`. The website supplies the sample article and layout. Never hand-edit generated `site/clipper.js`, `site/language.js`, `site/assets/icon.png` or `try.html`.
- Run `python3 package.py`, then `python3 package.py --check`. Check `tests/smoke.html` and try the changed behavior in the extension or offline demo and on the website. Test both languages, desktop and phone widths, and verify that only the sample article is clipped.
- Keep the installation ZIP limited to the files Chrome needs under `extension/` and the root `LICENSE`. Keep documentation, test pages and website files in the source repository.
- On authorized releases, verify the public demo and the ZIP linked by the website against the same build. Check the version in the downloaded manifest and compare the archive with the local ZIP. Report any mismatch.
