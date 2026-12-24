// Static exercises. The book owns the theme, navigation and full-text index.
(() => {
  const levels = [
    '确定性执行',
    '已知知识应用',
    '局部规律归纳',
    '多规则组合',
    '陌生环境探索',
    '开放式问题求解',
    '目标与价值定义',
  ];

  // Only authored labels go into markup. User input is always assigned as text or a form value.
  function heading(title, hint) {
    return `<div class="wx-heading"><span>${title}</span><small>${hint}</small></div>`;
  }
  function button(id, text, style = '') {
    return `<button type="button" data-v="${id}" class="${style}">${text}</button>`;
  }
  const status =
    '<div class="wx-result result" role="status" aria-live="polite" aria-atomic="true"></div>';

  function arc(box) {
    const goal = '001100010';
    const arrow = '<span class="wx-arrow" aria-hidden="true">→</span>';
    function grid(bits, title) {
      const cells = [...bits].map((v) => `<i class="wx-bit${v}"></i>`).join('');
      const rows = bits.match(/.../g).join('，');
      return `<span class="wx-grid" role="img" aria-label="${title}，1 为蓝格，0 为空格，${rows}">${cells}</span>`;
    }
    function example(n, a, b) {
      return `<div class="wx-pair"><small>例 ${n}</small>${grid(a, '输入')}${arrow}${grid(b, '输出')}</div>`;
    }
    const cells = Array.from(
      { length: 9 },
      (_, i) =>
        `<button type="button" data-v="${i}" aria-pressed="false" aria-label="第${1 + Math.floor(i / 3)}行第${(i % 3) + 1}列"></button>`,
    ).join('');
    box.innerHTML =
      heading('从例子推断规则', '两组输入都采用同一种变换') +
      `<div class="wx-examples">${example(1, '100', '001')}${example(2, '110001', '011100')}</div>
         <div class="wx-board">
           <div class="wx-pair">${grid('100001010', '测试输入')}${arrow}
             <div class="wx-grid grid3" role="group" aria-label="填写输出网格">${cells}</div>
           </div>
           <div class="wx-stack"><small>点击右侧方格填色，再点一次擦除。</small>
             <div class="wx-row">${button(9, '核对', 'wx-main')}${button(10, '清空')}${button(11, '看解析')}</div>
           </div>
         </div>${status}`;
    const inputs = [...box.querySelectorAll('.wx-grid button')];
    const result = box.querySelector('.wx-result');
    const filled = (cell) => cell.getAttribute('aria-pressed') === 'true';
    box.addEventListener('click', (event) => {
      const target = event.target.closest('[data-v]');
      if (!target) return;
      const k = Number(target.dataset.v);
      result.replaceChildren();
      if (k < 9) {
        target.setAttribute('aria-pressed', String(!filled(target)));
      } else if (k === 9) {
        const different = inputs.filter((cell, i) => filled(cell) !== (goal[i] === '1')).length;
        result.textContent = different
          ? `还有 ${different} 格不同。比较每一行的左右位置。`
          : '九格全部吻合。再找一个能排除上下翻转的例子。';
      } else if (k === 10) {
        inputs.forEach((cell) => cell.setAttribute('aria-pressed', 'false'));
        result.textContent = '已清空答案。';
      } else {
        result.innerHTML = `<div class="wx-answer">${grid(goal, '参考答案')}
          <span>行号不变，每一行左右翻转。例 2 上排有两个蓝格，旋转半圈会使它们落到下排，因此可以排除旋转半圈。</span></div>`;
      }
    });
  }

  function mail(box) {
    const items = [
      [
        '之前说要退款，先别退，等我确认。',
        ['申请', '暂停', '查询'],
        1,
        '“先别退”是当前指令。旧意图并不构成新授权。',
      ],
      [
        '下面是旧邮件：请退款。现在只想问进度。',
        ['申请', '暂停', '查询'],
        2,
        '“请退款”属于引文。当前作者只查询进度。',
      ],
      [
        '如果今天还没发出，能不能退？',
        ['直接退', '先查状态', '已取消'],
        1,
        '条件尚未核实，先查订单的发货状态。',
      ],
      [
        '这件我确定要退，请发退货步骤。',
        ['申请', '已退款', '暂停'],
        0,
        '提出申请与资金已退之间还有审核和执行。',
      ],
    ];
    let i = 0;
    let score = 0;
    function show() {
      const [prompt, choices, answer, reason] = items[i];
      const last = i === items.length - 1;
      box.innerHTML =
        heading('当前意图', `练习 ${i + 1} / ${items.length}`) +
        `<div class="wx-message" tabindex="-1">“${prompt}”</div>
           <div class="wx-row wx-choices">${choices.map((choice, j) => button(j, choice)).join('')}</div>
           ${status}<div class="wx-row wx-end" hidden>${button(8, last ? '重新练习' : '下一题', 'wx-main')}</div>`;
      const buttons = box.querySelectorAll('.wx-choices button');
      const next = box.querySelector('[data-v="8"]');
      buttons.forEach((b, j) => {
        b.onclick = () => {
          const correct = j === answer;
          if (correct) score++;
          buttons.forEach((option) => {
            option.disabled = true;
            option.setAttribute('aria-pressed', String(option === b));
          });
          buttons[answer].classList.add('wx-correct');
          const verdict = correct ? '正确。' : `建议选「${choices[answer]}」。`;
          box.querySelector('.wx-result').textContent = verdict + reason + `　答对 ${score} / ${i + 1}`;
          next.parentElement.hidden = false;
          next.focus({ preventScroll: true });
        };
      });
      next.onclick = () => {
        i = last ? 0 : i + 1;
        if (last) score = 0;
        show();
        box.querySelector('.wx-message').focus({ preventScroll: true });
      };
    }
    show();
  }

  function sheet(box) {
    const fields = [
      ['Novelty', '新颖度', '未见过的否定表达'],
      ['Complexity', '依赖与例外', '先辨别引用，再核实否定与条件'],
      ['Horizon', '执行步数', '提取当前诉求后分类，存疑则转人工'],
      ['Context', '输入与证据', '本轮邮件和引用的原始邮件'],
      ['Feedback', '反馈来源', '客服复核标签与后续处理结果'],
      ['Verifiability', '验收办法', '标签有效，证据能在当前邮件中定位'],
      ['Risk', '错误代价', '误分会延误处理，禁止执行退款'],
      ['Privacy', '数据范围', '订单和联系方式仅限内网'],
      ['Reversibility', '如何撤回', '作废旧标签，重新分派并留痕'],
      ['Budget', '预算与期限', '每封两秒，超时转人工'],
    ];
    const param = new URLSearchParams(location.search).get('level');
    const initial = /^T?[0-6]$/i.test(param) ? Number(param.slice(-1)) : 0;
    const textField = ([key, label, hint]) =>
      `<label>${label}<input type="text" name="${key}" required pattern=".*\\S.*" placeholder="${hint}"></label>`;
    const options = levels
      .map(
        (label, i) =>
          `<option value="${i}"${i === initial ? ' selected' : ''}>T${i} · ${label}</option>`,
      )
      .join('');
    box.innerHTML = `<form autocomplete="off">
      ${heading('任务画像', '仅在本机生成文件，请勿填写敏感信息')}
      <div class="wx-fields">
        ${textField(['goal', '交付目标', '为退款邮件标注意图和证据'])}
        <label>级别<select name="level">${options}</select></label>
      </div>
      <div class="wx-fields wx-divider">${fields.map(textField).join('')}</div>
      <div class="wx-row"><button class="wx-main" type="submit">导出任务单 JSON</button>${button('sample', '填入邮件示例')}</div>
      ${status}<details hidden><summary>核对导出内容</summary><pre></pre></details>
    </form>`;
    const form = box.querySelector('form');
    const sample = box.querySelector('[data-v="sample"]');
    const details = box.querySelector('details');
    const result = box.querySelector('.wx-result');
    const texts = [...form.querySelectorAll('input')];
    // The site binds "/" to global search. Allow paths and units to be typed in task fields.
    form.addEventListener('keydown', (e) => {
      if (e.key === '/' && e.target.matches('input')) e.stopPropagation();
    });
    function changed() {
      result.replaceChildren();
      details.hidden = true;
      sample.disabled = texts.some((input) => input.value.length > 0);
    }
    form.addEventListener('input', changed);
    sample.onclick = () => {
      texts.forEach((input) => (input.value = input.placeholder));
      form.elements.level.value = '2';
      changed();
      result.textContent = '已填入 T2 邮件示例。可直接修改各项后导出。';
    };
    form.onsubmit = (event) => {
      event.preventDefault();
      const record = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
      record.level = 'T' + record.level;
      const json = JSON.stringify(record, null, 2);
      details.querySelector('pre').textContent = json;
      details.hidden = false;
      const link = document.createElement('a');
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json;charset=utf-8' }));
      link.href = url;
      link.download = 'task.json';
      box.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      result.textContent = '已生成 task.json，含目标、级别和十项属性。';
    };
  }

  function cost(box) {
    const spec = [
      ['独立任务', 100],
      ['总尝试次数', 110],
      ['合格任务', 90],
      ['每次输入', 2000],
      ['命中率 %', 50],
      ['每次输出', 500],
      ['未命中输入价', 2],
      ['命中输入价', 0.5],
      ['输出价', 8],
      ['人工等合计（元）', 10],
    ];
    const counts = [0, 1, 2, 3, 5];
    const field = (i) => `<label>${spec[i][0]}<input type="number" min="0" ${i === 4 ? 'max="100"' : ''}
      step="${counts.includes(i) ? 1 : 'any'}" required name="f${i}" value="${spec[i][1]}"></label>`;
    box.innerHTML = `<form>
      ${heading('合格件成本', '示例单价可替换，输入后自动计算')}
      <div class="wx-fields wx-trio">${[0, 1, 2].map(field).join('')}</div>
      <small>用量按 token 计，命中率按输入 token 统计。</small>
      <div class="wx-fields wx-trio">${[3, 4, 5].map(field).join('')}</div>
      <small>模型单价单位为元 / 百万 token。</small>
      <div class="wx-fields wx-trio">${[6, 7, 8].map(field).join('')}</div>
      <div class="wx-row wx-bottom">${field(9)}<button type="reset">恢复示例</button></div>
      ${status}
    </form>`;
    const form = box.querySelector('form');
    const result = box.querySelector('.wx-result');
    const inputs = [...form.querySelectorAll('input')];
    function calculate() {
      const values = inputs.map((input) => input.valueAsNumber);
      const [n, tries, passed, x, h, y, a, b, c, other] = values;
      if (
        values.some((v) => !Number.isFinite(v) || v < 0) ||
        counts.some((i) => !Number.isSafeInteger(values[i])) ||
        h > 100 ||
        passed > n ||
        n > tries
      ) {
        result.textContent =
          '请填入非负数。任务数、次数和用量须为整数，合格数 ≤ 任务数 ≤ 总尝试数，命中率为 0–100%。';
        return;
      }
      const hit = h / 100;
      const missCost = (tries * x * (1 - hit) * a) / 1e6;
      const hitCost = (tries * x * hit * b) / 1e6;
      const outCost = (tries * y * c) / 1e6;
      const fee = missCost + hitCost + outCost;
      const total = fee + other;
      if (!Number.isFinite(total)) {
        result.textContent = '总费用超出计算范围，请核对数量和单价。';
        return;
      }
      const money = (v) => '¥ ' + v.toFixed(4);
      const perItem = passed ? money(total / passed) + ' / 合格件' : '没有合格件，单件成本未定义';
      result.innerHTML = `<div class="wx-row"><b class="wx-number">${perItem}</b><span>总计 ${money(total)}</span></div>
        <div>推理 ${money(fee)}　人工等 ${money(other)}</div>
        <small>未命中 ${money(missCost)}　命中 ${money(hitCost)}　输出 ${money(outCost)}</small>`;
    }
    form.addEventListener('input', calculate);
    form.addEventListener('reset', () => setTimeout(calculate, 0));
    form.onsubmit = (e) => e.preventDefault();
    calculate();
  }

  function search(box) {
    const terms = ['退款', 'KV', '回执', '路由 矩阵'];
    box.innerHTML =
      heading('搜索全书', '空格分隔多个关键词') +
      `<div class="wx-row">${button('open', '打开全文搜索', 'wx-main')}
          ${terms.map((term, i) => button(i, term)).join('')}</div>`;
    box.addEventListener('click', (event) => {
      const b = event.target.closest('[data-v]');
      if (!b) return;
      document.querySelector('.search-btn').click();
      const input = document.querySelector('#search input');
      input.value = terms[b.dataset.v] || '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
      input.select();
    });
  }

  const tools = { arc, mail, sheet, cost, search };
  document.querySelectorAll('section.wf-exercise[data-tool]').forEach((section) => {
    const key = section.dataset.tool;
    if (!Object.hasOwn(tools, key) || section.querySelector('.wx-lab')) return;
    const box = document.createElement('div');
    box.className = 'wx-lab';
    section.append(box);
    tools[key](box);
  });
})();
