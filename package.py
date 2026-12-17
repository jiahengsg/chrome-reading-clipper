"""Build the offline demo, sync website helpers and package a local ZIP."""
import json
from pathlib import Path
from shutil import copyfile
from zipfile import ZipFile, ZIP_DEFLATED

project = Path(__file__).resolve().parent
extension = project / 'extension'
site = project / 'site'
manifest = json.loads((extension / 'manifest.json').read_text())


def sample(filename, lang, toggle):
    page = (project / 'tests' / filename).read_text()
    title = page.split('<title>')[1].split('</title>')[0]
    style = page.split('<style>')[1].split('</style>')[0]
    body = page.split('<body>')[1].split('</body>')[0]
    body = body.replace('</nav>', f'<button id="try" type="button">{toggle}</button></nav>')
    return (f'<template id="{lang}" data-title="{title}"><style>{style}</style>'
            f'{body}</template>')


scripts = ['extract/extract.js', 'copy.js', 'panel.js']
bundle = '\n'.join((extension / name).read_text() for name in scripts)
language = (extension / 'language.js').read_text()
assert '</script' not in (language + bundle).lower()
demo = '''<!doctype html>
<html data-demo>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Reading Clipper</title>
</head>
<body>
''' + sample('demo.en.html', 'en', 'Toggle clipper') + '\n' + sample('demo.html', 'zh-CN', '开关摘读') + '''
<script>
''' + language + '''
const article = document.getElementById(ReadingLanguage.current);
document.documentElement.lang = ReadingLanguage.current;
document.title = article.dataset.title;
document.body.append(document.importNode(article.content, true));
</script>
<style>
  @media(min-width:1050px) and (max-width:1450px) {
    html:has([data-reading-clipper]:not([data-left])) body { padding-right: 370px }
    html:has([data-reading-clipper][data-left]) body { padding-left: 370px }
  }
  @media(max-width:720px) { nav a:not(.brand) { display:none } }
  #try { background:var(--teal); color:white; padding:.2em 1em }
</style>
<script>
function toggleClipper() {
''' + bundle + '''
}
// Keep the sample article and any highlighted passage intact when switching.
function localizeControls() {
  const template = document.getElementById(ReadingLanguage.current);
  const nav = template.content.querySelector('nav').cloneNode(true);
  nav.lang = ReadingLanguage.current;
  document.querySelector('nav').replaceWith(nav);
  nav.querySelector('#try').addEventListener('click', toggleClipper);
  const load = document.getElementById('load');
  load.lang = ReadingLanguage.current;
  load.textContent = load.disabled
    ? (load.lang === 'en' ? 'All comments loaded' : '已加载全部评论')
    : template.content.querySelector('#load').textContent;
}
localizeControls();
window.addEventListener('reading-clipper-language', localizeControls);
document.getElementById('load').addEventListener('click', localizeControls);
toggleClipper();
</script>
</body>
</html>
'''
(project / 'try.html').write_text(demo)
for name in ('language.js', 'copy.js'):
    copyfile(extension / name, site / name)
copyfile(extension / 'icons/128.png', site / 'assets/icon.png')

archive = project / ('reading-clipper-' + manifest['version'] + '.zip')
with ZipFile(archive, 'w', compression=ZIP_DEFLATED) as z:
    for file in sorted(extension.rglob('*')):
        if file.is_file() and file.suffix in ('.png', '.js', '.json'):
            z.write(file, file.relative_to(project))
    for name in ('try.html', 'README.md', 'README.zh-CN.md', 'LICENSE',
                 'docs/clipper.png', 'docs/clipper-en.png', 'docs/quick-copy.png',
                 'docs/quick-copy-en.png', 'docs/verification.md',
                 'site/index.html', 'site/style.css', 'site/demo.js', 'site/copy.js',
                 'site/language.js', 'site/assets/icon.png', 'site/assets/kingfisher.webp',
                 'site/assets/mountains.webp', 'site/assets/newsreader.woff2',
                 'site/assets/newsreader-italic.woff2', 'site/assets/OFL.txt',
                 'tests/paste.html', 'tests/smoke.html', 'tests/demo.html',
                 'tests/demo.en.html', 'tests/samples.json', 'package.py'):
        z.write(project / name, name)
print(archive.name, archive.stat().st_size, 'bytes')
