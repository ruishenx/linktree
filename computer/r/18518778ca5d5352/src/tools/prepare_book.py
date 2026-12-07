"""Build Starlight sources, execute notebook checks and package the teaching sources."""
from collections import OrderedDict
from hashlib import sha256
from html import escape
from pathlib import Path
import os
import sys
import subprocess
import tempfile
import base64
import json
import re
import shutil
import zipfile
import nbformat
import yaml
from nbclient import NotebookClient

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / 'src/content/docs'
GENERATED = ROOT / 'public/r'
SOURCE_DIRS = ('book', 'site-assets', 'machine', 'tests', 'tools', 'examples', 'src/components', 'src/styles')
SOURCE_FILES = ('README.md', 'requirements.txt', 'package.json', 'package-lock.json', 'astro.config.mjs', 'src/content.config.ts', 'public/favicon.svg', '.gitignore')
SRC_LIST = ('site-assets/machine-core.mjs', 'machine/rv32-m1.cpp', 'tests/check_reference.py', 'site-assets/lab.mjs')

def zip_sources(files, dest):
    with zipfile.ZipFile(dest, 'w', compression=zipfile.ZIP_DEFLATED) as zipped:
        for f in files:
            info = zipfile.ZipInfo('computer-systems-handbook/' + f.relative_to(ROOT).as_posix(), (2026,1,1,0,0,0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            zipped.writestr(info, f.read_bytes())

def byte_lab():
    bits = []
    for i in reversed(range(8)):
        bit = (65 >> i) & 1
        bits.append(f'<button type="button" data-bit="{i}" aria-label="切换第 {i} 位，权值 {2**i}" aria-pressed="{str(bool(bit)).lower()}"><b>{bit}</b><small>2<sup>{i}</sup></small></button>')
    return ('<section class="byte-board" data-byte-lab data-value="65" aria-label="八位字节交互实验">'
            '<div class="bus-head"><strong>字节观察台</strong><label>输入字符 <input value="A" maxlength="1" autocomplete="off" spellcheck="false" aria-label="输入 ASCII 字符"></label></div>'
            '<div class="bus-main"><div class="bus-bits">' + ''.join(bits) + '</div><p class="bus-hint">点击一个位，观察字符和数值同时改变。</p></div>'
            '<div class="bus-out" aria-live="polite"><div><small>十进制</small><output data-decimal>65</output></div><div><small>十六进制</small><output data-hex>0x41</output></div><div><small>ASCII</small><output data-terminal>A</output></div></div>'
            '<div class="bus-error" data-error role="status"></div></section>')

def source_panel(prefix):
    items = []
    for path in SRC_LIST:
        content = escape((ROOT / path).read_text())
        items.append(f'<details><summary>{path}</summary><p><a href="{prefix}/src/{path}" download>下载这个源文件</a></p><pre><code>{content}</code></pre></details>')
    # Keep raw source in one HTML block through Markdown parsing, including empty source lines.
    return ('<div class="source-actions"><a class="book-action" href="' + prefix + '/computer-systems-m0-m1.zip" download>下载阶段源码 ZIP</a><code>' + prefix.split('/')[-1] + '</code></div>\n\n'
            '<div class="source-tree">' + ''.join(items).replace('\n','&#10;') + '</div>')

def transform(body, prefix):
    blocks = {
        ':::lab byte': byte_lab,
        ':::lab machine': lambda: '<div data-machine-lab><noscript>请启用 JavaScript 以运行教学机。</noscript></div>',
        ':::lab pages': lambda: f'<div data-pages><button type="button" class="book-action" data-url="{prefix}/src/examples/page-replacement.html">启动页面置换实验</button></div>',
        ':::source': lambda: source_panel(prefix),
    }
    used = []
    lines = []
    fence = None
    for line in body.splitlines():
        stripped = line.strip()
        mark = re.match(r'^(`{3,}|~{3,})', stripped)
        if mark:
            if fence is None:
                fence = mark.group(1)
            elif stripped.startswith(fence) and stripped.rstrip(fence[0]) == '':
                fence = None
        if fence is None and stripped in blocks:
            used.append(stripped)
            line = blocks[stripped]()
        elif fence is None and stripped.startswith(':::lab '):
            raise ValueError('未注册的实验: ' + stripped)
        lines.append(line)
    return '\n'.join(lines), used

def reportable_outputs(nb):
    return [[(o.output_type, o.get('name'), o.get('text'), o.get('data')) for o in c.get('outputs', [])] for c in nb.cells]

def render_notebook(f, assets, prefix):
    original = nbformat.read(f, as_version=4)
    nbformat.validate(original)
    expected = reportable_outputs(original)
    if os.environ.get('BOOK_KERNEL') == 'inprocess':
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp)/'executed.ipynb'
            subprocess.run([sys.executable,str(ROOT/'tools/inprocess_notebook.py'),str(f),str(target)],
                           check=True,cwd=f.parent,timeout=60)
            actual = nbformat.read(target, as_version=4)
    else:
        actual = NotebookClient(original, timeout=45, kernel_name='python3').execute(cwd=str(f.parent))
    if expected != reportable_outputs(actual):
        raise ValueError(f'{f.name} 输出与从头执行的结果不同，请更新并保存 Notebook')
    meta = actual.metadata.course
    chunks = []
    for index, cell in enumerate(actual.cells):
        if cell.cell_type == 'markdown':
            chunks.append(cell.source)
        elif cell.cell_type == 'code':
            chunks.append('\n```python\n' + cell.source + '\n```')
            for j, out in enumerate(cell.outputs):
                data = out.get('data', {})
                for mime, ext in [('image/svg+xml','svg'), ('image/png','png')]:
                    if mime not in data:
                        continue
                    image = f'{f.stem}-{index}-{j}.{ext}'
                    path = assets / image
                    path.write_bytes(data[mime].encode() if ext == 'svg' else base64.b64decode(data[mime]))
                    chunks.append(f'![第 {index+1} 个单元的图形输出]({prefix}/{image})')
                    break
                else:
                    output = out.get('text') or data.get('text/plain', '')
                    if output:
                        chunks.append('<pre class="notebook-output" aria-label="运行结果">' + escape(output.rstrip()).replace('\n','&#10;') + '</pre>')
    return meta, '\n\n'.join(chunks)

def main():
    files = sorted(set([ROOT / s for s in SOURCE_FILES] + [f for folder in SOURCE_DIRS for f in (ROOT/folder).rglob('*') if f.is_file() and '__pycache__' not in f.parts]))
    h = sha256()
    for f in files:
        h.update(f.relative_to(ROOT).as_posix().encode()+b'\0'+sha256(f.read_bytes()).digest())
    version = h.hexdigest()[:16]
    prefix = '/r/'+version
    assets = GENERATED / version
    DOCS.mkdir(parents=True, exist_ok=True)
    assets.mkdir(parents=True, exist_ok=True)
    for old in DOCS.glob('*.md'):
        old.unlink()
    for f in files:
        target = assets / 'src' / f.relative_to(ROOT)
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(f,target)
    shutil.copytree(ROOT/'site-assets',assets/'ui',dirs_exist_ok=True)
    zip_sources(files, assets/'computer-systems-m0-m1.zip')
    entries = []
    seen = set()
    for f in sorted((ROOT/'book').iterdir()):
        if f.suffix == '.md':
            _, raw, body = f.read_text().split('---',2)
            meta = yaml.safe_load(raw)
        elif f.suffix == '.ipynb':
            meta,body = render_notebook(f,assets,prefix)
            if body.lstrip().startswith('# '):
                body = body.lstrip().partition('\n')[2]
            body = (f'<p class="source-actions"><a class="book-action" href="{prefix}/src/book/{f.name}" download>下载原始 Notebook</a></p>\n\n' + body)
        else:
            continue
        slug = meta['slug']
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',slug) or slug in seen:
            raise ValueError('重复或无效的章节 slug: '+slug)
        seen.add(slug)
        body, labs = transform(body, prefix)
        fm = {'title':meta['title'], 'description':meta['description']}
        if ':::lab machine' in labs:
            fm['head'] = [{'tag':'link','attrs':{'rel':'stylesheet','href':prefix+'/ui/lab.css'}}]
        if slug not in ('index','source'):
            body += f'\n\n[查看本页源文件]({prefix}/src/book/{f.name}) · [工程与版本](/source/)\n'
        (DOCS/(slug+'.md')).write_text('---\n'+yaml.safe_dump(fm,allow_unicode=True,sort_keys=False)+'---\n\n'+body+'\n')
        entries.append((meta.get('group','第一课 · 计算机组成'),int(meta['order']),meta.get('nav',meta['title']),slug))
    groups = OrderedDict()
    priority = ['开始学习','第一课 · 计算机组成','专题实验','工程']
    for group, order, label, slug in sorted(entries, key=lambda x: (priority.index(x[0]) if x[0] in priority else len(priority),x[0],x[1])):
        groups.setdefault(group,[]).append({'label':label,'link':'/' if slug=='index' else '/'+slug+'/'})
    nav = {'root':prefix,'sidebar':[{'label':group,'items':items} for group,items in groups.items()]}
    (ROOT/'src/build-nav.json').write_text(json.dumps(nav,ensure_ascii=False))
    # Generated assets are disposable. One working build targets one teaching release.
    for old in GENERATED.iterdir():
        if old.is_dir() and old.name!=version and re.fullmatch(r'[0-9a-f]{16}',old.name):
            shutil.rmtree(old)
    print(f'{len(entries)} pages, source snapshot {version}, Notebook outputs verified')

if __name__ == '__main__':
    main()
