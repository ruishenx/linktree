import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { zipSync, unzipSync } from 'fflate';
import yaml from 'js-yaml';
import { archiveName } from './blocks.mjs';
import { formatBody, renderNotebook } from './formats.mjs';

const sourceDirs = ['archives','book','site-assets','machine','kernel','netsim','scenarios','.github/workflows','tests','tools','examples','src/components','src/styles'];
const sourceFiles = ['README.md','DESIGN.md','GITHUB_PAGES.md','requirements.txt','package.json','package-lock.json','astro.config.mjs','src/content.config.ts','.gitignore'];
const ignored = new Set(['__pycache__','out','.zig-cache','zig-out']);
const priority = ['翻开手册','一个字节的来历','卷一 · 计算机组成','卷二 · 操作系统','卷三 · 计算机网络','专题实验','联合实验','综合研读','工程'];
const hash = data => createHash('sha256').update(data).digest();

function filesIn(dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(item=>{
    if (ignored.has(item.name) || (dir==='public' && item.name==='r')) return [];
    const name=dir+'/'+item.name;
    if (item.isDirectory()) return filesIn(name);
    return item.isFile() ? [name] : [];
  });
}
function write(file, data) {
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,data);
}
function archiveSource(dir, files) {
  const zip = Object.create(null);
  for (const file of files) {
    const bytes = fs.readFileSync(file);
    write(dir+'/src/'+file, bytes);
    zip['computer-systems-handbook/'+file] = [bytes, {os:3,attrs:((file.endsWith('.sh')?0o100755:0o100644)<<16)>>>0}];
  }
  write(dir+'/'+archiveName,zipSync(zip,{level:6,mtime:new Date(2026,0,1,0,0,0)}));
}
function restoreRelease(file, generated) {
  const id = path.basename(file,'.zip');
  if (!/^[a-f0-9]{16}$/.test(id)) throw Error('无效的历史快照名 '+file);
  for (const [name,bytes] of Object.entries(unzipSync(fs.readFileSync(file)))) {
    if (name.endsWith('/')) continue;
    if (name.split('/').some(s=>!s||s==='.'||s==='..') || /[\\:]/.test(name)) throw Error('无效的快照路径 '+name);
    write(generated+'/'+id+'/'+name,bytes);
  }
  return id;
}
export async function prepare(base) {
  const canonical = process.env.BOOK_CANONICAL;
  const files = canonical ? [] : [...sourceFiles, ...[...sourceDirs,'public'].flatMap(filesIn)].sort();
  const fingerprint=createHash('sha256');
  for (const name of files) fingerprint.update(name+'\0').update(hash(fs.readFileSync(name)));
  const id=canonical ? JSON.parse(fs.readFileSync(path.join(canonical,'src/build-nav.json'))).root.split('/').pop() : fingerprint.digest('hex').slice(0,16), prefix='/r/'+id, dir='public'+prefix;
  const docs='src/content/docs', generated='public/r', titleMap=new Map(), sources={};
  fs.mkdirSync(docs,{recursive:true});
  if (canonical) {
    fs.cpSync(path.join(canonical,generated),generated,{recursive:true});
    for (const file of ['examples/page-replacement.html','scenarios/worker.mjs','scenarios/systems.mjs','scenarios/trace.mjs','machine/m2/board.mjs','machine/m2/board.wasm','machine/m2/bare.bin','netsim/network.mjs','netsim/network.wasm','kernel/kernel.bin']) {
      write(dir+'/runtime/'+file,fs.readFileSync(file));
    }
  } else archiveSource(dir, files);
  fs.cpSync('site-assets',dir+'/ui',{recursive:true});
  const entries=fs.readdirSync('book').filter(n=>/\.(md|ipynb)$/.test(n)).sort();
  for (const name of entries) {
    let meta, raw;
    try {
      const source=fs.readFileSync('book/'+name,'utf8').replace(/^\uFEFF/,'');
      if (name.endsWith('.ipynb')) {
        const nb=JSON.parse(source);
        meta=nb.metadata.handbook ?? nb.metadata.course;
        raw=await renderNotebook(nb,{dir,url:prefix},path.parse(name).name);
      } else {
        const fm=/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
        if (!fm) throw Error('缺少 YAML 元数据');
        meta=yaml.load(fm[1]); raw=source.slice(fm[0].length);
      }
      const {slug,title,description,order}=meta||{};
      if (!title||!description||!Number.isFinite(order)||!(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).test(slug||'')||titleMap.has(slug)) throw Error('缺少有效的标题、描述、排序或唯一 slug');
      const {body,used}=await formatBody(raw,prefix);
      const fm={title,description}, head=[], asset=base+prefix+'/ui/';
      const style=name=>head.push({tag:'link',attrs:{rel:'stylesheet',href:asset+name+'.css'}});
      const script=name=>head.push({tag:'script',attrs:{type:'module',src:asset+name+'.mjs'}});
      if (slug==='index') {Object.assign(fm,{template:'splash',tableOfContents:false});script('home');}
      else if (body.includes('data-jb-copy')||body.includes('data-jb-uart')) script('formats');
      if (used.has('machine')) style('lab');
      for (const [kind,bundle] of [['system','system-ui'],['course','course-labs']]) if (used.has(kind)) {style(bundle);script(bundle);}
      if (head.length) fm.head=head;
      write(docs+'/'+slug+'.md','---\n'+yaml.dump(fm,{lineWidth:-1})+'---\n\n'+body+'\n');
      const link=slug==='index'?'/':'/'+slug+'/';
      sources[link]=prefix+'/src/book/'+(canonical?'en/':'')+name;
      titleMap.set(slug,{group:meta.group||(canonical?'The journey of a byte':'一个字节的来历'),order,label:meta.nav||title,link});
    } catch (err) { throw new Error('book/'+name+' — '+err.message,{cause:err}); }
  }
  if (!titleMap.has('index')) throw Error('缺少首页 slug: index');
  for (const name of fs.readdirSync(docs)) if(name.endsWith('.md')&&!titleMap.has(name.slice(0,-3))) fs.unlinkSync(docs+'/'+name);
  const chapters=[...titleMap.values()].sort((a,b)=>a.order-b.order||a.link.localeCompare(b.link));
  const labels=JSON.parse(fs.readFileSync('tools/i18n/groups.json'));
  const allGroups=[...new Set([...(canonical?priority.map(key=>labels[key]):priority),...chapters.map(c=>c.group)])];
  const sidebar=allGroups.map(label=>({label,items:chapters.filter(c=>c.group===label).map(({label,link})=>({label,link}))})).filter(g=>g.items.length);
  write('src/build-nav.json',JSON.stringify({root:prefix,sources,sidebar}));
  const keep=new Set([id]);
  for (const file of files.filter(n=>n.startsWith('archives/')&&n.endsWith('.zip'))) keep.add(restoreRelease(file,generated));
  for (const old of canonical?[]:fs.readdirSync(generated)) if (/^[a-f0-9]{16}$/.test(old)&&!keep.has(old)) fs.rmSync(generated+'/'+old,{recursive:true});
  console.log(entries.length+' 篇正文，源码版本 '+id);
}
