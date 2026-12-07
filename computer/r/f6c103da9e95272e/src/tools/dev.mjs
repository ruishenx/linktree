// Serve the same HTML, Pagefind index and WASM as the published handbook.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { preview } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const snapshots = fs.mkdtempSync(path.join(os.tmpdir(), 'handbook-preview-'));
const published = path.join(snapshots, 'site');
fs.mkdirSync(published);
const clients = new Set();
let routes = new Set();
let revision = 0, pending = false, running = false, timer, builder;
process.on('exit', () => {
  builder?.kill();
  fs.rmSync(snapshots, {recursive:true, force:true, maxRetries:3});
});
process.once('SIGINT', () => process.exit(0));
process.once('SIGTERM', () => process.exit(0));

function build() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['tools/build.mjs'], {cwd:root, stdio:'inherit'});
    builder = child;
    child.once('error', reject);
    child.once('close', code => {
      builder = undefined;
      if (code === 0) resolve();
      else reject(new Error('构建未完成，请检查上方的文件名和错误信息。'));
    });
  });
}

async function publish() {
  await build();
  const next = revision + 1;
  const stage = path.join(published, String(next));
  // The browser continues reading the last good snapshot throughout a rebuild.
  fs.cpSync('dist', stage, {recursive:true});
  const {sources} = JSON.parse(fs.readFileSync('src/build-nav.json', 'utf8'));
  const allRoutes=Object.keys(sources).flatMap(route=>[route,'/en'+route]);
  const pages = [...allRoutes.map(route => '.'+route+'index.html'), '404.html','en/404.html'];
  const refresh = '<script>const updates=new EventSource("/__handbook_live");updates.onmessage=e=>{if(e.data!=="'+next+'"){updates.close();location.reload()}};<\/script>';
  for (const page of pages) {
    const file = path.join(stage,page);
    const html = fs.readFileSync(file,'utf8');
    fs.writeFileSync(file,html.replace('</body>',refresh+'</body>'));
  }
  routes = new Set(allRoutes);
  revision = next;
  for (const res of clients) res.write('data: '+revision+'\n\n');
  if (next > 2) fs.rmSync(path.join(published,String(next-2)),{recursive:true,force:true,maxRetries:3});
}

async function update() {
  if (running) return;
  running = true;
  try {
    while (pending) {
      pending = false;
      try { await publish(); }
      catch (e) { console.error(e.message); }
    }
  } finally { running = false; }
}

const inputs = ['book','site-assets','examples','machine','kernel','netsim','scenarios','tools','public','src/components','src/styles','astro.config.mjs','src/content.config.ts'];
const watchers = inputs.map(dir=>fs.watch(dir,{recursive:fs.statSync(dir).isDirectory()},(_,name)=>{
  const parts=String(name||'').split(/[\\/]/);
  if (dir==='public' && parts[0]==='r') return;
  if (parts.some(s=>['.ipynb_checkpoints','out','__pycache__','.zig-cache','zig-out'].includes(s))) return;
  if (dir==='book' && !/\.(md|ipynb)$/.test(parts.at(-1))) return;
  pending = true;
  clearTimeout(timer);
  timer = setTimeout(update,200);
}));

try {
  running = true;
  await publish();
  const server = await preview({
    configFile:false, appType:'mpa', root:snapshots,
    build:{outDir:published}, preview:{host:'127.0.0.1',port:4321},
    plugins:[{name:'handbook-local-preview',configurePreviewServer(s) {
      s.middlewares.use((req,res,next)=>{
        if (req.url==='/__handbook_live') {
          res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store'});
          res.write('data: '+revision+'\n\n');
          clients.add(res); res.on('close',()=>clients.delete(res));
          return;
        }
        const url=new URL(req.url,'http://localhost');
        let pathname=url.pathname;
        if (pathname.endsWith('/')) pathname+='index.html';
        else if (routes.has(pathname+'/')) {
          res.writeHead(308,{Location:pathname+'/'+url.search});res.end();return;
        }
        req.url='/'+revision+pathname+url.search;
        res.setHeader('Cache-Control','no-store');
        next();
      });
    }}]
  });
  server.printUrls();
  console.log('保存 book/ 中的 Markdown 或 Notebook 后，浏览器会自动刷新。Ctrl+C 退出。');
  running = false;
  if (pending) await update();
} catch (e) {
  for (const watcher of watchers) watcher.close();
  throw e;
}
