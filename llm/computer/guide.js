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
 lens.setAttribute('aria-pressed',on);lens.textContent=on?'看人机分工':'看可靠性';
 if(on)legend.textContent='按任务能否独立验真分类。点标签看依据，非模型实测排名。';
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
 slim.setAttribute('aria-pressed',on);slim.textContent=on?'展开全部分支':'只看主线';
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
 $('[data-count]').textContent=count?count+' 项':'没有符合的任务，试试减少关键词。';
}
criterion.oninput=query;find.oninput=query;filter.onchange=query;query();
const mins=$('[data-audit]'),batches=$('[data-batches]');
function savings(n){
 const cnt=n*Number(batches.value),cost=cnt*Number(mins.value),revised=120+cnt;
 mins.nextElementSibling.textContent=mins.value+' 分钟';batches.nextElementSibling.textContent=batches.value+' 次';
 const el=$('[data-saving]');el.replaceChildren();
 for(const [name,v] of [['逐班核对',cost],['共享测试',revised]]){
  const row=document.createElement('div'),bar=document.createElement('i'),num=document.createElement('b');
  bar.style.width=(v/Math.max(cost,revised)*100)+'%';num.textContent=v+' 分';
  const track=document.createElement('span');track.append(bar);
  row.append(name,track,num);el.append(row);
 }
 const report=document.createElement('strong'),diff=cost-revised;
 report.textContent='按 '+n+' 班 × '+batches.value+' 批计算，'+(diff>0?'节约 '+diff+' 分钟。':diff<0?'本学期多投入 '+(-diff)+' 分钟。':'两种办法工时相同。');
 el.append(report);
}
const pos=$('[data-position]'),classes=$('[data-classes]'),blanks=$('[data-blanks]'),
 pilot=$('[data-pilot]'),proof=$('[data-proof]'),live=$('[data-live]');
function risk(){
 const idx=pos.selectedIndex,c=+classes.value,b=+blanks.value;
 savings(c);
 classes.nextElementSibling.textContent=c+' 班';blanks.nextElementSibling.textContent=b+' 人';
 const affected=[1,b,c*b][idx],first=pilot.checked?Math.min(affected,b):affected;
 const wrong=proof.checked?0:first, sent=live.checked?wrong:0, wave=$('[data-wave]');
 wave.replaceChildren();
 for(const [k,n,t] of [['规则覆盖',affected,'份错误草稿'],['首批范围',first,'份待验'],['通过检查',wrong,'份错误结果'],['送到外部',sent,'份误发']]){
  const node=document.createElement('div');
  for(const [tag,s] of [['span',k],['b',n],['small',t]]){
   const e=document.createElement(tag);e.textContent=s;node.append(e);
  }
  node.dataset.tone=n?(k==='送到外部'?'bad':'warn'):'ok';
  wave.append(node);
 }
 const result=$('[data-risk]');result.dataset.tone=sent?'bad':wrong?'warn':'ok';
 result.textContent=(sent?'已误发 '+sent+' 份。撤销代码不能收回已送达的通知。':wrong?'未外发，内部仍有 '+wrong+' 份错误结果。':'独立规则拦截首批错误，暂停整个批次。')+
   (pilot.checked&&idx===2?' 其余 '+(affected-first)+' 份尚未进入首批。':'')+
   ' 假设每人一份、预览恰好选中一条空白、检查能识别全部空白，且只观察首批。';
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
 if(!value){metrics.textContent='未输入试验记录。下面仅给出按任务边界制定的建议。';return {level:0}}
 const lines=value.split(/\n/).map(s=>s.trim()).filter(Boolean);
 if(lines.some(s=>s.length!==lines[0].length||!/^[10!]+$/.test(s))){
   const msg='记录格式不符。仅填 1、0、!，每行长度要相同。';
   metrics.textContent=msg;return {level:2,reason:msg,invalid:true};
 }
 const runs=lines.join(''),pass=runs.split('1').length-1;
 const any=lines.filter(s=>s.includes('1')).length;
 const all=lines.filter(s=>!s.includes('0')&&!s.includes('!')).length;
 const bad=runs.split('!').length-1;
 const labels=[['按尝试',pass,runs.length],['至少一次',any,lines.length],['每次都过',all,lines.length]];
 const grid=document.createElement('div');grid.className='cc-trials';
 for(const [key,a,n] of labels){
   const div=document.createElement('div'),strong=document.createElement('b'),bar=document.createElement('i');
   strong.textContent=a+'/'+n;bar.style.width=(100*a/n)+'%';div.append(key,strong,bar);grid.append(div);
 }
 const report=labels.map(([key,a,n])=>key+' '+a+'/'+n).join('，')+'，严重失败 '+bad+' 次。';
 metrics.append(grid,'严重失败 '+bad+' 次。已观测到的失败会收紧建议，全部通过也不会自动扩大权限。');
 return {level:bad?2:pass<runs.length?1:0,reason:bad?'有严重失败，先停下并复盘':pass<runs.length?'存在失败记录，先在副本复核':'',report};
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
 if(!grant.checked)reasons.push('尚未确认可见数据与可用工具');
 if(!test.checked)reasons.push('缺少独立的验收依据');
 if(!back.checked)reasons.push('恢复路径未经演练');
 if(bound.selectedIndex===2)reasons.push('涉及真实记录或对外动作');
 if(bound.selectedIndex===1)reasons.push('涉及其他人使用的环境');
 if(r.level===2)reasons.push('涉及高影响决定');
 if(r.level===1)reasons.push('方案尚需人工核对');
 let level=Math.max(r.level,result.level,bound.selectedIndex,grant.checked?0:2,test.checked?0:1,back.checked?0:1);
 const choice=['可在隔离副本执行','只准备方案','人工掌握执行权'][level];
 const allowed=result.level===2?'暂不执行。先核对失败与输入，必要时重新限定任务。':!grant.checked?'仅列待澄清问题，不读取业务资料或调用工具。':
  level===0?'可以在获准的隔离副本运行并提交差异。不得自行合入或发布。':
  level===1?'只读分析已授权材料，输出候选变更、预期影响与验证计划。暂不写入。':
  '仅用获准的脱敏样本说明方案。真实写入、授权、切换或发送留给指定负责人。';
 const banner=$('[data-decision]');banner.dataset.tone=['ok','warn','bad'][level];
 banner.textContent=choice+'。'+(reasons.length?reasons.join('，')+'。':'')+allowed;
 const lines=['# '+r.label+' · '+r.agent,'','## 工作边界','', '目标为'+r.agent+'。执行环境为'+bound.options[bound.selectedIndex].text+'。',allowed];
 if(result.report)lines.push('','## 重复试验','',result.report,'以上只适用于填入的这批样本。');
 if(goal.value.trim())lines.push('补充约束（不得放宽上述范围）','',goal.value.trim().replace(/[<>]/g,''));
 lines.push('','## 人工决定与验收','','- 由人把关 ／ '+r.human+'。','- 判断依据 ／ '+r.why,'- 注意影响 ／ '+r.impact+'。','- 独立验收 ／ '+r.evidence+'。','- 交回变更前后差异、运行环境、完整失败项与可重放证据。未运行的检查明确标为未运行。','- 遇到范围扩大、版本变动、证据冲突或不可逆动作，停止并交还控制权。','- 先保留基线。恢复副本后按同一规则复验，外部副作用逐条对账。','','## 当前判断','','**'+choice+'**。'+(reasons.length?reasons.join('，')+'。':'仅在本次输入条件成立时适用。'),'','此单记录分工建议，本身不授予权限。');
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
