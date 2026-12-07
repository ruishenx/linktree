"""Run after the static build. Verify local URLs, source archive and transfer budgets."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import gzip
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT/'dist'


class Resources(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = set()
        self.auto = set()
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for key in ('src','href','data-url'):
            url = a.get(key,'')
            if not url.startswith('/') or url.startswith('//'):
                continue
            path = DIST/unquote(urlsplit(url).path).lstrip('/')
            self.urls.add(path)
            if (key == 'src' and tag in ('script','img','iframe')) or (tag=='link' and a.get('rel') in ('stylesheet','preload','modulepreload','icon')):
                self.auto.add(path)

def size(file):
    return len(gzip.compress(file.read_bytes(),mtime=0))

nav = json.loads((ROOT/'src/build-nav.json').read_text())
paths = [it['link'] for group in nav['sidebar'] for it in group['items']]
for url in paths:
    page = DIST/url.strip('/')/'index.html'
    r = Resources()
    r.feed(page.read_text())
    for path in r.urls:
        assert (path/'index.html').is_file() if path.is_dir() else path.is_file(), (url,path)
    cold = size(page) + sum(size(p) for p in r.auto if p.is_file())
    assert cold <= 150*1024, (url,cold)
    print(f'{url}: {cold} gzip bytes for initial HTML plus directly declared assets')
assets = DIST/nav['root'].lstrip('/')
experiment = sum(size(assets/'ui'/name) for name in ('lab.mjs','machine-core.mjs'))
assert experiment < 20*1024
print(f'On-demand CPU modules: {experiment} gzip bytes')
assert list(assets.glob('*.svg')) and any((DIST/'pagefind').glob('*.pf_meta'))
archive = assets/'computer-systems-m0-m1.zip'
with zipfile.ZipFile(archive) as z:
    for name in z.namelist():
        rel = name.split('/',1)[1]
        assert z.read(name)==(ROOT/rel).read_bytes(), rel
print('All internal links and source archive bytes verified.')
