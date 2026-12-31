(() => {
'use strict';
const root=document.querySelector('[data-economics]');
if(!root)return;
const E=window.BookEconomics, en=document.documentElement.lang==='en', L=(z,e)=>en?e:z;
const href=k=>root.querySelector('[data-testid="'+k+'-link"]').getAttribute('href');
const trial=href('trial'), cost=href('cost');
const box=document.createElement('div');
root.append(box);
const q=s=>box.querySelector(s),el=k=>q('[name="'+k+'"]'), num=k=>+el(k).value;
const fmt=(v,d=2)=>v==null?'—':v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−');
const dollar=(v,d=5)=>'$'+fmt(v,d), n0=x=>fmt(x,0);
const button=(id,label)=>'<button type="button" data-act="'+id+'">'+label+'</button>';
const on=(k,f)=>q('[data-act="'+k+'"]').onclick=f;
const field=(k,title,v='',min=0,max=1e10,step='any')=>'<label>'+title+'<input name="'+k+'" type="number" value="'+v+'" min="'+min+'" max="'+max+'" step="'+step+'" required></label>';
const inputs=rows=>'<div class="grid">'+rows.map(row=>field(...row)).join('')+'</div>';
const select=(k,t,opts,idx=0)=>'<label>'+t+'<select name="'+k+'">'+opts.map((x,i)=>'<option value="'+i+'" '+(idx===i?'selected':'')+'>'+x+'</option>').join('')+'</select></label>';
const note=t=>'<p class="note">'+t+'</p>';
const flag=t=>'<div class="flag">'+t+'</div>';
const summary=(ls,best=[0])=>'<div class="summary">'+ls.map(([label,v,d=''],i)=>'<div class="'+(best.includes(i)?'preferred':'')+'"><small>'+label+'</small><strong>'+v+'</strong><span>'+d+'</span></div>').join('')+'</div>';
const table=(headers,rows,cls='')=>'<div class="wide"><table class="'+cls+'"><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([label,...cols])=>'<tr><th scope="row">'+label+'</th>'+cols.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const bar=(percent,a=false)=>'<span class="band"><i class="'+(a?'accent':'')+'" style="width:'+Math.min(100,Math.max(0,percent))+'%"></i></span>';
const err=L('请补齐数字并核对范围。未知费用请留空，确认免费才填 0。','Complete all values within range. Leave unknown costs blank. Enter 0 only for a confirmed zero.');
const valid=f=>[...f.elements].every(i=>i.validity.valid);
const data=f=>Object.fromEntries([...f.elements].filter(i=>i.name).map(i=>[i.name,Number(i.value)]));
function save(name,doc){
 const u=URL.createObjectURL(new Blob([JSON.stringify(doc,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);
}
function supply(){
 const b=E.baseline;
 const fields=[
 ['load',L('可售负载率 %','Saleable load %'),b.load,1,100],
 ['gain',L('等质等速吞吐倍数','Throughput multiplier'),1,.01,1000],
 ['scale',L('IT 采购相对基准 %','IT price vs base %'),100,0,1000],
 ['electric',L('美元 / kWh','USD / kWh'),b.electric],
 ['interest',L('年资本成本 %','Cost of capital %'),b.interest,0,100],
 ['itYears',L('IT 寿命 / 年','IT life in years'),4,1,50],
 ['power',L('IT 满载功率 kW','IT power at load, kW'),140,1,1e5],
 ['pue','PUE',1.1,1,5],
 ['rack',L('机柜 / 万美元','Rack · $10k'),310],
 ['fabric',L('网络存储 / 万美元','Network, storage · $10k'),80],
 ['facility',L('机房 / 美元每瓦','Facility · $/W'),11.3],
 ['dcYears',L('机房寿命 / 年','Facility life, years'),15,1,100],
 ['idle',L('空闲功率比 %','Idle power %'),35,0,100],
 ['itOp',L('IT 年运维 %','IT upkeep %'),3,0,100],
 ['dcOp',L('机房年运维 %','Facility upkeep %'),2,0,100],
 ['overhead',L('模型等年摊 / 万美元','Annual overhead · $10k'),10],
 ['egress',L('出口 / 美元每 GB','Egress · $/GB'),.05],
 ['bytes',L('字节 / 输出 Token','Bytes per output token'),10]];
 const profiles=E.points.map(([rate,p,d,t,c],i)=>L(['吞吐优先','中档','速度优先'],['Throughput','Balanced','Speed'])[i]+' · '+t.toFixed(2)+' tok/s '+L('每人','per user')+' · '+c+' '+L('并发','concurrent'));
 box.innerHTML='<div id="ec-head" aria-live="polite"></div><form id="ec-supply">'+
 select('profile',L('实测工作点 · GB200 NVL72，8,192 新输入 / 1,024 输出','GB200 NVL72 · 8,192 new input / 1,024 output'),profiles,1)+
 inputs(fields.slice(0,8))+'<details><summary>'+L('机柜、机房、模型分摊与带宽','Rack, building, overhead and network')+'</summary>'+inputs(fields.slice(8))+'</details>'+
 '<div class="tools">'+button('reset',L('恢复基准','Reset'))+button('free',L('电力免费','Free power'))+button('ten',L('吞吐 ×10','10× throughput'))+button('stress',L('高投入、低负载','Costly, underused'))+button('export',L('导出计算','Export'))+'</div></form>'+
 '<div id="ec-detail"></div><h2>'+L('换到使用者一侧 · API 账单','Customer view · API invoice')+'</h2>'+
 note(L('以下按 2026-12-31 的 DeepSeek 人民币费率独立计算。输入含缓存，输出含计费推理。','Separate calculation using DeepSeek CNY rates on Dec 31, 2026. Include cached input and billable reasoning output.'))+
 '<form id="ec-api">'+inputs([['tin',L('输入 / 百万','Input, millions'),10],['hit',L('命中比例 %','Cached share %'),90,0,100],['tout',L('输出 / 百万','Output, millions'),1]])+'</form><div id="ec-bill"></div>';
 const f=q('#ec-supply'),head=q('#ec-head'),detail=q('#ec-detail');
 function draw(){
   const a=data(f);
   q('[data-act=export]').disabled=!valid(f);
   if(!valid(f)){head.innerHTML=flag(err);detail.innerHTML='';return}
   const v=E.supply(a);
   head.innerHTML=summary([[L('混合 / 百万','Blended / M'),dollar(v.blend),L('含资本回报','With capital recovery')],[L('新输入 / 百万','New input / M'),dollar(v.input),L('按预填充卡数分摊','Prefill share')],[L('输出 / 百万','Output / M'),dollar(v.output),L('解码及公网出口','Decode and egress')]]);
   const [rate,pre,dec]=E.points[a.profile];
   const names=L(['机柜年金','网络与存储年金','机房年金','用电与冷却','设备与设施运维','模型与平台分摊','公网出口'],['Rack annuity','Network and storage','Facility annuity','Power and cooling','Maintenance','Model and platform','Egress']);
   const p=v.parts, cap=p.slice(0,3).reduce((x,y)=>x+y,0);
   const mult=[...new Set([1,3,10,30,a.gain])].sort((x,y)=>x-y);
   const all=mult.map(gain=>E.supply({...a,gain}));
   const prices=all.map((x,i)=>[mult[i]+'×'+(mult[i]===a.gain?' ●':''),dollar(x.input),dollar(x.output),'<b>'+dollar(x.blend)+'</b>',dollar(x.blend*9.216,3)]);
   detail.innerHTML=note(L('每卡每秒 '+fmt(rate,1)+' 个总 Token，预填充 / 解码为 '+pre+' / '+dec+' 卡。','Measured '+fmt(rate,1)+' total tokens/s/GPU, '+pre+' prefill and '+dec+' decode GPUs.'))+
    '<h2>'+L('长期情景 · 只改吞吐倍数','Long-run scenarios · change throughput only')+'</h2>'+
    table(L(['倍数','新输入 / 百万','输出 / 百万','混合 / 百万','千次请求'],['Gain','New / M','Out / M','Mix / M','1k requests']),prices)+
    note(L('● 是当前值。其余行保留当前设备、功耗和负载条件，倍数相对原始实测。','● marks the selected multiplier. Other rows keep current prices, power and load. Multipliers are relative to the measured rate.'))+
    flag(L('只算由空闲转满载增加的电费及出口，每百万约 ','Incremental power from idle to load plus egress per million is ')+dollar(v.incremental,6)+L('。年金占总成本 ',' per million. Capital recovery is ')+(v.blend?fmt(cap/v.blend*100,1)+'%':'—')+L('。若只把电价降到零，混合成本仍为 ','. With free electricity the blend would be ')+dollar(v.blend-p[3])+L('。','.'))+
    '<h2>'+L('成本分解 · 美元 / 百万混合 Token','Cost stack · USD per million blended tokens')+'</h2>'+
    table(L(['项目','金额','占比','每项占总成本'],['Component','Cost','Share','Of total']),p.map((x,i)=>[names[i],dollar(x,6),v.blend?fmt(100*x/v.blend,2)+'%':'—',bar(v.blend?100*x/v.blend:0,i===3)]))+
    note(L('年成本 ','Annual cost ')+dollar(v.annual,0)+' · '+fmt(v.units/1e6,3)+L(' 万亿 Token / 年',' trillion tokens/year')+' · '+fmt(v.kwh,4)+' kWh / M');
   return {assumptions:a,results:v,multipliers:mult,scenarios:all};
 }
 f.oninput=draw;
 on('reset',()=>{f.reset();draw()});on('free',()=>{el('electric').value=0;draw()});on('ten',()=>{el('gain').value=10;draw()});
 on('stress',()=>{f.reset();for(const [k,v] of Object.entries({load:35,gain:10,scale:150,power:210}))el(k).value=v;draw()});
 on('export',()=>{const doc=draw();if(doc)save('token-supply.json',doc)});draw();
 function bills(){
   const amount=r=>E.api(num('tin'),num('hit'),num('tout'),r);
   const x=amount([1,.02,4]),y=amount([4.5,.15,13.5]);
   q('#ec-bill').innerHTML=valid(q('#ec-api'))?table(L(['计价','空闲 ¥','高峰 ¥'],['Rate','Off-peak ¥','Peak ¥']),[['V4.1 Flash',fmt(x,4),fmt(2*x,4)],['V4 Pro',fmt(y,4),fmt(2*y,4)],[L('同用量价差','Difference'),fmt(y-x,4),fmt(2*(y-x),4)]]):flag(err);
 }
 q('#ec-api').oninput=bills;bills();
}
function balance(){
 // Fictional matched cohorts. Each has 100 assignments. The trial gate remains visible.
 const examples=[
  ['商品目录更新','Catalog updates','比较多交三件能否覆盖新增费用。','Can three extra deliveries cover the incremental cost?',{}],
  ['订单核对','Order reconciliation','A 为程序核算加人工兜底，B 另请模型解释全部备注。注意无需模型的步骤。','A uses code and human exceptions. B adds a model for every note. Check whether that step adds value.',
    {price:3,fulfill:.2,passed:[100,100,100],minutes:[210,38,32],extras:[0,2,24],loss:[10,4,4],fixed:[0,0,120],volume:[600,600,600]}],
  ['会展翻译','Event translation','按百段文本验收，重印和校对都需计入。调整 B 的复核分钟观察反转。','Compare 100 passages including editing and reprints. Vary B review minutes.',
    {price:18,fulfill:1,passed:[99,97,99],minutes:[890,360,210],extras:[0,18,88],loss:[10,90,20],time:1200,latency:[960,490,360]}],
  ['客服分流','Support triage','内部工单应追踪七天复联。只比较等量合格产出，避免把反复转派当增产。','Use a seven-day callback window. Count each ticket once and require equivalent output.',
    {kind:1,fulfill:0,passed:[97,94,98],minutes:[300,130,180],extras:[0,10,35],loss:[60,180,40]}],
  ['采购文件审查','Supplier review','A 漏掉一项硬约束。试着降低 A 的价格，观察红线为何优先。','A missed a mandatory clause. Reduce its cost and inspect the hard gate.',
    {price:34,fulfill:4,wage:110,passed:[98,97,99],critical:[0,1,0],minutes:[1300,370,520],extras:[0,95,260],loss:[30,200,50],time:1800,latency:[1500,410,820]}],
  ['软件回归排障','Regression debugging','仓库熟悉度较高时，核对建议和运行回归可能比直接修复慢。','For a familiar repository, checking proposals plus regressions can take longer than direct repair.',
    {kind:1,fulfill:0,wage:140,passed:[98,98,98],minutes:[2000,2350,2040],extras:[0,32,150],loss:[20,60,20],time:3600,latency:[2600,3020,2850]}],
  ['仓库拣货','Warehouse picking','A 是路径求解器配合调度员，B 增加自然语言调度。注意尾部拥堵。','A pairs a solver with dispatch. B adds natural language scheduling. Check tail congestion.',
    {kind:1,fulfill:.5,passed:[99,99,100],minutes:[520,320,280],extras:[0,12,30],loss:[25,15,25],latency:[550,430,730]}],
  ['包装创意筛选','Packaging shortlist','合格按可打样方案计。大量草案可能使盲筛时间上升。','Count prototype-ready options. More drafts raise screening time.',
    {price:40,fulfill:3,goal:15,passed:[24,20,28],minutes:[720,450,620],extras:[0,15,120],loss:[30,20,30],time:1000,latency:[920,520,850]}],
  ['旅行方案比选','Travel options','按能预订且满足限制的方案验收。退款后净留存低于预期会怎样？','Require bookable itineraries within constraints. What if retained payment falls after refunds?',
    {price:17,fulfill:2,passed:[96,97,98],minutes:[740,440,390],extras:[0,50,100],loss:[20,80,40],collection:[98,75,92],time:1000,latency:[920,570,630]}],
  ['陌生市场获客','Cold acquisition','按线索分配，合格表示完成约定服务步骤，净回款率含未成交的零回款。','Assign leads. A pass completes the service step. Retained share includes zero receipts from lost leads.',
    {collection:[15,15,15],loss:[300,300,300]}]
 ];
 const names=L(['纯人工','A · 轻量协作','B · 强模型复核'],['Human','A · Light assist','B · Strong review']);
 const keys=['H','A','B'];
 const fields=[
 ['passed',L('合格件数','Accepted'),[98,96,99],0,1e8,1],
 ['critical',L('违规件数','Violations'),[0,0,0],0,1e8,1],
 ['latency',L('P95 秒','P95 seconds'),[440,160,120]],
 ['minutes',L('全批人工分钟','Human min, batch'),[480,160,90]],
 ['extras',L('全批模型与工具 ¥','Model & tools ¥'),[0,30,130]],
 ['loss',L('获客、差错及其他 ¥','Acquisition, losses, etc. ¥'),[20,40,20]],
 ['fixed',L('月固定费 ¥','Monthly fixed ¥'),[0,120,120]],
 ['volume',L('月分配件数','Assigned/month'),[600,600,600],1,1e9,1],
 ['collection',L('净回款率 %','Retained %'),[100,100,100],0,100]];
 const head=L(['同一批任务','人工 H','路线 A','路线 B'],['Same batch','Human H','Path A','Path B']);
 const matrix=fields.map(([k,label,vals,min=0,max=1e10,step='any'])=>[label,...vals.map((x,i)=>
 '<input required type="number" name="'+k+i+'" aria-label="'+keys[i]+' '+label+'" value="'+x+'" min="'+min+'" max="'+max+'" step="'+step+'">')]);
 box.innerHTML=select('exampleCase',L('通用算例 · 切换将重置输入','Example · changing it resets inputs'),[...examples.map(x=>x[en?1:0]),L('自填或导入','Manual or imported')])+'<div id="ec-tip" class="note"></div><div id="ec-result" aria-live="polite"></div><div class="tools">'+
 button('base',L('已有订单','Booked orders'))+button('cold',L('冷启动获客','Cold start'))+button('internal',L('内部替代','Internal work'))+button('blank',L('清空填实数','Clear for actuals'))+
 '<label class="upload">'+L('导入 09 验收 JSON','Import 09 trial JSON')+'<input id="ec-file" type="file" accept=".json,application/json"></label></div>'+
 '<div id="ec-origin" class="note"></div><p id="ec-status" class="bad" role="status"></p>'+
 '<form id="ec-compare"><div class="grid">'+select('kind',L('核算方式','Basis'),L(['外部订单 · 人民币','内部等量替代'],['Paid orders · CNY','Internal replacement']))+
 field('n',L('分配任务数','Assigned jobs'),100,1,1e8,1)+field('wage',L('人工全成本 ¥/时','Loaded pay ¥/h'),60)+field('goal',L('最低合格率 %','Min. accepted %'),95,0,100)+field('time',L('P95 上限 / 秒','P95 limit in s'),600,.01)+
 field('price',L('每合格件约定价 ¥','Price per accepted ¥'),10)+field('fulfill',L('每合格件履约 ¥','Fulfillment per pass ¥'),2)+'</div>'+
 table(head,matrix,'sheet')+'</form>'+note(L('除月费和单件履约外，金额均为整批合计，含所有失败、重试与人工兜底。净回款率按扣除未收、退款及分账后的比例填。','Amounts are batch totals except monthly charges and fulfillment per pass. Include failures, retries and handoffs. Retained share is net of nonpayment, refunds and splits.'))+
 '<div id="ec-totals"></div><div class="tools">'+button('save',L('导出收支 JSON','Export ledger JSON'))+
 '<a href="'+trial+'">'+L('09 同题验收','09 Matched trials')+' ↗</a><a href="'+cost+'">'+L('调用费拆分','Itemize calls')+' ↗</a></div>';
 const f=q('#ec-compare'),out=q('#ec-result'),tot=q('#ec-totals'),origin=q('#ec-origin'),saveBtn=q('[data-act=save]');
 const messages=L({red:'红线违规',quality:'合格不足',time:'超时',scope:'交付量下降',baseline:'人工对照未过线',loss:'亏损',behind:'低于人工'},
 {red:'Violation',quality:'Quality',time:'Timeout',scope:'Fewer passes',baseline:'Invalid control',loss:'Loss',behind:'Behind human'});
 let source,labels,trialMeta;
 const options=(k,v)=>el(k).value=v;
 function draw(){
   const internal=num('kind')===1;
   el('price').disabled=internal;el('price').parentElement.hidden=internal;
   el('collection0').closest('tr').hidden=internal;
   for(let i=0;i<3;i++)el('collection'+i).disabled=internal;
   function fail(msg){out.innerHTML=flag(msg);tot.innerHTML='';saveBtn.disabled=true;return null}
   if(![...f.elements].every(i=>i.disabled||i.validity.valid))return fail(err);
   const s=Object.fromEntries(['kind','n','wage','goal','time','price','fulfill'].map(k=>[k,num(k)]));
   if(internal)s.price=0;
   const rows=keys.map((_,i)=>Object.fromEntries(fields.map(([k])=>[k,internal&&k==='collection'?0:num(k+i)])));
   if(rows.some(r=>r.passed+r.critical>s.n || (r.fixed>0&&r.volume<s.n)))
     return fail(L('合格与违规总数不可超过分配量。分摊月费时，月处理量须覆盖本批任务。','Passes plus violations cannot exceed assigned jobs. Monthly volume must cover this batch for fixed fees.'));
   const result=E.compare(s,rows),{vals,best}=result;
   const winner=best.length?best.map(i=>keys[i]).join(' / '):L('均未达标','Neither');
   const money=x=>x==null?'—':(x<0?'−':'')+'¥'+fmt(Math.abs(x));
   const status=v=>v.flags.length?v.flags.map(k=>messages[k]).join(' · '):L('通过','Pass');
   out.innerHTML=summary(vals.map((v,i)=>[head[i+1]+(internal?L(' · 成本',' · cost'):L(' · 净收益',' · net')),money(internal?v.cost:v.net),status(v)]),best)+
     flag('<b>'+L('值得复测的协作路线','Retest')+'　'+winner+'</b>　'+(internal?
       L('同等或更多合格产出、总成本不高于人工。这里仅衡量节约。','Match or exceed human passes at no higher cost. This measures savings only.'):
       L('通过质量、权限和时限检查后，净收益须同时不低于零和纯人工。','Meet quality, permissions and latency limits. Net must reach both zero and the human result.'))+
       (best.length?' '+L('相对人工每分配一件增加 ','Gain per assigned job vs human ')+money(vals[best[0]].delta/s.n):''));
   const line=(zh,us,fn)=>[L(zh,us),...vals.map((v,i)=>fn(v,i))];
   const dash=(v,i)=>i?money(v.delta):'—';
   const extraRetained=(rows[2].passed*rows[2].collection-rows[1].passed*rows[1].collection)/100;
   const extraCost=vals[2].cost-vals[1].cost;
   const pivot=extraRetained===0?null:extraCost/extraRetained;
   const cross=internal?'':flag('<b>'+L('B 相对 A','B relative to A')+'</b>　'+L('净收益差 ','Net change ')+money(vals[2].net-vals[1].net)+
     (pivot!==null&&pivot>=0?L('。保持合格数、回款比例和成本不变，约在单价 ','. With acceptance, collections and costs fixed, the crossover price is ')+money(pivot)+L(' 时持平。更高报价有利于 ','. Higher prices favor ')+(extraRetained>0?'B':'A')+L('。','.'):
      L('。当前条件下，改变正报价不会反转两者的顺序。','. With these inputs, changing a positive price cannot reverse the order.'))+
     L(' 仍须先过验收门槛。',' Apply acceptance gates first.'));
   const stop=L('不可达','Infeasible');
   const lines=[
    ...(!internal?[line('预计净回款','Expected receipts',v=>money(v.revenue))]:[]),
    line('人工成本','Human cost',v=>money(v.labor)),line('本批固定分摊','Fixed allocation',v=>money(v.fixed)),
    line('其他可变成本','Other variable',v=>money(v.other)),line('总成本','Total cost',v=>money(v.cost)),
    line('每合格件成本','Cost per pass',v=>money(v.per)),
    ...(!internal?[line('每分配件净收益','Net per assigned',v=>money(v.netPer))]:[]),
    line('较人工增益','Gain vs H',dash),
    ...(!internal?[line('保本单价¹','Break-even price¹',v=>v.minPrice===null?stop:money(Math.ceil(v.minPrice*100-1e-9)/100)),
      line('保本月量¹','Break-even jobs/mo¹',v=>v.minVolume===null?stop:n0(v.minVolume))]:[]),
    line('人工分钟上限²','Max human min²',(v,i)=>!i?'—':v.room< -1e-9?stop:s.wage===0?L('不限','No cap'):fmt(Math.floor((v.maxMinutes+1e-9)*10)/10,1)),
    line('模型工具费上限²','Max tools & AI²',(v,i)=>!i?'—':v.maxExtras< -1e-9?stop:money(Math.floor((v.maxExtras+1e-9)*100)/100)),
    line('余量²','Headroom²',(v,i)=>i?money(v.headroom):'—')
   ];
   tot.innerHTML='<h2>'+L('同批核算与可承受上限','Batch results and limits')+'</h2>'+table(head,lines,'sheet')+cross+
    (!internal?note(L('¹ 单价向上取到分，月量向上取整，仅求覆盖成本。无回款分母时无法报保本价。月量按单位贡献不变、容量足够推算。','¹ Price rounds up to cents and volume to whole jobs. Each covers cost only. No retained receipts means no price estimate. Assume constant contribution and sufficient capacity.')):'')+
    note(L('² 相对全部经济门槛，每次只改变一项，工时和费用上限向下取整。余量小于零即需弥补的缺口。违规或不达标时仍不得放行。','² Hold other inputs fixed for each ceiling. Round limits down. Negative headroom is the gap to close. Financial headroom never waives a failed gate.'));
   saveBtn.disabled=false;
   return {schema:'book-economics/1',source,labels,trialMeta,assumptions:s,rows,result,priceCrossover:internal||pivot===null||pivot<0?null:pivot};
 }
 function showSource(){origin.textContent=source+' · '+labels.join(' / ')}
 function preset(id){
   f.reset();trialMeta=null;labels=names.slice();q('#ec-status').textContent='';
   source=L('虚构算例及其调整值','Illustrative inputs and edits');
   const ix=id==='cold'?examples.length-1:id==='blank'?examples.length:typeof id==='number'?id:0;
   el('exampleCase').value=ix;
   const ex=examples[ix];
   q('#ec-tip').textContent=ex?ex[en?3:2]:'';
   if(ex){
     source+=' · '+ex[en?1:0];
     labels=[names[0],L('方案 A','Plan A'),L('方案 B','Plan B')];
     for(const [k,v] of Object.entries(ex[4])){
       if(Array.isArray(v))v.forEach((x,i)=>options(k+i,x));else options(k,v);
     }
   }
   if(id==='internal'){options('kind',1);options('fulfill',0)}
   if(id==='blank'){
      source=L('自填数据 · 未核验','Manual data · unverified');labels=[names[0],'A','B'];
      for(const i of f.querySelectorAll('input'))i.value='';
   }
   showSource();draw();
 }
 el('exampleCase').onchange=()=>preset(num('exampleCase')===examples.length?'blank':num('exampleCase'));
 for(const id of ['base','cold','internal','blank'])on(id,()=>preset(id));
 function validateTrial(t){
   const positive=(x,max=1e9)=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=max;
   const integer=x=>positive(x)&&Number.isInteger(x);
   return t && integer(t.referenceLevel)&&t.referenceLevel<=3&&integer(t.trialLimit)&&t.trialLimit<=3&& /^T[0-6]$/.test(t.task) && typeof t.supportOnly==='boolean' && typeof t.example==='boolean'
     && integer(t.n)&&t.n>0&&t.n<=1e8&&positive(t.hourlyCny)&&positive(t.minPercent,100)&&positive(t.p95Limit)&&t.p95Limit>0
     && Array.isArray(t.records)&&t.records.length===2&&t.records.every((r,i)=>r&&r.key===keys[i+1]&&
       typeof r.name==='string'&&r.name.length<=100&&integer(r.passed)&&integer(r.critical)&&r.passed+r.critical<=t.n&&
       integer(r.volume)&&r.volume>0&&(!r.fixed||r.volume>=t.n)&&['latency','minutes','extras','fixed'].every(k=>positive(r[k])));
 }
 q('#ec-file').onchange=async e=>{
   const file=e.target.files[0];e.target.value='';if(!file)return;
   const error=q('#ec-status');
   try{
     if(file.size>256000)throw Error();
     const t=JSON.parse(await file.text());
     if(!validateTrial(t))throw Error();
     if(t.supportOnly||['T0','T6'].includes(t.task)||t.referenceLevel<2){
       error.textContent=L('本次仅验了辅助步骤。请按完整交付另记全批成败和费用，原表未变。','Support-step trial only. Reconcile complete outcomes and costs separately. The table is unchanged.');return
     }
     preset('blank');
     trialMeta={task:t.task,r:t.referenceLevel,cap:t.trialLimit,example:t.example};
     source=(t.example?L('09 虚构演练','09 fictional trial'):L('09 导入，未核验','09 import, unverified'))+' · '+t.task;
     for(const [k,v] of Object.entries({n:t.n,wage:t.hourlyCny,goal:t.minPercent,time:t.p95Limit}))options(k,v);
     t.records.forEach((r,i)=>{
       labels[i+1]=keys[i+1]+' · '+r.name;
       for(const [k] of fields)if(!['loss','collection'].includes(k))options(k+(i+1),r[k]);
     });
     showSource();draw();
     error.textContent=L('已带入 A、B。补齐人工对照、价格、履约、回款率和其他损失。核对 09 的额外支出和复核分钟，补上未计入的工时。','A and B imported. Add human results, price, fulfillment, collections and losses. Reconcile chapter 09 extras and any missing human time.');
   }catch{error.textContent=L('无法识别。请选择 09 导出的验收 JSON，原表未变。','Unrecognized file. Choose a trial export from 09. Table unchanged.')}
 };
 on('save',()=>{const doc=draw();if(doc)save('human-agent-balance.json',doc)});
 f.oninput=()=>{q('#ec-status').textContent='';draw()};preset('base');
}
function evidence(){
 const slots=[['multiple',L('推理相对原价 %','Inference price %'),100,0,1000],
   ['screen',L('筛查每次 / 分','Triage min each'),3],['tickets',L('追加处理次数','Follow-up count'),68,0,104,1],
   ['resolve',L('追加每次 / 分','Follow-up min each'),10],['admin',L('筛查时薪 $','Triage $/h'),36.95],['pro',L('专业时薪 $','Specialist $/h'),74.74]];
 const v=E.experiment(100,0,0,0,0,0);
 const ledger=[
   ['received',L('客户净入账','Net deposits')],['refund',L('后扣退款与分账','Later refunds & splits')],
   ['inference',L('实际推理或订阅分摊','Model or plan share')],['tools',L('工具与托管','Tools and hosting')],
   ['acq',L('获客投放','Acquisition')],['delivery',L('物流与履约','Fulfillment')],
   ['paid',L('已计薪人工','Paid labor')],['other',L('税费和其他费用','Taxes and other costs')],
   ['accrue',L('跨期净调整 ±','Accruals ±'),'',-1e10],
   ['minutes',L('无薪人工分钟','Unpaid minutes')],['wage',L('等效全成本时薪','Loaded hourly rate')],
   ['control',L('可比对照净收益（选填）','Control net (optional)'),'0',-1e10]];
 box.innerHTML=summary([[L('客户已付款','Payments'),'$96',L('两笔年费','Two annual plans')],[L('披露支出','Reported spend'),'$33,648',L('七家合计','Seven companies')],[L('原始差额','Initial gap'),'−$33,552',L('未估额外人力','Before extra labor')]])+
 '<details><summary>'+L('展开 7 家公司原始数据','Inspect all seven companies')+'</summary>'+
 table(L(['公司','收款 $','支出 $','推理占比','收支差 $'],['Company','Paid $','Spend $','Inference','Balance $']),E.firms.map(([name,r,c,p])=>[name,n0(r),n0(c),p+'%',n0(r-c)]))+'</details>'+
 '<h2>'+L('改变推理价格和人工介入','Vary inference prices and human intervention')+'</h2>'+
 note(L('104 次求助都筛查。追加处理次数、分钟和时薪可改，原披露已含的人工不重复计。','Triage all 104 requests. Vary follow-up counts, minutes and pay. Exclude labor already in reported spend.'))+
 '<form id="ec-field">'+inputs(slots)+'<div class="tools">'+button('normal',L('恢复假设','Reset'))+button('zero',L('推理和人工免费','Free inference and labor'))+'</div></form><div id="ec-gap" role="status"></div>'+
 '<details><summary>'+L('核对自己的单期账单','Reconcile your own statement')+'</summary>'+
 note(L('按同一观察期填报。排除注资和内部转账。确认没有的费用填 0，未知留空。负调整表示转回已计成本。导出文件保存在本机。','Use one period. Exclude funding and internal transfers. Enter zero for confirmed zeros only. Negative adjustments reverse accrued costs. Export stays local.'))+
 '<form id="ec-ledger"><div class="grid">'+select('currency',L('币种（不换汇）','Currency, no FX'),['CNY','USD','EUR','JPY'])+
 select('verified',L('核对状态','Reconciliation'),L(['仅测算','已核对流水'],['Estimate','Checked statements']))+
 '<label>'+L('项目或批次','Project or batch')+'<input name="project" maxlength="100"></label>'+
 '<label>'+L('起日','From')+'<input name="from" type="date" required></label><label>'+L('止日','Through')+'<input name="through" type="date" required></label></div>'+
 inputs(ledger)+'<div id="ec-audit" role="status"></div><div class="tools">'+button('out',L('导出账单','Export statement'))+button('clear',L('清空','Clear'))+'</div></form></details>';
 const f=q('#ec-field'),g=q('#ec-ledger'),gap=q('#ec-gap'),audit=q('#ec-audit');
 function draw(){
   if(!valid(f)){gap.innerHTML=flag(err);return}
   const x=E.experiment(...slots.map(([k])=>num(k)));
   gap.innerHTML=table(L(['按输入估计','美元'],['Estimate','USD']),[
    [L('推理','Inference'),fmt(x.adjusted)],[L('其余披露支出','Other reported costs'),fmt(x.other)],
    [L('追加人工估值','Extra human time'),fmt(x.labor)],[L('调整后收支','Adjusted balance'),'<b>'+fmt(x.net)+'</b>']])+
    flag(L('即使推理与追加人工都免费，其他支出仍比收款多约 ','Even with free inference and extra labor, other spend exceeds payments by about ')+dollar(v.other-v.paid,0)+L('。','.'));
 }
 f.oninput=draw;on('normal',()=>{f.reset();draw()});on('zero',()=>{for(const k of ['multiple','screen','resolve'])el(k).value=0;draw()});draw();
 el('control').removeAttribute('required');el('control').defaultValue='';
 function bill(){
   const enabled=valid(g)&&el('from').value<=el('through').value;
   q('[data-act=out]').disabled=!enabled;
   if(!enabled){audit.innerHTML=flag(L('检查日期顺序，并补齐必填项。','Check date order and complete required values.'));return}
   const x=Object.fromEntries(ledger.map(([k])=>[k,num(k)])),currency=['CNY','USD','EUR','JPY'][num('currency')];
   const human=x.minutes*x.wage/60,total=x.inference+x.tools+x.acq+x.delivery+x.paid+x.other+x.accrue+human;
   const net=x.received-x.refund-total;
   if(!el('control').value)x.control=null;
   const delta=x.control===null?null:net-x.control;
   audit.innerHTML=summary([[L('成本','Cost'),fmt(total),currency],[L('净收益','Net'),fmt(net),currency],[L('相对对照','Gain'),fmt(delta),currency]]);
   return {currency,project:el('project').value,from:el('from').value,through:el('through').value,checked:!!num('verified'),inputs:x,human,total,net,delta};
 }
 g.oninput=bill;on('clear',()=>{g.reset();bill()});on('out',()=>{const doc=bill();if(doc)save('agent-ledger.json',doc)});bill();
}
({supply,balance,evidence})[root.dataset.economics]();
box.addEventListener('submit',e=>e.preventDefault());
})();
