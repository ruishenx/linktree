(function arcBoard() {
  'use strict';
  const root = document.querySelector('[data-board]');
  if (!root) return;
  const data = JSON.parse(document.getElementById('arc-data').textContent);
  const axes = {
    a1: ['ARC-AGI-1', '图形归纳', 'c1', '从示例推断规则，再补出新图。半私有集共 100 题。'],
    a2: ['ARC-AGI-2', '多规则组合', 'c2', '同时处理多条规则和例外。半私有集共 120 题。'],
    a3: [
      'ARC-AGI-3',
      '标准环境',
      'c3',
      '用统一的笔记机制探索 55 个游戏，按相对人类的动作效率计分。',
    ],
    adapter: [
      'ARC-AGI-3',
      '厂商适配',
      'adapterCost',
      '在 55 个游戏中加入厂商上下文管理。只有相同适配条件下才可参考。',
    ],
  };
  const keys = Object.keys(axes);
  const args = new URLSearchParams(location.search);
  let which = keys.includes(args.get('bench')) ? args.get('bench') : 'a2';
  let byModel = false,
    expanded = false,
    first = true;
  const vendor = (r) => (r.vendor === 'Meta AI' ? 'Meta' : r.vendor);
  const aliases = {
    Google: '谷歌',
    Anthropic: '克劳德',
    DeepSeek: '深度求索',
    Alibaba: '阿里 通义千问',
    'Z.ai': '智谱',
    'Moonshot AI': '月之暗面',
    MiniMax: '稀宇',
    Amazon: '亚马逊',
    NVIDIA: '英伟达',
    OpenAI: 'ChatGPT',
  };
  const identity = (r) => [vendor(r), r.model, r.date].join('|');
  const groups = new Map();
  const text = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const valid = (x) => Number.isFinite(x);
  const score = (x) => (valid(x) ? x.toFixed(2) + '%' : '—');
  const usd = (x) =>
    !valid(x)
      ? '—'
      : '$' +
        (x >= 1000
          ? x.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
          : x >= 1
            ? x.toFixed(2)
            : x < 0.0001 && x > 0
              ? x.toPrecision(2)
              : x.toFixed(4));
  const unit = (k) => (['a1', 'a2'].includes(k) ? '每题' : '整套');
  const norm = (s) => s.toLowerCase().replace(/[\s_./()-]/g, '');
  const cfg = (r) => (r.effort === '—' ? '未标档' : r.effort);
  const mark = (r) =>
    [r.partial ? '部分覆盖' : '', r.unverified ? '动作预算待核' : '', r.timeLimit ? '触及时限' : '']
      .filter(Boolean)
      .join(' · ');
  const special = (r) => r.model === 'Claude Sonnet 5.6';
  for (const r of data) {
    const k = identity(r);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  const el = (q) => root.querySelector(q);
  root.innerHTML = `
    <div class="ab-legend"><a href="https://arcprize.org/leaderboard" target="_blank" rel="noopener">ARC Prize Verified</a><span>半私有集 · 2026-12-23</span></div>
    <div class="ab-tabs" role="group" aria-label="选择测试">${keys.map((k) => `<button type="button" data-bench="${k}"><b>${axes[k][0]}</b><span>${axes[k][1]}</span></button>`).join('')}</div>
    <div class="ab-about"></div>
    <div class="ab-filter">
      <div role="group" aria-label="按筛选条件取最高分" class="ab-mode">
        <button type="button" data-group="vendor">每家最高</button><button type="button" data-group="model">各型号最高</button>
      </div>
      <input type="search" aria-label="搜索厂商或型号" placeholder="搜索厂商或型号" autocomplete="off">
      <label class="ab-cap"><span></span><input type="number" min="0" step="any" inputmode="decimal" placeholder="不限"></label>
      <select aria-label="排序"><option value="score">分数优先</option><option value="cost">成本优先</option><option value="date">最新发布</option></select>
    </div>
    <div class="ab-state"><span role="status"></span><button type="button" data-clear>重置</button></div>
    <div class="ab-heading ab-grid"><span>型号 · 展开看档位</span><span>分数</span><span></span><span class="ab-unit"></span><span></span></div>
    <div class="ab-list"></div>
    <button type="button" class="ab-more"></button>
    <div class="ab-note">先筛预算，再取最高分。分数保留两位后相同，优先选低成本。满格为 100%。† 表示评测存在限制，展开核对。费用为本次评测的美元记录，不代表业务报价。<a href="https://arcprize.org/faqs" target="_blank" rel="noopener">读懂测试 ↗</a></div>`;
  const search = el('input[type=search]'),
    cap = el('input[type=number]'),
    order = el('select');
  search.value = args.get('model') || '';
  const deep = search.value.trim().toLowerCase();
  const pinned = deep && data.some((r) => r.model.toLowerCase() === deep);
  const missing = Infinity;
  const price = (r) => (valid(r[axes[which][2]]) ? r[axes[which][2]] : missing);
  const pts = (r) => (valid(r[which]) ? +r[which].toFixed(2) : -1);
  const strongest = (a, b) =>
    pts(b) - pts(a) ||
    price(a) - price(b) ||
    b.date.localeCompare(a.date) ||
    a.id.localeCompare(b.id);
  const list = el('.ab-list');
  const costLimits = { 每题: '', 整套: '' };
  function detail(r, limit) {
    const all = groups.get(identity(r));
    const partial = all.some((x) => x.partial),
      caution = all.some((x) => x.unverified),
      limitHit = all.some((x) => x.timeLimit);
    const source = /^https:\/\/arcprize\.org\//.test(r.url)
      ? r.url
      : 'https://arcprize.org/leaderboard';
    return `<div class="ab-detail">
      <div class="ab-detailhead"><span>发布于 ${text(r.date)} · ${text(r.type)} · 全部档位</span><a href="${text(source)}" target="_blank" rel="noopener">ARC 原始记录 ↗</a></div>
      ${special(r) ? '<div class="ab-alert">ARC Prize 说明，Sonnet 5.6 实际发布的权重版本与送测版本不同。使用前请重测。</div>' : ''}
      <div class="ab-matrix" role="table" aria-label="各档位成绩与费用">
        <div class="ab-line ab-label" role="row"><span role="columnheader">档位</span>${keys.map((k, i) => `<span role="columnheader" class="${k === which ? 'ab-current' : ''}">${['ARC-1', 'ARC-2', '3 标准', '3 适配'][i]}<small>美元/${i < 2 ? '题' : '套'}</small></span>`).join('')}</div>
        ${all
          .map(
            (x) => `<div class="ab-line ${r === x && pts(x) >= 0 ? 'ab-selected' : ''}" role="row">
          <span role="rowheader">${text(cfg(x))}${mark(x) ? '<sup title="' + text(mark(x)) + '">†</sup>' : ''}${price(x) > limit && valid(x[which]) ? '<small>超预算</small>' : ''}</span>
          ${keys.map((k) => `<span role="cell" class="${k === which ? 'ab-current' : ''}">${score(x[k])}<small>${usd(x[axes[k][2]])}</small></span>`).join('')}
          </div>`,
          )
          .join('')}
      </div>
      <div class="ab-qual">— 表示无展示值，0.00% 表示实测分数舍入为零。None 表示该次设置不启用推理。${limit !== Infinity ? '详情保留超预算档位。' : ''}</div>
      ${partial || caution || limitHit ? `<div class="ab-alert">† ${partial ? '所标档位有部分覆盖提示，成本可能低估。具体受影响的测试以原始记录为准。' : ''}${caution ? '部分 ARC-3 动作预算完成情况未核实。' : ''}${limitHit ? '部分游戏达到 12 小时时限。' : ''}</div>` : ''}
      ${r.model === 'Gemini 4 Neon' ? '<div class="ab-alert">该型号在 ARC-3 标准环境遇到空响应，测试未完成。</div>' : ''}
    </div>`;
  }
  function render() {
    const us = unit(which);
    root
      .querySelectorAll('[data-bench]')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.bench === which));
    root
      .querySelectorAll('[data-group]')
      .forEach((b) => b.setAttribute('aria-pressed', (b.dataset.group === 'model') === byModel));
    el('.ab-about').textContent = axes[which][3];
    el('.ab-unit').textContent = us + '成本';
    el('.ab-cap span').textContent = us + '上限 $';
    const raw = search.value.trim(),
      query = norm(raw);
    const max = cap.value === '' ? Infinity : cap.valueAsNumber;
    const invalid = cap.validity.badInput || max < 0 || Number.isNaN(max);
    const pool = new Map();
    let total = 0,
      matched = 0,
      empty = 0,
      over = 0;
    for (const [key, rows] of groups) {
      const r = rows[0];
      if (pinned && raw.toLowerCase() === deep && r.model.toLowerCase() !== deep) continue;
      if (
        query &&
        !norm(r.vendor + ' ' + r.model).includes(query) &&
        !norm(vendor(r) + ' ' + r.model).includes(query) &&
        !norm(aliases[vendor(r)] || '').includes(query)
      )
        continue;
      matched++;
      const eligible = rows.filter((x) => valid(x[which]));
      if (!eligible.length) empty++;
      const available = eligible.filter((x) => max === Infinity || price(x) <= max);
      if (eligible.length && !available.length) over++;
      total += available.length;
      const id = byModel ? key : vendor(r);
      if (!pool.has(id)) pool.set(id, []);
      if (available.length) pool.get(id).push(...available);
      else if (!eligible.length && query) pool.get(id).push(r);
    }
    const shown = invalid
      ? []
      : [...pool.values()]
          .filter((x) => x.length)
          .map((arr) => arr.sort(strongest)[0])
          .sort((a, b) => {
            if (pts(a) < 0 || pts(b) < 0) return strongest(a, b);
            if (order.value === 'date') return b.date.localeCompare(a.date) || strongest(a, b);
            if (order.value === 'cost') return price(a) - price(b) || strongest(a, b);
            return strongest(a, b);
          });
    const info = el('.ab-state span');
    info.textContent = invalid
      ? '请输入非负数字'
      : `${shown.filter((x) => pts(x) >= 0).length} ${byModel ? '个型号组' : '家厂商'} · ${total} 个可比档位${empty ? ' · ' + empty + ' 组缺测' : ''}${over ? ' · ' + over + ' 组超预算' : ''}`;
    if (first && deep && shown.findIndex((r) => r.model.toLowerCase() === deep) >= 7)
      expanded = true;
    list.innerHTML = shown
      .slice(0, expanded ? shown.length : 7)
      .map((r, i) => {
        const warning = special(r) ? '送测版不同' : mark(r) ? '†' : '';
        const auto = first && deep && r.model.toLowerCase() === deep;
        return `<details data-id="${text(r.id)}" ${auto ? 'open' : ''}><summary class="ab-grid">
         <span class="ab-model"><b>${text(r.model)}</b><span>${text(vendor(r))} · ${pts(r) < 0 ? '缺测' : text(cfg(r))}${warning ? ' <em title="' + text(special(r) ? warning : mark(r)) + '">' + warning + '</em>' : ''}</span></span>
         <span class="ab-track" aria-hidden="true">${pts(r) >= 0 ? `<span style="width:${pts(r)}%"></span>` : ''}</span>
         <span class="ab-points">${score(r[which])}</span><span class="ab-cost">${usd(price(r))}</span>
         <span class="ab-chev" aria-hidden="true"></span>
      </summary></details>`;
      })
      .join('');
    if (!shown.length)
      list.innerHTML =
        '<div class="ab-empty">' +
        (invalid
          ? '请修正预算。'
          : matched
            ? '当前预算下没有可比记录。请提高上限或切换测试。'
            : '未找到该型号。请尝试更短的名称。') +
        '</div>';
    list.querySelectorAll('details').forEach((d, i) => {
      const fill = () => {
        if (d.open && !d.querySelector('.ab-detail'))
          d.insertAdjacentHTML('beforeend', detail(shown[i], max));
      };
      d.addEventListener('toggle', fill);
      fill();
    });
    el('.ab-more').hidden = shown.length <= 7;
    el('.ab-more').textContent = expanded
      ? '收起至前 7 项 ↑'
      : '展开其余 ' + (shown.length - 7) + ' 项 ↓';
    if (first && deep && !list.querySelector('details[open]') && shown.length === 1)
      list.querySelector('details').open = true;
    first = false;
  }
  function update() {
    expanded = false;
    render();
  }
  root.querySelectorAll('[data-bench]').forEach(
    (b) =>
      (b.onclick = () => {
        costLimits[unit(which)] = cap.value;
        which = b.dataset.bench;
        cap.value = costLimits[unit(which)];
        update();
      }),
  );
  root.querySelectorAll('[data-group]').forEach(
    (b) =>
      (b.onclick = () => {
        byModel = b.dataset.group === 'model';
        update();
      }),
  );
  search.oninput = cap.oninput = order.onchange = update;
  el('[data-clear]').onclick = () => {
    which = 'a2';
    byModel = false;
    order.value = 'score';
    costLimits.每题 = costLimits.整套 = cap.value = search.value = '';
    update();
  };
  el('.ab-more').onclick = () => {
    expanded = !expanded;
    render();
    if (!expanded) root.scrollIntoView({ block: 'start' });
  };
  render();
})();
