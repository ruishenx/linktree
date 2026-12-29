// Plan offline. No execution, remote calls or approval actions are performed.
(() => {
'use strict';
const el=document.querySelector('[data-assembly]');if(!el)return;
const J=window.judgment,{L,T,val,query,link,save,download,select,input,meta,profile,briefing,code,reading}=J;
const F=window.bookFit,{model,opts,assess,choose,plan,auxOnly}=F;
const t=val('tier',4,6),r=val('r',3,3),a=val('aLevel',3,3),access=val('access',0,2),zone=Math.max(access,val('zone',access,2)),mem=val('mem',0,1),priority=val('priority',0,1),write=val('write',0,1),checked=val('checked',1,1);
const assist=auxOnly(t,r)||val('mode',0,1)===1;
const rootProfile=profile(t,r,a,input),step=plan(t,r,a),allowed=[0,1,2].slice(access).flatMap(i=>opts(i,mem));
const pair=choose(t,r,a,zone,mem,priority);
const [ka,kb]=['ca','cb'].map(key=>query.get(key));
if(ka!==kb&&[ka,kb].every(k=>opts(zone,mem).includes(k)))pair.splice(0,2,ka,kb);
const base={tier:t,r,aLevel:a,zone,access,mem,priority,ca:pair[0],cb:pair[1],mode:Number(assist),checked,write,...meta(input)};
for(let z=0;z<3;z++)for(const p of ['ra','rb'])if(opts(z,mem).includes(query.get(p+z)))base[p+z]=query.get(p+z);
const routes=L(['国际云','大陆云','本地'],['International','Mainland','Local']);
const human=L('人工','Person'),tool=L('程序','Program');
const names=L(['单路 + 验收','失败后接力','独立并行'],['Single + check','Escalate failures','Independent parallel']);
const q=s=>el.querySelector(s),url=(key,txt,params,primary=false)=>`<a class="${primary?'pk-primary':''}" href="${link(key,params)}">${txt} →</a>`;
const label=k=>k==='human'?human:k==='tool'?tool:model[k].name;
const tasks=L([
 ['输入与计量口径','算式与边界样例','复算总数、舍入与异常值','边界不符，回查口径'],
 ['原文与字段约定','原句、字段与出处','逐项检查否定、数字、时间','漏项回到对应原句'],
 ['带标签的例子','候选规律及反例','在留出集检查未见样本','冲突项交人重新标注'],
 ['条款版本和例外','冲突表与适用结论','替换一个条件，验证翻转','矛盾未解，退回规则所有人'],
 ['现场日志与隔离副本','最小改动和真实回执','重放失败，运行隐藏回归','无新证据就回退副本'],
 ['目标与评选条件','差异化方案和待证假设','匿名筛选，逐项核实承诺','同质化就换立场，缺证据则做试验'],
 ['候选目标与损失边界','各方案后果与反转条件','逐项核事实，保留异议','权重不明交还负责人']
],[
 ['Inputs and units','Formula and test cases','Recompute totals and rounding','Recheck assumptions'],
 ['Text and schema','Fields with quotes','Verify negations, numbers and times','Revisit the source'],
 ['Labeled examples','Rule and counterexamples','Check held-out cases','Escalate conflicting labels'],
 ['Versioned rules','Conflicts and outcomes','Change one condition and verify','Return conflicts to the rule owner'],
 ['Logs and sandbox','Minimal change and observations','Replay failures and run hidden tests','Restore the copy without new evidence'],
 ['Goal and criteria','Distinct options and assumptions','Screen blind and verify claims','Change perspective or run a test'],
 ['Goals and loss limits','Consequences and reversal conditions','Check facts and preserve dissent','Return priorities to the owner']
]);
let pattern=val('pattern',t===5?2:t===4?1:0,2),limit=val('steps',5,30)||1,assign={},stages=[];
const initial=tasks[t],brief=r<2?[L('已有意图和可用材料','Available intent and sources'),step.label,L('只确认问题与缺件','Check questions and missing evidence only'),L('先补原件再开新单','Obtain sources before restarting')]:initial;
const before=L('明确边界','Set boundaries'),after=L('人工放行','Human decision');
const extra=t===5&&r>=2&&rootProfile.z===3&&!assist&&a>=2;
const forced=t===6||t===0||r<2;
const roleName=assist?step.label:t===5&&rootProfile.z<2?L('多样候选与假设标注','Diverse options with assumptions'):brief[1];
const verify=assist?step.gate:t===5&&rootProfile.z<2?L('筛掉重复设想，检验事实与可行性','Remove duplicates and verify facts and feasibility'):brief[2];
const receipt=L('保留原件、假设、实际输出与失败记录','Keep sources, assumptions, actual results and failures');
function create(){
 stages=[];
 function add(key,title,tt,aa,who,from,into,out,verify,fail,fixed=false){
  const grant=Math.min(aa,a,r<2?0:r===2?2:3);
  const slot='stage'+stages.length;
  let owner=assign[slot]??query.get(slot);
  if(fixed||(!allowed.includes(owner)&&owner!=='human'))owner=who;
  const primary=key==='main'||key==='peer';
  const settings=primary?input:{...input,basis:0,review:0};
  const av=model[owner]?assess(owner,tt,r,grant,settings):null;
  const cap=av?Math.min(grant,av.allowed):0;
  const baseProfile=profile(tt,r,grant,settings);
  const score=av?(primary&&assist?av.support.value:av.direct.value):null;
  stages.push({key,slot,title,tt,r,grant,owner,from,into,out,verify,fail,fixed,cap,score,gate:!av?label(owner):primary&&assist?step.label:reading(baseProfile),settings});
 }
 add('start',before,6,0,'human',[],brief[0],L('冻结标准及禁止项','Freeze criteria and exclusions'),L('确认数据范围与负责人','Confirm access and owner'),L('未授权则停止','Stop if unapproved'),true);
 add('main',pattern===2?L('独立方案 A','Independent A'):L('首次交付','First pass'),t,assist?0:a,pair[0],['start'],brief[0],roleName,verify,pattern===1?L('只把失败件交给 B','Send only failures to B'):brief[3]);
 if(pattern!==0)add('peer',pattern===1?L('失败件接力 B','Fallback B'):L('独立方案 B','Independent B'),t,assist?0:a,pair[1],pattern===1?['main']:['start'],pattern===1?L('原件、失败证据和剩余预算','Sources, failure evidence and budget'):brief[0]+L('，不展示 A 的结果',' without A’s result'),roleName,verify,brief[3]);
 let prev=pattern===0?['main']:['main','peer'];
 if(extra){
  add('try',L('试验与改判','Test and revise'),4,a,choose(4,r,a,zone,mem,1,{...input,basis:0})[0],prev,brief[1],L('原假设、试验返回和更新方案','Hypothesis, pilot result and revision'),L('新证据必须能改变选择','Test that evidence can change the choice'),L('缺少真实返回则停在计划','No observation, plan only'));
  prev=['try'];
 }
 const auto=r>=2&&(t===0||t===4&&!assist);
 const manual=forced||assist||t===5&&(input.review===1||rootProfile.z<2);
 add('test',L('独立验收','Independent check'),auto?0:r<2?1:3,auto||manual?0:1,auto?'tool':'human',prev,pattern===1?L('A 合格件与 B 补交件，逐一去重','Accepted A and recovered B, deduplicated'):L('原件、候选与封存样本','Sources, candidates and held-out cases'),L('通过项与分歧表','Passes and disagreements'),verify,brief[3],auto||manual);
 add('close',after,6,0,'human',['test'],L('验收证据与剩余风险','Evidence and residual risk'),r<2?L('补证后返回 III','Return to III with sources'):assist?L('只接收辅助成果','Accept support only'):L('签收或退回','Accept or return'),step.gate,L('停止并交还记录','Stop and hand back records'),true);
}
function rec(k){return stages.find(s=>s.key===k)}
function node(k){
 const s=rec(k),n=stages.indexOf(s)+1;
 return `<button data-focus="${k}" class="sl-node" aria-pressed="${k===focus}"><small>0${n}　·　${code(s.tt,r,s.grant)}</small><strong>${s.title}</strong><span>${label(s.owner)}</span></button>`;
}
let focus='main';
function panel(){
 const s=rec(focus)||rec('main'),m=model[s.owner];
 const picks=allowed.map(k=>`<option value="${k}" ${s.owner===k?'selected':''}>${routes[model[k].z]} · ${label(k)}</option>`).join('');
 const selectOwner=s.fixed?`<b>${label(s.owner)} · ${L('保留','Reserved')}</b>`:`<label>${L('本步交给谁','Assign to')}<select name="owner"><option value="human">${human}</option>${picks}</select></label>`;
 const next={tier:s.tt,r,aLevel:s.grant,mem,priority,access,zone:m?m.z:zone,checked,write,...meta(s.settings)};
 if(m){next.ca=s.owner;next.cb=choose(s.tt,r,s.grant,m.z,mem,priority,s.settings).find(k=>k!==s.owner);next.mode=Number(assist&&['main','peer'].includes(s.key))}
 const warn=m&&s.grant>s.cap?L('超出候选上限的动作退回人工。','People take actions above this cap.'):'';
 const help=m?s.gate+' · '+L('本步试选 ','Trial fit ')+s.score+L(' 分 · 授权上限 A',' · Cap A')+s.cap+' '+warn:'';
 const fields=[L('接收','Input'),L('交出','Output'),L('怎样验','Check'),L('失败后','On failure')];
 q('#sl-stage').innerHTML=`<div class="sl-row"><h3>${s.title} · ${code(s.tt,r,s.grant)}</h3>${selectOwner}</div>
 <p>${help} ${m?url('part4',L('单独试选本步','Reassess this step'),next):''}</p>
 <dl>${[s.into,s.out,s.verify,s.fail].map((v,j)=>`<dt>${fields[j]}</dt><dd>${v}</dd>`).join('')}</dl>`;
}
function params(){return {...base,pattern,steps:limit,...Object.fromEntries(stages.map(s=>[s.slot,s.owner]))}}
function draw(){
 create();
 if(!rec(focus))focus='main';
 const arr=`<div class="sl-arrow">↓</div>`;
 const inputs=pattern===0?node('main'):pattern===1?node('main')+`<div class="sl-arrow">↓ ${L('仅失败件','Failures only')}</div>`+node('peer'):`<div class="sl-fan">${node('main')}${node('peer')}</div>`;
 q('#sl-workflow').innerHTML=node('start')+arr+inputs+(extra?arr+node('try'):'')+arr+node('test')+arr+node('close');
 const repeat=pattern&&rec('main').owner===rec('peer').owner;
 const conflict=stages.some(s=>s.owner!=='human'&&s.key!=='test'&&s.owner===rec('test').owner);
 q('#sl-stop').innerHTML=`<b>${L('停止条件','Stop rule')}</b>　${L('最多 '+limit+' 个自主动作。连续两次没有新证据、权限不足或触碰红线，立即停止。','At most '+limit+' autonomous actions. Stop on two steps without new evidence, denied access or a critical violation.')} ${receipt}${L("。",".")}${repeat||conflict?L(' 同一执行者重复出现，不能视为独立复核。',' Repeated actors do not provide independent checks.'):''} ${write?L('真实写入另批。','Real writes require separate approval.'):''} ${!checked&&stages.some(s=>model[s.owner]?.z===2)?L('本地尚未验收。','Local setup unverified.'):''}`;
 q('#sl-current').innerHTML=stages.map(s=>`<tr><th>${s.title}</th><td>${label(s.owner)}</td><td>${s.out}</td><td>${s.fail}</td></tr>`).join('');
 panel();save(params());
 q('#sl-links').innerHTML=url('ch09',L('对照 IV 的两套配置','Test the IV pair'),base,true)+url('part4',L('返回选型','Back to IV'),base)+url('outage',L('中断演练','Outage drill'),base);
}
el.innerHTML=briefing(rootProfile,input)+`<div class="sl-row"><b>${T[t]}　·　${routes[zone]}</b><small>${L('来自 IV 的试验配置','IV trial pair')}　A　${label(pair[0])}　/　B　${label(pair[1])}</small></div>
<p class="sl-call">${assist?step.action+' '+step.gate:L('先用一条路线验收。发现具体错误后，再试接力或并行。每个节点可以单独查看、分配与验收。','Start with one route. Add a fallback or parallel draft for a specific error. Select each node to assign and check it.')}</p>
<div class="sl-panes">${select('pattern',L('编排方式','Workflow'),names,pattern)}<label>${L('整单自主动作上限','Action budget for the whole task')}<input type="number" name="steps" min="1" max="30" value="${limit}" step="1" required></label></div>
<div class="sl-panes sl-pipeline"><div id="sl-workflow"></div><div><div id="sl-stage"></div><p class="sl-call" id="sl-stop"></p></div></div>
<details class="sl-details"><summary>${L('完整分工与失败去向','Handoffs and failure paths')}</summary><div class="sl-scroll"><table><thead><tr>${L(['节点','执行者','交付物','失败后'],['Step','Actor','Output','On failure']).map(k=>'<th>'+k+'</th>').join('')}</tr></thead><tbody id="sl-current"></tbody></table></div></details>
<div class="sl-row"><button data-plan-json>${L('导出编排单 JSON','Export plan JSON')}</button><small>${L('只在本页模拟。更换编排方式将重置分工。','Offline planning only. Changing the pattern resets assignments.')}</small></div>
<h2>${L('多加一路，划算吗？','Is a second route worth it?')}</h2>
<p>${L('用同批端到端结果比较原路线和当前编排。下方是虚构算例，所有重试、转交、复核和人工费用都计入总成本。','Compare the same end-to-end batch before and after. Illustrative numbers include all retries, handoffs and review time.')}</p>
<div class="sl-columns">${[L('同批数量','Batch size'),L('最低合格率 %','Required pass %'),L('当前链路红线违规件','Critical failures in plan'),L('原合格件','Original passes'),L('原总成本 ¥','Original cost ¥'),L('当前合格件','Plan passes'),L('当前总成本 ¥','Plan cost ¥')].map((k,i)=>`<label>${k}<input type="number" min="${i===0?1:0}" max="${i===1?100:1e9}" step="${[1,4,6].includes(i)?'0.01':1}" name="cost${i}" value="${[100,95,0,92,110,97,128][i]}" required></label>`).join('')}</div>
<div class="sl-call" id="sl-econ" role="status"></div><div class="pk-actions" id="sl-links"></div>`;
function economics(){
 const nums=Array.from(el.querySelectorAll('input[name^=cost]'));
 const [n,g,b,c,d,f,h]=nums.map(x=>+x.value);
 const pass=f>0&&100*f/n>=g&&!b;
 const valid=nums.every(k=>k.checkValidity())&&c<=n&&b+f<=n;
 const line=!valid?L('请核对数量，违规件与合格件之和不能超过批量。','Check counts. Passes plus critical failures cannot exceed the batch.'):
 `${L('原路线','Original')} ${c?(d/c).toFixed(2):'—'} → ${L('当前','Plan')} ${f?(h/f).toFixed(2):'—'} ¥　·　Δ ${f-c} ${L('合格件','passes')}　·　Δ ¥${(h-d).toFixed(2)}. ${f>c?L('每多一件合格交付 ','Cost per extra pass ')+'¥'+((h-d)/(f-c)).toFixed(2)+'. ':''}${!pass?L('当前未过线，停止放行。','Plan fails the gate. Hold.'):c&&100*c/n>=g&&d/c<=h/f?L('若原路线也无违规且满足时限，单价不高，优先保留。','If the original has no violations, keep it at equal or lower unit cost.'):L('当前成本与合格率可进入复验，另核时限、权限和红线。','Retest this plan. Check deadlines, permission and critical failures.') }`;
 q('#sl-econ').textContent=line;
 return valid?{batch:n,minimumPercent:g,critical:b,originalPasses:c,originalCost:d,planPasses:f,planCost:h}:null;
}
el.onchange=e=>{
 const k=e.target.name;
 if(k==='pattern'){pattern=+e.target.value;assign={};for(let i=0;i<6;i++)query.delete('stage'+i);focus='main';draw()}
 if(k==='steps'){if(!e.target.checkValidity()){e.target.value=limit;return}limit=+e.target.value;draw()}
 if(k==='owner'){assign[rec(focus).slot]=e.target.value;draw()}
};
el.oninput=e=>{if(e.target.name.startsWith('cost'))economics()};
el.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.focus){focus=b.dataset.focus;draw();if(innerWidth<701)q('#sl-stage').scrollIntoView({block:'center'})}
 if(b.hasAttribute('data-plan-json')){
  const cost=economics();if(!cost){q('#sl-econ').scrollIntoView({block:'center'});return}
  download(JSON.stringify({version:'1.7',simulation:true,task:base,route:names[pattern],scope:roleName,actionBudget:limit,stop:q('#sl-stop').innerText,stages:stages.map(s=>({...s,executor:label(s.owner)})),exampleOrUserCosts:cost},null,2),'workflow-'+code(t,r,a).replaceAll(' ','-')+'.json','application/json')
 }
};
draw();economics();
})();
