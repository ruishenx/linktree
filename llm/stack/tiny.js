// 本页不会加载远端模型。所有图都重新调用 examples/minigpt.js。
(() => {
  'use strict';
  const el = document.querySelector('[data-stack-demo="tiny"]');
  if (!el || !globalThis.MiniGPT) return;
  const { create, vocab, corpus, start, T } = globalThis.MiniGPT;
  const at = sel => el.querySelector(sel);
  const all = sel => Array.from(el.querySelectorAll(sel));
  const pct = v => (v * 100).toFixed(1) + '%';
  const floor = Math.log(4) / T;
  const maxSteps = 80;
  const alt = [corpus[0].replace('鱼','肉'), corpus[1].replace('肉','鱼'), ...corpus.slice(2)];
  let model, sentences, history, generation, frame = null, active = 0;
  el.classList.add('tiny-lab');
  el.innerHTML = `
    <div class="ty-heading"><strong>拿四句话训练一个小 GPT</strong><span>本机计算 · 1,536 个参数</span></div>
    <div class="ty-samples" role="group" aria-label="选择作为测试的句子">
      ${corpus.map((s,i)=>`<button type="button" data-sample="${i}">${s}</button>`).join('')}
    </div>
    <div class="ty-actions">
      <button type="button" data-train class="ty-primary">训练到 80 步</button>
      <button type="button" data-step>走 1 步</button>
      <button type="button" data-reset>从头开始</button>
      <label><input type="checkbox" data-swap> 交换鱼和肉并重置</label>
    </div>
    <div class="ty-panes">
      <section class="ty-plot">
        <div class="ty-row"><strong>平均损失</strong><b data-loss></b><span data-count></span></div>
        <svg data-curve role="img" viewBox="0 0 328 138" aria-label="每步训练损失折线图"></svg>
        <p class="ty-hint">每步都读完四句。虚线是这批语料的损失下界。</p>
        <div class="ty-divider"></div>
        <div class="ty-row"><strong>食物答对几次</strong><span data-hits></span></div>
        <div class="ty-checks"></div>
      </section>
      <section class="ty-probe">
        <div class="ty-row"><strong>最后一个字看向哪里</strong>
          <label><input type="checkbox" data-mask> 遮住动物</label>
        </div>
        <div class="ty-prefix"></div>
        <p class="ty-hint" data-caption></p>
        <div class="ty-divider"></div>
        <div class="ty-row"><strong>下一字的概率</strong><span data-target></span></div>
        <div class="ty-bars"></div>
      </section>
    </div>
    <div class="ty-decode">
      <button type="button" data-next>续写一字</button><div data-line></div>
      <button type="button" data-clear>清除续写</button>
    </div>
    <p class="ty-message" role="status"></p>`;

  function chart() {
    const x = i => 30 + 285 * i / maxSteps;
    const y = v => 115 - 102 * v / 2.8;
    const loss = history.at(-1);
    at('[data-loss]').textContent = loss.toFixed(4);
    at('[data-count]').textContent = '第 ' + model.steps + ' / 80 步';
    const path = history.map((v,i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(' ');
    const line = at('[data-curve]');
    line.setAttribute('aria-label', '平均损失从 '+history[0].toFixed(4)+' 变为 '+loss.toFixed(4));
    line.innerHTML = `
      ${[2.5,1.5,0.5,0].map(v => `<line x1="30" x2="315" y1="${y(v)}" y2="${y(v)}" stroke="var(--edge)"/>
        <text x="23" y="${y(v)+3}" text-anchor="end">${v}</text>`).join('')}
      ${[0,20,40,60,80].map(i => `<text x="${x(i)}" y="132" text-anchor="middle">${i}</text>`).join('')}
      <line x1="30" x2="315" y1="${y(floor)}" y2="${y(floor)}" stroke="var(--ty-teal)" stroke-dasharray="4 3"/>
      <text x="313" y="${y(floor)-11}" text-anchor="end" class="ty-floor">0.2310</text>
      <path d="${path}" fill="none" stroke="var(--link)" stroke-width="2.3" stroke-linejoin="round"/>
      <circle cx="${x(model.steps)}" cy="${y(loss)}" r="4" fill="var(--link)" />`;
  }

  function draw() {
    chart();
    const hidden = at('[data-mask]').checked;
    const hide = hidden ? 2 : -1;
    const sample = sentences[active];
    const base = sample.slice(0,4);
    const text = base + generation;
    const stop = text.endsWith('。') || text.length === T || generation.endsWith(start);
    // 句子终止后，保留作出最后一个决定时的分布。
    const prompt = stop ? text.slice(0,-1) : text;
    const {A, p, next} = model.predict(prompt,hide);
    let hits = 0;
    at('.ty-checks').innerHTML = sentences.map(s => {
      const word = model.predict(s.slice(0,4),hide).next;
      const hit = word === s[4];
      if (hit) hits++;
      return `<span class="${hit?'ty-hit':''}">${s[1]} → ${word} ${hit?'✓':'×'}</span>`;
    }).join('');
    at('[data-hits]').textContent = hits + ' / 4';
    all('[data-sample]').forEach((b,i) => {
      b.setAttribute('aria-pressed',String(i === active));
      b.textContent = sentences[i];
    });
    at('.ty-prefix').innerHTML = [...(start + prompt)].map((ch,i) =>
      `<span class="${i===hide?'ty-muted':''}">
        <b style="--strength:${(7 + 75*A[i]).toFixed(1)}%">${i===hide?'×':ch}</b>
        <small>${pct(A[i])}</small></span>`
    ).join('');
    at('[data-caption]').textContent = '「' + prompt.at(-1) + '」分给动物的注意力权重为 ' + pct(A[2]) + '。';
    const target = sample[prompt.length];
    at('[data-target]').textContent = (stop ? '最后一步' : '原句') + ' · ' + target;
    const ranked = vocab.map((word,i)=>({word,prob:p[i]})).sort((a,b)=>b.prob-a.prob);
    const top = ranked.slice(0,3);
    if (!top.some(r=>r.word===target)) top.push(ranked.find(r=>r.word===target));
    else top.push(ranked[3]);
    at('.ty-bars').innerHTML = top.map(({word,prob}) =>
      `<div class="ty-bar ${word===target?'ty-goal':''}"><b>${word}</b><i><span style="width:${pct(prob)}"></span></i><span>${pct(prob)}</span></div>`
    ).join('');
    at('[data-line]').innerHTML = base + '<strong>' + generation + '</strong>' + (stop?'':'<i>?</i>');
    at('[data-next]').disabled = stop || frame !== null;
    at('[data-clear]').disabled = !generation;
    at('[data-step]').disabled = model.steps >= maxSteps || frame !== null;
    at('[data-train]').disabled = model.steps >= maxSteps;
    at('[data-train]').textContent = frame !== null ? '暂停训练' : model.steps === maxSteps ? '训练完成' : '训练到 80 步';
    at('.ty-message').textContent =
      frame !== null ? '正在更新参数，蓝线记录每次更新后的平均损失。' :
      stop ? (text.endsWith('。')?'已生成句号，停止。':generation.endsWith(start)?'生成了起始符，停止。':'已达到六字上限。') + '上方保留最后一次预测。' :
      generation ? '把刚生成的「' + generation.at(-1) + '」接回输入。现在概率最高的是「' + next + '」。' :
      hidden ? '四个前缀失去了唯一的区别，预测分布完全相同。训练用的仍是完整原句。' :
      !model.steps ? '先训练到 80 步，点不同的句子，再试着遮住动物。现在的预测只来自随机权重。' :
      hits === 4 ? '四句全对只是记住了这组搭配。遮住动物，或交换鱼和肉再训练一次。' :
      '当前预测「' + next + '」。损失衡量全部 24 次预测，答对次数只统计其中 4 个食物位置。';
  }

  function pause() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
  }
  function reset() {
    pause();
    sentences = at('[data-swap]').checked ? alt : corpus;
    model = create(42,sentences);
    generation = '';
    history = [model.loss()];
    at('[data-mask]').checked = false;
    draw();
  }
  function step() {
    if (model.steps >= maxSteps) return;
    generation = '';
    model.step();
    history.push(model.loss());
  }
  function play() {
    step();
    if (model.steps < maxSteps) frame = requestAnimationFrame(play);
    else pause();
    draw();
  }
  at('[data-train]').onclick = () => {
    if (frame === null) play();
    else { pause(); draw(); }
  };
  at('[data-step]').onclick = () => { step(); draw(); };
  at('[data-reset]').onclick = reset;
  at('[data-swap]').onchange = reset;
  at('[data-mask]').onchange = () => { generation = ''; draw(); };
  all('[data-sample]').forEach((button,i) => button.onclick = () => {
    active = i; generation = ''; draw();
  });
  at('[data-next]').onclick = () => {
    const prompt = sentences[active].slice(0,4) + generation;
    generation += model.predict(prompt,at('[data-mask]').checked?2:-1).next;
    draw();
  };
  at('[data-clear]').onclick = () => { generation = ''; draw(); };
  reset();
})();
