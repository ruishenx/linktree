"""Verify the built pages, their relative URLs and the matching source snapshot."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit, unquote
import json
import gzip
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT/'dist'
if not (DIST/'index.html').is_file():
    DIST = DIST/'computer'

class Resources(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for key in ('src', 'href', 'data-url'):
            if not a.get(key) or a[key].startswith('#'):
                continue
            auto = (key == 'src' and tag in ('script','img','iframe') or
                    tag == 'link' and a.get('rel') in ('stylesheet','preload','modulepreload','icon'))
            self.refs.append((a[key],auto))

def size(p):
    return len(gzip.compress(p.read_bytes(),mtime=0))

nav = json.loads((ROOT/'src/build-nav.json').read_text(encoding='utf8'))
routes = [prefix+route for prefix in ('', '/en') for route in nav['sources']]
for route in routes:
    page = DIST/route.strip('/')/'index.html'
    parser = Resources()
    parser.feed(page.read_text(encoding='utf8'))
    assets = set()
    for mount in ('/computer/','/example/computer/'):
        for ending in ('','index.html'):
            base = 'https://example.invalid'+mount+route.lstrip('/')+ending
            for raw, automatic in parser.refs:
                u = urlsplit(urljoin(base,raw))
                if u.hostname != 'example.invalid': continue
                assert not raw.startswith('/') and u.path.startswith(mount), (route,raw)
                target = DIST/unquote(u.path[len(mount):])
                if target.is_dir(): target = target/'index.html'
                assert target.is_file(), (route,raw)
                if automatic: assets.add(target)
    assert size(page)+sum(map(size,assets)) <= 150*1024, route
current = DIST/nav['root'].strip('/')
assert list(current.glob('*.svg')) and list((DIST/'pagefind').glob('*.pf_meta'))
assert sum(size(current/'ui'/name) for name in ('lab.mjs','machine-core.mjs')) < 20*1024
with zipfile.ZipFile(current/'computer-systems-course.zip') as z:
    assert z.testzip() is None
    for name in z.namelist():
        assert z.read(name) == (ROOT/name.split('/',1)[1]).read_bytes(), name
print(f"{len(routes)} pages, two mount points, initial transfer budgets and source bytes verified.")
