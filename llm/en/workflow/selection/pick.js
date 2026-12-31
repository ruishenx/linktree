(function modelGuide() {
  'use strict';
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  const query = new URLSearchParams(location.search);
  const escape = (s) =>
    String(s).replace(
      /[<>"'&]/g,
      (c) => ({ '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '&': '&amp;' })[c],
    );
  const select = (name, label, values, start = 0) =>
    `<label>${label}<select name="${name}">${values.map((v, i) => `<option value="${i}" ${i === start ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
  const input = (name, label, value, min = 0, max = 1e9, step = 1) =>
    `<label>${label}<input type="number" name="${name}" step="${step}" min="${min}" max="${max}" value="${value}" required></label>`;
  const button = (k, t) => `<button type="button" class="pk-btn" data-do="${k}">${t}</button>`;
  const pct = (v) => (100 * v).toFixed(1) + '%';
  const points = (v) => (v * 100).toFixed(1) + ' percentage points';
  const short = (v) => Number(v.toFixed(4)).toLocaleString('en-US', { maximumFractionDigits: 4 });
  function download(name, obj) {
    const file = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  const profiles = [
    [
      'Rule-based arithmetic',
      'Recalculate each bill. Check nulls, negatives, rounding and dates at the boundaries.',
      'If results differ, inspect inputs and code. Never ask a model to guess a number.',
    ],
    [
      'Extract and rewrite',
      'Locate each original quotation. Check dates, amounts and units verbatim. Leave absent fields blank.',
      'If negation disappears or invented fields appear, constrain the format before raising reasoning effort.',
    ],
    [
      'Classify from examples',
      'Test unfamiliar wording, counterexamples and emails with multiple intents. Require the quote that decides the label.',
      'If nearly identical sentences receive the same label, add examples that separate them. Upgrade only if this still fails.',
    ],
    [
      'Combine rules',
      'Include old policies, exceptions and contrary evidence together. Require version, source and precedence.',
      'Fix retrieval for wrong versions. Change models if reasoning fails with correct evidence.',
    ],
    [
      'Multi-step exploration',
      'Reproduce a failure in a separate copy, submit a minimal patch and pass hidden regressions. Log calls and total time.',
      'Stop after two steps without progress. Supply missing dependencies before retrying.',
    ],
    [
      'Open-ended solutions',
      'Two independent approaches propose hypotheses, counterexamples and reproducible experiments. Blind reviewers to providers.',
      'When key evidence is missing or experiments are infeasible, submit only a list of open checks. People sign off on conclusions.',
    ],
    ['Goals and values', 'Confirm the owner, trade-offs, prohibited actions and conditions for deferral.', 'Stop without authority. People retain responsibility for decisions.'],
  ];
  const idx = (name, n, d) => {
    const s = query.get(name);
    return s !== null && /^\d+$/.test(s) && +s < n ? +s : d;
  };
  function memory(el) {
    el.innerHTML = `<div class="pk-controls">${select('tokens', 'Tokens per request', ['4,096', '8,192', '16,384', '32,768'], 3)}${select('lanes', 'Concurrent requests', ['1', '2', '4'])}${input('cap', 'Free VRAM (GiB)', 14, 0.1, 4096, 0.1)}</div><div data-mem-result aria-live="polite"></div>`;
    const show = () => {
      const cap = el.querySelector('[name=cap]'),
        lanes = 2 ** +el.querySelector('[name=lanes]').value,
        len = 4096 * 2 ** +el.querySelector('[name=tokens]').value,
        kv = (147456 * len * lanes) / 1024 ** 3,
        weights = 5.03e9 / 1024 ** 3,
        total = kv + weights,
        ok = +cap.value > total;
      el.querySelector('[data-mem-result]').innerHTML = !cap.checkValidity()
        ? 'Enter a valid amount of free VRAM.'
        : `<div class="pk-result"><b>Qwen3-8B · Q4_K_M about ${total.toFixed(2)} GiB</b><p>Weights about ${weights.toFixed(2)} GiB + FP16 cache ${kv.toFixed(2)} GiB. ${ok ? 'Leaves ' + (+cap.value - total).toFixed(2) + ' GiB for workspace and overhead. Verify on your device.' : 'Insufficient space. Shorten context or reduce concurrency first.'}</p></div><p class="pk-note">Assumes independent full-length KV caches. Replace the 14 GiB example with current free memory. See calculations below.</p>`;
    };
    el.addEventListener('input', show);
    show();
  }
  if ($('[data-memory]')) {
    memory($('[data-memory]'));
    function open(view) {
      for (const el of all('[data-metric-panel]')) el.hidden = el.dataset.metricPanel !== view;
      for (const el of all('[data-metric]'))
        el.setAttribute('aria-pressed', String(el.dataset.metric === view));
      window.dispatchEvent(new Event('resize'));
    }
    all('[data-metric]').forEach((el) => (el.onclick = () => open(el.dataset.metric)));
    const v = query.get('view');
    open(['power', 'specs'].includes(v) ? v : 'memory');
  }

  // Compare the exact two approved configurations on one task family. No data leaves the page.
  function testbench(el) {
    const tier = idx('tier', 7, 3);
    const brief = window.bookTrial;
    const name = (k,fallback) => brief.labels?.[k==='a'?0:1] || fallback;
    const row = (id, field, def, min = 0, step = 1, max = 1e9) =>
      `<tr><th scope="row">${field}</th>${['a', 'b'].map((key, i) => `<td><input type="number" aria-label="${key.toUpperCase()} ${field}" required name="${id + key}" min="${min}" max="${max}" step="${step}" value="${def[i]}"></td>`).join('')}</tr>`;
    el.innerHTML = `<form class="pk-form">
   <div class="pk-controls">${select(
     'tier',
     'Task (change to reselect)',
     profiles.map((x, i) => 'T' + i + ' · ' + x[0]),
     tier,
   )}
   ${input('n', 'Jobs in batch', 100, 1)}${input('goal', 'Min. accepted %', 95, 0, 100, 0.1)}
   ${input('time', 'P95 limit (s)', 60, 0.01, 1e9, 0.01)}${input('hour', 'Review rate (CNY/h)', 60, 0, 1e9, 0.01)}
   <label>Sample and version notes<input name="note" type="text" placeholder="Batch, tools, date" maxlength="200"></label></div>
   <div class="pk-rubric"></div>
   <table class="pk-matrix"><thead><tr><th>Two setups</th>${['a', 'b'].map((k, i) => `<th scope="col"><input aria-label="Candidate ${k.toUpperCase()} version and effort" maxlength="100" name="name${k}" value="${escape(name(k, i ? 'Candidate B' : 'Candidate A'))}" required></th>`).join('')}</tr></thead>
   <tbody>${row('pass', 'Accepted', ['', ''])}${row('bad', 'Hard-limit violations', ['', ''])}${row('p95', 'P95 latency (s)', ['', ''], 0, 0.01)}${row('cost', 'Batch extras (CNY)', ['', ''], 0, 0.0001)}${row('fixed', 'Monthly share (CNY)', [0, 0], 0, 0.01)}${row('volume', 'Jobs per month', [100,100], 1)}${row('human', 'Review minutes', ['', ''], 0, 0.01)}</tbody></table>
   <div class="pk-actions">${button('sample', 'Load fictional example')}${button('reset', 'Clear')}${button('save', 'Export trial JSON')}</div>
   <div class="pk-result" aria-live="polite"></div>
   <p class="pk-note">Accepted jobs exclude hard-limit violations. Count retries, tools and fallback costs. Avoid charging review minutes twice. P95 is the time within which 95% of requests finish. Inputs stay on this page.</p>
 </form>`;
    const ledger=document.createElement('a');
    ledger.href=document.querySelector('[data-jump="ch12"]').href;
    ledger.className='tr-link';
    ledger.textContent='14 Import results and test break-even →';
    el.append(ledger);
    const form = el.querySelector('form'),
      f = (k) => form.elements.namedItem(k),
      v = (k) => Number(f(k).value),
      out = el.querySelector('.pk-result');
    form.onsubmit = (e) => e.preventDefault();
    let example = false;
    const draw = () => {
      const t = v('tier');
      el.querySelector('.pk-rubric').textContent = brief.assist
        ? 'Count accepted support outputs only. The full task requires a separate check.'
        : t===5&&window.bookFit.demand(t,brief.r,brief.a).brainstorm?'Screen for variety, flag unsupported assumptions and time the human review.':profiles[t][1];
      const fail = (msg) => {
        out.textContent = msg;
        el.querySelector('[data-do=save]').disabled = true;
        return null;
      };
      if ((v('fixeda')>0&&v('volumea')<v('n'))||(v('fixedb')>0&&v('volumeb')<v('n'))) return fail('Monthly jobs must cover the batch.');
      if (!form.checkValidity())
        return fail('Enter two sets of measurements or load the example to explore how violations, latency and review change your choice.');
      const n = v('n'),
        records = [];
      for (const k of ['a', 'b']) {
        const passed = v('pass' + k),
          critical = v('bad' + k),
          latency = v('p95' + k),
          extras = v('cost' + k), fixed = v('fixed' + k), volume = v('volume' + k),
          cost = extras + n * fixed / volume,
          minutes = v('human' + k),
          name = f('name' + k).value.trim();
        if (!name || passed + critical > n)
          return fail('Complete the model names. Accepted jobs plus violations cannot exceed the batch size.');
        const per = passed ? (cost + (minutes * v('hour')) / 60) / passed : null;
        const issues = [];
        if (!brief.assist && brief.r < 2) issues.push('Incomplete brief');
        if (critical) issues.push('Hard limit violated');
        if (passed * 100 < n * v('goal') || !passed) issues.push('Quality too low');
        if (latency > v('time')) issues.push('Too slow');
        records.push({ name, passed, critical, latency, extras, fixed, volume, cost, minutes, per, issues, key: k.toUpperCase() });
      }
      const sorted = records.filter((r) => !r.issues.length).sort((a, b) => a.per - b.per);
      const decision = !sorted.length
        ? 'Both failed. Inspect errors before decomposing the task.'
        : sorted.length === 2 && Math.abs(sorted[0].per - sorted[1].per) < 1e-9
          ? 'Both pass at equal cost per accepted job. Compare new failures.'
          : `Retest ${sorted[0].key} · ${sorted[0].name} for “${brief.scope}” only.`;
      out.innerHTML = `<b>${example ? 'Fictional example · ' : ''}${escape(decision)}</b>${records.map((r) => `<p>${r.key} ${pct(r.passed / n)} accepted · ${r.per === null ? 'none accepted' : '¥' + short(r.per) + '/accepted job'} · ${r.issues.join(', ') || 'Meets criteria'}</p>`).join('')}`;
      el.querySelector('[data-do=save]').disabled = false;
      return {
        example,
        task: 'T' + t, judgment: window.judgment?.meta(window.judgment.input), referenceLevel:brief.r, requestedFreedom:brief.a, trialLimit:brief.cap, access:brief.zone,
        permittedFrom:brief.access,scope:brief.scope,supportOnly:brief.assist,
        trialFit: !example && records.every((v,i)=>v.name===brief.labels[i]) ? brief.scores : null,
        n,
        minPercent: v('goal'),
        p95Limit: v('time'),
        hourlyCny: v('hour'),
        note: f('note').value,
        records,
        decision,
      };
    };
    form.oninput = draw;
    f('tier').onchange=()=>{
      const back=new URL(document.querySelector('[data-jump="part4"]').href);
      const {ca,cb,mode,ra0,rb0,ra1,rb1,ra2,rb2,...settings}=brief.params;
      back.search=new URLSearchParams({...settings,basis:0,tier:v('tier')});
      location.href=back.href;
    };
    f('tier').parentElement.title='Changing tasks returns to selection';
    form.onclick = (e) => {
      const action = e.target.dataset.do;
      if (action === 'sample') {
        form.reset();
        example = true;
        for (const [key, val] of Object.entries({
          namea: 'Demo A',
          nameb: 'Demo B',
          passa: 99,
          passb: 96,
          bada: 1,
          badb: 0,
          p95a: 18,
          p95b: 34,
          costa: 3,
          costb: 12,
          humana: 18,
          humanb: 4,
        }))
          f(key).value = val;
        draw();
      } else if (action === 'reset') {
        form.reset();
        example = false;
        draw();
      } else if (action === 'save') {
        const info = draw();
        if (info) download('LLM-trial.json', info);
      }
    };
    draw();
  }
  if ($('[data-testbench]')) testbench($('[data-testbench]'));

  const recovery = [
  [
    "Recompute in code",
    "Check local inputs and scripts.",
    "Repeat boundary tests offline."
  ],
  [
    "Preserve extraction",
    "Use DeepSeek V4.1 Flash in WorkBuddy for quotes.",
    "Extract with Qwen3-8B Q4_K_M."
  ],
  [
    "Keep fixed labels",
    "Try Kimi K3.2 Flash Standard. Escalate ambiguity.",
    "Retest DeepSeek-R1-Distill-Qwen-14B on local examples."
  ],
  [
    "Deliver evidence",
    "Use DeepSeek V4 Pro and Qwen4-Max in WorkBuddy for exceptions.",
    "gpt-oss-20b lists evidence. Code applies agreed rules."
  ],
  [
    "Troubleshoot on a copy",
    "Kimi K3.1 Pro High drafts a patch. A human runs hidden tests.",
    "gpt-oss-20b suggests a fix. A human executes. Missing dependencies mean draft only."
  ],
  [
    "Keep verifiable research",
    "Kimi K3.1 Pro and Qwen4-Max propose opposite hypotheses.",
    "Qwen3-8B finds counterexamples in dated local sources."
  ],
  [
    "Owner decides",
    "Obtain approval of goals and limits.",
    "Check offline authorization."
  ]
];
  function outage(el) {
    const demoSteps = [0, 1, 2, 3, 5, 7, 0];
    const i = idx('tier', 7, 4),
      local = window.bookTrial.zone === 2;
    el.innerHTML = `<div class="pk-controls">${select(
      'tier',
      'Task',
      profiles.map((x, k) => 'T' + k + ' · ' + x[0]),
      i,
    )}${select('zone', 'Still available', ['Mainland cloud + local', 'Deployed local models only'], local ? 1 : 0)}${select('deps', 'Required data, tools and access', ['All available or equivalent', 'Some jobs lack dependencies', 'All jobs lack dependencies', 'No runnable model'])}</div>
 <div class="pk-recovery" aria-live="polite"></div>
 <div class="pick-switch"><button type="button" data-mode="scenario" aria-pressed="true">Scenario</button><button type="button" data-mode="pair" aria-pressed="false">Matched results</button></div>
 <form data-scenario><p class="pk-note">Sensitivity analysis only. Both environments start with the same editable assumptions. Substitute rehearsal data. ARC scores cannot supply these rates.</p>
 <div class="pk-controls">${input('steps', 'Consecutive checks', demoSteps[i], 0, 50)}${input('base', 'Baseline pass/check %', 98, 0, 100, 0.1)}${input('fallback', 'Alternative pass/check %', 96, 0, 100, 0.1)}${input('ready', 'Jobs ready to run %', 100, 0, 100, 0.1)}</div></form>
 <form data-pair hidden><p class="pk-note">Enter results for both routes on identical real jobs, with the same time and quality standards. Count timeouts, missing data and downtime as failures. This calculation uses only the four counts below.</p><div class="pk-controls">${input('both', 'Both succeed', '')}${input('before', 'Baseline only', '')}${input('after', 'Alternative only', '')}${input('neither', 'Both fail', '')}</div></form>
 <div class="pk-result" data-impact aria-live="polite"></div>
 <details data-overview class="pk-breakdown"><summary>Compare T1–T5 under these assumptions</summary><div data-risks></div></details>`;
    const scenario = el.querySelector('[data-scenario]'),
      pair = el.querySelector('[data-pair]'),
      out = el.querySelector('[data-impact]'),
      find = (k) => el.querySelector('[name=' + k + ']'),
      v = (k) => +find(k).value;
    const observations = profiles.map(row=>[row[1],row[1]]);
    if(window.bookTrial.access===2)find('zone').options[0].disabled=true;
    const overview = el.querySelector('[data-overview]'),
      rows = el.querySelector('[data-risks]');
    const settings = [null, null];
    let lastZone = +find('zone').value;
    const observed = () => {
      const keys = ['steps', 'base', 'fallback', 'ready', 'deps'];
      settings[lastZone] = Object.fromEntries(keys.map((k) => [k, find(k).value]));
      lastZone = v('zone');
      const s = settings[lastZone] || {
        steps: demoSteps[v('tier')],
        base: 98,
        fallback: 96,
        ready: 100,
        deps: 0,
      };
      keys.forEach((k) => (find(k).value = s[k]));
    };
    const breakdown = (t, k) => {
      const keys = [1, 2, 3, 4, 5];
      const r = v('ready') / 100;
      const html = keys
        .map((j) => {
          const n = j === t ? k : demoSteps[j],
            a = (v('base') / 100) ** n,
            b = r * (v('fallback') / 100) ** n;
          return `<tr class="${t === j ? 'active' : ''}"><th scope="row"><button type="button" data-jump-tier="${j}">T${j} · ${profiles[j][0]}</button></th><td>${n}</td><td>${pct(a)}</td><td>${pct(b)}</td><td>${((a - b) * 100).toFixed(1)}</td></tr>`;
        })
        .join('');
      rows.innerHTML = `<table><thead><tr><th>Task</th><th>Checks</th><th>Baseline</th><th>Alternative</th><th>Gap<br>pp</th></tr></thead><tbody>${html}</tbody></table>
   <p class="pk-note">All five tasks share the pass rates and readiness above. The selected row uses your check count. Others keep example counts. Negative gaps favor the alternative. T0 needs reproducible inputs and T6 requires owner approval.</p>`;
    };
    rows.onclick = (e) => {
      const b = e.target.closest('[data-jump-tier]');
      if (!b) return;
      find('tier').value = b.dataset.jumpTier;
      find('tier').dispatchEvent(new Event('input', { bubbles: true }));
      find('tier').focus();
    };
    let measured = false;
    function render() {
      const t = v('tier'),
        zone = v('zone'),
        deps = v('deps'),
        noModel = deps === 3 && t > 0 && t < 6,
        blocked = deps === 2 || noModel;
      const heading =
        t === 6 ? 'T6 · People retain authority' : blocked ? 'Stop delivery · No automatic replacement' : recovery[t][0];
      const body =
        t === 6
          ? recovery[t][zone + 1]
          : blocked
            ? 'Restore prerequisites or obtain approval to change the delivery standard. Archived material can support an older account only. Keep the original task open.'
            : recovery[t][zone + 1] + (deps === 1 ? ' List jobs missing dependencies separately.' : '');
      const brief=window.bookTrial;
      const link=document.querySelector('.tr-context a');
      const target=new URL(document.querySelector('[data-jump="part4"]').href);
      const after=zone===1||brief.access===2?2:1;
      target.search=new URLSearchParams({...window.judgment.meta(window.judgment.input),basis:t===i?window.judgment.input.basis:0,tier:t,r:brief.r,aLevel:brief.a,zone:after,access:after,checked:brief.checked,write:brief.write,mem:brief.params.mem,priority:brief.params.priority});
      link.href=target.href;
      const {choose,assess,model,plan}=window.bookFit;
      const modelKey=choose(t,brief.r,brief.a,after,brief.params.mem,brief.params.priority)[0];
      const fit=assess(modelKey,t,brief.r,Math.min(brief.a,[0,1,2,2,1,1,0][t]));
      const cap=Math.min(fit.allowed,[0,1,2,2,1,1,0][t]);
      document.querySelector('.tr-context').firstChild.textContent='T'+t+' · R'+brief.r+' · A'+brief.a+' → A'+cap+' · ';
      const routeFit=`<div class="pk-proof">${model[modelKey].name} · Solo ${fit.direct.value} / Assist ${fit.support.value} points (trial only)</div>`;
      const advice=plan(t,brief.r,brief.a);
      el.querySelector('.pk-recovery').innerHTML =
        `<b>${heading}</b><p>${brief.r<2?'Pause for sources. Simulation only. ':''}${body}</p>${blocked ? '' : '<div class="pk-proof">Evidence · ' + observations[t][zone] + '</div>'}`;
      el.querySelector('.pk-recovery').insertAdjacentHTML('beforeend',routeFit+
        (blocked||deps===3?'<p>Hypothetical comparison only. LLM routing is unavailable.</p>':(brief.r<2||t===0||t===6?'<p>'+advice.action+' '+advice.gate+'</p>':'')));
      overview.hidden = true;
      scenario.hidden = measured || t === 0 || t === 6;
      pair.hidden = !measured;
      if (measured) {
        if (!pair.checkValidity()) {
          out.textContent = 'Enter four nonnegative integers. Count each job exactly once.';
          return;
        }
        const n = v('both') + v('before') + v('after') + v('neither');
        if (!n) {
          out.textContent = 'Enter at least one matched job.';
          return;
        }
        const a = (v('before') + v('both')) / n,
          b = (v('after') + v('both')) / n;
        show(
          a,
          b,
          `Compared ${n} jobs · Lost ${v('before')} prior successes, gained ${v('after')} new successes. ${a ? 'Baseline success retention ' + pct(v('both') / (a * n)) + '. ' : 'No baseline successes. Retention is undefined. '}This sample gap cannot be extrapolated directly.`,
        );
        return;
      }
      if (t === 6) {
        out.textContent = 'Authorization cannot be inferred from model pass rates. Verify that the owner can sign and log decisions offline.';
        return;
      }
      if (t === 0) {
        out.textContent =
          deps === 2
            ? 'Required inputs missing. Original delivery is impossible.'
            : deps === 1
              ? 'Recompute only jobs with all dependencies. Use matched results to count them.'
              : 'With identical program, version, input and runtime conditions, the theoretical gap from switching models is 0.';
        return;
      }
      find('ready').disabled = deps !== 1;
      if (deps !== 1) find('ready').value = blocked ? 0 : 100;
      find('steps').min = 1;
      if (!scenario.checkValidity()) {
        out.textContent = 'Enter percentages from 0 to 100 and a whole number of checks from 1 to 50.';
        return;
      }
      const k = v('steps'),
        a = (v('base') / 100) ** k,
        b = (v('ready') / 100) * (v('fallback') / 100) ** k;
      overview.hidden = false;
      breakdown(t, k);
      show(
        a,
        b,
        `Assumes full baseline readiness and alternative readiness of ${v('ready')}%. Each probability assumes all previous checks passed. Any failure blocks delivery under the original standard.`,
      );
    }
    function show(a, b, tip) {
      out.innerHTML = `<b>${measured ? 'Sample' : 'Scenario'} · ${a >= b ? 'Reliability gap ' + points(a - b) : 'Alternative leads by ' + points(b - a)}</b>${[a, b].map((x, k) => `<div class="pk-compare"><span>${k ? 'Alternative' : 'Baseline'}</span><div><i style="width:${100 * x}%"></i></div><strong>${pct(x)}</strong></div>`).join('')}<p>${tip}</p>`;
    }
    for (const form of [scenario, pair]) form.onsubmit = (e) => e.preventDefault();
    el.oninput = (e) => {
      if (e.target.name === 'zone') observed();
      if (e.target.name === 'tier') {
        find('steps').value = demoSteps[v('tier')];
        settings.forEach((s) => {
          if (s) s.steps = demoSteps[v('tier')];
        });
      }
      if (['zone', 'tier', 'deps'].includes(e.target.name)) pair.reset();
      if (e.target.name === 'deps' && v('deps') === 1) find('ready').value = 80;
      render();
    };
    for (const b of el.querySelectorAll('[data-mode]'))
      b.onclick = () => {
        measured = b.dataset.mode === 'pair';
        el.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
      };
    render();
  }
  if ($('[data-outage]')) outage($('[data-outage]'));
})();
