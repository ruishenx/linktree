import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { parse, serialize } from 'parse5';

const dictionary = JSON.parse(fs.readFileSync(new URL('./i18n/ui.en.json', import.meta.url)));
const groups = JSON.parse(fs.readFileSync(new URL('./i18n/groups.json', import.meta.url)));
const globParts = /[^"'\x60<>{}\n$=]+/g;
function englishText(source, filename) {
  return source.replace(globParts, part => {
    const key = part.trim();
    if (!Object.hasOwn(dictionary, key)) {
      if (/\p{Script=Han}/u.test(key)) throw Error('Missing English interface text in '+filename+': '+key);
      return part;
    }
    const translated = dictionary[key];
    // A source delimiter may already contribute the space needed in English.
    return part.replace(key, () => translated).replace(/ {2,}/g, ' ');
  });
}
function chapter(file) {
  const source = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.md')) {
    const [, metadata, body] = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(source);
    return {meta: yaml.load(metadata), body, cells: []};
  }
  const nb = JSON.parse(source);
  return {meta: nb.metadata.handbook ?? nb.metadata.course,
    body: nb.cells.map(c=>c.source.join?.('') ?? c.source).join('\n'),
    cells: nb.cells.map(c=>[c.id, c.cell_type, c.execution_count, (c.outputs??[]).map(o=>[o.output_type,Object.keys(o.data??{})])])};
}
function shape({meta, body, cells}) {
  return [meta.slug, meta.order, cells, [...body.matchAll(/^:::(?:lab|system|source|course)\b.*$/gm)].map(m=>m[0]),
    [...body.matchAll(/^#{1,6} /gm)].map(m=>m[0]),
    [...body.matchAll(/^\|.*\|$/gm)].map(m=>m[0].split('|').length),
    [...body.matchAll(/^(?:`{3,}|~{3,})(?:\{([\w-]+)\}|(\w*))/gm)].map(m=>m[1]??m[2]),
    [...body.matchAll(/\]\(([^)]+)\)|\bhref="([^"]+)"/g)].map(m=>m[1]??m[2])];
}
export function verifyPairs(root) {
  const book = path.join(root, 'book');
  const entries = dir => fs.readdirSync(dir).filter(n=>/\.(md|ipynb)$/.test(n)).sort();
  const names = entries(book);
  if (JSON.stringify(names)!==JSON.stringify(entries(path.join(book,'en')))) throw Error('Chapter filenames must match in book/ and book/en/.');
  for (const name of names) {
    const zh=chapter(path.join(book,name)), en=chapter(path.join(book,'en',name));
    if (JSON.stringify(shape(zh))!==JSON.stringify(shape(en)) || groups[zh.meta.group??'一个字节的来历']!==(en.meta.group??'The journey of a byte'))
      throw Error('Edition structure differs in '+name);
  }
}
export function stageEnglish(root, stage) {
  // One dependency installation serves both builds. A Windows junction works without symlink privileges.
  fs.symlinkSync(path.join(root,'node_modules'), path.join(stage,'node_modules'), 'junction');
  for (const name of ['astro.config.mjs','package.json','package-lock.json','tools','src/components','src/styles','src/content.config.ts','site-assets','examples','scenarios','machine','netsim','kernel','public/favicon.svg']) {
    fs.cpSync(path.join(root,name),path.join(stage,name),{recursive:true});
  }
  fs.cpSync(path.join(root,'book/en'),path.join(stage,'book'),{recursive:true});
  const translateFile = name => {
    const f=path.join(stage,name);
    fs.writeFileSync(f,englishText(fs.readFileSync(f,'utf8'),name));
  };
  for (const dir of ['src/components','site-assets','tools/templates','examples','scenarios']) {
    for (const name of fs.readdirSync(path.join(stage,dir))) {
      if (/\.(astro|mjs|svg|html)$/.test(name)) translateFile(dir+'/'+name);
    }
  }
  const frame=path.join(stage,'examples/page-replacement.html');
  fs.writeFileSync(frame,fs.readFileSync(frame,'utf8').replace('lang="zh-CN"','lang="en"'));
  for (const name of ['netsim/network.mjs','machine/m2/board.mjs','tools/blocks.mjs','tools/formats.mjs']) translateFile(name);
}
// Pair translated fragment IDs in document order. The switch is still a normal link with scripting off.
function headings(page) {
  const nodes=[];
  function walk(n) {
    if (/^h[1-6]$/.test(n.tagName) && n.attrs?.some(a=>a.name==='id')) nodes.push(n);
    for (const c of n.childNodes??[]) walk(c);
  }
  walk(page);
  return nodes;
}
// Both editions offer the very same source archive and historical releases.
// Keep one published copy, retaining the English UI, figures and worker messages.
function shareSourceLinks(doc, page, currentId) {
  function walk(node) {
    for (const attr of node.attrs ?? []) {
      if (!['href','src','data-url'].includes(attr.name) || !attr.value || /^(?:[a-z][a-z0-9+.-]*:|#|\/)/i.test(attr.value)) continue;
      const [raw,suffix=''] = attr.value.split(/(?=[?#])/s,2);
      const dest = path.posix.normalize(path.posix.join(path.posix.dirname(page),raw));
      const match = /^en\/r\/([a-f0-9]{16})\/(.+)$/.exec(dest);
      if (match && (match[1]!==currentId || match[2].startsWith('src/') || match[2].endsWith('.zip'))) {
        attr.value=path.posix.relative(path.posix.dirname(page),dest.slice(3))+suffix;
      }
    }
    for (const c of node.childNodes??[]) walk(c);
  }
  walk(doc);
}
export function pairSections(dist) {
  const nav=JSON.parse(fs.readFileSync('src/build-nav.json','utf8'));
  const currentId=nav.root.split('/').at(-1);
  for (const route of Object.keys(nav.sources)) {
    const files=['','en'].map(lang=>path.join(dist,lang,route.slice(1),'index.html'));
    const docs=files.map(f=>parse(fs.readFileSync(f,'utf8')));
    shareSourceLinks(docs[1],path.posix.join('en',route.slice(1),'index.html'),currentId);
    const lists=docs.map(headings);
    if (lists[0].map(n=>n.tagName).join()!==lists[1].map(n=>n.tagName).join()) throw Error('Unpaired headings: '+route);
    for (const [l,nodes] of lists.entries()) {
      for (const [i,node] of nodes.entries()) {
        node.attrs.push({name:'data-peer-anchor',value:lists[1-l][i].attrs.find(a=>a.name==='id').value});
      }
      fs.writeFileSync(files[l],serialize(docs[l]));
    }
  }
  const releases=path.join(dist,'en','r');
  for (const id of fs.readdirSync(releases)) {
    const dir=path.join(releases,id);
    if (id!==currentId) fs.rmSync(dir,{recursive:true,force:true});
    else {
      fs.rmSync(path.join(dir,'src'),{recursive:true,force:true});
      for (const file of fs.readdirSync(dir)) if (file.endsWith('.zip')) fs.unlinkSync(path.join(dir,file));
    }
  }
}
