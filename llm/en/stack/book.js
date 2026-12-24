// Each run has a fresh opaque-origin iframe and short-lived worker.
// No page DOM, parent storage, credentials, network APIs or packages are needed.
(()=>{
 function revealRun(){
   if(location.hash!=='#run')return;
   const cell=document.getElementById('run');
   if(cell){cell.open=true;requestAnimationFrame(()=>cell.scrollIntoView({block:'start'}))}
 }
 window.addEventListener('hashchange',revealRun);revealRun();
 const sandbox=`<!doctype html><meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'">
 <script>
 addEventListener('message',event=>{
  if(event.source!==parent||typeof event.data!=='string')return;
  function start(){
   self.onmessage=e=>{
    let total=0;const lines=[];
    function out(...args){
      if(total>24000)return;
      const line=args.map(x=>{if(typeof x==='string')return x;try{return JSON.stringify(x)??String(x)}catch{return String(x)}}).join(' ');
      total+=line.length;lines.push(line.slice(0,24000));
    }
    try{
      Function('console','"use strict";\\n'+e.data)({log:out,table:out,info:out,warn:out,error:out});
      postMessage(lines.join('\\n').slice(0,24000)+(total>24000?'\\n…Output truncated':'')||'Finished. Use console.log to inspect results.');
    }catch(err){postMessage('Runtime error · '+err.message)}
   };
  }
  try{
   const src=URL.createObjectURL(new Blob(['('+start.toString()+')()'],{type:'text/javascript'}));
   const w=new Worker(src);
   const done=(msg)=>{w.terminate();URL.revokeObjectURL(src);parent.postMessage(String(msg),'*')};
   w.onmessage=e=>done(e.data);w.onerror=e=>done('Runtime error · '+e.message);w.postMessage(event.data);
  }catch(e){parent.postMessage('Run failed · '+e.message,'*')}
 },{once:true})
 <\/script>`;
 document.querySelectorAll('.st-cell').forEach(cell=>{
   const edit=cell.querySelector('textarea'),run=cell.querySelector('[data-eval]'),log=cell.querySelector('[data-log]');
   const initial=edit.value;let end;
   function execute(){
     if(end){end('Stopped.');return}
     const frame=document.createElement('iframe');frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');
     frame.setAttribute('title','Isolated runtime');
     const receive=e=>{if(e.source===frame.contentWindow&&typeof e.data==='string')end(e.data.slice(0,24100))};
     const timer=setTimeout(()=>end('Stopped after 8 seconds. Try fewer iterations.'),8000);
     end=msg=>{clearTimeout(timer);window.removeEventListener('message',receive);frame.remove();run.textContent='▶ Run';log.textContent=msg;end=null;};
     window.addEventListener('message',receive);log.textContent='Running…';run.textContent='■ Stop';
     frame.onload=()=>frame.contentWindow?.postMessage(edit.value,'*');frame.srcdoc=sandbox;cell.append(frame);
   }
   run.onclick=execute;
   cell.querySelector('[data-undo]').onclick=()=>{end?.('');edit.value=initial;log.textContent='Code restored.'};
   edit.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();execute()}};
 });
})();
