#!/usr/bin/env python3
"""Create a small, explicitly allowlisted loadable Chrome extension ZIP."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import hashlib
import json

root = Path(__file__).resolve().parent.parent
manifest = json.loads((root / 'manifest.json').read_text(encoding='utf-8'))
version = manifest['version']
out = root / 'dist' / ('purefeed-' + version + '-extension.zip')
files = ['manifest.json', 'content/defaults.js', 'content/parser.js', 'content/common.js',
         'content/worker-core.js', 'content/worker-bridge.js', 'content/translation.js',
         'content/filters.js', 'content/ui.js', 'content/reader.js', 'content/content.js',
         'background/service-worker.js', 'content/thread-worker.js', 'content/zen.css',
         'popup/popup.html', 'popup/popup.css', 'popup/popup.js', 'popup/settings.js',
         'popup/i18n.js', 'options/options.html', 'options/options.css', 'LICENSE.md']
for folder in ['_locales', 'icons']:
    files.extend(str(p.relative_to(root)) for p in (root / folder).rglob('*') if p.is_file())
# Fail early if a manifest reference would be absent from the packaged runtime.
required = {'manifest.json', manifest['background']['service_worker'], manifest['action']['default_popup'], manifest['options_ui']['page']}
required.update(manifest.get('icons', {}).values())
required.update(manifest['action'].get('default_icon', {}).values())
for content in manifest.get('content_scripts', []):
    required.update(content.get('js', [])); required.update(content.get('css', []))
for resource in manifest.get('web_accessible_resources', []):
    required.update(resource.get('resources', []))
missing = required.difference(files)
if missing:
    raise SystemExit('Manifest resources missing from build allowlist: ' + ', '.join(sorted(missing)))
out.parent.mkdir(exist_ok=True)
# Fixed metadata makes the ZIP byte-for-byte reproducible across builds.
fixed_time = (2026, 1, 1, 12, 0, 0)
with ZipFile(out, 'w', ZIP_DEFLATED, compresslevel=9) as z:
    for name in sorted(files):
        info = ZipInfo(name, date_time=fixed_time)
        info.compress_type = ZIP_DEFLATED
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        z.writestr(info, (root / name).read_bytes())
with ZipFile(out) as check:
    if check.testzip() is not None or not required.issubset(check.namelist()):
        raise SystemExit('Package integrity check failed')
digest = hashlib.sha256(out.read_bytes()).hexdigest()
edge_out = out.with_name(f'purefeed-{version}-edge-extension.zip')
edge_out.write_bytes(out.read_bytes())
(out.parent / 'SHA256SUMS').write_text(
    f'{digest}  {out.name}\n{digest}  {edge_out.name}\n', encoding='utf-8'
)
print(out)
print(edge_out)
