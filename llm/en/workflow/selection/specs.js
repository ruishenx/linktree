// Data are embedded at build time. No network is needed to compare specifications.
(function compareSpecs() {
  const root = document.querySelector('[data-specs]');
  if (!root) return;
  const source = document.getElementById('spec-data');
  if (!source) return;
  const data = JSON.parse(source.textContent);
  if (!data.length) return;

  const presets = [
    ['Smaller, higher score', 'Qwen3.6-27B', 'Qwen3.6-35B-A3B'],
    ['Both 27B', 'Qwen3.8-27B', 'Qwen3.6-27B'],
    ['Both activate 17B', 'Llama 4 Scout', 'Llama 4 Maverick'],
    ['Local 16 GB', 'Qwen3-8B', 'Qwen3-32B'],
    ['Reasoning budget', 'DeepSeek-V4-Flash (Preview)', 'DeepSeek-V4-Pro (Preview)'],
  ].filter(([, a, b]) => [a, b].every((name) => data.some((d) => d.model === name)));
  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const link = (url, title) => {
    if (!/^https:\/\//.test(url)) return node('span', '', title);
    const a = node('a', 'sp-ref', title);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  };
  const action = (name, fn) => {
    const b = node('button', '', name);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  };
  const groups = new Map();
  data.forEach((d, i) => {
    if (!groups.has(d.vendor)) groups.set(d.vendor, []);
    groups.get(d.vendor).push(i);
  });
  let bits = 4;
  const frame = node('section', 'sp-frame');
  frame.setAttribute('aria-label', 'Model specifications');
  const cases = node('div', 'sp-cases');
  const selectors = node('div', 'sp-selectors');
  const pair = ['A', 'B'].map((letter, i) => {
    const label = node('label', 'sp-pick');
    const caption = node('span', 'sp-label', letter + ' · Select model');
    const select = node('select');
    select.setAttribute('aria-label', 'Model ' + letter);
    groups.forEach((indices, name) => {
      const opt = node('optgroup');
      opt.label = name;
      indices.forEach((index) => opt.append(new Option(data[index].model, String(index))));
      select.append(opt);
    });
    select.selectedIndex = i < data.length ? i : 0;
    select.addEventListener('change', paint);
    label.append(caption, select);
    selectors.append(label);
    return { caption, select };
  });
  const bitbar = node('div', 'sp-bits');
  bitbar.append(node('span', '', 'Weight precision'));
  const switches = [4, 8, 16].map((v) => {
    const b = action(v + ' bit', () => {
      bits = v;
      paint();
    });
    bitbar.append(b);
    return [b, v];
  });
  const matrix = node('div', 'sp-matrix');
  const interpretation = node('div', 'sp-signal');
  interpretation.setAttribute('aria-live', 'polite');
  const hints = node('details', 'sp-help');
  hints.append(
    node('summary', '', 'Calculation and missing values'),
    node(
      'div',
      '',
      'B denotes a billion parameters. Both bars share a scale based on the largest known value among selected models. Theoretical weight size in decimal GB = total parameters (B) × bits ÷ 8. This assumes uniform precision and fully resident weights. Add quantization metadata, KV cache, runtime buffers and any separate vision module. Check actual files for mixed precision.',
    ),
    node(
      'div',
      '',
      'MoE activates a subset of experts per step, while full residency requires storing them all. Dense models show no separate active count. Unverified means comparable data were unavailable. Provider compute cannot establish model parameters. Context is in tokens and may differ across hosted and local setups.',
    ),
  );
  const buttons = presets.map(([title, a, b]) => {
    const button = action(title, () => {
      pair[0].select.value = String(data.findIndex((d) => d.model === a));
      pair[1].select.value = String(data.findIndex((d) => d.model === b));
      paint();
    });
    cases.append(button);
    return button;
  });
  const info = node('div', 'sp-info');
  info.append(
    node('strong', '', 'Compare two models'),
    node('span', '', groups.size + ' providers · ' + data.length + ' versions'),
  );
  frame.append(info, cases, selectors, bitbar, matrix, interpretation, hints);
  root.replaceChildren(frame);

  const fmt = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 3 });
  const known = (n) => Number.isFinite(n) && n > 0;
  function bar(n, peak, unit, empty) {
    const wrap = node('div', 'sp-meter');
    wrap.append(node('b', '', known(n) ? fmt(n) + ' ' + unit : empty));
    if (known(n)) {
      const rail = node('span', 'sp-rail');
      const fill = node('i');
      fill.style.width = (100 * n) / peak + '%';
      rail.append(fill);
      wrap.append(rail);
    }
    return wrap;
  }
  function paint() {
    const selected = pair.map(({ caption, select }, i) => {
      const d = data[Number(select.value)];
      caption.textContent = (i ? 'B' : 'A') + ' · ' + d.vendor;
      return d;
    });
    const preset = presets.findIndex(
      ([, a, b]) => selected[0].model === a && selected[1].model === b,
    );
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === preset)));
    switches.forEach(([b, v]) => b.setAttribute('aria-pressed', String(v === bits)));
    matrix.replaceChildren();
    const row = (caption, fn, style = '') => {
      const line = node('div', 'sp-line ' + style);
      line.append(node('div', 'sp-key', caption));
      selected.forEach((d, i) => {
        const value = node('div', 'sp-value');
        value.append(fn(d, i));
        line.append(value);
      });
      matrix.append(line);
    };
    const size = (d) => (known(d.total) ? (d.total * bits) / 8 : null);
    const peak = Math.max(...selected.flatMap((d) => [d.total || 0, d.active || 0]));
    row('Model', (d) => node('strong', '', d.model), 'sp-name');
    row('Architecture', (d) => d.architecture);
    row('Total', (d) => bar(d.total, peak, 'B', 'Unverified'));
    row('Active', (d) =>
      bar(
        d.active,
        peak,
        'B',
        d.architecture === 'Dense'
          ? 'Dense · N/A'
          : d.model === 'DeepSeek-V4.1-Flash'
            ? 'Prefill 8B / decode 16B'
            : 'Unverified',
      ),
    );
    row(bits + ' bit weights', (d) => bar(size(d), (peak * bits) / 8, 'GB', 'Unknown'), 'sp-weight');
    row('Context limit', (d) => node('b', '', d.context || 'Unverified'));
    row('Verify first', (d) => d.notes || 'Check current endpoint and data permissions.', 'sp-check');
    row('Release and sources', (d) => {
      const links = node('div', 'sp-refs');
      if (d.date) links.append(node('span', '', d.date));
      links.append(link(d.url, 'Source →'));
      if (['GLM-5.3', 'GLM-5.2', 'GLM-5.1'].includes(d.model))
        links.append(link('https://docs.z.ai/guides/llm/' + d.model.toLowerCase(), 'Context →'));
      if (['MiniMax M2', 'MiniMax M2.5'].includes(d.model))
        links.append(link(d.url + '/raw/main/config.json', 'Config →'));
      if (d.model === 'MiniMax M2.5') links.append(link(d.url + '/discussions/15', 'Team note →'));
      return links;
    });
    const [a, b] = selected;
    const name = presets[preset]?.[0];
    let takeaway = 'Compare acceptance, wait time and cost per accepted result on identical jobs. Choose by cost only among candidates that pass.';
    if (a === b)
      takeaway =
        'Same version selected. Run the same sample twice with different reasoning levels. Keep everything else fixed and record acceptance and time.';
    else if (!known(a.total) || !known(b.total))
      takeaway =
        'Comparable totals are missing. Check original cards and weight files first. Test cloud candidates on equal samples without guessing parameter counts.';
    else if (name === 'Smaller, higher score')
      takeaway =
        'Qwen reports 77.2% for 27B and 73.4% for 35B-A3B on SWE-bench Verified. Have both fix the same bug and run hidden tests.';
    else if (name === 'Both 27B')
      takeaway =
        'Qwen reports Terminal Bench 2.1 scores of 73.0% for 3.8 and 63.4% for 3.6. Equal parameter counts still call for testing earlier tasks.';
    else if (name === 'Both activate 17B')
      takeaway =
        'Both activate 17B per step, but Maverick has roughly 3.7 times as many parameters as Scout. Check that all weights fit before measuring tokens per second.';
    else if (name === 'Local 16 GB')
      takeaway =
        bits === 16
          ? 'Both theoretical weight sizes approach or exceed 16 GB. Try quantization first and leave room for context and compute buffers.'
          : 'Start with one short input on 8B and extend gradually. For 32B, ' +
            bits +
            '-bit weights alone are estimated at ' +
            fmt(size(b)) +
            ' GB. Check the actual file and free VRAM.';
    else if (name === 'Reasoning budget')
      takeaway =
        'DeepSeek reports 71.2%, 87.4% and 88.1% for V4-Flash on GPQA Diamond with reasoning off, High and Max. Try High first and measure whether Max justifies its extra cost.';
    interpretation.replaceChildren(node('strong', '', 'Next'), document.createTextNode(takeaway));
    if (['Smaller, higher score', 'Both 27B', 'Reasoning budget'].includes(name))
      interpretation.append(link(a.url, 'Provider results →'));
  }
  if (buttons.length) buttons[0].click();
  else paint();
})();
