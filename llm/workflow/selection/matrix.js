(() => {
'use strict';
const root=document.querySelector('[data-matrix]');if(!root)return;
const {en,L,T,R,A,val,input,weights,policies,label,icon,bank,prep,total,vec,level,sum,pct,index,code,triple,split,profile,compact,reading,link,save,download,opts,select,tag,type,meta}=window.judgment;
let t=val('tier',4,6),r=val('r',3,3),a=val('aLevel',3,3),s={...input},whole=!!val('whole',0,1);
let contribution=false,expanded=false,grid=[],sort=0;
const mobile=matchMedia('(max-width:700px)'),q=k=>root.querySelector(k);
const num=(c,labels)=>labels.map((b,i)=>c+i+' · '+b);
const status=L(['常规处理另验精度、语义和遗漏。','用一个未见样本检验规律能否迁移。','只改一个条件，看例外与优先级是否改变结论。','保留动作前的预测、真实返回与改变下一步的理由。'],['Verify accuracy, meaning and omissions separately.','Check transfer on a held-out case.','Change one condition to test exceptions and precedence.','Keep the prediction, observed return and reason to change course.']);
const ranges=x=>x.lo===x.hi?String(x.m):x.lo+'–'+x.hi;
const situations=L([
 ['算法课','想 20 种前缀和课的开场，教师看学生基础筛到 2 种。允许设想不成熟，事实仍须核实。','核对课时冲突，依试教反馈换讲法，再用新题验证。教学目标和采用权由教师保留。'],
 ['创业方向','按用户群列出十种痛点，创业者筛掉已有成熟替代的方向。','核一手证据，设计试用，再根据流失原因调整定位。投入预算仍由人决定。'],
 ['科研选题','为异常现象给出相互冲突的解释，由研究者初筛。','检查已有论文是否反驳假设，依据新实验结果改选下一组对照。'],
 ['投资研究','给同一组数据列几种解释，由研究者排除口径错误。','检查数据口径与样本外表现，按新证据追查异常。风险限额和实际决定由人负责。'],
 ['软件架构','给出三套模块边界，团队审查依赖和维护成本。','运行隔离原型，按压测结果变更设计，再检查迁移和回滚。'],
 ['艺术创作','探索多种叙事和构图，由创作者盲筛草案。','先定受众与评审维度，再根据试映反馈修订。保留审美分歧。']
],[
 ['Algorithms','Generate 20 openings for a prefix-sum lesson. The teacher keeps two. Rough ideas are welcome, facts still need checking.','Check time constraints, revise after a pilot and test transfer. Teachers keep the goals and final choice.'],
 ['Business','List ten customer problems. The founder rules out those already solved.','Check sources, pilot a solution and change positioning after observing churn. People set the budget.'],
 ['Research','Suggest competing explanations. Researchers shortlist them.','Check prior work for counterevidence and use new observations to choose another control.'],
 ['Investment research','List interpretations. A researcher checks data definitions.','Examine out-of-sample results and investigate anomalies as evidence arrives. People own risk limits and decisions.'],
 ['Architecture','Offer three module boundaries. The team screens dependencies and costs.','Prototype in isolation, revise after load tests and verify migration and rollback.'],
 ['Art','Explore different narratives and compositions. A creator screens blind.','Specify audience and criteria, adapt after a screening and preserve differences of taste.']
]);
function scenario(j){q('#sl-human').textContent=situations[j][1];q('#sl-agent').textContent=situations[j][2]}
const axes=()=>`<div class="sl-columns">
 ${select('task',L('任务性质','Task'),num('T',T),t)}
 ${select('refs',L('指令与参考','Instructions and evidence'),num('R',R),r)}
 ${select('grant',L('愿意授权','Discretion'),num('A',A),a)}</div>`;
const group=(key,arr,active)=>`<div class="sl-buttons">${arr.map((txt,k)=>`<button type="button" data-${key}="${k}" aria-pressed="${active==k}">${txt}</button>`).join('')}</div>`;
const jump=(i,txt)=>`<button data-jumpcell="${i}">${txt}</button>`;
const adjust=L('改变下方筛选分工，观察 T5、T6。点击任意点回到对应格。','Change the reviewer below to explore T5 and T6. Select a point to locate its cell.');
root.innerHTML=`<div id="sl-form">${axes()}</div>
<div class="sl-row"><h2>${L('112 格总览','112 task combinations')}</h2><div class="sl-legend sl-shortcuts"><a href="#sl-curve">${L('能力曲线','Demand curve')} ↓</a><a href="#sl-bound">${L('人工筛选边界','Screening')} ↓</a></div><div id="sl-scope"></div></div>
<div class="sl-legend"><b class="sl-c1">Ⅰ　${label[1]}</b><b class="sl-c2">━ Ⅰ → Ⅱ　${label[2]}</b><b class="sl-c3">━ Ⅱ → Ⅲ　${label[3]}</b><span>▣ ${L('黄格为当前选择','Yellow marks your choice')}</span></div>
<div id="sl-grid"></div><div id="sl-answer" aria-live="polite"></div>
<details class="sl-details" id="sl-cases"><summary>${L('逐案查看交付物、判断清单与人工验收','Inspect the eight cases, checks and human review')}</summary><div id="sl-casebody"></div></details>
<details class="sl-details" id="sl-custom"><summary>${L('用自己的任务校正，带入 IV','Use your own judgments in IV')}</summary>
<p>${L('逐项问，是否必须从例子推断规律？换一个条件是否要重新解释规则？是否必须取得新反馈再选择动作？独立判断各记一次。填写完后点击采用。','Count independent judgments only once. Infer a rule from examples? Reinterpret it in context? Change course after a new observation? Apply your counts when ready.')}</p>
<div class="sl-columns">${[1,2,3].map(i=>`<label>${icon[i]} ${label[i]}<input type="number" name="n${i}" min="0" max="999" step="1" required value="${s['n'+i]}"></label>`).join('')}</div>
<div class="sl-row"><button data-apply>${L('采用自填次数','Apply counts')}</button><button data-backgrid>${L('恢复参考格','Restore estimate')}</button><span id="sl-message" role="status"></span></div></details>
<section id="sl-curve"><div class="sl-row"><h2>${L('能力需求为什么呈倒 U 形？','Why might demand peak at T4?')}</h2><div id="sl-comp"></div></div>
<p class="sl-muted">${adjust}</p><div id="sl-graph"></div><div id="sl-explain"></div></section>
<section id="sl-bound"><h2>${L('右侧会不会下降，取决于谁筛选','Who screens the options?')}</h2>
<div id="sl-policies"></div><div id="sl-delta"></div>
<div class="sl-row">${select('domain',L('换一个例子看分工','Compare examples'),situations.map(x=>x[0]),0)}<small>${L('例子只说明分工，不改变上方计数。','Examples illustrate roles without changing the counts.')}</small></div>
<div class="sl-panes"><div><h3>${L('人筛选，助手发散','Human screening')}</h3><p id="sl-human"></p></div>
<div><h3>${L('委托助手验证和迭代','Delegated validation')}</h3><p id="sl-agent"></p></div></div>
<p>${L('前提是人有时间、专业能力和明确的评判标准。若缺其中一项，先设独立验收或做小规模试验。把候选从 20 个增加到 200 个可能只会挤占复核时间。','This requires human time, expertise and criteria. If one is missing, set up an independent check or pilot. More ideas may only make review harder.')}</p>
<div id="sl-handoff"></div></section>
<details class="sl-details" id="sl-rank"><summary>${L('全部 112 格排序、调整权重与导出 CSV','Rank all 112 combinations, adjust weights and export CSV')}</summary>
<div class="sl-panes">${select('weights',L('复核系数','Review weights'),weights.map(x=>x.join(' / ')),s.weights)}${select('sort',L('排列方式','Order'),L(['按 T、R、A','同类由高到低','先看分歧'],['T, R, A','By score within scope','Disagreements first']),0)}</div>
<p>${L('点数按各类次数乘系数后求和。先分本轮交付范围再排，同分同名次。改权重只改变点数，不移动两条线。自填或单案不修改全表。','Multiply counts by weights, then sum. Rank within the same scope, sharing ties. Weights change points only. Personal counts and individual cases leave the grid intact.')}</p>
<button data-export>${L('导出 112 行','Export 112 rows')}</button><div id="sl-table" class="sl-scroll"></div></details>`;
const bench=(tt=t,rr=r,aa=a,all=whole)=>profile(tt,rr,aa,{...s,basis:0},all);
const params=()=>({tier:t,r,aLevel:a,...meta(s)});
const onward=()=>`<a class="pk-primary" href="${link('part4',params())}">${L('带入 IV 选模型','Continue to IV')} →</a>`;
function heat(){
 const small=mobile.matches&&!expanded,rs=small?[r]:[0,1,2,3],current=index(t,r,a);
 const rowNames=L(T,['Exact task','Language','Induction','Constraints','Interaction','Design','Goals']);
 const wrap=q('#sl-grid'),offset=wrap.querySelector('.sl-scroll')?.scrollLeft||0;
 let html=`<div class="sl-scroll"><table class="sl-matrix ${small?'sl-narrow':''}"><thead><tr><th rowspan="2">${L('任务','Task')}</th>${rs.map(j=>`<th colspan="4">R${j}${small?' · '+R[j]:''}</th>`).join('')}</tr><tr>${rs.map(j=>A.map((txt,k)=>`<th class="${j===r&&a===k?'sl-sel':''}" title="${txt}">A${k}</th>`).join('')).join('')}</tr></thead><tbody>`;
 for(let i=0;i<7;i++){
  html+=`<tr><th class="${t===i?'sl-sel':''}">T${i} ${rowNames[i]}</th>`;
  for(const j of rs)for(let k=0;k<4;k++){
   const pos=index(i,j,k),x=grid[pos];
   let line='';
   for(const edge of [2,3])if(x.z>=edge){
    const widths=[pos-16,pos+1,pos+16,pos-1].map((idx,d)=>{
     const outside=idx<0||idx>111||d===1&&k===3&&(j===3||small)||d===3&&k===0&&(small||j===0);
     return outside||grid[idx].z<edge?(edge===2?'2px':'3px'):'0';
    });
    line+=`<i class="sl-c${edge}" style="border-width:${widths.join(' ')}"></i>`;
   }
   const desc=tag(x)+' · '+x.m+' · '+reading(x)+' · '+ranges(x);
   html+=`<td>${line}<button data-cell="${pos}" aria-pressed="${pos===current}" aria-label="${desc}" title="${desc}" style="--tone:${Math.min(1,x.m/12)}">${x.m}<sup class="sl-c${x.z}">${compact(x)}</sup>${x.mix?'<em>＊</em>':''}</button></td>`;
  }
  html+='</tr>';
 }
 wrap.innerHTML=html+`</tbody></table></div>${mobile.matches?`<button data-expand>${small?L('查看全部 R','All columns'):L('只看当前 R','Current R only')}</button>`:''}
 <p class="sl-muted">${L('蓝色越深，复核点数越高。· 另验　＊案例有分歧　◇ 对半分。R0、R1 只算准备。其余每格 8 案，绿线圈出至少 5 案需组合或反馈的区域，橙线圈出至少 5 案需反馈的区域。','Darker blue means more review. · other checks　＊ mixed　◇ even split. R0–1 cover preparation only. For R2–3, green encloses ≥5 of 8 needing composition or feedback, orange ≥5 needing feedback.')}</p>`;
 wrap.querySelector('.sl-scroll').scrollLeft=offset;
}
function answer(){
 const x=profile(t,r,a,s),c=bench(),v=x.v.map((n,j)=>n*(contribution?x.w[j]:1)),u=pct(v);
 const hint=r<2?L('只评澄清或补证。原始交付的难度仍未知。','Only clarification or source requests. Final difficulty is unknown.'):t===6?L('仅交决策材料。人确定目标、代价与责任。','Prepare evidence only. People own goals, trade-offs and responsibility.'):x.tie?L('案例对半分，请逐案判断。','Even split. Inspect individual cases.'):x.counts[3]&&x.z<3?L('部分案例需要反馈。自己的任务只要有一次必要改判，就按 Ⅲ 验收。','Some cases need feedback. Even one required adaptation calls for a level III check.'):status[x.z];
 const bg=bench(t,r,a,false),full=bench(t,r,a,true);
 q('#sl-answer').innerHTML=`<div class="sl-panes sl-answer"><div><b>${tag(x)}　·　${type(s,t,r)}</b>
 <div class="sl-focus sl-c${x.z}">${reading(x)}　${x.m} ${L('点','pts')}</div>
 <small>${L('参考格','Grid')} ${c.m} (${ranges(c)})　·　${L('助手','Assistant')} ${bg.m}　/　${L('整轮','Full round')} ${full.m}</small><p>${hint}</p>
 ${s.basis?`<button data-backgrid>${L('恢复参考格','Restore estimate')}</button>`:''}${onward()}</div>
 <div><div class="sl-row"><small>${L('助手判断','Delegated checks')} × ${total(x.v)}</small>${group('bars',L(['次数占比','加权贡献'],['Frequency','Weighted']),+contribution)}</div>
 ${u.map((p,j)=>`<div class="sl-bar sl-c${j+1}"><span>${label[j+1]} × ${x.v[j]}</span><i><b style="width:${p||0}%"></b></i><strong>${p===null?'—':p+'%'}</strong></div>`).join('')}
 <small>${x.n===1?x.v.map((k,j)=>k+'×'+x.w[j]).join(' + ')+' = '+x.m:L('条形合并 8 案次数，点数取各案中位数。','Bars pool all judgments. Points use the median of 8 cases.')} ${x.n>1?L('另验 / Ⅰ / Ⅱ / Ⅲ 各 ','Other / I / II / III ')+x.counts.join(' / '):''}</small></div></div>`;
}
function cases(){
 const p=split(t,r,a,s.sample,s.review),b=p.b;
 const checks=ls=>ls.length?ls.map(e=>`<li><b class="sl-c${e[0]}">${icon[e[0]]} A${e[1]}</b>　${e[2]}</li>`).join(''):`<li>${L('没有单列的三类判断。','No separate ARC-like checks.')}</li>`;
 q('#sl-casebody').innerHTML=`<div class="sl-row">${select('sample',L('同一 T 内切换','Case in this row'),bank.slice(t*8,t*8+8).map((b,j)=>b.title+' · '+profile(t,r,a,{...s,basis:1,sample:j}).m),s.sample)}
 <button data-use>${L('采用这份案例','Use this case')}</button></div>
 <p>${r<2?prep[t][r]:[b.input,b.goal,r===3?b.extra:''].filter(Boolean).join(en?' · ':'。')}</p>
 <div class="sl-panes">${[p.own,p.human].map((ls,j)=>`<div><b>${j?L('人工或另拆','Human or separate task'):L('交给助手','Delegate')} · ${sum(vec(ls),weights[s.weights])}</b><ul>${checks(ls)}</ul></div>`).join('')}</div>
 <p>${L('验收　','Check · ')}${r<2?L('先确认问题清单，补齐后再评。','Confirm the questions and reassess after obtaining evidence.'):b.verify}</p><small>${L('A 表示案例设定的最低授权。R2 及 T6 最高 A2，T6 只限材料。','A is the minimum grant in this example. R2 and T6 cap at A2. For T6, only decision materials count.')}</small>`;
}
function curve(){
 const now=T.map((_,tt)=>bench(tt,r,a,false).m);
 const base=T.map((_,tt)=>profile(tt,3,3,{...s,basis:0,review:0}).m);
 const top=Math.max(12,Math.ceil(Math.max(...now,...base)/4)*4),width=mobile.matches?354:740,h=220,pad=32;
 const X=i=>pad+i*(width-2*pad)/6,Y=v=>h-32-v*(h-62)/top;
 const line=ns=>ns.map((n,i)=>X(i)+','+Y(n)).join(' ');
 const ref=now.every((v,i)=>v===base[i]);
 const svg=`<svg viewBox="0 0 ${width} ${h}" aria-label="${L('助手复核点数','Delegated review points')}" role="img">
 ${[0,1,2,3,4].map(i=>`<path d="M24 ${Y(top*i/4)} H${width-12}" stroke="var(--strong-edge)"/><text x="10" y="${Y(top*i/4)+4}">${top*i/4}</text>`).join('')}
 <rect x="${X(t)-18}" y="9" width="36" height="209" fill="#ffce3340" rx="4"/>
 ${!ref?`<polyline fill="none" stroke="var(--faint)" stroke-dasharray="5 5" stroke-width="2" points="${line(base)}"/>`:''}
 <polyline fill="none" stroke="var(--link)" stroke-width="3" stroke-linejoin="round" points="${line(now)}"/>
 ${now.map((v,i)=>`<g tabindex="0" role="button" data-point="${i}" aria-label="T${i} · ${v}"><circle cx="${X(i)}" cy="${Y(v)}" r="${i===t?7:5}" fill="${i===t?'#ffdb4d':'var(--paper)'}" stroke="var(--link)" stroke-width="2.6"/><text x="${X(i)}" y="${Y(v)-14}" font-weight="700">${v}</text><text x="${X(i)}" y="210">T${i}</text><rect fill="transparent" x="${X(i)-19}" y="0" width="38" height="219"/></g>`).join('')}</svg>`;
 q('#sl-comp').innerHTML=jump(79,'R3 A3 · '+L('原分工','Baseline'))+jump(78,'R3 A2 · '+L('反例','Contrast'));
 q('#sl-graph').innerHTML=`<div class="sl-legend"><b class="sl-c1">━ R${r} A${a} · ${policies[s.review]}</b>${ref?'':L('┄ R3 A3 原分工','┄ R3 A3 baseline')} <span>${L('按当前系数 · 仅画委托中位点','Current weights · delegated medians')}</span></div>${svg}`;
 const peaks=now.map((v,i)=>v===Math.max(...now)?'T'+i:'').filter(Boolean);
 q('#sl-explain').innerHTML=`<p class="sl-call">${r<2?L('目前只计算准备工作，无法推断整个任务的峰值。','Preparation alone cannot locate the peak of the full job.'):
 L('本组最高为 ','Peak in this slice: ')+peaks.join(' / ')+L('。','.')+' '+(now[5]>now[4]?L('T5 高于 T4。收回连续试验后，设计中的多重约束仍留给助手。','T5 exceeds T4. Design constraints remain even when repeated tests move back to people.'):L('T4 要根据新信息改判。到了 T5、T6，人接回筛选和目标选择时，助手的负担可能下降。','T4 adapts to new evidence. Demand can fall when people resume screening and choosing goals at T5–6.'))}</p>
 <p class="sl-muted">${L('这是七类任务的离散比较，倒 U 形只是某种分工下的轮廓。T0、T1 的 0 不计语言、知识和精度负担。','These seven categories illustrate one division of work. Zeros for T0 and T1 exclude language, knowledge and precision checks.')}</p>`;
 q('#sl-policies').innerHTML=group('policy',policies,s.review);
 q('#sl-delta').innerHTML=`<div class="sl-row sl-delta">${[4,5,6].map(i=>`<div><small>T${i} · ${T[i]}</small><b>${profile(i,r,a,{...s,review:0,basis:0}).m} → ${now[i]}</b></div>`).join('')}</div><small>${L('左为原分工，右为当前分工。仅改 T5、T6 的 R2–R3。人工筛选收回组合和反馈。再委托验证会在原例加一项冲突检查、两次反馈，各需 A1、A2、A3。未授权的判断归人。','Baseline → selected split. Only T5–6 with R2–3 change. Human screening takes back composition and feedback. Extra validation adds one constraint check and two feedback decisions at A1, A2 and A3. People keep any unauthorized checks.')}</small>`;
 q('#sl-handoff').innerHTML=`<div class="sl-row">${onward()}<a href="${link('ch05')}">${L('05　两条分界','05　Two boundaries')}</a><a href="${link('ch06')}">${L('06　谁筛选，谁验证','06　Selection and validation')}</a></div>`;
}
function audit(){
 const groups=L(['澄清','补证','固定处理','分析交付','决策材料'],['Clarify','Evidence','Fixed','Analysis','Decision support']);
 const g=x=>x.r<2?x.r:x.t<2?2:x.t===6?4:3;
 const rows=grid.map((x,i)=>({x,i,rank:1+grid.filter(y=>g(x)===g(y)&&y.m>x.m).length}));
 if(sort)rows.sort((a,b)=>sort===1?g(a.x)-g(b.x)||a.rank-b.rank:Number(b.x.mix)-Number(a.x.mix)||b.x.hi-b.x.lo-a.x.hi+a.x.lo);
 const hd=L(['组合','范围','点数','区间','门槛','组内','次数 Ⅰ/Ⅱ/Ⅲ'],['Task','Scope','Points','Range','Gate','Rank','Counts I/II/III']);
 const fields=({x,rank})=>[tag(x),groups[g(x)],x.m,ranges(x),compact(x)+(x.mix?'＊':''),rank,x.v.join('/')];
 q('#sl-table').innerHTML=`<table><thead><tr>${hd.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>`<tr><td>${jump(row.i,tag(row.x))}</td>${fields(row).slice(1).map(n=>'<td>'+n+'</td>').join('')}</tr>`).join('')}</tbody></table>`;
 q('[data-export]').onclick=()=>download('\ufeff'+[hd.concat(['Review','Weights','View','Other/I/II/III','Cases','Assistant','Round']),...rows.map(row=>fields(row).concat([policies[s.review],row.x.w.join('/'),whole?'round':'assistant',row.x.counts.join('/'),row.x.vs.map(v=>v.join('/')).join(' | '),bench(...triple(row.i),false).m,bench(...triple(row.i),true).m]))].map(y=>y.map(v=>'"'+v+'"').join(',')).join('\r\n'),'TRA-112.csv','text/csv;charset=utf-8');
}
function render(){
 for(const [key,v] of Object.entries({task:t,refs:r,grant:a}))q('[name='+key+']').value=v;
 grid=Array.from({length:112},(_,i)=>bench(...triple(i)));
 q('#sl-scope').innerHTML=group('view',L(['交给助手','整轮需求'],['Delegated','Whole round']),+whole);
 heat();answer();cases();curve();audit();save({...params(),whole:+whole});
}
function reset(){s.basis=0;s.sample=[6,5,7,2,6,3,7][t];q('#sl-message').textContent=''}
function showGrid(){q('#sl-form').scrollIntoView({block:'start'})}
root.addEventListener('change',e=>{
 const k=e.target.name,n=+e.target.value;
 if(k==='domain'){scenario(n);return}
 if(k==='task')t=n;else if(k==='grant')a=n;else if(k==='refs')r=n;
 else if(k==='sample'){s.sample=n;s.basis=1;whole=false;render();return}
 else if(k==='weights'){s.weights=n;render();return}
 else if(k==='sort'){sort=n;audit();return}else return;
 reset();render();
});
root.addEventListener('click',e=>{
 const b=e.target.closest('button,[data-point]');if(!b)return;
 const d=b.dataset;
 if(d.cell!=null||d.jumpcell!=null||d.point!=null){
   const compare=!!b.closest('#sl-comp');
   if(d.point!=null)t=+d.point;
   else [t,r,a]=triple(+(d.cell??d.jumpcell));
   if(d.jumpcell!=null&&b.closest('#sl-comp')){s.review=0;whole=false;s.weights=0;q('[name=weights]').value=0}
   reset();render();
   if(d.cell!=null){q('[data-cell="'+d.cell+'"]').focus({preventScroll:true});q('#sl-answer').scrollIntoView({block:'nearest'})}
   else if(!compare)showGrid();
   return;
 }
 if(d.view!=null)whole=!!+d.view;
 else if(d.policy!=null){s.review=+d.policy;whole=false;reset()}
 else if(d.bars!=null){contribution=!!+d.bars;answer();return}
 else if(d.expand!=null){expanded=!expanded;heat();return}
 else if(d.apply!=null){
  const ns=[1,2,3].map(i=>q('[name=n'+i+']'));if(ns.some(n=>!n.reportValidity()))return;
  ns.forEach((n,j)=>s['n'+(j+1)]=+n.value);s.basis=2;whole=false;
  q('#sl-message').textContent=L('已采用。切换组合将重置。','Applied until the combination changes.');
 }else if(d.use!=null){s.basis=1;whole=false}
 else if(d.backgrid!=null)reset();else return;
 render();if(d.apply!=null||d.use!=null)q('#sl-answer').scrollIntoView({block:'start'});
});
root.addEventListener('keydown',e=>{if(e.target.matches('[data-point]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
scenario(0);
mobile.addEventListener('change',()=>{heat();curve()});
render();
})();
