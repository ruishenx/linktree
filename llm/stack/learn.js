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
    const choices = ['小大上下','猫狗兔鸡','爱吃小猫','吃肉鱼。','鱼肉草米','。鱼米爱'];
    let t = 4;
    root.innerHTML = `<div class="lr-top"><strong>把一句话变成六道题</strong>
      <button type="button" data-next-q>下一题 →</button></div>
      <div class="lr-align">
        <span>输入</span>${buttons('position',xs)}
        <span>目标</span>${buttons('target',ys)}
      </div>
      <p class="lr-tip" data-context></p>
      <div class="lr-two">
        <section>
          <label class="lr-top"><b data-name></b><span data-prob></span>
            <input aria-label="当前目标的概率" data-confidence type="range" min="1" max="99" value="70"></label>
          <div data-bars></div>
        </section>
        <section>
          <div class="lr-top"><strong>给这次预测计分</strong></div>
          <div class="lr-stats" data-values></div>
          <div class="lr-row"><button type="button" data-uniform>四个字等概率</button>
            <button type="button" data-confident>押到 99%</button></div>
        </section>
      </div>
      <p class="lr-tip" data-explain aria-live="polite"></p>
      <small>为便于手算，图中每题只保留四个候选，调整的是示例概率。完整模型会给全部 13 个字符计分。</small>`;
    const slider = $('[data-confidence]');
    function draw() {
      choose('position',t); choose('target',t);
      all('[data-position]').forEach((b,i)=>b.classList.toggle('lr-future',i>t));
      $('[data-context]').textContent='只看「'+xs.slice(0,t+1).join('')+'」，猜下一个字「'+ys[t]+'」。灰色虚线表示不可见的后文。';
      const p = +slider.value/100, q = (1-p)/3;
      const a = -Math.log(p), b = -Math.log(q);
      $('[data-name]').textContent='给「'+ys[t]+'」的概率';
      $('[data-prob]').textContent=pct(p);
      $('[data-bars]').innerHTML = [...choices[t]].map((c,i)=>bar(c,i?q:p)).join('');
      $('[data-values]').innerHTML=stat('当前损失',fmt(a),'−ln('+fmt(p,2)+')') +
        (t===1?stat('四句平均',fmt((a+3*b)/4),'动物等频'):stat('若答案是「'+choices[t][1]+'」',fmt(b),'−ln((1−p)/3)'));
      $('[data-explain]').textContent=t===1
        ? '「▸小」之后，猫、狗、兔、鸡各出现一次。四句平均损失在每个动物都占 25% 时最低。'
        : '给原句的字分配更多概率，它的损失就会下降。点输入行的「小」，试试相同前缀对应四个答案时会怎样。';
    }
    for (const name of ['position','target']) all('[data-'+name+']').forEach((b,i)=>{
      b.setAttribute('aria-label',(name==='position'?'输入':'目标')+'位置 '+i+'，'+b.textContent);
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
    root.innerHTML=`<div class="lr-top"><strong>让一个权重学会二选一</strong>
      <div class="lr-row">${buttons('truth',['目标是鱼','目标是肉'])}</div></div>
      <div class="lr-row"><label>起始权重 <select data-weight>${[-1,-0.5,0,0.5,1].map(n=>`<option ${n===0?'selected':''}>${n}</option>`).join('')}</select></label>
      <label>学习率 <select data-rate>${[0.05,0.1,0.25,0.5].map(n=>`<option ${n===0.25?'selected':''}>${n}</option>`).join('')}</select></label>
      ${buttons('optimizer',['梯度下降','Adam'])}</div>
      <p class="lr-legend">前向计算 → 从权重走到损失</p>
      <div class="lr-graph" data-forward></div>
      <p class="lr-legend">← 反向传播，沿原路乘回每个局部导数</p>
      <div class="lr-graph lr-reverse" data-backward></div>
      <div class="lr-row"><button class="lr-main" type="button" data-update>更新一步</button>
        <button type="button" data-start>重置</button><span data-turn></span></div>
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
      $('[data-forward]').innerHTML=stat('权重 w',fmt(w),'起点')+stat('分数 z',fmt(z),'2 × w')+
        stat('鱼的概率 p',pct(p),'sigmoid(z)')+stat('损失 L',fmt(loss(w)),y?'−ln(p)':'−ln(1−p)');
      $('[data-backward]').innerHTML=stat('∂L / ∂w',fmt(g),'再乘 2')+
        stat('∂L / ∂z',fmt(dz),'乘 p(1−p)')+stat('∂L / ∂p',fmt(dp),y?'乘 −1/p':'乘 1/(1−p)')+
        stat('∂L / ∂L','1','起点');
      $('[data-turn]').textContent='已更新 '+t+' / 8 步';
      $('[data-update]').disabled=t>=8;
      $('[data-proposed]').textContent=t>=8?'本轮已完成。重置后换一种更新方法，再比较相同步数的损失。':
        '下一步预测　权重 '+fmt(w)+' → '+fmt(next)+'，损失 '+fmt(loss(w))+' → '+fmt(loss(next))+'。';
      $('[data-rule]').textContent=mode
        ? 'Adam 下一次更新使用校正后的一阶矩 '+fmt(mHat)+'、二阶矩 '+fmt(vHat)+'。更新方向为 '+fmt(direction)+'。'
        : '普通梯度下降把当前梯度乘以学习率，再从权重中减去这个数。切换目标或方法会重新开始。';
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
      ['每卡存一份完整模型，处理不同的一批样本。更新前按有效 token 数汇总梯度。','分片 A','分片 B','分片 C','分片 D','各卡计算梯度 → 汇总 → 同步更新'],
      ['把同一个大矩阵按输出行切开。各卡读取相同输入，算出不同的输出分量。','行 1–3','行 4–6','行 7–9','行 10–12','同一向量 → 四个矩阵块 → 拼接 12 维结果'],
      ['每卡依次负责一段层。同一小批数据按顺序经过四张卡。多批错开进入，减少空等。','层 1–3','层 4–6','层 7–9','层 10–12','小批 1 → 卡 1 → 卡 2 → 卡 3 → 卡 4']
    ];
    let select=2, mode=0;
    root.innerHTML=`<div class="lr-top"><strong>预算固定，选多大的模型</strong><span>约 4.8 × 10²⁰ FLOP</span></div>
      <p class="lr-legend">选一列，观察可训练的 token 数。柱高是演示损失，越低越好。B 表示十亿。</p>
      <div class="lr-trade">${sizes.map((n,i)=>{
        const d=80/n,l=1+1/Math.sqrt(n)+Math.sqrt(20/d);
        return `<button data-shape="${i}" type="button"><small>${l.toFixed(3)}</small>
          <i style="height:${32*l}px"></i><b>${n}B 参数</b><small>${d}B 词元</small></button>`;
      }).join('')}</div>
      <p class="lr-tip" data-budget></p>
      <label class="lr-top"><b>四卡并行效率</b><span data-eff-text></span>
        <input aria-label="四卡并行效率" type="range" min="25" max="100" value="75" step="5" data-eff></label>
      <div class="lr-stats" data-time></div>
      <small>假设一张卡在该任务上实测 100 TFLOP/s，四卡效率另计。忽略排队、故障与保存时间。</small>
      <div class="lr-row lr-modes">${buttons('parallel',['数据并行','张量并行','流水线并行'])}</div>
      <div class="lr-graph lr-cards" data-split></div>
      <p class="lr-legend" data-merge></p><p class="lr-tip" data-note></p>`;
    function draw() {
      choose('shape',select);choose('parallel',mode);
      const n=sizes[select],d=80/n,e=+$('[data-eff]').value/100;
      $('[data-budget]').textContent='6 × '+n+'B 参数 × '+d+'B 词元，每个参数对应 '+(d/n)+' 个训练词元。图中最低点只由示例公式决定。';
      const days=6*n*1e9*d*1e9/(4*100e12*e*86400);
      $('[data-eff-text]').textContent=pct(e);
      $('[data-time]').innerHTML=stat('四卡总吞吐',fmt(400*e,0)+' TFLOP/s')+stat('预计训练时间',fmt(days,2)+' 天');
      const k=kinds[mode];
      $('[data-split]').innerHTML=k.slice(1,5).map((part,i)=>stat('卡 '+(i+1),part)).join('');
      $('[data-merge]').textContent=k[5];
      $('[data-note]').textContent=k[0]+' 切换示意图只改变分工，效率需另行估计。';
    }
    all('[data-shape]').forEach((b,i)=>b.onclick=()=>{select=i;draw();});
    all('[data-parallel]').forEach((b,i)=>b.onclick=()=>{mode=i;draw();});
    $('[data-eff]').oninput=draw;draw();
  }

  const draw = {train,gradient,scale}[root.dataset.stackDemo];
  if (draw) draw();
})();
