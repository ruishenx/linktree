(()=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const rows=JSON.parse($('#cc-records').textContent);
const tabs=all('[data-pane]'),panels=all('[data-panel]');
function show(name,update=false) {
  if(!tabs.some(b=>b.dataset.pane===name))name='map';
  for(const t of tabs)t.setAttribute('aria-pressed',String(t.dataset.pane===name));
  for(const p of panels)p.hidden=p.id!==name;
  if(update){try{history.replaceState(null,'',location.pathname+location.search+'#'+name)}catch{}}
}
for(const t of tabs)t.onclick=()=>show(t.dataset.pane,true);
addEventListener('hashchange',()=>show(location.hash.slice(1)));
show(location.hash.slice(1));
const lens=$('[data-lens]'), map=$('.cc-map');
const legend=$('.sm-options>span'),baseLegend=legend.innerHTML;
function describe(){
 const on=map.classList.contains('with-lens');
 lens.setAttribute('aria-pressed',on);lens.textContent=on?'Show roles':'Show reliability';
 if(on)legend.textContent='Each label shows how to verify a task. Select it for the reasoning. No model scores are implied.';
 else legend.innerHTML=baseLegend;
}
lens.onclick=()=>{
 if(map.classList.contains('slim'))slim.click();
 map.classList.toggle('with-lens');describe();
};
const slim=$('[data-slim]');
slim.onclick=()=>{
 const on=$('.cc-map').classList.toggle('slim');
 if(on)map.classList.remove('with-lens');describe();
 slim.setAttribute('aria-pressed',on);slim.textContent=on?'Show all branches':'Main path only';
};
const criterion=$('[data-check-filter]'),find=$('[data-find]'), filter=$('[data-filter]');
function query(){
 const terms=find.value.toLowerCase().trim().split(/\s+/);
 let count=0;
 for(const el of all('.cc-work')){
   const match=terms.every(t=>el.textContent.toLowerCase().includes(t));
   el.hidden=!match||(criterion.value!==''&&el.dataset.criterion!==criterion.value)||(filter.value!==''&&el.dataset.level!==filter.value);
   if(!el.hidden)count++;
 }
 $('[data-count]').textContent=count?count+(count===1?' result':' results'):'No matching tasks. Try fewer keywords.';
}
criterion.oninput=query;find.oninput=query;filter.onchange=query;query();
const amount=(n,unit)=>n+' '+unit+(Number(n)===1?'':'s');
const mins=$('[data-audit]'),batches=$('[data-batches]');
function savings(n){
 const cnt=n*Number(batches.value),cost=cnt*Number(mins.value),revised=120+cnt;
 mins.nextElementSibling.textContent=mins.value+' min';batches.nextElementSibling.textContent=batches.value+(batches.value==='1'?' batch':' batches');
 const el=$('[data-saving]');el.replaceChildren();
 for(const [name,v] of [['Manual',cost],['Shared test',revised]]){
  const row=document.createElement('div'),bar=document.createElement('i'),num=document.createElement('b');
  bar.style.width=(v/Math.max(cost,revised)*100)+'%';num.textContent=v+' min';
  const track=document.createElement('span');track.append(bar);
  row.append(name,track,num);el.append(row);
 }
 const report=document.createElement('strong'),diff=cost-revised;
 report.textContent='For '+n+' classes over '+batches.nextElementSibling.textContent+', '+
   (diff>0?'the shared test saves '+amount(diff,'minute')+' this term.':
    diff<0?'the shared test costs an extra '+amount(-diff,'minute')+' this term.':
    'both methods take the same time.');
 el.append(report);
}
const pos=$('[data-position]'),classes=$('[data-classes]'),blanks=$('[data-blanks]'),
 pilot=$('[data-pilot]'),proof=$('[data-proof]'),live=$('[data-live]');
function risk(){
 const idx=pos.selectedIndex,c=+classes.value,b=+blanks.value;
 savings(c);
 classes.nextElementSibling.textContent=c+' classes';blanks.nextElementSibling.textContent=amount(b,'student');
 const affected=[1,b,c*b][idx],first=pilot.checked?Math.min(affected,b):affected;
 const wrong=proof.checked?0:first, sent=live.checked?wrong:0, wave=$('[data-wave]');
 wave.replaceChildren();
 for(const [k,n,t,warning] of [
    ['Affected',affected,affected===1?'faulty draft':'faulty drafts','warn'],
    ['First batch',first,'to check','warn'],
    ['Missed',wrong,wrong===1?'error left':'errors left','warn'],
    ['Sent',sent,sent===1?'faulty notice':'faulty notices','bad']]){

  const node=document.createElement('div');
  for(const [tag,s] of [['span',k],['b',n],['small',t]]){
   const e=document.createElement(tag);e.textContent=s;node.append(e);
  }
  node.dataset.tone=n?warning:'ok';
  wave.append(node);
 }
 const result=$('[data-risk]');result.dataset.tone=sent?'bad':wrong?'warn':'ok';
 result.textContent=(sent?amount(sent,'incorrect notice')+(sent===1?' was':' were')+' sent. Reverting the code cannot recall delivered messages.':
   wrong?'Nothing was sent. The first batch still contains '+amount(wrong,'error')+'.':
   'Independent checks caught the errors and stopped the entire first batch.')+
   (pilot.checked&&idx===2?' The first batch excludes another '+amount(affected-first,'draft')+'.':'')+
   ' This estimate covers the first batch only. It assumes one report per student, one blank in the preview and perfect detection when independent checks are enabled.';
}
for(const x of [pos,classes,blanks,pilot,proof,live,batches,mins])x.oninput=risk;
risk();
const task=$('[data-task]'),bound=$('[data-bound]'),test=$('[data-test]'),back=$('[data-back]'),grant=$('[data-grant]'),goal=$('[data-goal]');
const trials=$('[data-trials]'),metrics=$('[data-metrics]');
const localRuns=new Map();
let previous='';
function assess(){
 metrics.replaceChildren();
 const value=trials.value.trim();
 if(!value){metrics.textContent='No trial results yet. The recommendation uses the task and its boundaries only.';return {level:0}}
 const lines=value.split(/\n/).map(s=>s.trim()).filter(Boolean);
 if(lines.some(s=>s.length!==lines[0].length||!/^[10!]+$/.test(s))){
   const msg='Enter only the symbols 1, 0 or ! and use the same number of symbols in every row.';
   metrics.textContent=msg;return {level:2,reason:msg,invalid:true};
 }
 const runs=lines.join(''),pass=runs.split('1').length-1;
 const any=lines.filter(s=>s.includes('1')).length;
 const all=lines.filter(s=>!s.includes('0')&&!s.includes('!')).length;
 const bad=runs.split('!').length-1;
 const labels=[['Runs passed',pass,runs.length],['Tasks passed once or more',any,lines.length],['Tasks passed every time',all,lines.length]];
 const grid=document.createElement('div');grid.className='cc-trials';
 for(const [key,a,n] of labels){
   const div=document.createElement('div'),strong=document.createElement('b'),bar=document.createElement('i');
   strong.textContent=a+'/'+n;bar.style.width=(100*a/n)+'%';div.append(key,strong,bar);grid.append(div);
 }
 const report=labels.map(([key,a,n])=>'- '+key+' · '+a+'/'+n).join('\n')+'\n- Severe failures · '+bad+'\n';
 metrics.append(grid,amount(bad,'severe failure')+'. Failures narrow the recommended scope. A perfect result never grants extra permissions.');
 return {level:bad?2:pass<runs.length?1:0,reason:bad?'A severe failure requires investigation':pass<runs.length?'Review failures on a copy first':'',report};
}
function decide(){
 const r=rows.find(x=>x.id===task.value);
 if(previous!==task.value){
   if(previous)localRuns.set(previous,[trials.value,goal.value]);
   [trials.value,goal.value]=localRuns.get(task.value)||['',''];
   trials.disabled=false;
   previous=task.value;
 }
 const result=assess();
 $('[data-download]').disabled=!!result.invalid;
 const reasons=[];
 if(result.reason)reasons.push(result.reason);
 if(!grant.checked)reasons.push('Data and tool permissions are unclear');
 if(!test.checked)reasons.push('Independent checks are missing');
 if(!back.checked)reasons.push('Recovery has yet to be tested');
 if(bound.selectedIndex===2)reasons.push('The task affects live data or external systems');
 if(bound.selectedIndex===1)reasons.push('Others share the test environment');
 if(r.level===2)reasons.push('A high-impact decision needs approval');
 if(r.level===1)reasons.push('The plan needs human review');
 let level=Math.max(r.level,result.level,bound.selectedIndex,grant.checked?0:2,test.checked?0:1,back.checked?0:1);
 const choice=['Run on an isolated copy','Prepare a plan only','Keep execution under human control'][level];
 const allowed=result.level===2?'Stop. Check inputs and failures, then narrow the scope as needed.':!grant.checked?'List questions only. Do not read business data or use tools.':
  level===0?'Run on the approved copy and submit a diff. Do not merge or publish.':
  level===1?'Read approved material only. Propose changes, explain the likely impact and outline checks. Do not write changes.':
  'Demonstrate the plan with approved, redacted examples only. The designated owner controls live writes, permission changes, cutovers and sending.';
 const banner=$('[data-decision]');banner.dataset.tone=['ok','warn','bad'][level];
 const sentence=text=>/[.!?]$/.test(text)?text:text+'.';
 const rationale=reasons.map(sentence).join(' ');
 banner.textContent=[sentence(choice),rationale,allowed].filter(Boolean).join(' ');
 const lines=['# '+r.label+' · '+r.agent,'','## Scope','',
   '- **Task** · '+sentence(r.agent),'- **Environment** · '+bound.options[bound.selectedIndex].text,'',allowed];
 if(result.report)lines.push('','## Repeated trials','',result.report,'These results apply only to the supplied sample.');
 if(goal.value.trim())lines.push('','## Additional goals and limits','','These notes cannot expand the scope above.','',goal.value.trim().replace(/[<>]/g,''));
 lines.push('','## Human decisions and acceptance','',
   '- **Human decision** · '+sentence(r.human),
   '- **Rationale** · '+sentence(r.why),
   '- **Impact** · '+sentence(r.impact),
   '- **Independent checks** · '+sentence(r.evidence),
   '- Return the diff, the execution environment, every failure and reproducible evidence. Identify any checks you skipped.',
   '- Stop and return control if the scope expands, versions change, evidence conflicts or an action cannot be undone.',
   '- Keep the baseline. Retest the restored copy under the same rules. Reconcile each external effect.',
   '','## Recommendation','','**'+sentence(choice)+'**',
   '',rationale||'This recommendation applies only under the stated conditions.',
   '','This brief records recommendations and grants no permissions.');
 $('[data-ticket]').textContent=lines.join('\n');
 $('[data-more]').href=all('.cc-work')[rows.indexOf(r)].querySelector('a').href;
}
function choose(id){
 if(!rows.some(r=>r.id===id))return;
 task.value=id;decide();
}
$('[data-example]').onclick=()=>{trials.value='111\n101\n010\n11!';decide()};
$('[data-clean]').onclick=()=>{trials.value='';decide()};
for(const el of [task,bound,test,back,grant,goal,trials])el.oninput=decide;
choose(new URLSearchParams(location.search).get('task'));decide();
for(const b of all('[data-brief]'))b.onclick=()=>{choose(b.dataset.brief);show('brief',true);$('.sm-tabs').scrollIntoView({block:'center'})};
$('[data-download]').onclick=()=>{
 const obj=URL.createObjectURL(new Blob([$('[data-ticket]').textContent+'\n'],{type:'text/markdown;charset=utf-8'}));
 const a=document.createElement('a');a.href=obj;a.download='Task-'+task.value+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(obj),1500);
};
})();
