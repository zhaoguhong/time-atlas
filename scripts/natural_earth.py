"""Read a pinned GeoJSON input from the atlas' Natural Earth snapshot."""

import hashlib
import json
import subprocess
from pathlib import Path


def features(filename):
    locks = json.loads(Path('data/sources.lock.json').read_text())['sources']
    source = next(item for item in locks if item['filename'] == filename)
    cache = Path('data/raw') / filename
    if cache.exists():
        raw = cache.read_bytes()
    else:
        raw = subprocess.check_output(
            [
                'curl', '--fail', '--silent', '--show-error', '--location',
                '--max-time', '90', '--retry', '3', source['url'],
            ]
        )
    if hashlib.sha256(raw).hexdigest() != source['sha256']:
        raise ValueError(f'Unexpected Natural Earth source: {cache}')
    if not cache.exists():
        cache.parent.mkdir(parents=True, exist_ok=True)
        cache.write_bytes(raw)
    return json.loads(raw)['features']
