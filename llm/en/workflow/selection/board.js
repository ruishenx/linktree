(function arcBoard() {
  'use strict';
  const root = document.querySelector('[data-board]');
  if (!root) return;
  const data = JSON.parse(document.getElementById('arc-data').textContent);
  const axes = {
    a1: ['ARC-AGI-1', 'Pattern induction', 'c1', 'Infer a rule from examples and complete a new grid. 100 semi-private tasks.'],
    a2: ['ARC-AGI-2', 'Combining rules', 'c2', 'Apply several rules and exceptions together. 120 semi-private tasks.'],
    a3: [
      'ARC-AGI-3',
      'Standard',
      'c3',
      'Explore 55 games with shared note-taking. Scored by action efficiency relative to humans.',
    ],
    adapter: [
      'ARC-AGI-3',
      'Adapted',
      'adapterCost',
      'Provider context management across 55 games. Compare under equivalent adaptations only.',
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
    Google: 'Google Gemini',
    Anthropic: 'Claude',
    DeepSeek: 'DeepSeek',
    Alibaba: 'Alibaba Qwen',
    'Z.ai': 'Zhipu GLM',
    'Moonshot AI': 'Moonshot Kimi',
    MiniMax: 'MiniMax',
    Amazon: 'Amazon',
    NVIDIA: 'NVIDIA',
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
  const unit = (k) => (['a1', 'a2'].includes(k) ? 'Task' : 'Suite');
  const norm = (s) => s.toLowerCase().replace(/[\s_./()-]/g, '');
  const cfg = (r) => (r.effort === '—' ? 'Unspecified' : r.effort);
  const mark = (r) =>
    [r.partial ? 'Partial coverage' : '', r.unverified ? 'Action budget unverified' : '', r.timeLimit ? 'Time limit hit' : '']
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
    <div class="ab-legend"><a href="https://arcprize.org/leaderboard" target="_blank" rel="noopener">ARC Prize Verified</a><span>Semi-private · 2026-12-23</span></div>
    <div class="ab-tabs" role="group" aria-label="Choose a test">${keys.map((k) => `<button type="button" data-bench="${k}"><b>${axes[k][0]}</b><span>${axes[k][1]}</span></button>`).join('')}</div>
    <div class="ab-about"></div>
    <div class="ab-filter">
      <div role="group" aria-label="Best score after filtering" class="ab-mode">
        <button type="button" data-group="vendor">By provider</button><button type="button" data-group="model">By model</button>
      </div>
      <input type="search" aria-label="Provider or model" placeholder="Provider or model" autocomplete="off">
      <label class="ab-cap"><span></span><input type="number" min="0" step="any" inputmode="decimal" placeholder="No cap"></label>
      <select aria-label="Sort"><option value="score">Top score</option><option value="cost">Lowest cost</option><option value="date">Latest release</option></select>
    </div>
    <div class="ab-state"><span role="status"></span><button type="button" data-clear>Reset</button></div>
    <div class="ab-heading ab-grid"><span>Model · Expand for settings</span><span>Score</span><span></span><span class="ab-unit"></span><span></span></div>
    <div class="ab-list"></div>
    <button type="button" class="ab-more"></button>
    <div class="ab-note">Filter by budget, then choose the highest score. Ties at two decimals favor lower cost. Full scale is 100%. Expand † entries for limitations. Dollar amounts refer to the evaluation run. Check production pricing separately. <a href="https://arcprize.org/faqs" target="_blank" rel="noopener">About scoring →</a></div>`;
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
  const costLimits = { Task: '', Suite: '' };
  function detail(r, limit) {
    const all = groups.get(identity(r));
    const partial = all.some((x) => x.partial),
      caution = all.some((x) => x.unverified),
      limitHit = all.some((x) => x.timeLimit);
    const source = /^https:\/\/arcprize\.org\//.test(r.url)
      ? r.url
      : 'https://arcprize.org/leaderboard';
    return `<div class="ab-detail">
      <div class="ab-detailhead"><span>Released ${text(r.date)} · ${text(r.type)} · All settings</span><a href="${text(source)}" target="_blank" rel="noopener">ARC records →</a></div>
      ${special(r) ? '<div class="ab-alert">ARC Prize says the released Sonnet 5.6 weights differ from the evaluated version. Retest before use.</div>' : ''}
      <div class="ab-matrix" role="table" aria-label="Scores and costs by effort">
        <div class="ab-line ab-label" role="row"><span role="columnheader">Effort</span>${keys.map((k, i) => `<span role="columnheader" class="${k === which ? 'ab-current' : ''}">${['ARC-1', 'ARC-2', '3 Std', '3 Adapt.'][i]}<small>USD/${i < 2 ? 'task' : 'suite'}</small></span>`).join('')}</div>
        ${all
          .map(
            (x) => `<div class="ab-line ${r === x && pts(x) >= 0 ? 'ab-selected' : ''}" role="row">
          <span role="rowheader">${text(cfg(x))}${mark(x) ? '<sup title="' + text(mark(x)) + '">†</sup>' : ''}${price(x) > limit && valid(x[which]) ? '<small>Over cap</small>' : ''}</span>
          ${keys.map((k) => `<span role="cell" class="${k === which ? 'ab-current' : ''}">${score(x[k])}<small>${usd(x[axes[k][2]])}</small></span>`).join('')}
          </div>`,
          )
          .join('')}
      </div>
      <div class="ab-qual">— means unavailable. 0.00% is a measured result rounded to zero. None means reasoning was disabled. ${limit !== Infinity ? 'Details include settings above budget.' : ''}</div>
      ${partial || caution || limitHit ? `<div class="ab-alert">† ${partial ? 'Marked settings have partial coverage. Cost may be understated. Check the original record for affected tests. ' : ''}${caution ? 'Some ARC-3 action budgets remain unverified. ' : ''}${limitHit ? 'Some games hit the 12-hour limit.' : ''}</div>` : ''}
      ${r.model === 'Gemini 4 Neon' ? '<div class="ab-alert">Empty responses prevented completion on standard ARC-3.</div>' : ''}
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
    el('.ab-unit').textContent = us + ' cost';
    el('.ab-cap span').textContent = us + ' cap $';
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
      ? 'Enter a nonnegative number'
      : `${shown.filter((x) => pts(x) >= 0).length} ${byModel ? 'model groups' : 'providers'} · ${total} comparable settings${empty ? ' · ' + empty + ' missing' : ''}${over ? ' · ' + over + ' above budget' : ''}`;
    if (first && deep && shown.findIndex((r) => r.model.toLowerCase() === deep) >= 7)
      expanded = true;
    list.innerHTML = shown
      .slice(0, expanded ? shown.length : 7)
      .map((r, i) => {
        const warning = special(r) ? 'Version differs' : mark(r) ? '†' : '';
        const auto = first && deep && r.model.toLowerCase() === deep;
        return `<details data-id="${text(r.id)}" ${auto ? 'open' : ''}><summary class="ab-grid">
         <span class="ab-model"><b>${text(r.model)}</b><span>${text(vendor(r))} · ${pts(r) < 0 ? 'No data' : text(cfg(r))}${warning ? ' <em title="' + text(special(r) ? warning : mark(r)) + '">' + warning + '</em>' : ''}</span></span>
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
          ? 'Correct the budget.'
          : matched
            ? 'No comparable results at this budget. Raise the cap or switch tests.'
            : 'No matching model. Try a shorter name.') +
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
      ? 'Show top 7 ↑'
      : 'Show ' + (shown.length - 7) + ' more ↓';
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
    costLimits.Task = costLimits.Suite = cap.value = search.value = '';
    update();
  };
  el('.ab-more').onclick = () => {
    expanded = !expanded;
    render();
    if (!expanded) root.scrollIntoView({ block: 'start' });
  };
  render();
})();
