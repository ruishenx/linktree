import fs from 'node:fs';
import path from 'node:path';
import { parse, serialize } from 'parse5';
import { portableMount } from './portable-runtime.mjs';

const output = path.resolve('dist');
const changed = new Map();
const docs = new Map();
const onDisk = name => path.join(output, ...name.split('/'));
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

function files(dir, prefix = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const key = prefix + entry.name;
    return entry.isDirectory() ? files(path.join(dir, entry.name), key + '/') : [key];
  });
}

function sourcePreview(name, bytes, english) {
  const label = escape(name);
  return '<!doctype html><html lang="'+(english?'en':'zh-CN')+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + label + '</title><style>:root{color-scheme:light dark}body{font:16px system-ui,sans-serif;max-width:70rem;margin:2rem auto;padding:0 1rem}h1{font-size:1.3rem}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.55 ui-monospace,monospace}</style>' +
    '<h1>' + label + '</h1><a data-exact-source download="' + label + '" href="data:application/octet-stream;base64,' +
    bytes.toString('base64') + '">'+(english?'Download original file':'下载原文件')+'</a><pre>' + escape(bytes.toString('utf8')) + '</pre></html>\n';
}

// Branch-based GitHub Pages can send files with front matter through Jekyll.
// Keep exact originals in the downloadable ZIP and in the source-view download.
for (const key of files(output).filter(key => key.startsWith('r/') && key.includes('/src/'))) {
  const newKey = key.split('/').map(part => ({'.github':'dot-github','.gitignore':'gitignore.txt','.nojekyll':'nojekyll.txt'}[part] ?? part)).join('/');
  const bytes = fs.readFileSync(onDisk(key));
  const preview = key.endsWith('.md') || /^---\r?\n/.test(bytes.subarray(0, 5).toString());
  const dest = newKey + (preview ? '.source.html' : '');
  if (dest === key) continue;
  fs.mkdirSync(path.dirname(onDisk(dest)), {recursive:true});
  if (preview) {
    docs.set(key, path.posix.basename(key));
    fs.writeFileSync(onDisk(dest), sourcePreview(path.posix.basename(key), bytes, key.includes('/src/book/en/')));
    fs.unlinkSync(onDisk(key));
  } else fs.renameSync(onDisk(key), onDisk(dest));
  changed.set(key, dest);
}

function relativeUrl(url, page) {
  if (!url.startsWith(portableMount + '/') && url !== portableMount) return url;
  const rest = url.slice(portableMount.length);
  const [, pathname, suffix] = /^([^?#]*)(.*)$/s.exec(rest);
  const key = decodeURIComponent(pathname.slice(1));
  const destination = changed.get(key) ?? key;
  const rel = path.posix.relative(path.posix.dirname(page), destination || '.');
  const encoded = rel.split('/').map(encodeURIComponent).join('/');
  return (encoded || '.') + (!key || pathname.endsWith('/') ? '/' : '') + suffix;
}

function fix(node, page) {
  const attrs = node.attrs ?? [];
  const href = attrs.find(a => a.name === 'href');
  const download = attrs.find(a => a.name === 'download');
  if (node.tagName === 'a' && href && download && href.value.startsWith(portableMount + '/')) {
    const original = docs.get(decodeURIComponent(href.value.slice(portableMount.length + 1)));
    if (original) {
      download.name = 'data-source-download';
      download.value = original;
    }
  }
  for (const attr of attrs) {
    if (['href','src','data-url','action','poster'].includes(attr.name)) attr.value = relativeUrl(attr.value, page);
  }
  if (!node.childNodes) return;
  node.childNodes = node.childNodes.filter(child => {
    const props = Object.fromEntries((child.attrs ?? []).map(a => [a.name,a.value]));
    return !(child.tagName === 'link' && ['canonical','sitemap'].includes(props.rel)) &&
      !(child.tagName === 'meta' && props.property === 'og:url');
  });
  for (const child of node.childNodes) fix(child, page);
  if (node.content) fix(node.content, page);
}

for (const page of files(output).filter(key => key.endsWith('.html') && !key.startsWith('r/'))) {
  const doc = parse(fs.readFileSync(onDisk(page),'utf8'));
  fix(doc, page);
  const html = serialize(doc);
  if (html.includes(portableMount)) throw Error('Unresolved mount path in '+page);
  fs.writeFileSync(onDisk(page), html);
}
for (const key of files(onDisk('assets'),'assets/')) {
  if (/\.(css|js)$/.test(key) && fs.readFileSync(onDisk(key),'utf8').includes(portableMount)) {
    throw Error('Unresolved mount path in '+key);
  }
}
for (const key of ['sitemap-index.xml','sitemap-0.xml','.nojekyll']) {
  fs.rmSync(onDisk(key), {force:true});
}

