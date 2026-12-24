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
  const points = (v) => (v * 100).toFixed(1) + ' 个百分点';
  const short = (v) => Number(v.toFixed(4)).toLocaleString('zh-CN', { maximumFractionDigits: 4 });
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
      '按规则算数',
      '逐单重算账单，核对空值、负数、舍入和日期边界。',
      '出现差异，检查输入和代码。不要请模型猜数字。',
    ],
    [
      '提取与改写',
      '逐字段查原句。日期、金额、单位逐字对照，缺项须为空。',
      '漏掉否定词或臆造字段，先限制格式，再试更高推理档。',
    ],
    [
      '从例子分类',
      '用未见过的表达、反例和多意图邮件测试。要求指出决定标签的原句。',
      '一对近似句被分到同一类，补区分样本。仍失败才升级。',
    ],
    [
      '多规则判断',
      '同题放入旧政策、例外条款和相反证据。要求标出版本、来源和优先级。',
      '找错版本先修检索，证据正确却推错时再换模型。',
    ],
    [
      '多步探索',
      '在独立副本上复现失败、提交最小补丁、通过隐藏回归。记录调用次数和总时间。',
      '连续两步没有进展就停。缺依赖先补环境，勿反复重试。',
    ],
    [
      '开放方案',
      '两条路线独立出假设、反例和可复现实验。盲评时遮住提供方。',
      '关键证据缺失或实验不可做，只交待核清单。结论由人签字。',
    ],
    ['目标与价值', '确认负责人、取舍、禁止动作和搁置条件。', '没有授权即停，不让模型替人承担决策责任。'],
  ];
  const chip = {
    d: ['DeepSeek V4.1 Flash 1214', 'High', 'ARC-2 · 78.89%', 'a2'],
    dl: ['DeepSeek V4.1 Flash 1214', 'Low', 'ARC-2 · 73.19%', 'a2'],
    dm: ['DeepSeek V4.1 Flash 1214', 'Max', 'ARC-2 · 80.83%', 'a2'],
    ds: ['DeepSeek V4.1 Flash 1214', '关闭思考', '先测速度和摘录忠实度', 'a2'],
    s: ['GPT-6.2 Sol', 'High', 'ARC-2 · 85.83%', 'a2'],
    sl: ['GPT-6.2 Sol', 'Low', '批量提取先测漏项率', 'a2'],
    g: ['Gemini 4 Neon', 'Low', 'ARC-2 · 93.75%', 'a2'],
    o: ['Claude Opus 5.6', 'Max', 'ARC-2 · 95.42%', 'a2'],
    ax: ['GPT-6.3 Astra', 'XHigh', 'ARC-3 标准 · 73.40%', 'a3'],
    a: ['GPT-6.3 Astra', 'Max', 'ARC-3 标准 · 82.96% †', 'a3'],
    am: ['GPT-6.3 Astra', 'Max', 'ARC-2 · 95.83% †', 'a2'],
    u: ['Claude Opus 5.6', 'Max', 'ARC-3 标准 · 81.42%', 'a3'],
    c: ['Gemini 4 Carbon', 'Medium', 'ARC-2 · 94.17% †', 'a2'],
    z: ['GLM-5.3-Flash', 'Max', 'ARC-2 · 65.83%', 'a2'],
    q: [
      'Qwen4-Max',
      '思考模式',
      '先试图文与工具，ARC 暂缺',
      'https://help.aliyun.com/zh/model-studio/qwen4-max',
    ],
    k: [
      'Kimi K3.1 Pro',
      '固定工具',
      '终端测试 · 64.14%',
      'https://www.vals.ai/benchmarks/terminal-bench-4-1',
    ],
    kd: [
      'Kimi K3.1 Pro',
      '先定位原文',
      '核对长文引用，ARC 暂缺',
      'https://platform.kimi.com/docs/get-api-key',
    ],
    x: ['Qwen3-8B', 'Q4_K_M', '约 5.03 GB · 单路短输入', 'memory'],
    y: ['Qwen3.5-9B', '本地量化版', '先测显存，图文要有视觉组件', 'specs'],
    w: ['Qwen3.8-27B', '本地量化版', '需大内存或分层卸载', 'specs'],
    p: ['确定性程序', '固定规则', '本地执行与精确比对', ''],
    h: ['人工复核', '责任人', '保留原件与签署记录', ''],
    wait: ['暂停交付', '等待恢复', '不要用旧资料冒充最新记录', ''],
  };
  // Each pair is a starting hypothesis, not a product endorsement or a benchmark-to-M conversion.
  const jobs = [
    {
      t: 1,
      label: '票据、邮件抽字段',
      why: '格式固定时，先让模型抄原文，再让程序查格式。无须为每封邮件购买高档推理。',
      flow: 0,
      pairs: ['ds sl', 'dl s', 'ds dl', 'dl z', 'x y', 'y x'],
    },
    {
      t: 2,
      label: '从样例归纳新类别',
      why: '核对边界样本比比较篇幅有用。先试低档，保留一组未见样本给第二个候选。',
      flow: 1,
      pairs: ['dl s', 'g o', 'dl z', 'dm q', 'x y', 'y w'],
    },
    {
      t: 3,
      label: '长文对照、规则冲突',
      why: '先给相同的条款和反例。先看能否引对原文，再看能否推对例外。两者失败要分开处理。',
      flow: 4,
      pairs: ['s g', 'o am', 'd kd', 'kd q', 'y w', 'w y'],
    },
    {
      t: 4,
      label: '修复仓库、执行测试',
      why: '把项目副本、依赖和评测脚本预先放好。先让候选复现同一个报错，再比较仓库级通过率。',
      flow: 3,
      pairs: ['k u', 'a u', 'd k', 'k q', 'y h', 'w h'],
    },
    {
      t: 4,
      label: '探索陌生界面',
      why: '只开放测试环境，给出目标与停止条件。没有状态反馈就改成人操作、模型读图。',
      flow: 5,
      pairs: ['ax u', 'u a', 'dm q', 'q k', 'y h', 'w h'],
    },
    {
      t: 5,
      label: '研究方案、竞争假设',
      why: '两个候选各自找能推翻原假设的证据。只采纳能用原件或实验复核的部分。',
      flow: 2,
      pairs: ['c kd', 'am o', 'dm kd', 'kd q', 'y h', 'w h'],
    },
    {
      t: 0,
      label: '确定性计算与核对',
      why: '输入完整时直接算。原件不齐时先补数据，模型只协助检查非结构化输入。',
      flow: 0,
      pairs: Array(6).fill('p h'),
    },
    {
      t: 6,
      label: '目标冲突、最终授权',
      why: '先指定责任人。模型可以列方案，不能决定应当承担何种风险。',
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
    const labels = ['已获准的全球端点', '仅中国大陆服务', '仅已有本地模型'];
    root.innerHTML = `<div class="pk-controls">${select(
      'job',
      '我需要完成',
      jobs.map((j) => 'T' + j.t + ' · ' + j.label),
      idx('job', jobs.length, 2),
    )}${select('zone', '可调用范围', labels, idx('zone', 3, 0))}${select('priority', '优先目标', ['控制成本', '优先质量'], idx('priority', 2, 0))}</div><div aria-live="polite" data-plan></div>`;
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
        return `<div class="pk-model"><small>${i ? (t === 5 ? '独立复核' : '对照或接手') : '先试'}　·　${effort}</small><strong>${name}</strong>${ref ? `<a href="${to}">${hint} ↗</a>` : `<span>${hint}</span>`}</div>`;
      };
      const planUrl = jump('ch09') + '?tier=' + t + '&a=' + pair[0] + '&b=' + pair[1];
      const caveat =
        zone === 2
          ? '只用已下载且经验证可运行的模型。16 GB 显存先试 8B 短输入。缺权重、显存或视觉组件就降级给人。'
          : zone === 1
            ? '假设内地服务及鉴权均可用。无法取得的境外原件必须列作缺口。'
            : '仅试账号可用、地域与数据均获批的端点。';
      root.querySelector('[data-plan]').innerHTML =
        `<div class="pk-path"><div class="pk-badge">T${t}　${profiles[t][0]}${active ? '　→　试验 M' + t : ''}</div>
  <div class="pk-pair">${pair.map(card).join('')}</div></div>
  <p class="pk-intro">${job.why}</p>
  <dl class="pk-how"><dt>怎样验收</dt><dd>${profiles[t][1]}</dd><dt>何时换路</dt><dd>${profiles[t][2]}</dd></dl>
  <div class="pk-actions">${active ? `<a class="pk-primary" href="${planUrl}">带两套候选去验收 →</a><a href="${jump('ch10')}?flow=${job.flow}">看对应工作流</a>` : ''}<a href="${jump('outage')}?tier=${t}&zone=${zone === 2 ? 2 : 1}">模拟国际通信中断</a></div>
  <p class="pk-note">${active ? caveat : '此处无需给模型定级。'} ${active && zone === 2 && t >= 3 ? '本地只承接可验子步骤，保留人工复核。' : ''}${pair.some((k) => chip[k][2].includes('†')) ? ' † 该配置有覆盖提示，点分数查详情。' : ''} ${active && zone !== 2 ? '分数只供初筛，不等于本任务成功率。' : ''}</p>`;
    }
    root.addEventListener('change', draw);
    draw();
  }
  function memory(el) {
    el.innerHTML = `<div class="pk-controls">${select('tokens', '每路合计 token', ['4,096', '8,192', '16,384', '32,768'], 3)}${select('lanes', '并发路数', ['1', '2', '4'])}${input('cap', '可用显存（GiB）', 14, 0.1, 4096, 0.1)}</div><div data-mem-result aria-live="polite"></div>`;
    const show = () => {
      const cap = el.querySelector('[name=cap]'),
        lanes = 2 ** +el.querySelector('[name=lanes]').value,
        len = 4096 * 2 ** +el.querySelector('[name=tokens]').value,
        kv = (147456 * len * lanes) / 1024 ** 3,
        weights = 5.03e9 / 1024 ** 3,
        total = kv + weights,
        ok = +cap.value > total;
      el.querySelector('[data-mem-result]').innerHTML = !cap.checkValidity()
        ? '请填写有效的显存余量。'
        : `<div class="pk-result"><b>Qwen3-8B · Q4_K_M　约 ${total.toFixed(2)} GiB</b><p>权重约 ${weights.toFixed(2)} GiB ＋ FP16 缓存 ${kv.toFixed(2)} GiB。${ok ? '还剩 ' + (+cap.value - total).toFixed(2) + ' GiB 给工作区和额外开销，需用实机确认。' : '空间不足。先缩短上下文或降低并发。'}</p></div><p class="pk-note">按全长 KV、各路独立估算。14 GiB 仅为演示，填写当前可用量。下文给出复算过程。</p>`;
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
     '验收任务',
     profiles.slice(1, 6).map((x, i) => 'T' + (i + 1) + ' · ' + x[0]),
     tier - 1,
   )}
   ${input('n', '同一批任务数', 100, 1)}${input('goal', '最低合格率 %', 95, 0, 100, 0.1)}
   ${input('time', 'P95 秒数上限', 60, 0.01, 1e9, 0.01)}${input('hour', '人工时薪（元）', 60, 0, 1e9, 0.01)}
   <label>样本与版本备注<input name="note" type="text" placeholder="批次、工具、评测日期" maxlength="200"></label></div>
   <div class="pk-rubric"></div>
   <table class="pk-matrix"><thead><tr><th>两套配置</th>${['a', 'b'].map((k, i) => `<th scope="col"><input aria-label="候选 ${k.toUpperCase()} 版本与档位" maxlength="100" name="name${k}" value="${escape(name(k, i ? '候选 B' : '候选 A'))}" required></th>`).join('')}</tr></thead>
   <tbody>${row('pass', '合格件数', ['', ''])}${row('bad', '红线违规件数', ['', ''])}${row('p95', 'P95 延迟（秒）', ['', ''], 0, 0.01)}${row('cost', '总调用费（元）', ['', ''], 0, 0.0001)}${row('human', '总复核分钟', ['', ''], 0, 0.01)}</tbody></table>
   <div class="pk-actions">${button('sample', '填入虚构算例')}${button('reset', '清空算例')}${button('save', '导出验收 JSON')}</div>
   <div class="pk-result" aria-live="polite"></div>
   <p class="pk-note">合格件不含红线违规。计入所有重试、工具和兜底费用，人工分钟不要重复折入调用费。P95 指 95% 请求能在该时长内完成。全部输入只留在此页。</p>
 </form>`;
    const form = el.querySelector('form'),
      f = (k) => form.elements.namedItem(k),
      v = (k) => Number(f(k).value),
      out = el.querySelector('.pk-result');
    form.onsubmit = (e) => e.preventDefault();
    let example = false;
    const draw = () => {
      const t = v('tier') + 1;
      el.querySelector('.pk-rubric').textContent = 'M' + t + ' 候选 · ' + profiles[t][1];
      const fail = (msg) => {
        out.textContent = msg;
        el.querySelector('[data-do=save]').disabled = true;
        return null;
      };
      if (!form.checkValidity())
        return fail('填入两套实测，或先用虚构数据观察红线、延迟和人审如何改变选择。');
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
          return fail('请补全型号，且每组的合格与违规件数之和不能超过样本总数。');
        const per = passed ? (cost + (minutes * v('hour')) / 60) / passed : null;
        const issues = [];
        if (critical) issues.push('触碰红线');
        if (passed * 100 < n * v('goal') || !passed) issues.push('质量不足');
        if (latency > v('time')) issues.push('超时');
        records.push({ name, passed, critical, latency, cost, minutes, per, issues, key: k.toUpperCase() });
      }
      const sorted = records.filter((r) => !r.issues.length).sort((a, b) => a.per - b.per);
      const decision = !sorted.length
        ? '两套都未通过。先查错例，再拆任务。'
        : sorted.length === 2 && Math.abs(sorted[0].per - sorted[1].per) < 1e-9
          ? '两套均通过，合格件成本持平。请比较新增错例。'
          : `优先复测 ${sorted[0].key} · ${sorted[0].name}，只在这类 T${t} 任务上暂列 M${t} 候选。`;
      out.innerHTML = `<b>${example ? '虚构演练 · ' : ''}${escape(decision)}</b>${records.map((r) => `<p>${r.key}　${pct(r.passed / n)} 合格　·　${r.per === null ? '无合格件' : '¥' + short(r.per) + '/合格件'}　·　${r.issues.join('、') || '满足门槛'}</p>`).join('')}`;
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
          namea: '演练 A',
          nameb: '演练 B',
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
      '程序与本地数据齐全时可完整接替',
      '先用本机程序跑边界样本和校验值。缺实时输入则标出截止时间。',
      '同一程序和输入复算。',
    ],
    [
      '可优先替代',
      'DeepSeek V4.1 Flash 1214 关闭思考，提取固定字段，金额交程序核对。',
      'Qwen3-8B Q4_K_M，逐项对照原句。',
    ],
    [
      '限定标签后替代',
      'DeepSeek V4.1 Flash 1214 High 与 GLM-5.3-Flash Max 对照。歧义转人工。',
      'Qwen3.5-9B 加本地标注例，低把握就弃答。',
    ],
    [
      '拆成证据与规则后替代',
      'Qwen4-Max 和 MiniMax M4 分别提取证据与复核，规则由程序裁决。',
      '8B/9B 提取，规则程序执行。若已部署 27B 再做交叉核验。',
    ],
    [
      '按环境部分替代',
      '仓库任务先试 Kimi K3.1 Pro，Qwen4-Max 复核。去掉远端依赖后重跑隐藏测试。',
      '模型只提修改建议，人工逐步操作。无构建缓存时只交补丁草案。',
    ],
    [
      '只替代可复核的研究环节',
      'Kimi K3.1 Pro 和 Qwen4-Max 独立提出竞争假设。核对原始资料后由人裁决。',
      '用已有论文和模型做反方审阅。缺新文献时只交有截止日期的假设。',
    ],
    ['决策权仍归人', '负责人重定优先级、风险与允许延期的交付。', '负责人用离线预案签署。'],
  ];
  function outage(el) {
    const demoSteps = [0, 1, 2, 3, 5, 7, 0];
    const i = idx('tier', 7, 4),
      local = query.get('zone') === '2';
    el.innerHTML = `<div class="pk-controls">${select(
      'tier',
      '任务',
      profiles.map((x, k) => 'T' + k + ' · ' + x[0]),
      i,
    )}${select('zone', '中断后还能用', ['境内模型服务 + 本地', '仅已部署的本地模型'], local ? 1 : 0)}${select('deps', '必需数据、工具、鉴权', ['原有或等价替代齐备', '部分任务缺少依赖', '全部任务缺少必需依赖', '没有可运行的模型'])}</div>
 <div class="pk-recovery" aria-live="polite"></div>
 <div class="pick-switch"><button type="button" data-mode="scenario" aria-pressed="true">条件推演</button><button type="button" data-mode="pair" aria-pressed="false">同题实测</button></div>
 <form data-scenario><p class="pk-note">仅作敏感性推演。两种环境初始假设相同，可分别改写。请用演练数据替换示例，不能从 ARC 分数换算。</p>
 <div class="pk-controls">${input('steps', '必须连续成功的关卡数', demoSteps[i], 0, 50)}${input('base', '常态每关通过率 %', 98, 0, 100, 0.1)}${input('fallback', '替代每关通过率 %', 96, 0, 100, 0.1)}${input('ready', '原任务中依赖齐备 %', 100, 0, 100, 0.1)}</div></form>
 <form data-pair hidden><p class="pk-note">输入两条路径在同一批真实订单上的结果。含超时、缺资料和停服的失败，时间与质量标准相同。下面只根据这四个计数计算，不用上方推演参数。</p><div class="pk-controls">${input('both', '两边都成功', '')}${input('before', '仅原方案成功', '')}${input('after', '仅替代成功', '')}${input('neither', '两边都失败', '')}</div></form>
 <div class="pk-result" data-impact aria-live="polite"></div>
 <details data-overview class="pk-breakdown"><summary>按这组假设，横看 T1–T5 的缺口</summary><div data-risks></div></details>`;
    const scenario = el.querySelector('[data-scenario]'),
      pair = el.querySelector('[data-pair]'),
      out = el.querySelector('[data-impact]'),
      find = (k) => el.querySelector('[name=' + k + ']'),
      v = (k) => +find(k).value;
    const observations = [
      ['固定程序和输入相同，替换模型造成的缺口为零。', '固定程序仍能执行时，本机可复算全部已有数据。'],
      [
        '同一 IFBench 榜面，MiniMax-M3 比 Grok 4.3 Medium 低 0.4 个百分点。宽松判分不能代替严格字段校验。',
        'Qwen3.5-9B 的厂商 IFEval 为 91.5。量化版在本机的严格字段合格率待测。',
      ],
      [
        '这里缺可直接套用的中文分类同测。用原来能正确区分的成对反例，查替代后新错了多少。',
        '只用本地标签与样本，另算歧义转人工的积压量。通用指令分数不代表分类准确率。',
      ],
      [
        'MiniMax-M4 对 GPT-6.3 Astra，财报研究高 0.72 个百分点，Excel 建模低 5.40 个百分点。两项均为部分计分。',
        'Qwen3.5-9B 的厂商 LongBench v2 为 55.2。优先分段提取，不直接采信整份长文结论。',
      ],
      [
        '终端测试中 Kimi K3.1 Pro 比 GPT-6.3 Astra 低 7.58 个百分点。换成 MiniMax-M4 时低 26.77 个百分点。',
        '厂商报告的 Terminal Bench 2.1 中，Qwen3.8-27B 比 Opus 4.6 Max 低 5.2 个百分点。16 GB 单卡不能假设复现该设置。',
      ],
      [
        '财报研究可用于检查一个环节。开放方案缺少整单同测，需要盲评和可复现实验。',
        '旧资料可以支持对已有说法的质疑。凡必须核对境外最新原件又无副本的任务，按原标准算失败。',
      ],
      ['模型只能整理选项。责任人缺席且无替代授权时暂停。', '检查离线授权、签名和事后同步流程。'],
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
      rows.innerHTML = `<table><thead><tr><th>任务</th><th>关数</th><th>常态</th><th>替代</th><th>缺口<br>百分点</th></tr></thead><tbody>${html}</tbody></table>
   <p class="pk-note">假设五类任务共用上方每关通过率和依赖齐备率。当前行采用填写的关数，其余沿用演示值。负数表示替代更好。T0 看输入能否复算，T6 看负责人能否授权。</p>`;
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
        t === 6 ? 'T6 · 决策权仍归人' : blocked ? '停止原交付 · 不可自动替代' : recovery[t][0];
      const body =
        t === 6
          ? recovery[t][zone + 1]
          : blocked
            ? '先恢复必要条件或取得允许变更交付标准的确认。若有存档，仅能按旧版本整理材料，不能宣称已完成原任务。'
            : recovery[t][zone + 1] + (deps === 1 ? ' 缺依赖的订单单列。' : '');
      el.querySelector('.pk-recovery').innerHTML =
        `<b>${heading}</b><p>${body}</p>${blocked ? '' : '<div class="pk-proof">参考 · ' + observations[t][zone] + '</div>'}`;
      overview.hidden = true;
      scenario.hidden = measured || t === 0 || t === 6;
      pair.hidden = !measured;
      if (measured) {
        if (!pair.checkValidity()) {
          out.textContent = '请填写四项非负整数。一个订单只能归入一个格子。';
          return;
        }
        const n = v('both') + v('before') + v('after') + v('neither');
        if (!n) {
          out.textContent = '至少需要一件同题样本。';
          return;
        }
        const a = (v('before') + v('both')) / n,
          b = (v('after') + v('both')) / n;
        show(
          a,
          b,
          `同题 ${n} 件 · 原有成功中丢失 ${v('before')} 件，新增成功 ${v('after')} 件。${a ? '原可交付保留率 ' + pct(v('both') / (a * n)) + '。' : '原方案没有成功件，保留率无定义。'}这是样本差额，不能直接外推。`,
        );
        return;
      }
      if (t === 6) {
        out.textContent = '授权不按模型通过率估算。核对责任人、签署与记录能否离线完成。';
        return;
      }
      if (t === 0) {
        out.textContent =
          deps === 2
            ? '无必需输入，原标准下无法交付。'
            : deps === 1
              ? '仅依赖齐全的订单可复算。请用同题实测统计。'
              : '若程序、版本、输入和运行条件完全相同，模型替换造成的理论缺口为 0。';
        return;
      }
      find('ready').disabled = deps !== 1;
      if (deps !== 1) find('ready').value = blocked ? 0 : 100;
      find('steps').min = 1;
      if (!scenario.checkValidity()) {
        out.textContent = '概率填 0–100，关卡数为 1–50 的整数。';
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
        `假设常态依赖齐备，替代可运行 ${v('ready')}%。每关的概率以此前均成功为条件。只要一关失败，就无法按原标准交付。`,
      );
    }
    function show(a, b, tip) {
      out.innerHTML = `<b>${measured ? '样本' : '假设'} · ${a >= b ? '可靠性缺口 ' + points(a - b) : '替代方案高出 ' + points(b - a)}</b>${[a, b].map((x, k) => `<div class="pk-compare"><span>${k ? '替代' : '常态'}</span><div><i style="width:${100 * x}%"></i></div><strong>${pct(x)}</strong></div>`).join('')}<p>${tip}</p>`;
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
