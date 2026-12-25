"""Build the self-contained page from the original templates and local assets."""

import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'src'
TARGET = ROOT / 'docs' / 'index.html'
MODULES = ('modes', 'engine', 'art', 'type', 'actors', 'menu', 'portalart', 'world', 'app')


def read(name):
    return (SOURCE / name).read_text(encoding='utf-8')


def build():
    tracks = [
        base64.b64encode((ROOT / 'audio' / f'song{i}.mp3').read_bytes()).decode('ascii')
        for i in range(6)
    ]
    code = '\n'.join(read(name + '.js') for name in MODULES)
    activity = read('page.html').replace('/*MAIN*/', code.replace('/*TRACKS*/', repr(tracks)))
    # Protect the outer script tag when nesting the activity document.
    document = json.dumps(activity, ensure_ascii=False).replace('<', r'\u003c')
    script = read('atlas.js').replace('/*GAME*/', document)
    site = read('atlas.html').replace('/*DATA*/', read('data.js')).replace('/*ATLAS*/', script)
    TARGET.parent.mkdir(exist_ok=True)
    TARGET.write_bytes(site.encode('utf-8'))


if __name__ == '__main__':
    build()
