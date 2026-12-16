"""Build the single-file playground and a local distribution using only Python."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
from shutil import copyfile

project = Path(__file__).resolve().parent
extension = project / 'extension'
manifest = json.loads((extension / 'manifest.json').read_text())
scripts = [extension / name for name in ('extract/extract.js', 'copy.js', 'panel.js')]
article = (project / 'tests/demo.html').read_text()
article = article.replace('</nav>', '<button id="try" type="button">开关摘读</button></nav>')
article = article.replace('  </style>', '''
    @media(min-width:1050px) and (max-width:1450px) {
      html:has([data-reading-clipper]:not([data-left])) body { padding-right: 360px }
      html:has([data-reading-clipper][data-left]) body { padding-left: 360px }
    }
    @media(max-width:640px) { nav a:not(.brand) { display:none } }
    #try { background:var(--teal); color:white; padding:.2em 1em }
    </style>''')
bundle = '\n'.join(script.read_text() for script in scripts)
assert '</script' not in bundle.lower()
script = '''<script>
function toggleClipper() {
''' + bundle + '''
}
document.getElementById('try').addEventListener('click', toggleClipper);
toggleClipper();
</script>'''
demo = project / 'try.html'
demo.write_text(article.replace('</body>',script + '\n</body>'))
# The standalone site uses the same clipboard implementation and icon.
site = project / 'site'
copyfile(extension / 'copy.js', site / 'copy.js')
copyfile(extension / 'icons/128.png', site / 'assets/icon.png')

archive = project / ('reading-clipper-' + manifest['version'] + '.zip')
with ZipFile(archive, 'w', compression=ZIP_DEFLATED) as z:
    for file in sorted(extension.rglob('*')):
        if file.is_file() and file.suffix in ('.png','.js','.json'):
            z.write(file, file.relative_to(project))
    for name in ('try.html', 'README.md', 'README.zh-CN.md', 'LICENSE', 'docs/clipper.png',
                 'site/index.html', 'site/style.css', 'site/demo.js', 'site/copy.js',
                 'site/assets/icon.png', 'site/assets/kingfisher.webp', 'site/assets/mountains.webp',
                 'site/assets/newsreader.woff2', 'site/assets/newsreader-italic.woff2',
                 'site/assets/OFL.txt', 'tests/paste.html', 'tests/smoke.html',
                 'tests/demo.html', 'tests/samples.json', 'docs/verification.md', 'package.py'):
        z.write(project / name, name)
print(archive.name, archive.stat().st_size, 'bytes')
