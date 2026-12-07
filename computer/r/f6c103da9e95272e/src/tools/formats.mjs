import fs from 'node:fs';
import path from 'node:path';
import { parseFragment, serializeOuter } from 'parse5';
import { codeToTokens } from 'shiki';
import { byteBlock, escape, modelBlock, sources, systemBlock } from './blocks.mjs';

const text = v => Array.isArray(v) ? v.join('') : String(v ?? '');
const literal = v => escape(v).replaceAll('\n','&#10;');
const copyButton = '<button type="button" class="jb-copy" data-jb-copy hidden aria-label="复制代码">复制</button>';
const notes = {note:['提示','i'], tip:['技巧','✦'], warning:['注意','!'], important:['要点','i'], caution:['当心','!']};

async function highlighted(code, language) {
  let tokens;
  try {
    ({tokens} = await codeToTokens(code, {lang:language, themes:{light:'github-light',dark:'github-dark'}, defaultColor:false}));
  } catch { return literal(code); }
  return tokens.map(line=>line.map(t=>'<span class="book-token" style="'+escape(t.htmlStyle ? Object.entries(t.htmlStyle).map(([k,v])=>k+':'+v).join(';') : '')+'">'+literal(t.content)+'</span>').join('')).join('&#10;');
}

export async function formatBody(markdown, prefix) {
  const lines = markdown.replaceAll('\r\n','\n').split('\n'), output = [], used = new Set();
  for (let i=0; i<lines.length; i++) {
    const line = lines[i], open = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (!open) {
      const block = /^:::(source|lab|course|system)(?:\s+(\S+))?$/.exec(line.trim());
      if (!block) { output.push(line); continue; }
      const [, kind, id] = block;
      used.add(kind === 'lab' ? id : kind);
      if (kind === 'source') output.push(sources(prefix));
      else if (kind === 'system') output.push(systemBlock(id));
      else if (kind === 'course') output.push(modelBlock(id));
      else if (id === 'byte') output.push(byteBlock());
      else if (id === 'machine') output.push('<div data-machine-lab><noscript>请启用 JavaScript 以运行仿真机。</noscript></div>');
      else if (id === 'pages') output.push('<div data-pages><button type="button" class="book-action" data-url="'+prefix+(process.env.BOOK_CANONICAL?'/runtime':'/src')+'/examples/page-replacement.html">启动页面置换实验</button></div>');
      else throw Error('未知实验 '+line);
      continue;
    }
    const start = i, close = new RegExp('^ {0,3}'+open[1][0]+'{'+open[1].length+',}\\s*$');
    while (i+1<lines.length && !close.test(lines[i+1])) i++;
    const body = lines.slice(start+1,i+1);
    if (i+1<lines.length) i++;
    const directive = /^\{([\w-]+)\}(?:\s+(.*))?$/.exec(open[2].trim());
    if (!directive) {output.push(...lines.slice(start, i+1)); continue;}
    const [, kind, arg=''] = directive;
    if (Object.hasOwn(notes,kind)) {
      const [label, icon] = notes[kind];
      output.push('<aside class="jb-callout jb-'+kind+'"><div class="jb-callout-title"><span aria-hidden="true">'+icon+'</span>'+escape(arg||label)+'</div>', '', ...body, '', '</aside>');
    } else if (kind === 'code-block') {
      const title = body[0]?.startsWith(':caption:') ? body.shift().slice(9).trim() : arg||'代码';
      if (!body[0]?.trim()) body.shift();
      output.push('<figure class="jb-code-example"><figcaption><span>'+escape(title)+'</span>'+copyButton+'</figcaption><pre><code>'+await highlighted(body.join('\n'),arg||'text')+'</code></pre></figure>');
    } else if (kind === 'figure') {
      const attr = {};
      while (/^:(alt|name):/.test(body[0]||'')) { const [,k,v] = /^:(alt|name):\s*(.*)/.exec(body.shift()); attr[k]=v; }
      const url = arg.replace('{assets}',prefix+'/ui');
      if (!url || /^(?!https?:)[a-z][a-z\d+.-]*:/i.test(url)) throw Error('无效的插图地址 '+url);
      const id = attr.name ? ' id="'+escape(attr.name)+'"' : '';
      output.push('<figure class="jb-figure"'+id+'><img src="'+escape(url)+'" alt="'+escape(attr.alt||'')+'" loading="lazy" decoding="async"><figcaption>'+escape(body.join(' ').trim())+'</figcaption></figure>');
    } else output.push(...lines.slice(start,i+1));
  }
  return {body:output.join('\n'), used};
}

const svgTags = new Set('svg g defs title desc path rect circle ellipse line polyline polygon text tspan linearGradient radialGradient stop clipPath mask marker pattern use symbol'.split(' '));
const tableTags = new Set('table caption thead tbody tfoot tr td th'.split(' '));
function staticSvg(source) {
  const root = parseFragment(source).childNodes.find(n=>n.tagName==='svg');
  if (!root) throw Error('SVG output has no SVG root');
  function clean(node) {
    node.attrs = node.attrs.filter(a => {
      if (/^on|^(?:src|base|style)$/i.test(a.name)) return false;
      if (a.name === 'href') return a.value.startsWith('#');
      return !/(?:javascript\s*:|@import|url\(\s*['"]?(?!#)[^'"])/i.test(a.value);
    });
    node.childNodes = node.childNodes.filter(n=>n.nodeName==='#text' || svgTags.has(n.tagName));
    node.childNodes.filter(n=>n.tagName).forEach(clean);
  }
  clean(root);
  const title = root.childNodes.find(n=>n.tagName==='title');
  return {bytes:serializeOuter(root),title:title?.childNodes.map(n=>n.value||'').join('')};
}
function tableOutput(html) {
  function visit(n, inside=false) {
    if (n.nodeName === '#text') return inside ? literal(n.value) : '';
    if (['script','style','template'].includes(n.tagName)) return '';
    const keep = (inside || n.tagName==='table') && tableTags.has(n.tagName);
    const children = (n.childNodes||[]).map(c=>visit(c,inside||n.tagName==='table')).join('');
    if (!keep) return children;
    const attrs = n.attrs.filter(a=>['colspan','rowspan'].includes(a.name)&&/^\d+$/.test(a.value));
    return '<'+n.tagName+attrs.map(a=>' '+a.name+'="'+a.value+'"').join('')+'>'+children+'</'+n.tagName+'>';
  }
  return visit(parseFragment(html));
}
function renderOutput(o, location, name) {
  const data = o.data || {};
  for (const [mime, ext] of [['image/svg+xml','svg'],['image/png','png'],['image/jpeg','jpg']]) {
    if (!(mime in data)) continue;
    let bytes, label = o.metadata?.[mime]?.alt || '代码单元的图形结果';
    if (ext==='svg') {
      const svg = staticSvg(text(data[mime])); bytes=svg.bytes; label=svg.title||label;
    } else bytes=Buffer.from(text(data[mime]),'base64');
    const file=name+'.'+ext;
    fs.writeFileSync(path.join(location.dir,file), bytes);
    return '<figure class="jb-output-figure"><img src="'+location.url+'/'+encodeURIComponent(file)+'" alt="'+escape(label)+'" loading="lazy" decoding="async"><figcaption>'+escape(label)+'</figcaption></figure>';
  }
  if (/<table(?:\s|>)/i.test(text(data['text/html']))) return '<div class="jb-table-scroll" tabindex="0" aria-label="数据表">'+tableOutput(text(data['text/html']))+'</div>';
  const raw = o.output_type==='error' ? (o.traceback||[o.ename+': '+o.evalue]).join('\n') : text(o.text??data['text/plain']);
  const clear = raw.replace(/\x1b\[[0-9;]*[A-Za-z]/g,'').replace(/\n+$/,'');
  return clear ? '<pre class="jb-stream"><samp>'+literal(clear)+'</samp></pre>' : '';
}
export async function renderNotebook(nb, location, stem) {
  if (nb.nbformat!==4 || !Array.isArray(nb.cells)) throw Error('需要 Jupyter Notebook v4 格式');
  const lang=nb.metadata.language_info?.name||'python', chunks=[];
  for (const [i, cell] of nb.cells.entries()) {
    if (cell.cell_type==='markdown') { chunks.push(text(cell.source)); continue; }
    if (cell.cell_type==='raw') { chunks.push('<pre class="jb-stream">'+literal(text(cell.source))+'</pre>'); continue; }
    if (cell.cell_type!=='code') continue;
    const count=Number.isInteger(cell.execution_count)?cell.execution_count:' ';
    const outputs=(cell.outputs||[]).map((o,j)=>renderOutput(o,location,stem+'-'+i+'-'+j)).filter(Boolean)
      .map(result=>'<div class="jb-cell-output"><div class="jb-prompt" aria-label="输出 '+count+'">Out ['+count+']:</div><div class="jb-output-main">'+result+'</div></div>').join('');
    chunks.push('<section class="jb-cell" aria-label="代码单元 '+(i+1)+'"><div class="jb-cell-input"><div class="jb-prompt" aria-label="输入 '+count+'">In ['+count+']:</div><div class="jb-input-main"><div class="jb-toolbar">'+copyButton+'</div><pre><code>'+await highlighted(text(cell.source),lang)+'</code></pre></div></div>'+outputs+'</section>');
  }
  return chunks.join('\n\n').replace(/^\s*# [^\n]+\n/,'');
}
