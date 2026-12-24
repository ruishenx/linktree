// Three small experiments. Values are computed from the visible controls.
(() => {
  'use strict';
  const root = document.querySelector('[data-stack-demo]');
  if (!root) return;
  const $ = s => root.querySelector(s);
  const all = s => Array.from(root.querySelectorAll(s));
  const fmt = (v,n=4) => v.toFixed(n);
  const pct = v => fmt(v*100,1)+'%';
  const buttons = (key, names) => names.map((text,i) =>
    `<button type="button" data-${key}="${i}">${text}</button>`).join('');
  const choose = (key, i) => all('[data-'+key+']').forEach((b,j) =>
    b.setAttribute('aria-pressed',String(i===j)));
  const stat = (name,value,label='') => `<div class="lr-stat"><small>${name}</small>
    <strong>${value}</strong>${label?`<small>${label}</small>`:''}</div>`;
  const bar = (name,p) => `<div class="lr-bar"><b>${name}</b><i><em style="width:${100*p}%"></em></i><span>${pct(p)}</span></div>`;
  root.classList.add('lr-lab');

  function train() {
    const xs = [...'▸小猫爱吃鱼'], ys = [...'小猫爱吃鱼。'];
    const gloss = { '▸':'start', 小:'little', 大:'big', 上:'up', 下:'down', 猫:'cat', 狗:'dog', 兔:'rabbit', 鸡:'chick', 爱:'like', 吃:'eat', 鱼:'fish', 肉:'meat', 草:'grass', 米:'rice', '。':'period' };
    const choices = ['小大上下','猫狗兔鸡','爱吃小猫','吃肉鱼。','鱼肉草米','。鱼米爱'];
    let t = 4;
    root.innerHTML = `<div class="lr-top"><strong>Turn a sentence into six questions</strong>
      <button type="button" data-next-q>Next →</button></div>
      <div class="lr-align">
        <span>Input</span>${buttons('position',xs)}
        <span>Target</span>${buttons('target',ys)}
      </div>
      <p class="lr-tip" data-context></p>
      <div class="lr-two">
        <section>
          <label class="lr-top"><b data-name></b><span data-prob></span>
            <input aria-label="Target probability" data-confidence type="range" min="1" max="99" value="70"></label>
          <div data-bars></div>
        </section>
        <section>
          <div class="lr-top"><strong>Score this prediction</strong></div>
          <div class="lr-stats" data-values></div>
          <div class="lr-row"><button type="button" data-uniform>Uniform</button>
            <button type="button" data-confident>Set to 99%</button></div>
        </section>
      </div>
      <p class="lr-tip" data-explain aria-live="polite"></p>
      <small>In 小猫爱吃鱼。, the kitten likes fish. Each question has four choices here. The slider sets an example probability. The full model scores all 13 characters.</small>`;
    const slider = $('[data-confidence]');
    function draw() {
      choose('position',t); choose('target',t);
      all('[data-position]').forEach((b,i)=>b.classList.toggle('lr-future',i>t));
      $('[data-context]').textContent='Input “'+xs.slice(0,t+1).join('')+'”. Predict “'+ys[t]+'”. Gray dashes mark future tokens.';
      const p = +slider.value/100, q = (1-p)/3;
      const a = -Math.log(p), b = -Math.log(q);
      $('[data-name]').textContent='P('+ys[t]+' · '+gloss[ys[t]]+')';
      $('[data-prob]').textContent=pct(p);
      $('[data-bars]').innerHTML = [...choices[t]].map((c,i)=>bar(c,i?q:p)).join('');
      all('[data-bars] b').forEach(b=>b.title=gloss[b.textContent]);
      $('[data-values]').innerHTML=stat('Loss',fmt(a),'−ln('+fmt(p,2)+')') +
        (t===1?stat('Mean over four',fmt((a+3*b)/4),'Equal animal counts'):stat('If correct · '+choices[t][1]+' ('+gloss[choices[t][1]]+')',fmt(b),'−ln((1−p)/3)'));
      $('[data-explain]').textContent=t===1
        ? 'After ▸小 (little), cat, dog, rabbit and chick occur once each. Mean loss is lowest at 25% per animal.'
        : 'More probability on the true character reduces its loss. Select 小 to see four answers sharing a prefix.';
    }
    for (const name of ['position','target']) all('[data-'+name+']').forEach((b,i)=>{
      b.setAttribute('aria-label',(name==='position'?'Input':'Target')+' position '+i+', '+b.textContent);
      b.title=gloss[b.textContent];
      b.onclick=()=>{t=i;draw();};
    });
    $('[data-next-q]').onclick=()=>{t=(t+1)%xs.length;draw();};
    $('[data-uniform]').onclick=()=>{slider.value='25';draw();};
    $('[data-confident]').onclick=()=>{slider.value='99';draw();};
    slider.oninput=draw;
    draw();
  }

  function gradient() {
    let mode=0, y=1, w=0, m=0, v=0, t=0, candidate;
    const x=2, a=0.9, b=0.999;
    root.innerHTML=`<div class="lr-top"><strong>Choose a food by training one weight</strong>
      <div class="lr-row">${buttons('truth',['Fish target','Meat target'])}</div></div>
      <div class="lr-row"><label>Initial weight <select data-weight>${[-1,-0.5,0,0.5,1].map(n=>`<option ${n===0?'selected':''}>${n}</option>`).join('')}</select></label>
      <label>Learning rate <select data-rate>${[0.05,0.1,0.25,0.5].map(n=>`<option ${n===0.25?'selected':''}>${n}</option>`).join('')}</select></label>
      ${buttons('optimizer',['Gradient descent','Adam'])}</div>
      <p class="lr-legend">Forward → weight to loss</p>
      <div class="lr-graph" data-forward></div>
      <p class="lr-legend">← Backward · multiply local derivatives in reverse order</p>
      <div class="lr-graph lr-reverse" data-backward></div>
      <div class="lr-row"><button class="lr-main" type="button" data-update>Update</button>
        <button type="button" data-start>Reset</button><span data-turn></span></div>
      <p class="lr-tip" data-proposed aria-live="polite"></p>
      <small data-rule></small>`;
    function draw() {
      choose('truth',1-y);choose('optimizer',mode);
      const lr=+$('[data-rate]').value;
      const z=x*w, p=1/(1+Math.exp(-z));
      const loss = w => Math.max(x*w,0)-y*x*w+Math.log1p(Math.exp(-Math.abs(x*w)));
      const dp=y?-1/p:1/(1-p), dz=p-y, g=dz*x;
      const newM=a*m+(1-a)*g, newV=b*v+(1-b)*g*g;
      const mHat=newM/(1-a**(t+1)), vHat=newV/(1-b**(t+1));
      const direction=mode?mHat/(Math.sqrt(vHat)+1e-8):g;
      const next=w-lr*direction;
      candidate={w:next,m:newM,v:newV};
      $('[data-forward]').innerHTML=stat('Weight w',fmt(w),'Start')+stat('Score z',fmt(z),'2 × w')+
        stat('Fish probability p',pct(p),'sigmoid(z)')+stat('Loss L',fmt(loss(w)),y?'−ln(p)':'−ln(1−p)');
      $('[data-backward]').innerHTML=stat('∂L / ∂w',fmt(g),'multiply by 2')+
        stat('∂L / ∂z',fmt(dz),'multiply by p(1−p)')+stat('∂L / ∂p',fmt(dp),y?'multiply by −1/p':'multiply by 1/(1−p)')+
        stat('∂L / ∂L','1','Start');
      $('[data-turn]').textContent='Step '+t+' / 8';
      $('[data-update]').disabled=t>=8;
      $('[data-proposed]').textContent=t>=8?'Done. Reset, change the method and compare loss after equal steps.':
        'Next update · weight '+fmt(w)+' → '+fmt(next)+', loss '+fmt(loss(w))+' → '+fmt(loss(next))+'.';
      $('[data-rule]').textContent=mode
        ? 'Adam uses the corrected first moment '+fmt(mHat)+' and second moment '+fmt(vHat)+'. Update direction '+fmt(direction)+'.'
        : 'Gradient descent subtracts the current gradient times the learning rate. Changing targets or methods resets training.';
    }
    function reset(){w=+$('[data-weight]').value; m=v=t=0;draw();}
    all('[data-truth]').forEach((el,i)=>el.onclick=()=>{y=1-i;reset();});
    all('[data-optimizer]').forEach((el,i)=>el.onclick=()=>{mode=i;reset();});
    $('[data-weight]').onchange=reset;
    $('[data-rate]').onchange=reset;
    $('[data-start]').onclick=reset;
    $('[data-update]').onclick=()=>{if(t<8){({w,m,v}=candidate);t++;draw();}};
    reset();
  }

  function scale() {
    const sizes=[0.5,1,2,4,8];
    const kinds=[
      ['Each GPU holds a full model and processes a distinct batch. Combine gradients by valid token count before updating.','Shard A','Shard B','Shard C','Shard D','Compute → aggregate → update together'],
      ['Split one matrix by output rows. GPUs read the same input and compute different components.','Rows 1–3','Rows 4–6','Rows 7–9','Rows 10–12','One vector → four blocks → concatenate 12 outputs'],
      ['Each GPU owns consecutive layers. Each microbatch travels through all four in sequence. Stagger batches to reduce idle time.','Layers 1–3','Layers 4–6','Layers 7–9','Layers 10–12','Batch 1 → GPU 1 → GPU 2 → GPU 3 → GPU 4']
    ];
    let select=2, mode=0;
    root.innerHTML=`<div class="lr-top"><strong>Choose model size under a fixed budget</strong><span>About 4.8 × 10²⁰ FLOP</span></div>
      <p class="lr-legend">Select a column. A shorter bar means lower example loss. Each pair shows parameters above training tokens, both in billions (B).</p>
      <div class="lr-trade">${sizes.map((n,i)=>{
        const d=80/n,l=1+1/Math.sqrt(n)+Math.sqrt(20/d);
        return `<button data-shape="${i}" type="button"><small>${l.toFixed(3)}</small>
          <i style="height:${32*l}px"></i><b>${n}B</b><small>${d}B</small></button>`;
      }).join('')}</div>
      <p class="lr-tip" data-budget></p>
      <label class="lr-top"><b>Four-GPU efficiency</b><span data-eff-text></span>
        <input aria-label="Four-GPU efficiency" type="range" min="25" max="100" value="75" step="5" data-eff></label>
      <div class="lr-stats" data-time></div>
      <small>Assume 100 TFLOP/s measured on one GPU, with four-GPU efficiency set separately. Excludes queues, failures and saves.</small>
      <div class="lr-row lr-modes">${buttons('parallel',['Data parallel','Tensor parallel','Pipeline parallel'])}</div>
      <div class="lr-graph lr-cards" data-split></div>
      <p class="lr-legend" data-merge></p><p class="lr-tip" data-note></p>`;
    function draw() {
      choose('shape',select);choose('parallel',mode);
      const n=sizes[select],d=80/n,e=+$('[data-eff]').value/100;
      $('[data-budget]').textContent='6 × '+n+'B parameters × '+d+'B tokens, or '+(d/n)+' training tokens per parameter. The example formula alone determines the minimum.';
      const days=6*n*1e9*d*1e9/(4*100e12*e*86400);
      $('[data-eff-text]').textContent=pct(e);
      $('[data-time]').innerHTML=stat('Total throughput',fmt(400*e,0)+' TFLOP/s')+stat('Estimated training time',fmt(days,2)+' days');
      const k=kinds[mode];
      $('[data-split]').innerHTML=k.slice(1,5).map((part,i)=>stat('GPU '+(i+1),part)).join('');
      $('[data-merge]').textContent=k[5];
      $('[data-note]').textContent=k[0]+' Switching diagrams changes roles only. Estimate efficiency separately.';
    }
    all('[data-shape]').forEach((b,i)=>b.onclick=()=>{select=i;draw();});
    all('[data-parallel]').forEach((b,i)=>b.onclick=()=>{mode=i;draw();});
    $('[data-eff]').oninput=draw;draw();
  }

  const draw = {train,gradient,scale}[root.dataset.stackDemo];
  if (draw) draw();
})();
