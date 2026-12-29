// The routes are editorial trial plans, never predicted success rates.
(function(){
'use strict';
const root=document.querySelector('[data-triage]');
if(!root)return;
const page=root.dataset.triage, en=document.documentElement.lang==='en', L=(zh,english)=>en?english:zh;
const args=new URLSearchParams(location.search);
const J=window.judgment,profile=J.input;
const at=(k,d,n)=>/^\d+$/.test(args.get(k)) && +args.get(k)<n?+args.get(k):d;
const rows=JSON.parse(document.querySelector('#arc-data').textContent);
const href=k=>document.querySelector('[data-jump="'+k+'"]').getAttribute('href');
const tasks=L(['确定计算','抽取与改写','归纳分类','多规则判断','反馈探索','开放方案','目标与取舍'],['Compute','Extract or edit','Infer a pattern','Combine rules','Explore with feedback','Design alternatives','Set objectives']);
const refs=L(['只有意图','有要求，缺原件','有依据和样例','含反例与验收'],['Intent only','Brief, missing sources','Sources and examples','Counterexamples and tests']);
const grants=L(['严格照做','局部调整','自选方法','限步探索'],['Follow exactly','Local edits','Choose a method','Bounded iteration']);
const zones=L(['国际云','大陆云','本地模型'],['International cloud','Mainland cloud','Local model']);
const {model,keys,opts,caps,limit,auxOnly,choose,assess,plan}=window.bookFit;
const result=L(['可复算的唯一结果','原句与字段对照','标签、反例与弃答项','带出处的规则判断表','可回放的试验记录','竞争方案与证伪实验','供负责人签署的取舍清单'],['Reproducible output','Source spans and fields','Labels, counterexamples and abstentions','Sourced decision table','Replayable experiment log','Competing proposals and falsification tests','Trade-offs for owner sign-off']);
const check=L(['用程序核对输入、边界与舍入。','逐项比对原文，数字、否定和单位不可变。','用未见近似句盲测，歧义交人。','按生效版本遍历例外和冲突，金额交程序。','只在副本复现，用隐藏测试判断，连续两步无进展就停。','独立评审相反假设，验证关键预测，再由人取舍。','目标、损失上限及例外只由负责人决定。'],['Check inputs, boundaries and rounding in code.','Compare numbers, negation and units against source spans.','Test unseen minimal pairs. Escalate ambiguity.','Test policy versions and exceptions. Calculate amounts in code.','Use a copy and hidden tests. Stop after two unproductive steps.','Blind-review competing hypotheses and test key predictions. A person chooses.','Only the owner sets objectives, loss limits and exceptions.']);
const action=L(['沿用指定顺序，空缺留白。','只改措辞或排列，禁止补写事实。','可换分析方法，保留证据链与备选。','可在副本试验并修订，最多五步，两次无进展即停。'],['Follow the given steps and leave gaps blank.','Vary wording or order only. Preserve facts.','Choose the method and keep evidence and alternatives.','Iterate in a copy for up to five steps. Stop after two without progress.']);
const supply=L(['先问清目标、禁止事项与合格样例。','索取原件、版本和一个正例。','补一对反例与独立验收器，再考虑放宽权限。','封存一批未见样本，验收时禁止泄露答案。'],['Ask for the goal, exclusions and an acceptable example.','Request originals, versions and a positive example.','Add a negative case and independent check before expanding scope.','Keep a holdout set out of the prompt.']);
const original=at('tier',[1,2,3,4,4,5,0,6][at('job',2,8)],7);
const access=at('access',0,3),checked=at('checked',1,2),write=at('write',0,2);
const zone=Math.max(access,at('zone',access,3)),rr=at('r',2,4),aa=at('aLevel',2,4);
const select=(k,title,values,sel)=>`<label>${title}<select name="${k}">${values.map((v,i)=>`<option value="${i}" ${sel===i?'selected':''}>${v}</option>`).join('')}</select></label>`;
const numbered=(arr,c)=>arr.map((v,i)=>c+i+' · '+v);
const axes=(t,r,a)=>select('task',L('任务难度','Task'),numbered(tasks,'T'),t)+select('refs',L('指令与参考','Instructions and evidence'),numbered(refs,'R'),r)+select('grant',L('愿意授权','Discretion offered'),numbered(grants,'A'),a);
const pct=x=>x==null?'—':x.toFixed(2)+'%';
const usd=x=>x==null?'—':'$'+x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const link=(k,label,params,primary=false)=>`<a class="${primary?'pk-primary':'tr-link'}" href="${href(k)}?${new URLSearchParams(params)}">${label} →</a>`;
const val=k=>+root.querySelector('[name="'+k+'"]').value;

function retained(){
 const valid={...J.meta(profile),tier:original,r:rr,aLevel:aa,zone,priority:at('priority',0,2),mem:at('mem',0,2)};
 Object.assign(valid,{access,checked,write,mode:auxOnly(original,rr)?1:at('mode',0,2)});
 for(const k of ['ca','cb'])if(opts(zone,valid.mem).includes(args.get(k)))valid[k]=args.get(k);
 // Only carry known configuration keys. The URL never contains the brief text.
 for(let i=0;i<3;i++){
  const [a,b]=['ra'+i,'rb'+i].map(k=>args.get(k));
  if(a!==b&&[a,b].every(k=>opts(i,valid.mem).includes(k))){
   valid['ra'+i]=a;valid['rb'+i]=b;
  }
 }
 return valid;
}
const tag=(t,r,a)=>`T${t} · R${r} · A${a}`;

const symbol=L('缺少同配置成绩','No matching score');
function evidence(k){
 const m=model[k],row=rows.find(d=>d.model===m.arc&&d.effort===m.eff);
 if(row)return `ARC-1 ${pct(row.a1)} · ARC-2 ${pct(row.a2)}<br>ARC-3 · ${L('标准','Standard')} ${pct(row.a3)} / ${L('适配','Adapter')} ${pct(row.adapter)}${row.partial?' †':''}`;
 if(k==='df')return L('1214 送测 Max 为 1.23% / 16.12%，客户端档位未对齐。','1214 Max scored 1.23% / 16.12%. Client effort unconfirmed.');
 if(!row&&m.z===2)return L('量化配置未送测。先跑本机留出集。','No matched quantized run. Test a local holdout.');
 if(m.arc)return m.arc+' · '+L('仅有静态题对照，ARC-3 缺测。','Static results only. No ARC-3 score.');
 return 'ARC-3 · '+symbol;
}
if(page==='ch07'){
 const names=[...new Set(rows.map(d=>d.model))];
 const focus=keys(zone).includes(args.get('focus'))?args.get('focus'):null;
 const given=focus?model[focus].arc:args.get('model');
 const sets=[['GPT-6 Luna','GPT-6.2 Sol','GPT-6.3 Astra'],names.filter(s=>!s.startsWith('GPT'))];
 const first=sets[1].includes(given)||(!given&&zone>0)?1:0;
 root.innerHTML=`<div class="tr-top">${select('family',L('展开逐档数据','Show settings'),L(['国际云 · 16 档','大陆与本地 · 送测版本'],['International · 16 settings','Mainland and local · checkpoints']),at('family',first,2))}
 ${select('metric',L('对照指标','Compare'),['ARC-AGI-3', 'ARC-AGI-2 / 1'],at('metric',0,2))}</div><div data-board></div>`;
 function display(event){
 const loc=new URL(location.href);loc.searchParams.set('family',val('family'));loc.searchParams.set('metric',val('metric'));if(event)try{history.replaceState(null,'',loc)}catch{}
 const v3=!val('metric'), list=sets[val('family')];
 root.querySelector('[data-board]').innerHTML=`<p class="pk-note">${L('半私有集 · 12-27 快照 · 12-28 增补 Luna · 2026-12-29 复核七个结果页。— 缺测，† 送测记录有覆盖提示。','Semi-private · 2026-12-27 snapshot · Luna added Dec 28 · seven results reviewed Dec 29, 2026. — missing. † coverage caveat.')} ${v3?L('费用为整套美元。','USD per run.'):L('费用为每题美元。','USD per task.')}</p>`+
 (focus?`<p class="pk-rubric">${model[focus].name} · ${evidence(focus)} ${model[focus].z?L('下表只作版本对照，不给当前入口补分。','Checkpoint context only. No score is assigned to this product.'):''}</p>`:'')+
 list.sort((a,b)=>Number(b===given)-Number(a===given)).map(n=>{
 let data=rows.filter(x=>x.model===n);
 return `<h3><a target="_blank" rel="noopener" href="${data[0].url}">${n} ↗</a></h3><table class="tr-table"><thead><tr><th>${L('送测档','Effort')}</th><th>${v3?L('标准','Standard'):'ARC-2'}</th><th>${v3?L('厂商适配','Adapter'):'ARC-1'}</th></tr></thead><tbody>${data.map(r=>{
 const cell=(score,cost)=>`<td><div style="--score:${score||0}%">${pct(score)}</div><small>${usd(cost)}</small></td>`;
 return `<tr class="${focus&&n===given&&model[focus].eff===r.effort?'tr-match':''}"><th scope="row">${r.effort==='Max'?'MAX':r.effort}${r.partial?' †':''}</th>${v3?cell(r.a3,r.c3)+cell(r.adapter,r.adapterCost):cell(r.a2,r.c2)+cell(r.a1,r.c1)}</tr>`;
 }).join('')}</tbody></table>`;
 }).join('')+`<div class="pk-actions">${link('part4',L('返回选型','Choose candidates'),retained())}</div>`;
 }
 root.onchange=display;display();return;
}

const labels=L(['独立完成','限定协作'],['Solo','Assist']);
const briefTag=(t,r,a)=>'T'+t+' · '+tasks[t]+'　R'+r+' · A'+a;
const allowedPair=(keys,z,mem)=>keys[0]!==keys[1] && keys.every(k=>opts(z,mem).includes(k));
const restored=retained();
function trialPair(t,r,a,z,mem,priority) {
  const saved = z===zone ? [restored.ca,restored.cb] : [restored['ra'+z],restored['rb'+z]];
  return allowedPair(saved,z,mem) ? saved : choose(t,r,a,z,mem,priority);
}
if(page==='ch09'||page==='outage'){
 const pair=trialPair(original,rr,aa,zone,restored.mem,restored.priority);
 const scores=pair.map(k=>assess(k,original,rr,aa));
 const assist=auxOnly(original,rr)||restored.mode===1;
 const bound=assist?0:Math.min(...scores.map(x=>x.allowed));
 const matched=pair.map(k=>assess(k,original,rr,bound));
 const step=plan(original,rr,aa);
 const scope=assist?step.label:original===5&&window.bookFit.demand(original,rr,aa).brainstorm?L('生成候选，由人筛选','Human-screened ideas'):result[original];
 const warning=(!checked&&zone===2?L('本地尚未通过验收，仅作试验。','Local test pending. Trial only. '):'')+
  (write?L('不可逆操作需另行审批。','Approve irreversible actions separately. '):'');
 root.innerHTML=`<div class="tr-context">${tag(original,rr,aa)} · ${L('试验上限','Trial cap')} A${bound} · ${link('part4',L('修改条件','Change brief'),restored)}</div>`;
 if(page==='ch09'){
  root.insertAdjacentHTML('beforeend',`<div class="fit-note"><strong>${assist?L('只验收辅助步骤','Assistance only'):L('验收原任务','Original task')} · ${scope}</strong><div>${warning}${assist?step.action+' '+step.gate:check[original]}</div><small>${L('按共同授权计算的试选分','Fit at the shared cap')}　${matched.map((x,i)=>(i?'B':'A')+' '+x[assist?'support':'direct'].value+'/100').join('　')}　${L('以实际验收决定是否采用。','Use measured results to decide.')}</small></div>`);
 }
 window.bookTrial={r:rr,a:aa,cap:bound,zone,access,checked,write,assist,scope,labels:pair.map(k=>model[k].name),scores:matched,params:restored};
 return;
}

const get=k=>root.querySelector('[name="'+k+'"]');
const settings=select('access',L('数据允许去哪里','Permitted routes'),L(['全部均获准','大陆云与本地','仅本地'],['All permitted','Mainland and local','Local only']),access)
 +select('priority',L('试用顺序','Trial order'),L(['节省额度优先','减少返工优先'],['Conserve quota','Reduce rework']),restored.priority)
 +select('mem',L('本地设备','Local hardware'),['16 GB · RTX 5070 Ti','128 GB · DGX Spark'],restored.mem)
;
root.innerHTML=`<div class="pk-controls">${axes(original,rr,aa)}</div>
  <div class="pk-controls tr-settings">${settings}</div>
  <input type="hidden" name="zone" value="${zone}">
  <div data-plan></div>`;
let selected=[],requested=restored.mode;
const shortName=k=>model[k].name.replace('WorkBuddy · ','');
const mark=(n,label,cls)=>`<span class="fit-row ${cls}"><span>${label}</span><span class="fit-track"><i style="width:${n}%"></i></span><b>${n}</b></span>`;
const math=x=>`${x.base} × ${x.match} × ${x.ref} × ${x.freedom} ${Math.abs(x.base*x.match*x.ref*x.freedom-x.value)<1e-8?'=':'≈'} <b>${x.value}</b>`;
function diagram(brief,pairs,mode,params){
 const {t,r,a,z,permit}=brief;
 const routes=pairs.map(pair=>assess(pair[0],t,r,a));
 const nodes=routes.map((p,i)=>{
  const blocked=i<permit;
  const h=blocked?L('未授权','Blocked'):i===z?L('已选','Selected'):L('查看','Select');
  return `<button type="button" class="fit-node" data-route="${i}" aria-pressed="${i===z}" ${blocked?'disabled':''}>
   <span class="fit-title"><strong>${zones[i]}</strong><small>${h}</small></span>
   <span class="fit-name">${shortName(p.key)}</span>
   ${mark(p.direct.value,labels[0],'solo')}${mark(p.support.value,labels[1],'help')}
   ${blocked?`<span class="fit-lock">${L('仅作对照，禁止发送','Comparison only. No transfer.')}</span>`:''}
  </button>`;
 }).join('');
 const legend=L('每路显示候选 A 的适配分，满分 100。点击分支切换。分数是试用建议，不代表成功率。','Each route shows setup A out of 100. Select a branch. Scores are trial guidance, not success rates.');
 return `<div class="fit-map" data-current="${z}">
    <div class="fit-source">${briefTag(t,r,a)}</div>
    <div class="fit-fork" role="group" aria-label="${L('三条模型路线','Three routes')}">${nodes}</div>
    <div class="fit-sink" role="status">${zones[z]}　·　${mode?L('协作','Assist'):L('原任务','Original')}　·　${mode?plan(t,r,a).label:(t===5&&window.bookFit.demand(t,r,a).brainstorm?L('生成候选，由人筛选','Ideas for human screening'):result[t])}</div>
   </div>
   <div class="fit-caption">${legend}</div>
   <details class="fit-rule"><summary>${L('分数怎么算？展开三条路线的计算过程','How is each score calculated?')}</summary>
   <p>${L('将角色基准、能力匹配、资料完整度、自主范围匹配相乘，最后取整。M 与 A 上限为试验假设，每路按本路首选配置单独算。','Multiply role baseline × capability × evidence × discretion, then round. M and A limits are trial assumptions for each first choice.')}</p>
   <div class="fit-audit">${routes.map((p,i)=>`<div><strong>${zones[i]} · M${model[p.key].m} / A${p.allowed}</strong><span>${labels[0]}　${math(p.direct)}</span><span>${labels[1]}　${math(p.support)}</span></div>`).join('')}</div>
   <p>${L('本单独立完成要求','Solo target')} M${routes[0].direct.d} / A${routes[0].direct.required} · ${L('协作只要求','Support target')} M${routes[0].support.d} / A0。 ${L('同分时先做同题验收，再比合格件成本。未授权路线仅作假设对照。','Break ties with matched trials and cost per accepted job. Blocked routes are hypothetical.')}</p>
   ${link('ch07',L('07 逐档证据、系数与算例','07 Evidence and formulas'),params)}</details>`;
}
function cards(pair,choices,params,t,r,a){
 return `<div class="tr-choices">${pair.map((k,i)=>{
  const m=model[k],score=assess(k,t,r,a);
  return `<section><label>${i?L('B · 对照配置','B · Comparison'):L('A · 图中配置','A · In diagram')}
   <select name="${i?'cb':'ca'}" aria-label="${i?'B':'A'}">${choices.map(key=>`<option value="${key}" ${key===k?'selected':''}>${model[key].name}</option>`).join('')}</select></label>
   <div class="fit-pair"><b>${labels[0]} ${score.direct.value}</b><b>${labels[1]} ${score.support.value}</b><small>${L('试估','Trial')} M${m.m} · ≤ A${m.limit}</small></div>
   <p>${evidence(k)}</p><small>${link('ch07',L('核对送测版本','Check benchmark'),{...params,focus:k})}</small></section>`;
 }).join('')}</div>`;
}
function routeComment(t,r,a,allowed,z,assist){
 const stop=assist;
 const ceiling=stop?0:allowed;
 const scope=r<2?supply[r]:t===6?L('只列分歧，决定权归人。','List disagreements. The owner decides.'):t===0?L('唯一结果交程序复算。','Use code for the exact result.'):assist?plan(t,r,a).label:action[ceiling];
 const pending=z===2&&!checked?L('本机尚未验证，只能先试跑。','Local tests pending. Trial only. '):'';
 const extra=write?L('任何不可逆动作都要独立审批。','Irreversible actions need separate approval. '):'';
 const text=L('两套同题试验的共同上限','Shared trial cap')+' A'+ceiling+'　'+(stop?L('只做指定的一步。','One prescribed step only.'):scope)+' '+pending+extra;
 return `<p class="pk-note">${text}</p>`;
}
function draw(change='init'){
 const t=val('task'),r=val('refs'),a=val('grant'),permit=val('access'),mem=val('mem'),priority=val('priority');
 const z=Math.max(permit,val('zone'));
 get('zone').value=z;
 const only=auxOnly(t,r);
 const demand=window.bookFit.demand(t,r,a);
 if(change==='init')selected=zones.map((_,i)=>trialPair(t,r,a,i,mem,priority));
 if(['task','refs','grant','case','priority'].includes(change))selected=zones.map((_,i)=>choose(t,r,a,i,mem,priority));
 if(change==='mem')selected[2]=choose(t,r,a,2,mem,priority);
 if(['ca','cb'].includes(change)){
  const pair=[get('ca').value,get('cb').value];
  if(pair[0]===pair[1])pair[change==='ca'?1:0]=selected[z][change==='ca'?0:1];
  selected[z]=pair;
 }
 const pair=selected[z],bound=Math.min(...pair.map(k=>assess(k,t,r,a).allowed));
 const mode=only?1:requested;

 const params={...J.meta(profile),tier:t,r,aLevel:a,zone:z,priority,mem,access:permit,checked,write,mode,ca:pair[0],cb:pair[1]};
 selected.forEach(([ka,kb],i)=>{
  if(i===z)return;
  const def=choose(t,r,a,i,mem,priority);
  if(def[0]!==ka||def[1]!==kb){params['ra'+i]=ka;params['rb'+i]=kb}
 });
 const step=plan(t,r,a), previous=root.querySelector('.fit-rule')?.open;
 const x=J.profile(t,r,a);
 const needs=[L('先核原文、规则和误差。','Check source fidelity and precision.'),L('用未见样本验收，优先核 ARC-1。','Use held-out examples and check ARC-1.'),L('用冲突与反例验收，优先核 ARC-2。','Test conflicting conditions. Check ARC-2.'),L('让返回改变下一步，优先核 ARC-3 标准环境。','Replay changing feedback. Check ARC-3 Standard.')];
 const warning=x.mix?L('案例有分歧，单例若跨界，回 III 选择该案。','Cases disagree. Select a specific example in III if it crosses a boundary.'):'';
 let html=J.briefing(x,profile)+`<div class="pk-note">${r<2?L('仅准备，原任务暂停。','Preparation only. Hold the full job.'):needs[x.z]} ${warning} ${link('part3',L('重新定位','Revisit III'),{tier:t,r,aLevel:a,...J.meta(profile)})}</div>`+diagram({t,r,a,z,permit},selected,mode,params);
 const reason=r<2?L('先补资料','Obtain sources first'):t===0?L('程序负责复算','Verify with code'):t===6?L('决定权归人','Owner decides'):L('若必须使用 LLM','If using an LLM');
 const instruction=`<div class="fit-note"><strong>${L('必须用 LLM 时','LLM fallback')} · ${step.label}</strong>
 <div>${step.action}</div><div class="fit-gate">${step.gate}</div></div>`;
 html+=cards(pair,opts(z,mem),params,t,r,a);
 html+=routeComment(t,r,a,bound,z,mode);
 if(!only)html+=`<div class="fit-scope"><span>${L('验收对象','Test scope')}</span>${L(['原任务','仅辅助步骤'],['Original task','Support only']).map((n,i)=>`<button type="button" aria-pressed="${mode===i}" data-mode-fit="${i}">${n}</button>`).join('')}</div>`;
 if(only)html+=`<p class="fit-safeguard">${reason} · ${L('只验收辅助步骤，不放行原任务。','Test only the support step. Keep the original on hold.')}</p>`;
 if(mode)html+=instruction;
 else {
  html+=`<p class="pk-rubric"><b>${L('验收重点','Acceptance check')}</b>　${demand.brainstorm?step.gate:check[t]}</p>`;
  html+=`<details class="fit-rule"><summary>${L('如果模型不能独立完成，怎样继续用 LLM？','If solo work is unsuitable, what can an LLM do?')}</summary>${instruction}</details>`;
 }
 const buttons=[];
 buttons.push(link('part5',L('带入 V 编排任务','Plan the workflow in V'),params,true));
 buttons.push(link('ch09',mode?L('直接验收辅助步骤','Test support only'):L('直接同题对照','Compare directly'),params));
 if(z===2)buttons.push(link('ch08',L('估算显存','Memory'),{view:'memory'}));
 buttons.push(link('outage',L('中断演练','Outage drill'),params));
 if(only)buttons.push(link(t===6?'ch05':'ch11',t===6?L('查看授权边界','Review limits'):L('拆出可验证的步骤','Break down the task'),params));
 root.querySelector('[data-plan]').innerHTML=html+'<div class="pk-actions">'+buttons.join('')+'</div>';
 if(previous)root.querySelector('.fit-rule').open=true;
 const url=new URL(location.href);url.search=new URLSearchParams(params);
 if(change!=='init')try{history.replaceState(null,'',url)}catch{}
}
function change(key) {

 if(['task','case','refs','grant'].includes(key)){requested=0;profile.basis=0}
 draw(key);
 if(['ca','cb'].includes(key))get(key)?.focus({preventScroll:true});
}
root.onchange=e=>change(e.target.name);
root.onclick=e=>{
 const btn=e.target.closest('button');
 if(!btn||btn.disabled)return;
 const data=btn.dataset;
 if(data.route!=null){   get('zone').value=data.route;change('zone');
   root.querySelector('[data-route="'+data.route+'"]').focus({preventScroll:true});
 }else if(data.modeFit!=null){
   requested=+data.modeFit;change('mode');
   root.querySelector('[data-mode-fit="'+requested+'"]').focus({preventScroll:true});
 }
};
draw();
})();
