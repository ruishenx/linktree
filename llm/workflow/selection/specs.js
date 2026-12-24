// Data are embedded at build time. No network is needed to compare specifications.
(function compareSpecs() {
  const root = document.querySelector('[data-specs]');
  if (!root) return;
  const source = document.getElementById('spec-data');
  if (!source) return;
  const data = JSON.parse(source.textContent);
  if (!data.length) return;

  const presets = [
    ['总参少，得分高', 'Qwen3.6-27B', 'Qwen3.6-35B-A3B'],
    ['同为 27B', 'Qwen3.8-27B', 'Qwen3.6-27B'],
    ['同样激活 17B', 'Llama 4 Scout', 'Llama 4 Maverick'],
    ['本地 16 GB', 'Qwen3-8B', 'Qwen3-32B'],
    ['推理预算', 'DeepSeek-V4-Flash (Preview)', 'DeepSeek-V4-Pro (Preview)'],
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
  frame.setAttribute('aria-label', '模型规格对照');
  const cases = node('div', 'sp-cases');
  const selectors = node('div', 'sp-selectors');
  const pair = ['A', 'B'].map((letter, i) => {
    const label = node('label', 'sp-pick');
    const caption = node('span', 'sp-label', letter + ' · 选择模型');
    const select = node('select');
    select.setAttribute('aria-label', '模型 ' + letter);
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
  bitbar.append(node('span', '', '假设权重位宽'));
  const switches = [4, 8, 16].map((v) => {
    const b = action(v + ' 位', () => {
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
    node('summary', '', '怎么算？为什么有些数字留空？'),
    node(
      'div',
      '',
      'B 表示十亿个参数。总参和激活量的彩条共用刻度，以所选模型中已知的最大值为满格。理论权重大小（GB）＝ 总参数量（B）× 位宽 ÷ 8，使用十进制 GB。这里假设全量常驻、统一位宽，只估算权重本体。实际还需量化元数据、KV 缓存、运行缓冲和可能单列的视觉模块。混合精度请直接核对文件。',
    ),
    node(
      'div',
      '',
      'MoE 每步只调用部分专家，常驻时仍要存下全部专家。稠密模型不单列每步激活量。未找到同口径数据时显示“未核实”，不能用厂商算力反推模型参数。上下文以 token 计，服务版和本地配置可能不同。',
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
    node('strong', '', '选两款模型对照'),
    node('span', '', groups.size + ' 家厂商 · ' + data.length + ' 个版本'),
  );
  frame.append(info, cases, selectors, bitbar, matrix, interpretation, hints);
  root.replaceChildren(frame);

  const fmt = (n) => n.toLocaleString('zh-CN', { maximumFractionDigits: 3 });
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
    row('模型', (d) => node('strong', '', d.model), 'sp-name');
    row('结构', (d) => d.architecture);
    row('总参数量', (d) => bar(d.total, peak, 'B', '未核实'));
    row('每步激活', (d) =>
      bar(
        d.active,
        peak,
        'B',
        d.architecture === '稠密'
          ? '稠密 · 不另列'
          : d.model === 'DeepSeek-V4.1-Flash'
            ? '预填 8B / 解码 16B'
            : '未核实',
      ),
    );
    row(bits + ' 位权重估算', (d) => bar(size(d), (peak * bits) / 8, 'GB', '无法估算'), 'sp-weight');
    row('上下文上限', (d) => node('b', '', d.context || '未核实'));
    row('使用前核对', (d) => d.notes || '核实当前端点和数据权限。', 'sp-check');
    row('发布与来源', (d) => {
      const links = node('div', 'sp-refs');
      if (d.date) links.append(node('span', '', d.date));
      links.append(link(d.url, '查原文 ↗'));
      if (['GLM-5.3', 'GLM-5.2', 'GLM-5.1'].includes(d.model))
        links.append(link('https://docs.z.ai/guides/llm/' + d.model.toLowerCase(), '窗口 ↗'));
      if (['MiniMax M2', 'MiniMax M2.5'].includes(d.model))
        links.append(link(d.url + '/raw/main/config.json', '配置 ↗'));
      if (d.model === 'MiniMax M2.5') links.append(link(d.url + '/discussions/15', '团队说明 ↗'));
      return links;
    });
    const [a, b] = selected;
    const name = presets[preset]?.[0];
    let takeaway = '用同一批真实任务比合格率、等待时间和每件合格成本。只在验收都通过时按成本选择。';
    if (a === b)
      takeaway =
        '已选相同版本。要验证推理预算，可将同一批样本分两次运行，只改变推理档位，分别记录合格率和耗时。';
    else if (!known(a.total) || !known(b.total))
      takeaway =
        '缺少同口径的总参数量，先核对原始模型卡与权重清单。云端候选可以直接用相同样本测试，无需猜参数。';
    else if (name === '总参少，得分高')
      takeaway =
        'Qwen 自测 SWE-bench Verified，27B 得 77.2%，35B-A3B 得 73.4%。先让两者修同一个缺陷，用隐藏测试决定谁通过。';
    else if (name === '同为 27B')
      takeaway =
        'Qwen 自测 Terminal Bench 2.1，3.8 版得 73.0%，3.6 版得 63.4%。参数相同也要重测旧任务。';
    else if (name === '同样激活 17B')
      takeaway =
        '两者每步都激活 17B，但 Maverick 的总参数量约为 Scout 的 3.7 倍。先看完整权重能否装下，再测每秒生成量。';
    else if (name === '本地 16 GB')
      takeaway =
        bits === 16
          ? '两者仅理论权重就接近或超过 16 GB。先试量化权重，再给上下文和计算缓冲留空间。'
          : '先试 8B 的短输入、单并发，再逐步加长。32B 的 ' +
            bits +
            ' 位权重估算已达 ' +
            fmt(size(b)) +
            ' GB，须另核实际文件与可用显存。';
    else if (name === '推理预算')
      takeaway =
        'DeepSeek 自测 V4-Flash 的 GPQA Diamond，非思考、High、Max 依次为 71.2%、87.4%、88.1%。先试 High，实测 Max 的增益是否覆盖额外成本。';
    interpretation.replaceChildren(node('strong', '', '下一步'), document.createTextNode(takeaway));
    if (['总参少，得分高', '同为 27B', '推理预算'].includes(name))
      interpretation.append(link(a.url, '厂商测试表 ↗'));
  }
  if (buttons.length) buttons[0].click();
  else paint();
})();
