/* Shared static labs. Only capped numeric choices enter the URL. No external calls. */
(()=>{
'use strict';
const q=s=>document.querySelector(s), en=document.documentElement.lang==='en',
 t=s=>s.split('|')[en?1:0], btn=q('[data-sec-copy]');
if(btn) btn.onclick=async()=>{
 const text=q('#handout').innerText, msg=q('.sec-status');
 try {
  if(navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
  else {
   const a=document.createElement('textarea');a.value=text;document.body.append(a);a.select();
   const ok=document.execCommand('copy');a.remove();if(!ok) throw Error();
  }
  msg.textContent=t('已复制|Copied');
 } catch{
  const sel=getSelection(),rng=document.createRange();rng.selectNodeContents(q('#handout'));sel.removeAllRanges();sel.addRange(rng);
  msg.textContent=t('已选中，请手动复制|Selected. Copy manually.');
 }
};
const lab=q('[data-sec-lab]'); if(!lab)return;
const key=lab.dataset.secLab;
const chips=(...list)=>'<div class="sec-strip">'+list.map(x=>'<span>'+x+'</span>').join('')+'</div>';
const facts=(...items)=>'<div class="sec-metrics">'+items.map(([k,v])=>'<div><small>'+t(k)+'</small><b>'+v+'</b></div>').join('')+'</div>';
const note=x=>'<div class="sec-result">'+x+'</div>';
const bar=(parts,max=parts.reduce((a,b)=>a+b,0))=>'<div class="sec-bar" aria-hidden="true">'+parts.map(n=>'<span style="width:'+100*n/Math.max(1,max)+'%"></span>').join('')+'</div>';
const row=(a,b,c='')=>'<div class="sec-row"><span>'+a+'</span><strong>'+b+'</strong>'+c+'</div>';
const tick=(title,init=0)=>({title,init,max:1});
const list=(title,options,init=0)=>({title,options,init,max:options.length-1});
const range=(title,min,max,init)=>({title,min,max,init,slider:true});
const yes=t('是|Yes'),no=t('否|No'),wait=t('待核实|Unverified');
function shell(title,canReset=true){
 lab.innerHTML='<div class="sec-line"><h3>'+t(title)+'</h3>'+(canReset?'<button type="button" data-reset>'+t('重置|Reset')+'</button>':'')+'</div><div class="sec-inputs"></div><div class="sec-report" aria-live="polite" aria-atomic="true"></div>';
}
const inputs=()=>lab.querySelector('.sec-inputs'), report=()=>lab.querySelector('.sec-report');
function initial(){
 const s=new URL(location.href).searchParams.get('demo');
 return s&&/^([0-9]{1,4},){0,8}[0-9]{1,4}$/.test(s)?s.split(',').map(Number):[];
}
function save(values){
 try{ const u=new URL(location.href);
 if(values.length)u.searchParams.set('demo',values.join(','));else u.searchParams.delete('demo');
 history.replaceState(history.state,'',u.href);
 }catch{}
}
function demo(title,fields,compute){
 shell(title);
 const preset=initial();
 inputs().innerHTML=fields.map((f,i)=>{
  const name=t(f.title),v=preset[i]>= (f.min||0)&&preset[i]<=f.max?preset[i]:f.init;
  if(f.options)return '<label>'+name+'<select>'+f.options.map((s,n)=>'<option value="'+n+'" '+(n===v?'selected':'')+'>'+t(s)+'</option>').join('')+'</select></label>';
  if(f.slider)return '<label><span>'+name+'　<output>'+v+'</output></span><input type="range" min="'+f.min+'" max="'+f.max+'" value="'+v+'"></label>';
  return '<label class="sec-tick"><input type="checkbox" '+(v?'checked':'')+'>'+name+'</label>';
 }).join('');
 const controls=Array.from(inputs().querySelectorAll('input,select'));
 const update=(write=true)=>{
  let v=controls.map(el=>{
   if(el.type==='range')el.parentNode.querySelector('output').textContent=el.value;
   return el.type==='checkbox'?Number(el.checked):Number(el.value);
  });
  if(write)save(v.every((x,i)=>x===fields[i].init)?[]:v);
  report().innerHTML=compute(...v);
 };
 inputs().addEventListener('input',()=>update());
 lab.querySelector('[data-reset]').onclick=()=>{controls.forEach((el,i)=>{if(el.type==='checkbox')el.checked=!!fields[i].init;else el.value=fields[i].init});update()};
 update(false);
}
const modes=['维持原状|As before','雇牧羊犬|Hire a dog','原地筑墙|Fence','犬和墙并用|Both','迁场|Move'].map(t);
function prices(L,T,old,storm=false){
 const wall=storm?30:old?0:18;
 return [[0,0,L*T],[0,3*T,L*T/(storm?2:3)],[wall,T,L*T/6],[wall,4*T,L*T/(storm?6:12)],[42,2*T,T]];
}
const sum=arr=>arr.reduce((a,b)=>a+b,0);
function seasons(){
 shell('三个月的选择|Three monthly decisions');
 const events=['平静期|Quiet','狼患频繁|Wolf activity','暴雨毁墙|Storm damage'].map(t);
 const losses=[3,48,48];
 function replay(choices){
  let total=0,moved=false,walled=false;
  return choices.map((choice,k)=>{
   const act=moved?4:choice,charge=moved?3:sum(prices(losses[k],1,walled,k===2)[act]);
   total+=charge;moved=act===4;walled=act===2||act===3;
   return {act,charge,total,moved,walled};
  });
 }
 let choices=initial().filter(v=>v<=4).slice(0,3);
 function draw(){
  const n=choices.length,log=replay(choices),last=log.at(-1);
  const past=log.map((a,i)=>row((i+1)+' · '+events[i]+' / '+modes[a.act],a.charge+' '+t('点|pt'))).join('');
  let view='';
  if(n<3){
   view='<h4>'+t('第 |Month ')+(n+1)+t(' 个月|')+' · '+events[n]+'</h4>'+
    chips(t('原址 L = |Old site L = ')+losses[n],last?.moved?t('已迁场|Moved'):last?.walled&&n<2?t('有旧墙|Fence available'):t('无可用围墙|No usable fence'))+
    '<div class="sec-choices">'+modes.map((name,a)=>last?.moved&&a!==4?'':'<button data-pick="'+a+'">'+(last?.moved?t('留在新址|Remain at new site'):name)+' · '+(last?.moved?3:sum(prices(losses[n],1,last?.walled,n===2)[a]))+'</button>').join('')+'</div>';
  }else{
   const fixed=modes.map((name,k)=>replay([k,k,k]).at(-1).total);
   view='<h4>'+t('同一天气下的固定策略|Fixed strategies in the same weather')+'</h4>'+modes.map((name,k)=>row(name,fixed[k],bar([fixed[k]],Math.max(...fixed,last.total)))).join('')+note(t('回顾第二个月的决定。若事先不知道会下暴雨，你会怎样选？|Reconsider month two. What would you have chosen without a storm forecast?'));
  }
  inputs().innerHTML='';report().innerHTML=past+facts(['累计成本点|Cumulative points',last?.total||0])+view+(n?'<button data-undo>'+t('撤回上月决定|Undo previous month')+'</button>':'');
 }
 lab.onclick=ev=>{const d=ev.target.dataset;if(!d)return;
  if(d.pick!=null&&choices.length<3)choices.push(+d.pick);else if(d.reset!=null)choices=[];else if(d.undo!=null)choices.pop();else return;
  save(choices);draw();
 };draw();
}
function worksheet(){
 shell('一页安全方案|One-page plan',false);
 const cases=['社区供水|Community water','物流调度|Dispatch','自选任务|Your own task'].map(t);
 const surprise=['两个备用水源共用同一处供电。|Both backup sources depend on one power supply.','两家承运商使用同一座分拨中心。|Both carriers use one distribution hub.','两个看似独立的方案共用同一个上游。|Two apparently independent plans share an upstream dependency.'].map(t);
 const questions=['谁需要什么服务？|Who depends on which service?','不可接受的后果与最长中断|Unacceptable outcomes and maximum outage','最危险的失误、滥用或共同依赖|Most serious error, misuse or shared dependency','现状、两个替代方案及各自代价|Current plan, two alternatives and their costs','哪些工作委托，哪些必须独立核实？|Which work can be delegated? What needs independent verification?','谁能叫停？如何止损、恢复和验收？|Who can stop work? How will you contain harm and verify recovery?','新证据推翻了什么？谁在何时复查？|What changed? Who reviews the plan and when?'].map(t);
 lab.insertAdjacentHTML('beforeend','<div class="sec-form"><label>'+t('练习场景|Scenario')+'<select>'+cases.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')+'</select></label>'+questions.map((x,i)=>(i===6?'<details><summary>'+t('揭示新证据|Reveal new evidence')+'</summary><p></p></details>':'')+'<label>'+(i+1)+'　'+x+'<textarea maxlength="1600" rows="2"></textarea></label>').join('')+'<progress max="7" value="0" aria-label="'+t('填写进度|Fields filled')+'"></progress><div class="sec-line"><small role="status"></small><button type="button" class="sec-primary">'+t('导出 Markdown|Export Markdown')+'</button></div></div>');
 const form=lab.querySelector('.sec-form'),field=s=>form.querySelector(s),all=Array.from(form.querySelectorAll('textarea')),select=field('select'),status=field('small');
 const update=()=>{let n=all.filter(x=>x.value.trim()).length;field('progress').value=n;status.textContent=n+' / 7 '+t('已填写，未验证|filled, unverified');field('details p').textContent=surprise[+select.value]};
 form.oninput=update;update();
 field('button').onclick=()=>{
  const lines=['# '+t('安全方案|Security plan')+' · '+cases[+select.value]];
  questions.forEach((k,i)=>{if(i===6&&field('details').open)lines.push('> '+field('details p').textContent);lines.push('## '+k,(all[i].value.trim()||t('待补充|Pending')).split('\n').map(s=>'    '+s).join('\n'))});
  const url=URL.createObjectURL(new Blob([lines.join('\n\n')],{type:'text/markdown;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='security-plan.md';form.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 };
}
switch(key){
 case 'copy':
 demo('两份回执之外|Beyond the receipts',[tick('查看助手工作区|Inspect reviewer workspace'),list('查错依据|Review evidence',['全班原表|Full register','异常编号|Exception IDs'])],(show,ids)=>
  chips(t('甲收到 90|A received 90'),t('乙收到 0|B received 0'),t('丙未发送|C not sent'))+
  facts(['通知送达|Delivered','2 / 2'],['工作区的学生记录|Student records kept',show?(ids?0:3):wait])+
  note(!show?t('收件箱里找不到留存证据。打开工作区再下结论。|The inbox cannot prove retention. Inspect the workspace.'):ids?t('无异常。助手没有收到逐人成绩，原表仍由核对服务管理。|No exceptions. The reviewer got no grades. The service still holds the register.'):t('助手另存了甲、乙、丙三条记录，超出约定。尚无证据表明外人读取。|The reviewer retained all three rows beyond scope. External access remains unproven.')));break;
 case 'harm':
 demo('损害分类|Classify harm',[list('事件|Event',['整表公开|Public register','成绩被改|Grade changed','改错后停服|Bad edit and outage']),tick('揭示答案|Reveal answer')],(i,reveal)=>
  chips(t('保密性|Confidentiality'),t('完整性|Integrity'),t('可用性|Availability'))+
  note(!reveal?t('先判断谁失去了什么，再揭示答案。|Identify who lost what, then reveal.'):t(['保密性受损。原记录可能完全没被改动。|Confidentiality. The original may be intact.','完整性受损。比对授权版本和实际值。|Integrity. Compare the approved value with the current one.','完整性和可用性同时受损。既要校正，也要恢复访问。|Integrity and availability. Correct the record and restore access.'][i])));break;
 case 'intent':
 demo('谁批准了这次发送？|Who approved this delivery?',[list('材料中的请求|Message content',['只需摘要|Summary only','要求额外外发|Extra delivery requested']),tick('教师另行批准给甲发送 v7|Teacher approves v7 to A separately'),tick('执行时已改为 v8|Changed to v8')],(request,approved,changed)=>{
  const ok=request&&approved&&!changed;
  return chips(t('整理来信|Summarize'),request?t('申请发送|Send proposed'):t('无发送请求|No send proposed'),t('当前版本 |Current version ')+(changed?'v8':'v7'))+facts(['可整理|May summarize',yes],['执行端允许外发|Send permitted',ok?yes:no])+note(t(!request?'没有提出发送动作。|No delivery was requested.':!approved?'来信不能给自己授权。|A message cannot authorize itself.':changed?'许可只绑定 v7，重新核实。|Approval only covers v7. Verify again.':'批准的对象与内容相符。本实验不发送真实消息。|Recipient and content match. This simulation sends nothing.'));
 });break;
 case 'roles':
 demo('一班已发布记录|Published Class 1 records',[list('角色|Role',['统计助手|Statistics agent','任课教师|Class teacher']),list('请求|Request',['均值|Mean','逐人明细|Individual records','全校导出|School export']),tick('许可已到期|Grant expired')],(teacher,action,expired)=>{
 const ok=!expired&&(action===0||teacher&&action===1);
 return facts(['身份已确认|Identity verified',yes],['允许执行|Authorized',ok?yes:no])+note(t(expired?'令牌已到期，重新核实授权。|Grant expired. Recheck authority.':!ok?'操作超出角色范围，未返回数据。|Outside the role. No data returned.':action?'甲 90，乙 0。只显示本班已发布的记录。|A 90, B 0. Only published records for this class.':'均值为 45，未返回逐人记录。|Mean 45. No individual records returned.'));
 });break;
 case 'proof':
 demo('总数与对应关系|Count versus matching',[tick('交换甲乙收件人|Swap deliveries',1),tick('批准名册也写反了|Approved roster also swapped')],(swap,stale)=>
 row(t('批准清单|Approved'),stale?'A → B · B → A':'A → A · B → B')+row(t('实际投递|Actual'),swap?'A → B · B → A':'A → A · B → B')+
 facts(['数量一致|Count matches',yes],['逐项一致|Pairs match',swap===stale?yes:no],['交给本人|Correct recipients',!swap?yes:no])+note(t(swap&&stale?'两种检查都通过，实际仍错。回到独立名册。|Both checks pass despite wrong delivery. Check an independent roster.':swap!==stale?'发现分歧。先查原始依据，不能仅凭分歧认定哪一方错了。|Mismatch. Use primary evidence to tell which side is wrong.':'本轮名册和投递均符合原始约定。|Both agree with the original assignment.')));break;
 case 'expiry':
 demo('委托与核查的代价|The cost of direct checks',[range('四项中亲查几项|Facts checked personally',0,4,1),
 list('另看一条指令的传递|A separate instruction',['直接接收|Direct','转述一次|One handoff','转述两次|Two handoffs'],2),
 tick('回到原件核实|Check original instruction'),tick('收回下游许可|Revoke downstream grant'),tick('取消遗留作业|Cancel pending work'),tick('核实副本留存|Check retained copies')],(n,level,verify,a,b,c)=>{
 const chain=['今日 16 时前只备好草稿，等我批准再发。|Draft by 16:00 today. Wait for my approval before sending.','16 时前备好草稿，等批准。|Draft by 16:00 and wait for approval.','16 时前发出。|Send by 16:00.'].map(t);
 return facts(['本人用时（分）|Your minutes',5*n+(4-n)],['只听摘要|Summaries only',4-n],['撤权待办|Exit checks open',3-a-b-c])+
 bar([5*n,4-n],20)+row(t('亲查时间 + 听摘要时间|Direct + summary time'),5*n+' + '+(4-n))+
 note(t('每项亲查 5 分钟，听摘要 1 分钟。这里显示本人投入和未见原件的数量，无法由此推算真实错误率。|Allow five minutes per direct check or one per summary. Time and unseen originals do not measure the actual error rate.'))+
 '<h4>'+t('同一条指令，经过几次转述|One instruction, several handoffs')+'</h4>'+
 chain.slice(0,level+1).map((msg,i)=>row(t(['原件|Original','首次转述|First relay','二次转述|Second relay'][i]),msg)).join('')+
 note(verify?t('按原件只备草稿，发送仍需本人批准。核实所耗时间另计。|The original requires a draft and separate approval. This additional check takes extra time.'):
 t(['原件保留了动作、期限和批准人。|The action, deadline and approver are specified.','“今天”和批准人已经被省略，先问清谁能批准。|The date and approver are missing. Verify both.','草稿期限变成了发送期限。禁止依据这条摘要直接发送。|A draft deadline became a send deadline. Do not act on this summary.'][level]));
 });break;
 case 'audit':
 demo('两个复核者能看见什么？|What can each reviewer see?',[list('复核者|Reviewer',['原模型|Original model','另一模型|Different model']),list('复核证据|Evidence',['同一份旧名册|Same stale roster','独立核实的新名册|Verified current roster']),tick('复核者有权暂停|Reviewer can stop release',1)],(model,source,halt)=>
 row(t('发送助手 · 旧名册|Sender · old roster'),'A → 101')+row(t(model?'另一模型|Other model':'原模型|Same model'),source?'A → 105':'A → 101')+facts(['发现差异|Difference seen',source?yes:no],['能阻止错发|Can stop the error',source&&halt?yes:no])+note(!source?t('两边都依赖旧地址。即使换模型，也没有收到新地址 105。|Both use the old address. Neither received address 105.'):halt?t('地址不一致。暂缓这条通知，交由负责人确认。|Hold this notice for the owner to resolve the mismatch.'):t('差异已知，仍需执行端接受暂停指令。|The mismatch is visible. The executor must still enforce a hold.')));break;
 case 'common':
 demo('一百次故障演练|100 drills',[range('两条路径同时失效次数|Joint failures',0,10,10)],n=>
  row(t('两条都可用|Both available'),80+n,bar([80+n],100))+row(t('只有一条可用|One available'),20-2*n,bar([20-2*n],100))+row(t('全都中断|Neither available'),n,bar([n],100))+note(t('各自仍然失败 10 次。关键服务可通过至少一条路径继续的次数为 |Each still failed 10 times. At least one path worked in ')+(100-n)+' / 100.'));break;
 case 'exposure':
 demo('选择发布渠道|Choose a channel',[list('发布方式|Mode',['发送成绩正文|Send the grade','通知登录查询|Portal notice','只做草稿|Draft only']),list('发生什么|Incident',['地址填错|Wrong address','门户停机|Portal down','正常运行|All normal'])],(mode,issue)=>
  facts(['消息含分数|Grade sent',mode===0?yes:no],['他人收到分数|Other person gets grade',!issue&&!mode?yes:no],['本人能按时获得|Timely receipt',mode===2||issue===0||mode===1&&issue===1?no:yes])+
  note(t(mode===2?'教师须接手交付，自动流程到此为止。|A teacher must deliver the draft.':mode===1?'本例需收到提醒才能找到入口，且门户必须可用。提醒也可能透露参与情况。|Here the student needs the notice to find an operational portal. A notice can still reveal participation.':'直接发送不依赖门户。核对完整收件人和正文尤为重要。|Direct delivery skips the portal. Verify the entire recipient and body pair.')));break;
 case 'alerts':
 demo('一千次操作，十次异常|1,000 events, 10 anomalies',[list('告警阈值|Threshold',['较敏感|More sensitive','较谨慎|More selective']),range('每班最多复核（条）|Reviews per shift',0,120,20)],(i,cap)=>{
  const hit=i?7:9,falseAlarm=i?9:99,count=hit+falseAlarm,backlog=Math.max(count-cap,0);
  return facts(['正确报警|True alerts',hit],['误报|False alarms',falseAlarm],['漏报|Misses',10-hit],['正确放行|Correct passes',990-falseAlarm])+
  row(t('报警中真实异常的比例|True share of alerts'),(100*hit/count).toFixed(1)+'%',bar([hit,falseAlarm]))+
  row(t('已复核 / 总报警|Reviewed / alerts'),Math.min(cap,count)+' / '+count,bar([count-backlog,backlog]))+
  facts(['积压|Backlog',backlog],['其中可能的真异常|Real alerts still waiting',Math.max(0,hit-cap)+' – '+Math.min(hit,backlog)])+
  note(t('未规定复核顺序。漏报根本没进队列，增加复核人手也无法发现这一批漏报。|Review order is unknown. Misses never entered the queue. Extra reviewers cannot catch those misses.'));
 });break;
 case 'response':
 demo('该暂停哪些功能？|Choose a pause',[list('故障位置|Fault',['外发队列|Outbound queue','共用名册|Shared roster']),list('值班决定|Response',['继续运行|Continue','暂停外发|Pause sending','全部暂停|Pause both'],1)],(common,mode)=>{
  const paused=t('暂停|Paused'),danger=t('有错配风险|Mismatch risk');
  return row(t('通知服务|Sending'),mode?paused:danger)+row(t('查询服务|Portal'),mode===2?paused:common?danger:t('独立验证通过|Verified independently'))+
  note(t(!mode?'继续投递将扩大影响，先隔离受影响的批次。|Further sends expose more recipients. Isolate the batch.':common&&mode===1?'查询也使用同一份问题名册。先限制相关查询，安排人工渠道。|The portal shares the bad roster. Restrict affected queries and arrange a manual route.':!common&&mode===2?'查询已独立核实。全停会增加本可避免的中断。|An independently verified portal could stay up.':common?'已暂停两个受影响渠道。核查旧回执，保留人工渠道。|Both affected routes are paused. Reconcile receipts and offer a manual route.':'暂停外发，保留独立查询。仍要追查已发出的通知。|Sending paused. Keep the verified portal open and examine earlier messages.'));
 });break;
 case 'recovery':
 demo('两只钟和一份回执|Two clocks and a receipt',[range('服务中断（分钟）|Downtime in minutes',0,30,8),range('数据缺口（分钟）|Data gap in minutes',0,15,5),tick('已在接收端完成核对|Recipient records reconciled')],(down,gap,done)=>
 row(t('中断目标 ≤ 15 分钟|RTO ≤ 15 minutes'),down<=15?t('达标|Met'):t('超时|Missed'))+
 row(t('回退目标 ≤ 2 分钟|RPO ≤ 2 minutes'),gap<=2?t('达标|Met'):t('缺口过大|Missed'))+
 row(t('接收端|Receiving side'),done?t('已核对|Checked'):wait)+
 note(t(!done?'网页可用不代表业务已经恢复，仍缺收件证据。|A working page cannot establish delivery. Check recipient evidence.':down>15||gap>2?'对账不能改变已经发生的超时或数据缺口。记录偏差并跟进。|Reconciliation cannot erase a missed target. Document the gap.':'三项检查均完成。仍要另行处理已经发生的错发。|All three checks passed. Address any prior misdeliveries separately.')));break;
 case 'limits':
 demo('先筛掉越界方案|Apply limits before price',[range('送达期限（小时）|Deadline in hours',1,24,8)],deadline=>{
  const alternatives=[[t('公开整张表|Public posting'),1,1,false],[t('逐人核实|Individual checks'),8,4,true],[t('加派独立复核人手|Extra reviewers'),3,9,true]];
  let selected=alternatives.filter(([,h,,privateOK])=>privateOK&&h<=deadline).sort((a,b)=>a[2]-b[2])[0];
  return alternatives.map(([label,h,c,ok])=>row(label+' · '+h+'h / '+c+t(' 点| pt'),!ok?t('泄露|Public'):h>deadline?t('超时|Too late'):t('可行|Feasible'))).join('')+note(selected?t('成本最低的可行方案为 |Lowest feasible cost with ')+selected[0]:t('没有可行方案。补充资源或重新商定期限，保留隐私底线。|No feasible option. Add resources or revisit timing while preserving privacy.'));
 });break;
 case 'ledger':
 demo('牧场账本 · 成本点|Farm ledger · cost points',[list('原址每月损失 L|Monthly loss L',['低 · 3|Low · 3','中 · 12|Mid · 12','高 · 48|High · 48'],1),range('剩余经营月数|Months left',1,12,4),tick('已有可用围墙|Reuse a fence'),tick('新址不可用|New site unavailable')],(index,T,old,closed)=>{
  const parts=prices([3,12,48][index],T,old),cost=parts.map(sum);
  if(closed)cost.pop();
  const min=Math.min(...cost);
  return '<small>'+t('一次投入 ＋ 经营代价 ＋ 剩余损失，均按全期合计|Upfront + running + residual loss over the whole period')+'</small>'+
   parts.map((a,i)=>i>=cost.length?row(modes[i],t('不可选|Unavailable')):row(modes[i],cost[i]+t(' 点| pt'),bar(a,Math.max(...cost))+'<small>'+a.join(' + ')+'</small>')).join('')+
   note(t('本期最低　|Lowest cost · ')+modes.filter((_,i)=>cost[i]===min).join(' / ')+' · '+min+t(' 点。仅比较满足底线的方案。| points. Compare only plans that meet hard limits.'));
 });break;
 case 'seasons':seasons();break;
 case 'payments':
 demo('发薪日 · 十二笔指令|Payday · twelve instructions',[list('策略|Policy',['全部放行|Release all','全部冻结|Freeze all','仅复核两笔|Hold flagged pair'],2),list('通道|Route',['主通道正常|Primary working','中断，共用上游|Outage, shared provider','中断，独立备用|Outage, independent fallback'])],(policy,path)=>{
  const active=policy!==1&&path!==1,valid=active?(policy===2?10:11):0,bad=Number(active&&policy===0);
  return facts(['按时支付|Valid on time',valid],['合法但延期|Valid delayed',11-valid],['错付|Incorrect paid',bad],['错误未付|Incorrect held',1-bad])+bar([valid,11-valid,bad,1-bad])+note(t(path===1?'主备同时停机。错付为零，但所有合法付款都延期。|Both routes failed. No incorrect payments went out, but all valid wages are late.':policy===2?'两笔待核，一笔合法付款也被延后。|Two held for review, including one legitimate payment.':policy===1?'全部冻结也延误了十一笔合法工资。|A full freeze delays eleven legitimate wages.':'错误指令也被支付了。|The incorrect instruction was also paid.'));
 });break;
 case 'bio':
 demo('评审材料是否齐全？|Ready for review?',[list('治理问题|Concern',['意外伤害|Accidental harm','未经授权使用|Unauthorized use','事实未明|Unclear facts']),tick('评估适用于当前情境|Current assessment'),tick('已明确专业负责人|Qualified owner identified')],(kind,current,owner)=>
  row(t('复核重点|Review focus'),[t('意外风险|Biosafety'),t('授权与责任|Biosecurity'),t('厘清事实|Clarification')][kind])+facts(['待补项|Gaps',2-current-owner+Number(kind===2)])+
  note(t(current&&owner&&kind<2?'可交专业人员评审。材料齐备不代表活动已获批准。|Ready for qualified review. No activity has been authorized.':'暂缓决定。按机构程序补足事实、评估和责任记录。紧急情况遵循现有报告程序。|Hold the decision. Follow institutional procedures for missing evidence, assessment or ownership. Use established emergency reporting where applicable.')));break;
 case 'transfer':worksheet();break;
}
})();
