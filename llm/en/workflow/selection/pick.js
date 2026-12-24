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
  const chip = {
    d: ['DeepSeek V4.1 Flash 1214', 'High', 'ARC-2 · 78.89%', 'a2'],
    dl: ['DeepSeek V4.1 Flash 1214', 'Low', 'ARC-2 · 73.19%', 'a2'],
    dm: ['DeepSeek V4.1 Flash 1214', 'Max', 'ARC-2 · 80.83%', 'a2'],
    ds: ['DeepSeek V4.1 Flash 1214', 'Thinking off', 'Test speed and quotation fidelity', 'a2'],
    s: ['GPT-6.2 Sol', 'High', 'ARC-2 · 85.83%', 'a2'],
    sl: ['GPT-6.2 Sol', 'Low', 'Check batch omission rates first', 'a2'],
    g: ['Gemini 4 Neon', 'Low', 'ARC-2 · 93.75%', 'a2'],
    o: ['Claude Opus 5.6', 'Max', 'ARC-2 · 95.42%', 'a2'],
    ax: ['GPT-6.3 Astra', 'XHigh', 'ARC-3 standard · 73.40%', 'a3'],
    a: ['GPT-6.3 Astra', 'Max', 'ARC-3 standard · 82.96% †', 'a3'],
    am: ['GPT-6.3 Astra', 'Max', 'ARC-2 · 95.83% †', 'a2'],
    u: ['Claude Opus 5.6', 'Max', 'ARC-3 standard · 81.42%', 'a3'],
    c: ['Gemini 4 Carbon', 'Medium', 'ARC-2 · 94.17% †', 'a2'],
    z: ['GLM-5.3-Flash', 'Max', 'ARC-2 · 65.83%', 'a2'],
    q: [
      'Qwen4-Max',
      'Thinking',
      'Test vision and tools. ARC pending',
      'https://help.aliyun.com/zh/model-studio/qwen4-max',
    ],
    k: [
      'Kimi K3.1 Pro',
      'Fixed tools',
      'Terminal test · 64.14%',
      'https://www.vals.ai/benchmarks/terminal-bench-4-1',
    ],
    kd: [
      'Kimi K3.1 Pro',
      'Locate the source first',
      'Check long citations. ARC pending',
      'https://platform.kimi.com/docs/get-api-key',
    ],
    x: ['Qwen3-8B', 'Q4_K_M', 'About 5.03 GB · One short input', 'memory'],
    y: ['Qwen3.5-9B', 'Local quantization', 'Check VRAM and vision components', 'specs'],
    w: ['Qwen3.8-27B', 'Local quantization', 'Large memory or layer offloading', 'specs'],
    p: ['Deterministic program', 'Fixed rules', 'Run locally and compare exactly', ''],
    h: ['Human review', 'Owner', 'Retain originals and sign-off', ''],
    wait: ['Pause delivery', 'Await recovery', 'Mark stale material as outdated', ''],
  };
  // Each pair is a starting hypothesis, not a product endorsement or a benchmark-to-M conversion.
  const jobs = [
    {
      t: 1,
      label: 'Extract receipt or email fields',
      why: 'For fixed formats, let the model quote text and a program check the format. Reserve high reasoning effort for difficult messages.',
      flow: 0,
      pairs: ['ds sl', 'dl s', 'ds dl', 'dl z', 'x y', 'y x'],
    },
    {
      t: 2,
      label: 'Infer new categories',
      why: 'Check edge cases instead of response length. Start at low effort and reserve unseen samples for the second candidate.',
      flow: 1,
      pairs: ['dl s', 'g o', 'dl z', 'dm q', 'x y', 'y w'],
    },
    {
      t: 3,
      label: 'Resolve conflicting documents',
      why: 'Provide identical clauses and counterexamples. Check original quotations before judging reasoning about exceptions. Treat these failures separately.',
      flow: 4,
      pairs: ['s g', 'o am', 'd kd', 'kd q', 'y w', 'w y'],
    },
    {
      t: 4,
      label: 'Repository repair and testing',
      why: 'Prepare a project copy, dependencies and evaluation scripts. Have each candidate reproduce the same error before comparing repository pass rates.',
      flow: 3,
      pairs: ['k u', 'a u', 'd k', 'k q', 'y h', 'w h'],
    },
    {
      t: 4,
      label: 'Explore an unfamiliar interface',
      why: 'Allow only a test environment. Specify the goal and stopping rules. Without state feedback, let a person act and the model interpret screenshots.',
      flow: 5,
      pairs: ['ax u', 'u a', 'dm q', 'q k', 'y h', 'w h'],
    },
    {
      t: 5,
      label: 'Compare research hypotheses',
      why: 'Each candidate looks for evidence that could disprove the initial hypothesis. Accept only claims verifiable against sources or experiments.',
      flow: 2,
      pairs: ['c kd', 'am o', 'dm kd', 'kd q', 'y h', 'w h'],
    },
    {
      t: 0,
      label: 'Calculate and verify',
      why: 'Calculate directly with complete inputs. Gather missing source data first. Use the model only to help inspect unstructured input.',
      flow: 0,
      pairs: Array(6).fill('p h'),
    },
    {
      t: 6,
      label: 'Resolve goals and authorize',
      why: 'Name an owner first. A model can list options. People decide which risks to accept.',
      flow: 1,
      pairs: Array(6).fill('h wait'),
    },
  ];
  const jump = (k) => $('[data-jump="' + k + '"]').getAttribute('href');
  const idx = (name, n, d) => {
    const s = query.get(name);
    return s !== null && /^\d+$/.test(s) && +s < n ? +s : d;
  };
  function picker(root) {
    const labels = ['Approved global endpoints', 'Mainland China only', 'Existing local models'];
    root.innerHTML = `<div class="pk-controls">${select(
      'job',
      'Task',
      jobs.map((j) => 'T' + j.t + ' · ' + j.label),
      idx('job', jobs.length, 2),
    )}${select('zone', 'Available services', labels, idx('zone', 3, 0))}${select('priority', 'Priority', ['Control cost', 'Favor quality'], idx('priority', 2, 0))}</div><div aria-live="polite" data-plan></div>`;
    const val = (k) => +root.querySelector('[name=' + k + ']').value;
    function draw() {
      const job = jobs[val('job')],
        t = job.t,
        zone = val('zone'),
        p = val('priority');
      const pair = job.pairs[zone * 2 + p].split(' '),
        active = t > 0 && t < 6;
      const card = (k, i) => {
        const [name, effort, hint, ref] = chip[k];
        const to = ref.startsWith('http')
          ? ref
          : ref.startsWith('a')
            ? jump('ch07') + '?model=' + encodeURIComponent(name) + '&bench=' + ref
            : jump('ch08') + '?view=' + ref;
        return `<div class="pk-model"><small>${i ? (t === 5 ? 'Independent review' : 'Compare or take over') : 'Try first'} · ${effort}</small><strong>${name}</strong>${ref ? `<a href="${to}">${hint} →</a>` : `<span>${hint}</span>`}</div>`;
      };
      const planUrl = jump('ch09') + '?tier=' + t + '&a=' + pair[0] + '&b=' + pair[1];
      const caveat =
        zone === 2
          ? 'Use downloaded, verified models only. With 16 GB of VRAM, try 8B on short inputs first. Escalate to a person if weights, memory or vision components are missing.'
          : zone === 1
            ? 'Assumes mainland services and authentication work. Flag unavailable overseas originals as missing.'
            : 'Try only endpoints available to your account with approved regions and data permissions.';
      root.querySelector('[data-plan]').innerHTML =
        `<div class="pk-path"><div class="pk-badge">T${t} ${profiles[t][0]}${active ? ' → Test M' + t : ''}</div>
  <div class="pk-pair">${pair.map(card).join('')}</div></div>
  <p class="pk-intro">${job.why}</p>
  <dl class="pk-how"><dt>Acceptance criteria</dt><dd>${profiles[t][1]}</dd><dt>When to switch</dt><dd>${profiles[t][2]}</dd></dl>
  <div class="pk-actions">${active ? `<a class="pk-primary" href="${planUrl}">Test both candidates →</a><a href="${jump('ch10')}?flow=${job.flow}">See workflow</a>` : ''}<a href="${jump('outage')}?tier=${t}&zone=${zone === 2 ? 2 : 1}">Simulate an international outage</a></div>
  <p class="pk-note">${active ? caveat : 'No model rating is needed here.'} ${active && zone === 2 && t >= 3 ? 'Assign local models verifiable substeps only, with human review.' : ''}${pair.some((k) => chip[k][2].includes('†')) ? ' † Coverage warning. Select the score for details.' : ''} ${active && zone !== 2 ? 'Use scores for screening only. They cannot predict success on this task.' : ''}</p>`;
    }
    root.addEventListener('change', draw);
    draw();
  }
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
  if ($('[data-choose]')) picker($('[data-choose]'));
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
    open(['memory', 'specs'].includes(v) ? v : 'power');
  }

  // Compare the exact two approved configurations on one task family. No data leaves the page.
  function testbench(el) {
    const tier = idx('tier', 6, 3) || 3;
    const name = (key, defaultName) => {
      const k = query.get(key);
      return Object.hasOwn(chip, k) ? chip[k].slice(0, 2).join(' · ') : defaultName;
    };
    const row = (id, field, def, min = 0, step = 1, max = 1e9) =>
      `<tr><th scope="row">${field}</th>${['a', 'b'].map((key, i) => `<td><input type="number" aria-label="${key.toUpperCase()} ${field}" required name="${id + key}" min="${min}" max="${max}" step="${step}" value="${def[i]}"></td>`).join('')}</tr>`;
    el.innerHTML = `<form class="pk-form">
   <div class="pk-controls">${select(
     'tier',
     'Test task',
     profiles.slice(1, 6).map((x, i) => 'T' + (i + 1) + ' · ' + x[0]),
     tier - 1,
   )}
   ${input('n', 'Jobs in batch', 100, 1)}${input('goal', 'Min. accepted %', 95, 0, 100, 0.1)}
   ${input('time', 'P95 limit (s)', 60, 0.01, 1e9, 0.01)}${input('hour', 'Review rate (CNY/h)', 60, 0, 1e9, 0.01)}
   <label>Sample and version notes<input name="note" type="text" placeholder="Batch, tools, date" maxlength="200"></label></div>
   <div class="pk-rubric"></div>
   <table class="pk-matrix"><thead><tr><th>Two setups</th>${['a', 'b'].map((k, i) => `<th scope="col"><input aria-label="Candidate ${k.toUpperCase()} version and effort" maxlength="100" name="name${k}" value="${escape(name(k, i ? 'Candidate B' : 'Candidate A'))}" required></th>`).join('')}</tr></thead>
   <tbody>${row('pass', 'Accepted', ['', ''])}${row('bad', 'Hard-limit violations', ['', ''])}${row('p95', 'P95 latency (s)', ['', ''], 0, 0.01)}${row('cost', 'Call cost (CNY)', ['', ''], 0, 0.0001)}${row('human', 'Review minutes', ['', ''], 0, 0.01)}</tbody></table>
   <div class="pk-actions">${button('sample', 'Load fictional example')}${button('reset', 'Clear')}${button('save', 'Export trial JSON')}</div>
   <div class="pk-result" aria-live="polite"></div>
   <p class="pk-note">Accepted jobs exclude hard-limit violations. Count retries, tools and fallback costs. Avoid charging review minutes twice. P95 is the time within which 95% of requests finish. Inputs stay on this page.</p>
 </form>`;
    const form = el.querySelector('form'),
      f = (k) => form.elements.namedItem(k),
      v = (k) => Number(f(k).value),
      out = el.querySelector('.pk-result');
    form.onsubmit = (e) => e.preventDefault();
    let example = false;
    const draw = () => {
      const t = v('tier') + 1;
      el.querySelector('.pk-rubric').textContent = 'M' + t + ' Candidate · ' + profiles[t][1];
      const fail = (msg) => {
        out.textContent = msg;
        el.querySelector('[data-do=save]').disabled = true;
        return null;
      };
      if (!form.checkValidity())
        return fail('Enter two sets of measurements or load the example to explore how violations, latency and review change your choice.');
      const n = v('n'),
        records = [];
      for (const k of ['a', 'b']) {
        const passed = v('pass' + k),
          critical = v('bad' + k),
          latency = v('p95' + k),
          cost = v('cost' + k),
          minutes = v('human' + k),
          name = f('name' + k).value.trim();
        if (!name || passed + critical > n)
          return fail('Complete the model names. Accepted jobs plus violations cannot exceed the batch size.');
        const per = passed ? (cost + (minutes * v('hour')) / 60) / passed : null;
        const issues = [];
        if (critical) issues.push('Hard limit violated');
        if (passed * 100 < n * v('goal') || !passed) issues.push('Quality too low');
        if (latency > v('time')) issues.push('Too slow');
        records.push({ name, passed, critical, latency, cost, minutes, per, issues, key: k.toUpperCase() });
      }
      const sorted = records.filter((r) => !r.issues.length).sort((a, b) => a.per - b.per);
      const decision = !sorted.length
        ? 'Both failed. Inspect errors before decomposing the task.'
        : sorted.length === 2 && Math.abs(sorted[0].per - sorted[1].per) < 1e-9
          ? 'Both pass at equal cost per accepted job. Compare new failures.'
          : `Retest ${sorted[0].key} · ${sorted[0].name} first. Treat it as an M${t} candidate only for this T${t} task.`;
      out.innerHTML = `<b>${example ? 'Fictional example · ' : ''}${escape(decision)}</b>${records.map((r) => `<p>${r.key} ${pct(r.passed / n)} accepted · ${r.per === null ? 'none accepted' : '¥' + short(r.per) + '/accepted job'} · ${r.issues.join(', ') || 'Meets criteria'}</p>`).join('')}`;
      el.querySelector('[data-do=save]').disabled = false;
      return {
        example,
        task: 'T' + t,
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
      'Full substitution with program and data',
      'Run local boundary cases and checksums first. Give a cutoff time if live inputs are missing.',
      'Recompute with identical code and inputs.',
    ],
    [
      'Try substitution first',
      'DeepSeek V4.1 Flash 1214 with thinking off extracts fields. Verify amounts with a program.',
      'Qwen3-8B Q4_K_M. Compare each field with the source.',
    ],
    [
      'Limit labels first',
      'DeepSeek V4.1 Flash 1214 High versus GLM-5.3-Flash Max. Escalate ambiguity.',
      'Qwen3.5-9B with local labeled examples. Abstain at low confidence.',
    ],
    [
      'Separate evidence from rules',
      'Qwen4-Max and MiniMax M4 extract and check evidence respectively. A program applies rules.',
      '8B/9B extracts, a program applies rules. Cross-check with 27B if already deployed.',
    ],
    [
      'Partial, environment-dependent',
      'For repositories, start with Kimi K3.1 Pro and have Qwen4-Max review. Rerun hidden tests without remote dependencies.',
      'The model suggests changes and a person applies them step by step. Without a build cache, provide a draft patch only.',
    ],
    [
      'Keep verifiable research steps',
      'Kimi K3.1 Pro and Qwen4-Max propose competing hypotheses independently. A person checks the originals and decides.',
      'Use existing papers and models for critical review. Without fresh sources, supply only hypotheses with a cutoff date.',
    ],
    ['People retain authority', 'The owner revisits priorities, risks and acceptable delays.', 'The owner signs off under the offline plan.'],
  ];
  function outage(el) {
    const demoSteps = [0, 1, 2, 3, 5, 7, 0];
    const i = idx('tier', 7, 4),
      local = query.get('zone') === '2';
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
    const observations = [
      ['With identical code and input, switching models causes no gap.', 'If the fixed program runs, all existing data can be recomputed locally.'],
      [
        'MiniMax-M3 trails Grok 4.3 Medium by 0.4 points on the same IFBench table. Lenient scoring cannot replace strict field checks.',
        'Qwen3.5-9B scored 91.5 on provider-reported IFEval. Measure strict field acceptance on the local quantized release.',
      ],
      [
        'No directly comparable Chinese classification test is available here. Retest paired examples the baseline distinguished and count new mistakes.',
        'Use local samples and labels. Measure backlog from escalated ambiguities separately. General instruction scores cannot establish classification accuracy.',
      ],
      [
        'MiniMax-M4 beats GPT-6.3 Astra by 0.72 points in financial research and trails by 5.40 in Excel modeling. Both allow partial credit.',
        'Qwen3.5-9B scored 55.2 on provider-reported LongBench v2. Extract by segment before accepting conclusions about a whole document.',
      ],
      [
        'In terminal testing Kimi K3.1 Pro trails GPT-6.3 Astra by 7.58 points. MiniMax-M4 trails by 26.77.',
        'In provider-reported Terminal Bench 2.1 results Qwen3.8-27B trails Opus 4.6 Max by 5.2 points. Reproduction on one 16 GB GPU remains unverified.',
      ],
      [
        'Financial research tests one step. Open-ended work lacks matched end-to-end tests and requires blind review and reproducible experiments.',
        'Archived sources help challenge existing claims. Jobs requiring current overseas originals with no local copy fail under the original standard.',
      ],
      ['Models may organize options only. Pause if the owner is absent without an authorized alternate.', 'Check offline authorization, signing and later synchronization.'],
    ];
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
      el.querySelector('.pk-recovery').innerHTML =
        `<b>${heading}</b><p>${body}</p>${blocked ? '' : '<div class="pk-proof">Evidence · ' + observations[t][zone] + '</div>'}`;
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
