(()=>{
 const host=document.querySelector('[data-stack-demo=policy]');
 const {create,session,corpus}=globalThis.PolicyDemo;
 let net=create(42), trial, cache=[],busy=false;
 host.className='pt-lab policy-lab';
 host.innerHTML=`<div class="pt-title"><b>Mark blanks only. Keep zeros.</b><button type="button" data-random>Random weights ↺</button></div>
 <div class="pt-controls">
  <button type="button" class="pt-b go" data-fit>Train 60 steps</button>
  <select aria-label="Initial score" data-value><option value="缺">A · Blank</option><option value="零">A · 0 points</option><option value="有">A · 85 points</option></select>
  <button type="button" class="pt-b" data-new>Restart task</button><output data-acc></output>
 </div>
 <section class="pt-sketch"><div class="pl-grid"><div><small>Grade sheet · copy</small><div class="pl-row"><span>A</span><strong data-cell></strong></div><small data-version></small></div>
  <div><small>Trace · blue from program, yellow from model</small><div data-seq class="pt-tokens"></div><div data-past></div></div></div></section>
 <div class="pt-controls"><button type="button" class="pt-b go" data-step-next></button><button type="button" class="pt-b" data-interrupt>Edit score</button></div>
 <div class="pt-tell" data-policy-log aria-live="polite"></div>`;
 const $=k=>host.querySelector('[data-'+k+']');
 const prompts={'Ready':['Read grade','The program reads state and version. Compare random weights with a trained proposal.','read'],'Awaiting proposal':['Predict action','The model sees three characters and predicts 标 (mark) or 略 (skip).','propose'],'Awaiting check':['Check and apply','Try Edit score first. A version change invalidates the proposal.','apply'],'Awaiting receipt':['Predict next step','成 signals completion. 变 signals an edit. The model generates the last token.','decide']};
 const labels=['Input','Target','State','Action','Receipt','Decision'];
 const gloss={看:'read',甲:'A',乙:'B',缺:'blank',零:'zero',有:'present',标:'mark',略:'skip',成:'success',变:'changed',停:'stop','▸':'start'};
 const reset=()=>{trial=session(net,'甲',$('value').value);cache=[];render()};
 function render(){
  const {value,log,status,marked,version,rounds}=trial.inspect(), task=prompts[status];
  $('cell').textContent=({缺:'　',零:'0',有:'85'})[value];$('cell').classList.toggle('pl-marked',marked);
  $('version').textContent='Version '+version+' · '+(marked?'Highlighted':'Unmarked');
  const acc=corpus.filter(s=>net.predict(s.slice(0,3)).next===s[3]&&net.predict(s.slice(0,5)).next===s[5]).length;
  $('acc').textContent=net.steps+' steps · both predictions correct in '+acc+' / 12 examples';
  $('seq').innerHTML=labels.map((x,i)=>`<span class="pt-box ${log[i]?(i===3||i===5?'warm':''):'off'}"><b>${log[i]?gloss[log[i]]:'·'}</b><small>${x} ${log[i]||""}</small></span>`).join('');
  $('past').textContent=cache.length?'Version changed. Observe again. Previous trace · '+[...cache.at(-1)].map(x=>gloss[x]).join(' → '):'';
  $('policy-log').textContent='Round '+Math.max(1,rounds)+' · '+status.replace(/\.$/,'')+'. '+(status==='Ready'&&rounds?'Stale coordinates. Reread the grade.':task?.[1]|| ({
       Verified:'The program independently verified the mark and the original grade.',
       'Invalid proposal blocked':'The proposed action failed the rule check. No write was made.',
       'Budget exhausted':'The sheet changed during all three rounds. Stop for review.'
     }[status]||'The task has no verified completion.'));
  $('step-next').textContent=task?.[0]||'Restart';
  for(const el of host.querySelectorAll('button,select'))el.disabled=busy;
  $('interrupt').disabled=busy||status!=='Awaiting check';$('fit').disabled=busy||net.steps>=60;
 }
 $('step-next').onclick=()=>{
   const {status,log}=trial.inspect(),task=prompts[status];
   if(!task){reset();return}
   if(status==='Ready'&&log)cache.push(log);
   trial[task[2]]();render()
 };
 $('interrupt').onclick=()=>{trial.change();render()};
 $('fit').onclick=()=>{
   busy=true;
   const tick=()=>{
    for(let i=0;i<4&&net.steps<60;i++)net.step();
    if(net.steps===60){busy=false;reset()}else{render();requestAnimationFrame(tick)}
   };
   tick();
 };
 $('random').onclick=()=>{net=create(42);reset()};
 $('new').onclick=$('value').onchange=reset;reset();
})();
