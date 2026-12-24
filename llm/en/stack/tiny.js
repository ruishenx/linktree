// No remote model. All charts use examples/minigpt.js.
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
  const gloss = {'▸':'start', 小:'little', 猫:'cat', 狗:'dog', 兔:'rabbit', 鸡:'chick', 爱:'like', 吃:'eat', 鱼:'fish', 肉:'meat', 草:'grass', 米:'rice', '。':'period'};
  const sentenceName = text => ['Kitten','Puppy','Bunny','Chick'][['猫','狗','兔','鸡'].indexOf(text[1])]+' · '+gloss[text[4]];
  const alt = [corpus[0].replace('鱼','肉'), corpus[1].replace('肉','鱼'), ...corpus.slice(2)];
  let model, sentences, history, generation, frame = null, active = 0;
  el.classList.add('tiny-lab');
  el.innerHTML = `
    <div class="ty-heading"><strong>Train a tiny GPT</strong><span>Local · 1,536 parameters</span></div>
    <div class="ty-samples" role="group" aria-label="Choose a test sentence">
      ${corpus.map((s,i)=>`<button type="button" data-sample="${i}">${s}</button>`).join('')}
    </div>
    <div class="ty-actions">
      <button type="button" data-train class="ty-primary">Train to step 80</button>
      <button type="button" data-step>One step</button>
      <button type="button" data-reset>Reset</button>
      <label><input type="checkbox" data-swap> Swap fish and meat, then reset</label>
    </div>
    <div class="ty-panes">
      <section class="ty-plot">
        <div class="ty-row"><strong>Mean loss</strong><b data-loss></b><span data-count></span></div>
        <svg data-curve role="img" viewBox="0 0 328 138" aria-label="Training loss at each step"></svg>
        <p class="ty-hint">Each step sees all four sentences. The dashed line is the loss floor for this corpus.</p>
        <div class="ty-divider"></div>
        <div class="ty-row"><strong>Correct foods</strong><span data-hits></span></div>
        <div class="ty-checks"></div>
      </section>
      <section class="ty-probe">
        <div class="ty-row"><strong>Attention from the last token</strong>
          <label><input type="checkbox" data-mask> Hide animal</label>
        </div>
        <div class="ty-prefix"></div>
        <p class="ty-hint" data-caption></p>
        <div class="ty-divider"></div>
        <div class="ty-row"><strong>Next character</strong><span data-target></span></div>
        <div class="ty-bars"></div>
      </section>
    </div>
    <div class="ty-decode">
      <button type="button" data-next>Generate one</button><div data-line></div>
      <button type="button" data-clear>Clear</button>
    </div>
    <p class="ty-message" role="status"></p>`;

  function chart() {
    const x = i => 30 + 285 * i / maxSteps;
    const y = v => 115 - 102 * v / 2.8;
    const loss = history.at(-1);
    at('[data-loss]').textContent = loss.toFixed(4);
    at('[data-count]').textContent = 'Step ' + model.steps + ' / 80';
    const path = history.map((v,i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(' ');
    const line = at('[data-curve]');
    line.setAttribute('aria-label', 'Mean loss changed from '+history[0].toFixed(4)+' to '+loss.toFixed(4));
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
    // After a stop, retain the distribution for the last decision.
    const prompt = stop ? text.slice(0,-1) : text;
    const {A, p, next} = model.predict(prompt,hide);
    let hits = 0;
    at('.ty-checks').innerHTML = sentences.map(s => {
      const word = model.predict(s.slice(0,4),hide).next;
      const hit = word === s[4];
      if (hit) hits++;
      return `<span class="${hit?'ty-hit':''}">${gloss[s[1]]} → ${gloss[word]} ${hit?'✓':'×'}</span>`;
    }).join('');
    at('[data-hits]').textContent = hits + ' / 4';
    all('[data-sample]').forEach((b,i) => {
      b.setAttribute('aria-pressed',String(i === active));
      b.textContent = sentences[i];
      const caption = document.createElement('small');
      caption.textContent = sentenceName(sentences[i]);
      b.append(document.createElement('br'),caption);
    });
    at('.ty-prefix').innerHTML = [...(start + prompt)].map((ch,i) =>
      `<span class="${i===hide?'ty-muted':''}">
        <b title="${i===hide?'hidden':gloss[ch]}" style="--strength:${(7 + 75*A[i]).toFixed(1)}%">${i===hide?'×':ch}</b>
        <small>${pct(A[i])}</small></span>`
    ).join('');
    at('[data-caption]').textContent = prompt.at(-1)+' ('+gloss[prompt.at(-1)]+') assigns the animal an attention weight of ' + pct(A[2]) + '.';
    const target = sample[prompt.length];
    at('[data-target]').textContent = (stop ? 'Last step' : 'Original') + ' · ' + target+' ('+gloss[target]+')';
    const ranked = vocab.map((word,i)=>({word,prob:p[i]})).sort((a,b)=>b.prob-a.prob);
    const top = ranked.slice(0,3);
    if (!top.some(r=>r.word===target)) top.push(ranked.find(r=>r.word===target));
    else top.push(ranked[3]);
    at('.ty-bars').innerHTML = top.map(({word,prob}) =>
      `<div class="ty-bar ${word===target?'ty-goal':''}"><b title="${gloss[word]}">${word}</b><i><span style="width:${pct(prob)}"></span></i><span>${pct(prob)}</span></div>`
    ).join('');
    at('[data-line]').innerHTML = base + '<strong>' + generation + '</strong>' + (stop?'':'<i>?</i>');
    at('[data-next]').disabled = stop || frame !== null;
    at('[data-clear]').disabled = !generation;
    at('[data-step]').disabled = model.steps >= maxSteps || frame !== null;
    at('[data-train]').disabled = model.steps >= maxSteps;
    at('[data-train]').textContent = frame !== null ? 'Pause' : model.steps === maxSteps ? 'Done' : 'Train to step 80';
    at('.ty-message').textContent =
      frame !== null ? 'Updating weights. The blue line shows mean loss after each step.' :
      stop ? (text.endsWith('。')?'End punctuation generated. ':generation.endsWith(start)?'Start symbol generated. ':'Six-character limit reached. ') + 'Last prediction shown above.' :
      generation ? 'Appended “' + generation.at(-1) + '” to the input. The next prediction is '+next+' ('+gloss[next]+').' :
      hidden ? 'Hiding the animal removes the only difference. All four distributions coincide. Training still uses the original sentences.' :
      !model.steps ? 'Train to step 80, try each sentence and hide the animal. Predictions currently use random weights.' :
      hits === 4 ? 'Four correct answers show memorization of these pairs. Hide the animal or swap fish and meat and retrain.' :
      'Current prediction · ' + next + ' ('+gloss[next]+'). Loss covers 24 predictions. Accuracy counts only the four food positions.';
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
