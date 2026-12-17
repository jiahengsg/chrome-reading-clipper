"""Build the offline demo, sync the website and package a local ZIP."""
import argparse
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true', help='report stale files without writing')
args = parser.parse_args()

project = Path(__file__).resolve().parent
extension = project / 'extension'
site = project / 'site'
manifest = json.loads((extension / 'manifest.json').read_text())
version = manifest['version']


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
clipper = 'function toggleClipper() {\n' + bundle + '\n}\n'
language = (extension / 'language.js').read_bytes().decode()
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
''' + clipper + '''// Keep the sample article and any highlighted passage intact when switching.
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
index = (site / 'index.html').read_bytes().decode()
index = re.sub(r'\?v=\d+(?:\.\d+)*', f'?v={version}', index)
index = re.sub(r'<span data-version>v\d+(?:\.\d+)*</span>',
               f'<span data-version>v{version}</span>', index)
if (f'<span data-version>v{version}</span>' not in index or
        any(f'"{asset}?v={version}"' not in index
            for asset in ('style.css', 'language.js', 'clipper.js', 'demo.js'))):
    parser.error('Check the download version and versioned assets in site/index.html.')
outputs = {
    project / 'try.html': demo.encode(),
    site / 'clipper.js': clipper.encode(),
    site / 'language.js': language.encode(),
    site / 'assets/icon.png': (extension / 'icons/128.png').read_bytes(),
    site / 'index.html': index.encode(),
}
stale = [path for path, data in outputs.items() if not path.exists() or path.read_bytes() != data]
runtime = ['manifest.json', manifest['background']['service_worker'], 'language.js', 'consent.js', *scripts,
           '_locales/en/messages.json', '_locales/zh_CN/messages.json',
           *manifest['icons'].values()]
for name in runtime:
    if not (extension / name).is_file():
        parser.error(f'Missing extension file: {name}')
if args.check:
    if stale:
        paths = '\n'.join(str(path.relative_to(project)) for path in stale)
        parser.exit(1, f'Out of date:\n{paths}\nRun python3 package.py to refresh these files.\n')
    parser.exit()

for path in stale:
    path.write_bytes(outputs[path])

# Only distribute files the extension uses, plus its MIT license.
# The Web Store requires manifest.json at the root. Local installations
# still use the extension/ folder so existing update instructions work.
for suffix, prefix in [('', 'extension/'), ('-store', '')]:
    archive = project / f'reading-clipper-{version}{suffix}.zip'
    with ZipFile(archive, 'w', compression=ZIP_DEFLATED) as z:
        for name in sorted(runtime):
            z.write(extension / name, prefix + name)
        z.write(project / 'LICENSE', 'LICENSE')
    print(archive.name, archive.stat().st_size, 'bytes')
