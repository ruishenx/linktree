"""Static MyST-style blocks and Jupyter cells shared by Markdown and notebook pages."""
from base64 import b64decode
from html import escape
from html.parser import HTMLParser
import re
from urllib.parse import quote
from xml.etree import ElementTree as ET

from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import get_lexer_by_name
from pygments.util import ClassNotFound

FORMATTER = HtmlFormatter(nowrap=True, classprefix="tok-")
ANSI = re.compile(r"\x1b\[[0-9;]*[A-Za-z]")
CELL_FENCE = re.compile(r"^ {0,3}(`{3,}|~{3,})(.*)$")
ADMONITIONS = {"note": ("提示", "i"), "tip": ("技巧", "✦"), "warning": ("注意", "!"),
               "important": ("要点", "i"), "caution": ("当心", "!")}


def text(value):
    return "".join(value) if isinstance(value, list) else str(value or "")


def literal(value):
    """Prevent blank lines in HTML code/output from restarting the Markdown parser."""
    return escape(value).replace("\n", "&#10;")


def code_body(code, language):
    try:
        lexer = get_lexer_by_name(language, stripnl=False, ensurenl=False)
    except ClassNotFound:
        return literal(code)
    return highlight(code, lexer, FORMATTER).rstrip("\n").replace("\n", "&#10;")


def copy_button():
    return '<button type="button" class="jb-copy" data-jb-copy hidden aria-label="复制代码">复制</button>'


def named_code(source, language, title):
    return (f'<figure class="jb-code-example"><figcaption><span>{escape(title)}</span>'
            f'{copy_button()}</figcaption><pre><code>{code_body(source, language)}</code></pre></figure>')


def safe_svg(source):
    # Notebook image output may contain script or links. Publish a strictly static SVG.
    # Strip active branches and external references; preserve ordinary plots, and allow
    # same-document references (e.g. Matplotlib reuses glyphs and clip paths).
    root = ET.fromstring(source)
    strip_ns = lambda name: name.rsplit("}", 1)[-1]
    if strip_ns(root.tag) != "svg":
        raise ValueError("image/svg+xml output requires an SVG root")
    allowed = set(("svg g defs title desc path rect circle ellipse line polyline polygon text tspan "
                   "linearGradient radialGradient stop clipPath mask marker pattern use symbol").split())
    def clean(node):
        for key, val in list(node.attrib.items()):
            name = strip_ns(key).lower()
            if (name.startswith("on") or name in ("src", "base") or
                    (name == "href" and not val.startswith("#")) or
                    re.search(r"javascript:|@import|url\(\s*['\"]?[^#'\"]", val, re.I)):
                del node.attrib[key]
        for child in list(node):
            if strip_ns(child.tag) not in allowed:
                node.remove(child)
            else:
                clean(child)
    clean(root)
    ET.register_namespace("", "http://www.w3.org/2000/svg")
    ET.register_namespace("xlink", "http://www.w3.org/1999/xlink")
    title = next((item.text for item in root if strip_ns(item.tag) == "title"), None)
    return ET.tostring(root, encoding="utf-8"), title


class NotebookTable(HTMLParser):
    """Preserve table text, rows, cell groups and spans from saved rich outputs."""
    tags = {"table", "caption", "thead", "tbody", "tfoot", "tr", "td", "th"}
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.depth = 0
        self.result = []

    def handle_starttag(self, tag, attrs):
        if tag == "table":
            self.depth += 1
        if self.depth and tag in self.tags:
            spans = "".join(f' {key}="{v}"' for key, v in attrs
                            if key in {"colspan","rowspan"} and v and v.isdigit())
            self.result.append(f"<{tag}{spans}>")

    def handle_endtag(self, tag):
        if self.depth and tag in self.tags:
            self.result.append(f"</{tag}>")
        if self.depth and tag == "table":
            self.depth -= 1

    def handle_data(self, data):
        if self.depth:
            self.result.append(literal(data))


def render_output(out, assets, prefix, stem, cell_index, output_index):
    data = out.get("data", {})
    metadata = out.get("metadata", {})
    for mime, ext in (("image/svg+xml", "svg"), ("image/png", "png"), ("image/jpeg", "jpg")):
        if mime not in data:
            continue
        label = metadata.get(mime, {}).get("alt") or f"代码单元 {cell_index+1} 的图形结果"
        if ext == "svg":
            raw, title = safe_svg(text(data[mime]))
            label = title or label
        else:
            raw = b64decode("".join(text(data[mime]).split()), validate=True)
        name = f"{stem}-{cell_index}-{output_index}.{ext}"
        (assets / name).write_bytes(raw)
        url = escape(prefix.rstrip("/") + "/" + quote(name))
        return (f'<figure class="jb-output-figure"><img src="{url}" alt="{escape(label, quote=True)}" '
                f'loading="lazy" decoding="async"><figcaption>{escape(label)}</figcaption></figure>')
    html = text(data.get("text/html"))
    if re.search(r"<table(?:\s|>)", html, re.I):
        parser = NotebookTable()
        parser.feed(html)
        return '<div class="jb-table-scroll" tabindex="0" aria-label="数据表">' + "".join(parser.result) + "</div>"
    if out.get("output_type") == "error":
        value = "\n".join(out.get("traceback") or [str(out.get("ename", "")) + ": " + str(out.get("evalue", ""))])
    else:
        value = text(out.get("text", data.get("text/plain", "")))
    if not value:
        return ""
    return '<pre class="jb-stream"><samp>' + literal(ANSI.sub("", value.rstrip("\n"))) + "</samp></pre>"


def render_notebook_cells(actual, assets, prefix, stem):
    chunks = []
    for index, cell in enumerate(actual.cells):
        kind = cell.get("cell_type")
        if kind == "markdown":
            chunks.append(text(cell.source))
            continue
        if kind == "raw":
            chunks.append('<pre class="jb-stream">' + literal(text(cell.source)) + "</pre>")
            continue
        if kind != "code":
            continue
        count = cell.get("execution_count")
        prompt = str(count) if isinstance(count, int) else " "
        language = actual.metadata.get("language_info", {}).get("pygments_lexer") or actual.metadata.get("language_info", {}).get("name") or "python"
        # Many Python kernels declare ipython3. Pygments ships that lexer with IPython.
        if language == "ipython3":
            language = "python"
        chunks.append(
            f'<section class="jb-cell" aria-label="代码单元 {index + 1}">'
            f'<div class="jb-cell-input"><div class="jb-prompt" aria-label="输入 {prompt}">In [{prompt}]:</div>'
            f'<div class="jb-input-main"><div class="jb-toolbar">{copy_button()}</div>'
            f'<pre><code>{code_body(text(cell.source), language)}</code></pre></div></div>'
            + "".join(
                f'<div class="jb-cell-output"><div class="jb-prompt" aria-label="输出 {prompt}">'
                f'Out [{prompt}]:</div><div class="jb-output-main">{rendered}</div></div>'
                for j, out in enumerate(cell.get("outputs", []))
                if (rendered := render_output(out, assets, prefix, stem, index, j)))
            + "</section>")
    return "\n\n".join(chunks)


def format_chapter_markdown(body, prefix):
    """Convert a few portable MyST directives; leave ordinary code fences untouched."""
    lines = body.splitlines()
    result, index = [], 0
    while index < len(lines):
        line = lines[index]
        opening = CELL_FENCE.match(line)
        if not opening:
            result.append(line)
            index += 1
            continue
        fence, info = opening.groups()
        stop = index + 1
        while stop < len(lines) and not re.fullmatch(r" {0,3}" + re.escape(fence[0]) + "{"+str(len(fence))+",}" + r"\s*", lines[stop]):
            stop += 1
        block = lines[index+1:stop]
        directive = re.fullmatch(r"\{([\w-]+)\}(?:\s+(.*))?", info.strip())
        name, arg = directive.groups() if directive else ("", "")
        if name in ADMONITIONS:
            default, icon = ADMONITIONS[name]
            label = escape(arg or default)
            result.append(f'<aside class="jb-callout jb-{name}"><div class="jb-callout-title"><span aria-hidden="true">{icon}</span>{label}</div>')
            result.extend(["", *block, "", "</aside>"])
        elif name == "code-block":
            title = arg or "代码"
            if block and block[0].startswith(":caption:"):
                title = block.pop(0)[9:].strip()
            if block and not block[0].strip():
                block.pop(0)
            result.append(named_code("\n".join(block), arg or "text", title))
        elif name == "figure":
            if not arg:
                raise ValueError("figure directive requires an image URL")
            opts = {}
            while block and re.match(r"^:(alt|name):", block[0]):
                _, key, val = block.pop(0).split(":", 2)
                opts[key] = val.strip()
            url = arg.replace("{assets}", prefix.rstrip("/") + "/ui")
            if not (url.startswith(("/", "./", "../", "https://", "http://")) or
                    re.fullmatch(r"[\w./%-]+", url)):
                raise ValueError("unsupported figure URL: " + url)
            figure_id = f' id="{escape(opts["name"], quote=True)}"' if opts.get("name") else ""
            caption = escape(" ".join(s.strip() for s in block).strip())
            result.append(f'<figure class="jb-figure"{figure_id}><img src="{escape(url,quote=True)}" alt="{escape(opts.get("alt",""),quote=True)}" loading="lazy" decoding="async"><figcaption>{caption}</figcaption></figure>')
        else:
            result.extend(lines[index:min(stop+1,len(lines))])
        index = stop + 1
    return "\n".join(result)
