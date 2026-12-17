"""Run after package.py to check both downloads and the store graphics."""
import json
import struct
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
extension = root / 'extension'
manifest = json.loads((extension / 'manifest.json').read_text())
base = f"reading-clipper-{manifest['version']}"
runtime = [p for p in extension.rglob('*') if p.suffix in {'.js', '.json', '.png'}]
assert not manifest.get('content_scripts') and not manifest.get('host_permissions')
assert manifest['manifest_version'] == 3
for suffix, prefix in [('', 'extension/'), ('-store', '')]:
    with ZipFile(root / (base + suffix + '.zip')) as archive:
        expected = {prefix + file.relative_to(extension).as_posix(): file for file in runtime}
        expected['LICENSE'] = root / 'LICENSE'
        assert sorted(archive.namelist()) == sorted(expected), archive.filename
        for name, file in expected.items():
            assert archive.read(name) == file.read_bytes(), name
        print(Path(archive.filename).name, len(expected), 'files match')

store = root / 'store'
def check_png(file, width, height, color):
    buf = file.read_bytes()[:26]
    assert buf[:8] == b'\x89PNG\r\n\x1a\n'
    assert struct.unpack('>IIBB', buf[16:26]) == (width, height, 8, color), file

check_png(store / 'icon.png', 128, 128, 6)
check_png(store / 'small.png', 440, 280, 2)
check_png(store / 'marquee.png', 1400, 560, 2)
for tag in ('en', 'zh-CN'):
    locale = extension / '_locales' / tag.replace('-', '_') / 'messages.json'
    messages = json.loads(locale.read_text())
    assert 0 < len(messages['description']['message']) <= 132
    assert (store / f'description.{tag}.txt').read_text().strip()
    shots = list((store / 'screenshots' / tag).glob('*.png'))
    assert 1 <= len(shots) <= 5
    for shot in shots:
        check_png(shot, 1280, 800, 2)
    print(tag, len(shots), 'screenshots and listing files OK')
