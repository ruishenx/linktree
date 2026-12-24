// The first exercises have no learned weights. All displayed operations are recalculated.
(() => {
 const root=document.querySelector('[data-stack-demo]');
 if(!root)return;
 const key=root.dataset.stackDemo;
 const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const round=(x,d=2)=>Number(x.toFixed(d)), frac=x=>round(x*100,1)+'%';
 const soft=(a)=>{const v=a.map(x=>Math.exp(x-Math.max(...a)));return v.map(x=>x/v.reduce((s,y)=>s+y,0))};
 const box=(a,b='',c='')=>`<span class="pt-box ${c}"><b>${a}</b>${b!==''?'<small>'+b+'</small>':''}</span>`;
 const flow=(...items)=>'<div class="pt-flow">'+items.join('<i>→</i>')+'</div>';
 const tokens=(seq,active=-1,disable=-1)=>'<div class="pt-tokens">'+seq.map((x,i)=>box(x,i===active?'当前':i,i===active?'warm':i===disable?'off':'')).join('')+'</div>';
 const bars=(names,v,max=1,fn=frac)=>'<div class="pt-bars">'+v.map((n,i)=>`<div><b>${names[i]}</b><div><i style="width:${Math.min(100,n/max*100)}%"></i></div><span>${fn(n)}</span></div>`).join('')+'</div>';
 const matrix=(a,head=[],rows=[],hot=-1)=>`<div class="pt-matrix"><table>${head.length?'<thead><tr><th>↓ / →</th>'+head.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead>':''}<tbody>${a.map((r,i)=>'<tr class="'+(i===hot?'hot':'')+'">'+(rows.length?'<th>'+rows[i]+'</th>':'')+r.map(k=>k===null?'<td class="mask">×</td>':'<td style="--heat:'+Math.min(86,Math.round(Math.abs(k)*76)+6)+'%">'+round(k)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
 const Q=(label,words,start=0)=>({label,words,start}),R=(label,min,max,start,step=1)=>({label,min,max,start,step});
 function lab(title,ctrl,fn){
  const vals=ctrl.map(s=>s.start);root.classList.add('pt-lab');
  root.innerHTML=`<div class="pt-title"><b>${title}</b><button type="button" data-restart>重置 ↺</button></div><div class="pt-controls">${ctrl.map((s,i)=>s.words?`<div role="group" aria-label="${s.label}"><span>${s.label}</span>${s.words.map((k,j)=>`<button type="button" class="pt-b" data-set="${i}" data-v="${j}">${k}</button>`).join('')}</div>`:`<label>${s.label}<input type="range" data-range="${i}" min="${s.min}" max="${s.max}" step="${s.step}"><output></output></label>`).join('')}</div><div class="pt-sketch"></div><div class="pt-tell" aria-live="polite"></div>`;
  const draw=()=>{
    root.querySelectorAll('[data-set]').forEach(b=>b.setAttribute('aria-pressed',vals[b.dataset.set]===+b.dataset.v));
    root.querySelectorAll('[data-range]').forEach(b=>{b.value=vals[b.dataset.range];b.nextElementSibling.value=b.value});
    const [html,info]=fn(...vals);
    root.querySelector('.pt-sketch').innerHTML=html;root.querySelector('.pt-tell').innerHTML=info;
  };
  root.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.set!==undefined)vals[b.dataset.set]=+b.dataset.v;else if(b.hasAttribute('data-restart'))ctrl.forEach((s,i)=>vals[i]=s.start);draw()};
  root.oninput=e=>{if(e.target.type==='range'){vals[e.target.dataset.range]=+e.target.value;draw()}};
  draw();
 }
 const family=['小猫爱吃鱼。','小狗爱吃肉。','小兔爱吃草。','小鸡爱吃米。'],animals=['猫','狗','兔','鸡'],food=['鱼','肉','草','米'];
 const choice=Q('换一句',animals);
 const seq=[...'小猫爱吃'],vocab=[...'▸小猫爱吃鱼。狗肉兔草鸡米'];
 const data=()=>{
  lab('把同一句话错开一格',[choice,R('给模型看几个字',0,5,4)],(j,t)=>{
   const s=['▸',...family[j]],visible=s.slice(0,t+1);
   return [`<div class="pt-shift">${['输入','目标'].map((name,r)=>'<div><b>'+name+'</b>'+s.slice(r,r+6).map((k,i)=>'<span class="'+(i===t?(r?'green':'warm'):i>t?'off':'')+'">'+k+'</span>').join('')+'</div>').join('')}</div>`+flow(box(visible.join(''),'已知前缀'),box('?','预测'),box(s[t+1],'核对目标','green')),t===1?'四个样本都从「小」开始。这时谁也无法从前缀确定下一字。':'第 '+(t+1)+' 题。右侧浅色字是后续题目，当前预测不能偷看它们。'];
  });
 };
 const demos={
 data,
 bigram:()=>lab('只看上一个字，会漏掉什么？',[choice,Q('取多少上下文',['最后一字','完整前缀'])],(j,t)=>{
  let prefix=family[j].slice(t?0:3,4),matches=family.filter(k=>k.startsWith(prefix,t?0:3));
  return [tokens([...family[j].slice(0,4)],t?1:3)+bars(food,food.map(v=>matches.filter(k=>k[4]===v).length/matches.length)),`查「${prefix}」得到 ${matches.length} 次匹配。${t?'这张长表记住了四句，换成「大猫爱吃」就找不到。':'四句话最后都是「吃」。仅凭这个字无法挑出食物。'}`]
 }),
 corpus:()=>lab('发生泄漏时，记忆也能拿高分',[Q('切分方式',['逐行混排','同源分组']),Q('处理重复',['保留','合并'])],(group,dedup)=>{
  let tr=group?['B1','B1','D1']:['A1','B1','B1','C1'],te=['A2','C2'];
  if(dedup)tr=[...new Set(tr)];
  return [flow(box(tr.join(' · '),'训练记录'),box(te.join(' · '),'测试记录','warm'),box(te.filter(x=>tr.some(y=>x[0]===y[0])).length+' / 2','同源命中',group?'green':'')), 'A1 与 A2 来自同一篇文章，C 也如此。'+(group?'先按来源分组，测试里不再出现训练文章的改写。':'删除完全相同的 B1，仍挡不住同一篇文章的两个版本跨集合。')]
 }),
 token:()=>lab('一段文字，三套切法',[choice,Q('词表',['单字','合并片段','UTF-8 字节'])],(j,k)=>{
   const s=family[j],a=k===2?[...new TextEncoder().encode(s)]:k===1?[s.slice(0,2),'爱吃',s[4],'。']:[...s];
   const table=k===2?null:k===1?['小猫','小狗','小兔','小鸡','爱吃','鱼','肉','草','米','。']:vocab;
   return [tokens(a)+flow(box(s,'文本'),box(a.length,'词元数','warm'),box(table?a.map(x=>table.indexOf(x)).join(' '):'0 … 255',table?'查表编号':'可用字节编号')),k===2?'单个字节不一定能独立解码，这里六个汉字及标点合计 18 个字节。':'只要编码器和解码器使用同一张表，按顺序拼回就能得到原句。编号只在本词表中有效。']
 }),
 bpe:()=>lab('每轮只合并最常见的一对',[R('已执行的轮数',0,5,1)],n=>{
   let lines=family.map(s=>[...s]),path=[];
   for(let r=0;r<=n;r++){
     let c=new Map();lines.forEach(a=>a.slice(1).forEach((x,i)=>{const key=a[i]+' '+x;c.set(key,(c.get(key)||0)+1)}));
     let [p,count]=[...c].sort((a,b)=>b[1]-a[1])[0];path.push([p,count]);
     if(r<n)lines=lines.map(a=>{let b=[];for(let i=0;i<a.length;i++){if(a[i]+' '+a[i+1]===p)b.push(a[i]+a[++i]);else b.push(a[i])}return b});
   }
   const [p,count]=path.at(-1);
   return [lines.map(a=>tokens(a)).join('')+flow(box(p.replace(' ',' + '),'下轮候选','warm'),box(count+' 次','频次'),box(lines.flat().length,'当前总词元')),n?'已经按顺序合并了 '+path.slice(0,-1).map(x=>'「'+x[0].replace(' ',' + ')+'」').join('、')+'。':'平频时按首次出现打破平局。右移一格，观察所有句子中重复的片段。']
 }),
 math:()=>lab('矩阵的每一行，提出一个问题',[R('输入 x₁',-2,2,1,.25),R('输入 x₂',-2,2,.5,.25)],(a,b)=>[flow(matrix([[1,2],[-1,1]]),box('× ['+a+', '+b+']ᵀ','输入向量'),matrix([[a+2*b],[b-a]])),`第一行算 ${a} + 2 × ${b} = ${a+2*b}。第二行算 −x₁ + x₂ = ${b-a}。拖动一个输入，观察两行怎样同时改变。`]),
 embedding:()=>lab('编号只是行号，向量才参加计算',[Q('当前词元',['小','猫','爱','吃'],1),R('所在位置',0,3,1)],(j,k)=>{
    const E=[[.1,.1],[.8,.2],[.3,.6],[.2,.9]],P=[[0,0],[.1,-.1],[.2,.1],[-.2,.2]];
    return [flow(matrix(E,['维 1','维 2'],seq,j),box(P[k].join(' , '),'加上位置 '+k,'warm'),box(E[j].map((x,d)=>round(x+P[k][d])).join(' , '),'送入第一层','green')),'选中第 '+(j+1)+' 行。只换位置，查出的词向量不动。右侧是加法位置编码的教学数值。']
 }),
 position:()=>lab('同时移动两个位置，点积怎样变？',[R('共同平移',0,5,1),R('相隔位置',0,6,2)],(x,d)=>{
   const v=t=>[Math.cos(t*Math.PI/6),Math.sin(t*Math.PI/6)];
   const arrow=(t,c,l)=>{const [a,b]=v(t);return `<path d="M95 92 L${95+l*a} ${92-l*b}" stroke="${c}" stroke-width="4"/><circle cx="${95+l*a}" cy="${92-l*b}" r="4.5" fill="${c}"/>`};
   return [flow(`<svg viewBox="0 0 190 184" width="180" role="img" aria-label="两支旋转向量"><circle cx="95" cy="92" r="76" fill="none" stroke="var(--strong-edge)"/><path d="M8 92H182 M95 6V178" stroke="var(--strong-edge)"/>${arrow(x,'#3278db',76)}${arrow(x+d,'#df7300',63)}</svg>`,box(d*30+'°','相位差'),box(round(v(d)[0],3),'单位向量点积','green')),'蓝向量在位置 '+x+'，橙向量在位置 '+(x+d)+'。为便于区分，图中缩短了橙线。每步转 30° 是演示频率。']
 }),
 attention:()=>lab('移动查询位置，观察它能读到谁',[Q('查询位置',seq,3),Q('可见范围',['只看过去与自己','去掉因果遮罩','遮住猫'])],(r,k)=>{
    const q=[[1,0],[1,1],[0,1],[2,0]],keys=[[0,1],[2,0],[0,1],[.5,1]],values=[0,1,.2,.1];
    const weights=q.map(([u,v],i)=>{const z=keys.map(([x,y],j)=>j>i&&k!==1||k===2&&j===1?-Infinity:(u*x+v*y)/Math.SQRT2);return soft(z).map((x,j)=>Number.isFinite(z[j])?x:null)});
    const a=weights[r],out=a.reduce((x,w,j)=>x+Number(w)*values[j],0);
    return [tokens(seq,r)+`<div class="pt-split">${matrix(weights,seq,seq,r)}${bars(seq,a.map(Number))}</div>`,`第 ${r+1} 行「${seq[r]}」。乘上 V = [0, 1, 0.2, 0.1] 后，输出为 <b>${round(out,3)}</b>。${k===1?'左上角的早期位置也能看未来，会泄漏标签。':k===2?'删去猫的键后，剩下的可见位置重新分配权重。':'× 的位置在归一化之前就被排除。'}`]
 }),
 cache:()=>lab('追加一个字，还要重算多少？',[R('已有词元',1,10,5),Q('缓存',['关闭','开启'],1)],(t,k)=>[tokens(Array.from({length:t},(_,i)=>k?'KV':'算').concat('新'),t)+flow(box(k?1:t+1,'本层重算 QKV 的位置数'),box(t+1,'最后一行需读的键数'),box(round(2*t*8*128*2/1024)+' KiB','已有 KV 载荷 / 层')),'例设 8 个 KV 头、头宽 128、FP16。'+(k?'省掉旧位置的投影，但新查询还要读取历史。':'此处按全前缀重跑。缓存载荷给出如果保留 KV 需占的空间。')]),
 block:()=>lab('跟踪一个位置如何穿过一层',[Q('保留哪条路径',['完整','关掉注意力','关掉 MLP','断开残差'])],k=>{
   const x=[1,-1],att=k===1?[0,0]:[.5,.5],sum=(a,b)=>a.map((v,i)=>v+b[i]);
   const y=k===3?att:sum(x,att),ff=k===2?[0,0]:[Math.max(0,y[0]),Math.max(0,y[1])],z=k===3?ff:sum(y,ff);
   return [flow(box(x.join(', '),'输入'),box(att.join(', '),'汇入上下文','warm'),box(y.join(', '),'第一步结果'),box(ff.join(', '),'逐位置加工','warm'),box(z.join(', '),'输出','green')),'演示已算好的注意力输出，省略归一化，MLP 简化为逐维 ReLU。'+(k===3?'没有两条旁路时，旧输入只能经由分支向后传。':'每次都把分支产物加回原向量。')]
 }),
 moe:()=>lab('一枚词元走过哪几位专家？',[choice,R('每次激活',1,4,2)],(j,k)=>{
   const a=soft([0,1,2,3].map(i=>((i+j)%4)*.8)),order=a.map((x,i)=>i).sort((i,m)=>a[m]-a[i]).slice(0,k);
   return [bars(a.map((_,i)=>'专家 '+i),a)+flow(...a.map((v,i)=>box('E'+i,order.includes(i)?frac(v/order.reduce((s,n)=>s+a[n],0)):'未启用',order.includes(i)?'green':'off'))),'上方是门控概率，下方只在选中的专家里重新归一化。专家网络共 4 份，每次计算 '+k+' 份。示例分数由表格指定。']
 }),
 generation:()=>lab('改变采样规则，观察同一组分数',[R('温度 T',.1,2,1,.1),R('Top-p',.1,1,1,.05),R('Top-k',1,4,4),R('随机数 u',0,.99,.76,.01)],(t,p,k,u)=>{
   const a=soft([.7,.2,.07,.03].map(x=>Math.log(x)/t));let v=a.slice(0,k).reduce((x,y)=>x+y,0),sum=0;
   const kept=a.map((x,i)=>{if(i>=k||sum>=p-1e-12)return 0;sum+=x/v;return x/v});
   const probs=kept.map(x=>x/sum);let s=0;const i=probs.findIndex(x=>(s+=x)>u);
   return [`<div class="pt-split"><div>温度调整后${bars(food,a)}</div><div>截断并重新归一化${bars(food,probs)}</div></div>`+flow(box('小猫爱吃','前缀'),box(food[i],'本次抽中','warm')),'先 Top-k，归一化后再按 Top-p 取累计概率至少为阈值的最短前缀。改变 u 只改变抽样，不修改模型。']
 }),
 serve:()=>lab('装得下权重，还剩多少空间？',[Q('总参数',['8B','27B','70B']),Q('平均位宽',['4 位','8 位','16 位']),R('上下文（千，按 1024）',1,64,8),R('并发',1,8,1)],(m,b,t,n)=>{
   const weights=[8,27,70][m]*1e9*(4*2**b)/8/2**30,kv=2*32*8*128*2*n*t*1024/2**30;
   return [bars(['权重','KV 缓存','合计'],[weights,kv,weights+kv],Math.max(16,weights+kv),v=>round(v)+' GiB'),(weights+kv>=16?'两项已经达到或超过 16 GiB。':'对比 16 GiB 尚余 '+round(16-weights-kv)+' GiB。')+'统一假设 32 层、8 个 KV 头、头宽 128、FP16 缓存，未计其他开销。']
 }),
 align:()=>lab('同一个请求，哪部分提供学习信号？',[Q('训练方式',['预训练','示范微调','偏好学习'])],k=>[
   [flow(box('仓库还有','前缀'),box('五箱','原文后续','warm')),flow(box('问：库存多少？','有库存表作输入'),box('表中为五箱','示范回答','green')),flow(box('有表可查','同一问题'),box('表中为五箱','更偏好','green'),box('肯定够用','较不偏好','off'))][k],
   ['见过一句话后，比较每个位置预测的下一个词元。','用审核过的回答作为目标。常只给回答部分计损失。','两条回答是并列选项，箭头仅表示读图顺序。偏好更明确不代表库存表此刻仍准确。'][k]
 ]),
 tune:()=>lab('只训练两个瘦矩阵',[R('秩 r',1,64,8),Q('投影宽度',['512','2048','4096'],2)],(r,i)=>{
  const d=[512,2048,4096][i];return [flow(box(d+' × '+d,'冻结 W'),box(d+' × '+r,'训练 B','warm'),box(r+' × '+d,'训练 A','warm')),`增量 BA 与 W 同形。训练 ${(2*r*d).toLocaleString()} 个参数，占全矩阵 ${frac(2*r/d)}。原矩阵仍需参与前向计算。`]
 }),
 reason:()=>lab('多生成几次，能保证答案正确吗？',[R('候选数',1,5,3),Q('验收方式',['多数票','代回条件','只查正数'])],(n,k)=>{
   const vals=[9,9,7,9,7].slice(0,n),ok=v=>3*v+2===23,res=k===0?9:vals.find(k===1?ok:v=>v>0);
   return [flow(...vals.map((v,i)=>box(v,'候选 '+(i+1),k===1&&ok(v)?'green':''))),`解 3x + 2 = 23。${res===undefined?'没有合格候选，应该继续找或停。':'选出 '+res+'，代入得 '+(3*res+2)+'，'+(ok(res)?'通过。':'仍然错误。')} 这里三个错答可能重复同一种错误。`]
 }),
 evaluate:()=>lab('答得更多，是否真的更可靠？',[R('最低把握（百分制）',0,100,70,5)],t=>{
  let v=[98,95,90,84,72,61,56,40,30,15],a=v.filter(x=>x>=t),bad=a.filter(x=>[95,61,40,15].includes(x)).length;
  return [flow(...v.map((x,i)=>box(x,x<t?'弃答':[95,61,40,15].includes(x)?'错':'对',x<t?'off':[95,61,40,15].includes(x)?'warm':'green'))),`合成的 10 道题，覆盖 ${a.length} 道，错 ${bad} 道。已答中正确率 ${a.length?frac(1-bad/a.length):'无定义'}。提高门槛不能排除所有高把握错误。`]
 }),
 claims:()=>lab('哪些结论经得起换个条件？',[Q('新闻说法',['长窗口','大参数','能推理','会操作']),Q('观察条件',['看演示','做对照'])],(j,k)=>{
  const pairs=[['能放下整本书','移动关键句到中间','能否找回并引用？'],['总参数更多','固定硬件与输入','激活多少、用时多少？'],['解释写了两页','换一个关键前提','答案会跟着改吗？'],['屏幕里显示完成','查真实回执','是否生效、能否撤回？']];
  return [flow(...pairs[j].slice(0,k?3:1).map((s,i)=>box(s,['观察','干预','验收'][i],i===2?'green':''))),k?'只有通过可失败的对照，才能缩小解释范围。':'只看演示就下结论，遗漏了哪些证据？']
 })
 };
 demos[key]?.();
})();
