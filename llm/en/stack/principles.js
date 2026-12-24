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
 const tokens=(seq,active=-1,disable=-1)=>'<div class="pt-tokens">'+seq.map((x,i)=>box(x,i===active?'Current':i,i===active?'warm':i===disable?'off':'')).join('')+'</div>';
 const bars=(names,v,max=1,fn=frac)=>'<div class="pt-bars">'+v.map((n,i)=>`<div><b>${names[i]}</b><div><i style="width:${Math.min(100,n/max*100)}%"></i></div><span>${fn(n)}</span></div>`).join('')+'</div>';
 const matrix=(a,head=[],rows=[],hot=-1)=>`<div class="pt-matrix"><table>${head.length?'<thead><tr><th>↓ / →</th>'+head.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead>':''}<tbody>${a.map((r,i)=>'<tr class="'+(i===hot?'hot':'')+'">'+(rows.length?'<th>'+rows[i]+'</th>':'')+r.map(k=>k===null?'<td class="mask">×</td>':'<td style="--heat:'+Math.min(86,Math.round(Math.abs(k)*76)+6)+'%">'+round(k)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
 const Q=(label,words,start=0)=>({label,words,start}),R=(label,min,max,start,step=1)=>({label,min,max,start,step});
 function lab(title,ctrl,fn){
  const vals=ctrl.map(s=>s.start);root.classList.add('pt-lab');
  root.innerHTML=`<div class="pt-title"><b>${title}</b><button type="button" data-restart>Reset ↺</button></div><div class="pt-controls">${ctrl.map((s,i)=>s.words?`<div role="group" aria-label="${s.label}"><span>${s.label}</span>${s.words.map((k,j)=>`<button type="button" class="pt-b" data-set="${i}" data-v="${j}">${k}</button>`).join('')}</div>`:`<label>${s.label}<input type="range" data-range="${i}" min="${s.min}" max="${s.max}" step="${s.step}"><output></output></label>`).join('')}</div><div class="pt-sketch"></div><div class="pt-tell" aria-live="polite"></div>`;
  const draw=()=>{
    root.querySelectorAll('[data-set]').forEach(b=>b.setAttribute('aria-pressed',vals[b.dataset.set]===+b.dataset.v));
    root.querySelectorAll('[data-range]').forEach(b=>{b.value=vals[b.dataset.range];b.nextElementSibling.value=b.value});
    const [html,info]=fn(...vals);
    root.querySelector('.pt-sketch').innerHTML=html;root.querySelector('.pt-tell').innerHTML=info;
    if(['data','bigram','token','bpe','embedding','attention','generation'].includes(key)){
      for(const element of root.querySelectorAll('.pt-sketch b,.pt-sketch th,.pt-shift span')){
        const symbols=Array.from(element.textContent);
        if(symbols.length && symbols.every(c=>glossary[c]))element.title=symbols.map(c=>glossary[c]).join(' ');
      }
    }
  };
  root.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.set!==undefined)vals[b.dataset.set]=+b.dataset.v;else if(b.hasAttribute('data-restart'))ctrl.forEach((s,i)=>vals[i]=s.start);draw()};
  root.oninput=e=>{if(e.target.type==='range'){vals[e.target.dataset.range]=+e.target.value;draw()}};
  draw();
 }
 const family=['小猫爱吃鱼。','小狗爱吃肉。','小兔爱吃草。','小鸡爱吃米。'],animals=['猫','狗','兔','鸡'],food=['鱼','肉','草','米'];
 const choice=Q('Animal',['猫 Cat','狗 Dog','兔 Rabbit','鸡 Chick']);
 const glossary={小:'little',猫:'cat',狗:'dog',兔:'rabbit',鸡:'chick',爱:'like',吃:'eat',鱼:'fish',肉:'meat',草:'grass',米:'rice','。':'period','▸':'start'};
 const nameOf=ch=>glossary[ch]?ch+' '+glossary[ch]:ch;
 const foodLabels=food.map(nameOf);
 const seq=[...'小猫爱吃'],vocab=[...'▸小猫爱吃鱼。狗肉兔草鸡米'];
 const data=()=>{
  lab('Shift the sentence by one position',[choice,R('Visible characters',0,5,4)],(j,t)=>{
   const s=['▸',...family[j]],visible=s.slice(0,t+1);
   return [`<div class="pt-shift">${['Input','Target'].map((name,r)=>'<div><b>'+name+'</b>'+s.slice(r,r+6).map((k,i)=>'<span class="'+(i===t?(r?'green':'warm'):i>t?'off':'')+'">'+k+'</span>').join('')+'</div>').join('')}</div>`+flow(box(visible.join(''),'Prefix'),box('?','Predict'),box(s[t+1],'Check target','green')),t===1?'All four start with 小 (little). The prefix cannot distinguish their next characters.':'Question '+(t+1)+'. Faint tokens to the right belong to later questions and stay hidden from prediction.'];
  });
 };
 const demos={
 data,
 bigram:()=>lab('What does a one-character context miss?',[choice,Q('Context',['Last character','Full prefix'])],(j,t)=>{
  let prefix=family[j].slice(t?0:3,4),matches=family.filter(k=>k.startsWith(prefix,t?0:3));
  return [tokens([...family[j].slice(0,4)],t?1:3)+bars(foodLabels,food.map(v=>matches.filter(k=>k[4]===v).length/matches.length)),`“${prefix}” matches ${matches.length} sentence${matches.length===1?"":"s"}. ${t?'This table memorizes four sentences. 大猫爱吃 (big cat likes eating) has no match.':'All four end the prefix with 吃 (eat). That character cannot identify a food.'}`]
 }),
 corpus:()=>lab('Leakage rewards memorization',[Q('Split',['Shuffle rows','Group by source']),Q('Duplicates',['Keep','Merge'])],(group,dedup)=>{
  let tr=group?['B1','B1','D1']:['A1','B1','B1','C1'],te=['A2','C2'];
  if(dedup)tr=[...new Set(tr)];
  return [flow(box(tr.join(' · '),'Training'),box(te.join(' · '),'Test','warm'),box(te.filter(x=>tr.some(y=>x[0]===y[0])).length+' / 2','Source overlap',group?'green':'')), 'A1 and A2 come from one document. So do C1 and C2. '+(group?'Grouping by source keeps paraphrases of training articles outside the test set.':'Removing exact duplicate B1 still lets different versions of one article cross the split.')]
 }),
 token:()=>lab('Three ways to split text',[choice,Q('Vocabulary',['Character','Merged','UTF-8 bytes'])],(j,k)=>{
   const s=family[j],a=k===2?[...new TextEncoder().encode(s)]:k===1?[s.slice(0,2),'爱吃',s[4],'。']:[...s];
   const table=k===2?null:k===1?['小猫','小狗','小兔','小鸡','爱吃','鱼','肉','草','米','。']:vocab;
   return [tokens(a)+flow(box(s,['The kitten likes fish','The puppy likes meat','The bunny likes grass','The chick likes rice'][j]),box(a.length,'Tokens','warm'),box(table?a.map(x=>table.indexOf(x)).join(' '):'0 … 255',table?'Table IDs':'Byte IDs')),k===2?'Individual bytes may fail to decode. Six symbols including punctuation occupy 18 bytes.':'Encoding and decoding share a table. Join in order to recover the sentence. IDs are local to this vocabulary.']
 }),
 bpe:()=>lab('Merge the most frequent pair each round',[R('Rounds',0,5,1)],n=>{
   let lines=family.map(s=>[...s]),path=[];
   for(let r=0;r<=n;r++){
     let c=new Map();lines.forEach(a=>a.slice(1).forEach((x,i)=>{const key=a[i]+' '+x;c.set(key,(c.get(key)||0)+1)}));
     let [p,count]=[...c].sort((a,b)=>b[1]-a[1])[0];path.push([p,count]);
     if(r<n)lines=lines.map(a=>{let b=[];for(let i=0;i<a.length;i++){if(a[i]+' '+a[i+1]===p)b.push(a[i]+a[++i]);else b.push(a[i])}return b});
   }
   const [p,count]=path.at(-1);
   return [lines.map(a=>tokens(a)).join('')+flow(box(p.replace(' ',' + '),'Next pair','warm'),box(count,'Occurrences'),box(lines.flat().length,'Tokens now')),n?'Merge order · '+path.slice(0,-1).map(x=>'“'+x[0].replace(' ',' + ')+'”').join(', ')+'.':'Break ties by first occurrence. Advance to see repeated pieces across sentences.']
 }),
 math:()=>lab('One question per matrix row',[R('Input x₁',-2,2,1,.25),R('Input x₂',-2,2,.5,.25)],(a,b)=>[flow(matrix([[1,2],[-1,1]]),box('× ['+a+', '+b+']ᵀ','Input vector'),matrix([[a+2*b],[b-a]])),`Row 1 · ${a} + 2 × ${b} = ${a+2*b}. Row 2 · −x₁ + x₂ = ${b-a}. Drag an input to change both.`]),
 embedding:()=>lab('Look up by ID, compute with vectors',[Q('Current token',seq.map(nameOf),1),R('Position',0,3,1)],(j,k)=>{
    const E=[[.1,.1],[.8,.2],[.3,.6],[.2,.9]],P=[[0,0],[.1,-.1],[.2,.1],[-.2,.2]];
    return [flow(matrix(E,['Dim 1','Dim 2'],seq,j),box(P[k].join(', '),'Add position '+k,'warm'),box(E[j].map((x,d)=>round(x+P[k][d])).join(', '),'Layer input','green')),'Row '+(j+1)+'. Changing position keeps the token vector fixed. The final box adds the position vector.']
 }),
 position:()=>lab('Shift both positions. Does the dot product change?',[R('Shared shift',0,5,1),R('Separation',0,6,2)],(x,d)=>{
   const v=t=>[Math.cos(t*Math.PI/6),Math.sin(t*Math.PI/6)];
   const arrow=(t,c,l)=>{const [a,b]=v(t);return `<path d="M95 92 L${95+l*a} ${92-l*b}" stroke="${c}" stroke-width="4"/><circle cx="${95+l*a}" cy="${92-l*b}" r="4.5" fill="${c}"/>`};
   return [flow(`<svg viewBox="0 0 190 184" width="180" role="img" aria-label="Two rotating vectors"><circle cx="95" cy="92" r="76" fill="none" stroke="var(--strong-edge)"/><path d="M8 92H182 M95 6V178" stroke="var(--strong-edge)"/>${arrow(x,'#3278db',76)}${arrow(x+d,'#df7300',63)}</svg>`,box(d*30+'°','Phase gap'),box(round(v(d)[0],3),'Unit dot product','green')),'Blue at '+x+', orange at '+(x+d)+'. The orange arrow is drawn shorter for clarity. Each step rotates 30° here.']
 }),
 attention:()=>lab('Move the query to change what it sees',[Q('Query position',seq.map(nameOf),3),Q('Visibility',['Past and self','Remove causal mask','Hide cat'])],(r,k)=>{
    const q=[[1,0],[1,1],[0,1],[2,0]],keys=[[0,1],[2,0],[0,1],[.5,1]],values=[0,1,.2,.1];
    const weights=q.map(([u,v],i)=>{const z=keys.map(([x,y],j)=>j>i&&k!==1||k===2&&j===1?-Infinity:(u*x+v*y)/Math.SQRT2);return soft(z).map((x,j)=>Number.isFinite(z[j])?x:null)});
    const a=weights[r],out=a.reduce((x,w,j)=>x+Number(w)*values[j],0);
    return [tokens(seq,r)+`<div class="pt-split">${matrix(weights,seq,seq,r)}${bars(seq,a.map(Number))}</div>`,`Query row ${r+1} · ${nameOf(seq[r])}. Multiply by V = [0, 1, 0.2, 0.1] to obtain <b>${round(out,3)}</b>. ${k===1?'Early positions can see future labels.':k===2?'Hiding the cat key reallocates weight across remaining visible positions.':'Cells marked × are excluded before normalization.'}`]
 }),
 cache:()=>lab('One extra token. How much work repeats?',[R('Existing tokens',1,10,5),Q('Cache',['Off','On'],1)],(t,k)=>[tokens(Array.from({length:t},(_,i)=>k?'KV':'Compute').concat('New'),t)+flow(box(k?1:t+1,'QKV positions recomputed per layer'),box(t+1,'Keys read by last row'),box(round(2*t*8*128*2/1024)+' KiB','Existing KV per layer')),'Eight KV heads, width 128, FP16. '+(k?'Skip old projections. The new query still reads history.':'Rerun the entire prefix. KV size estimates space if cached.')]),
 block:()=>lab('Follow one position through a layer',[Q('Path',['Full','No attention','Disable MLP','No residuals'])],k=>{
   const x=[1,-1],att=k===1?[0,0]:[.5,.5],sum=(a,b)=>a.map((v,i)=>v+b[i]);
   const y=k===3?att:sum(x,att),ff=k===2?[0,0]:[Math.max(0,y[0]),Math.max(0,y[1])],z=k===3?ff:sum(y,ff);
   return [flow(box(x.join(', '),'Input'),box(att.join(', '),'Mix context','warm'),box(y.join(', '),'First result'),box(ff.join(', '),'Per-position','warm'),box(z.join(', '),'Output','green')),'Precomputed attention. No normalization. MLP reduced to elementwise ReLU. '+(k===3?'Without shortcuts, old input can reach later layers only through the branches.':'Add each branch output back to its input.')]
 }),
 moe:()=>lab('Which experts process a token?',[choice,R('Active count',1,4,2)],(j,k)=>{
   const a=soft([0,1,2,3].map(i=>((i+j)%4)*.8)),order=a.map((x,i)=>i).sort((i,m)=>a[m]-a[i]).slice(0,k);
   return [bars(a.map((_,i)=>'Expert '+i),a)+flow(...a.map((v,i)=>box('E'+i,order.includes(i)?frac(v/order.reduce((s,n)=>s+a[n],0)):'Inactive',order.includes(i)?'green':'off'))),'Gate probabilities above. Renormalize only over selected experts below. Each token uses '+k+' of four networks. Scores are supplied by a table.']
 }),
 generation:()=>lab('Same scores, different samples',[R('Temperature T',.1,2,1,.1),R('Top-p',.1,1,1,.05),R('Top-k',1,4,4),R('Random draw u',0,.99,.76,.01)],(t,p,k,u)=>{
   const a=soft([.7,.2,.07,.03].map(x=>Math.log(x)/t));let v=a.slice(0,k).reduce((x,y)=>x+y,0),sum=0;
   const kept=a.map((x,i)=>{if(i>=k||sum>=p-1e-12)return 0;sum+=x/v;return x/v});
   const probs=kept.map(x=>x/sum);let s=0;const i=probs.findIndex(x=>(s+=x)>u);
   return [`<div class="pt-split"><div>After temperature${bars(foodLabels,a)}</div><div>Truncate and normalize${bars(foodLabels,probs)}</div></div>`+flow(box('小猫爱吃','The kitten likes eating'),box(foodLabels[i],'Selected','warm')),'Apply top-k, normalize, then take the shortest prefix reaching top-p. Changing u affects only the draw.']
 }),
 serve:()=>lab('How much memory remains after loading weights?',[Q('Parameters',['8B','27B','70B']),Q('Mean bits',['4 bits','8 bits','16 bits']),R('Context (×1024)',1,64,8),R('Sessions',1,8,1)],(m,b,t,n)=>{
   const weights=[8,27,70][m]*1e9*(4*2**b)/8/2**30,kv=2*32*8*128*2*n*t*1024/2**30;
   return [bars(['Weights','KV Cache','Total'],[weights,kv,weights+kv],Math.max(16,weights+kv),v=>round(v)+' GiB'),(weights+kv>=16?'These two already reach or exceed 16 GiB.':''+round(16-weights-kv)+' GiB left out of 16 GiB.')+' Assume 32 layers, eight KV heads of width 128 and FP16 cache. Excludes other costs.']
 }),
 align:()=>lab('Where is the learning signal?',[Q('Method',['Pretraining','Demonstrations','Preference learning'])],k=>[
   [flow(box('Stock remaining…','Prefix'),box('five boxes','Original continuation','warm')),flow(box('How much stock?','Inventory provided'),box('Table says five boxes','Demonstration','green')),flow(box('Check the table','Same question'),box('Table says five boxes','Preferred','green'),box('Definitely enough','Less preferred','off'))][k],
   ['Compare the predicted next token at every position.','Use a reviewed answer as the target. Often only answer tokens contribute to loss.','Two alternatives. Arrows show reading order. Clear preference does not guarantee current inventory.'][k]
 ]),
 tune:()=>lab('Train two thin matrices',[R('Rank r',1,64,8),Q('Width',['512','2048','4096'],2)],(r,i)=>{
  const d=[512,2048,4096][i];return [flow(box(d+' × '+d,'Frozen W'),box(d+' × '+r,'Train B','warm'),box(r+' × '+d,'Train A','warm')),`BA has the shape of W. Train ${(2*r*d).toLocaleString("en-US")} parameters, ${round(200*r/d,2)}% of the original count. The original matrix still participates in the forward pass.`]
 }),
 reason:()=>lab('Do more attempts guarantee correctness?',[R('Candidates',1,5,3),Q('Acceptance',['Vote','Substitute','Positive only'])],(n,k)=>{
   const vals=[9,9,7,9,7].slice(0,n),ok=v=>3*v+2===23,res=k===0?9:vals.find(k===1?ok:v=>v>0);
   return [flow(...vals.map((v,i)=>box(v,'Candidate '+(i+1),k===1&&ok(v)?'green':''))),`Solve 3x + 2 = 23. ${res===undefined?'None qualify. Search again or stop.':'Selected '+res+'. Substitution gives '+(3*res+2)+'. '+(ok(res)?'Pass.':'Still wrong.')} Three wrong answers may repeat the same mistake.`]
 }),
 evaluate:()=>lab('Does answering more mean higher reliability?',[R('Min confidence (%)',0,100,70,5)],t=>{
  let v=[98,95,90,84,72,61,56,40,30,15],a=v.filter(x=>x>=t),bad=a.filter(x=>[95,61,40,15].includes(x)).length;
  return [flow(...v.map((x,i)=>box(x,x<t?'Abstain':[95,61,40,15].includes(x)?'Wrong':'Right',x<t?'off':[95,61,40,15].includes(x)?'warm':'green'))),`Answered ${a.length} of ten synthetic questions, with ${bad} errors. Accuracy among answers is ${a.length?frac(1-bad/a.length):'undefined'}. A higher cutoff can still admit confident errors.`]
 }),
 claims:()=>lab('What survives a change in conditions?',[Q('Claim',['Long context','More parameters','Reasoning','Control']),Q('Method',['Demo','Controlled test'])],(j,k)=>{
  const pairs=[['Whole book fits','Move key sentence to middle','Retrieve and cite it?'],['Larger total','Fix hardware and inputs','Active count and time?'],['Two pages of reasoning','Change one premise','Does the answer change?'],['Screen says done','Read actual receipt','Effective and reversible?']];
  return [flow(...pairs[j].slice(0,k?3:1).map((s,i)=>box(s,['Observe','Intervene','Verify'][i],i===2?'green':''))),k?'A control that can fail narrows competing explanations.':'What evidence does the demo leave out?']
 })
 };
 demos[key]?.();
})();
