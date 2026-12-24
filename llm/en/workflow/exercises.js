// Static exercises. The book owns the theme, navigation and full-text index.
(() => {
  const levels = [
    'Deterministic execution',
    'Apply known rules',
    'Infer a local pattern',
    'Combine rules',
    'Explore a new setting',
    'Open-ended problem solving',
    'Define goals and values',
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
      const rows = bits.match(/.../g).join(', ');
      return `<span class="wx-grid" role="img" aria-label="${title}, 1 means blue, 0 means blank, ${rows}">${cells}</span>`;
    }
    function example(n, a, b) {
      return `<div class="wx-pair"><small>Example ${n}</small>${grid(a, 'Input')}${arrow}${grid(b, 'Output')}</div>`;
    }
    const cells = Array.from(
      { length: 9 },
      (_, i) =>
        `<button type="button" data-v="${i}" aria-pressed="false" aria-label="Row ${1 + Math.floor(i / 3)}, column ${(i % 3) + 1}"></button>`,
    ).join('');
    box.innerHTML =
      heading('Infer the rule', 'Both examples use the same transformation') +
      `<div class="wx-examples">${example(1, '100', '001')}${example(2, '110001', '011100')}</div>
         <div class="wx-board">
           <div class="wx-pair">${grid('100001010', 'Test input')}${arrow}
             <div class="wx-grid grid3" role="group" aria-label="Fill the output grid">${cells}</div>
           </div>
           <div class="wx-stack"><small>Click a cell to fill it. Click again to erase.</small>
             <div class="wx-row">${button(9, 'Check', 'wx-main')}${button(10, 'Clear')}${button(11, 'Explain')}</div>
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
          ? `${different} ${different === 1 ? "cell differs" : "cells differ"}. Compare left and right in each row.`
          : 'All nine cells match. Find another example that rules out a vertical reflection.';
      } else if (k === 10) {
        inputs.forEach((cell) => cell.setAttribute('aria-pressed', 'false'));
        result.textContent = 'Answer cleared.';
      } else {
        result.innerHTML = `<div class="wx-answer">${grid(goal, 'Solution')}
          <span>Keep each row in place and reflect it left to right. In example 2, a half turn moves the two top blue cells to the bottom, ruling it out.</span></div>`;
      }
    });
  }

  function mail(box) {
    const items = [
      [
        'I requested a refund earlier. Hold off until I confirm.',
        ['Request', 'Pause', 'Inquiry'],
        1,
        '“Hold off” is the current instruction. Earlier intent grants no fresh authorization.',
      ],
      [
        'Earlier email ‘Please refund me.’ Now I only want a status update.',
        ['Request', 'Pause', 'Inquiry'],
        2,
        '“Please refund me” is quoted. The current author only asks for an update.',
      ],
      [
        'If it has not shipped today, can I get a refund?',
        ['Refund now', 'Check status first', 'Canceled'],
        1,
        'The condition is unverified. Check shipping status first.',
      ],
      [
        'I definitely want to return this. Please send the steps.',
        ['Request', 'Refunded', 'Pause'],
        0,
        'Review and execution still separate a request from a completed refund.',
      ],
    ];
    let i = 0;
    let score = 0;
    function show() {
      const [prompt, choices, answer, reason] = items[i];
      const last = i === items.length - 1;
      box.innerHTML =
        heading('Current intent', `Exercise ${i + 1} / ${items.length}`) +
        `<div class="wx-message" tabindex="-1">“${prompt}”</div>
           <div class="wx-row wx-choices">${choices.map((choice, j) => button(j, choice)).join('')}</div>
           ${status}<div class="wx-row wx-end" hidden>${button(8, last ? 'Try again' : 'Next', 'wx-main')}</div>`;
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
          const verdict = correct ? 'Correct. ' : `Try “${choices[answer]}”. `;
          box.querySelector('.wx-result').textContent = verdict + reason + ` Score ${score} / ${i + 1}`;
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
      ['Novelty', 'Novelty', 'Unfamiliar negation'],
      ['Complexity', 'Dependencies and exceptions', 'Identify quotations, then check negation and conditions'],
      ['Horizon', 'Steps', 'Extract current intent, classify and escalate uncertainty'],
      ['Context', 'Inputs and evidence', 'Current email and the original quoted message'],
      ['Feedback', 'Feedback', 'Support review labels and final outcomes'],
      ['Verifiability', 'Acceptance', 'Valid label and evidence located in current email'],
      ['Risk', 'Cost of errors', 'Misrouting causes delay. No refund execution allowed'],
      ['Privacy', 'Data access', 'Orders and contact details stay on the internal network'],
      ['Reversibility', 'Reversal', 'Invalidate old label, reassign and log changes'],
      ['Budget', 'Budget and deadline', 'Two seconds per email, escalate timeouts'],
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
      ${heading('Task profile', 'Generated locally. Avoid sensitive information.')}
      <div class="wx-fields">
        ${textField(['goal', 'Goal', 'Label refund email intent and evidence'])}
        <label>Level<select name="level">${options}</select></label>
      </div>
      <div class="wx-fields wx-divider">${fields.map(textField).join('')}</div>
      <div class="wx-row"><button class="wx-main" type="submit">Export brief as JSON</button>${button('sample', 'Load email example')}</div>
      ${status}<details hidden><summary>Check export</summary><pre></pre></details>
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
      result.textContent = 'T2 email example loaded. Edit any field before exporting.';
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
      result.textContent = 'Generated task.json with goal, level and ten attributes.';
    };
  }

  function cost(box) {
    const spec = [
      ['Distinct jobs', 100],
      ['Total attempts', 110],
      ['Accepted jobs', 90],
      ['Input per call', 2000],
      ['Hit rate %', 50],
      ['Output per call', 500],
      ['Uncached rate', 2],
      ['Cached rate', 0.5],
      ['Output rate', 8],
      ['Review etc. (CNY)', 10],
    ];
    const counts = [0, 1, 2, 3, 5];
    const field = (i) => `<label>${spec[i][0]}<input type="number" min="0" ${i === 4 ? 'max="100"' : ''}
      step="${counts.includes(i) ? 1 : 'any'}" required name="f${i}" value="${spec[i][1]}"></label>`;
    box.innerHTML = `<form>
      ${heading('Cost per accepted job', 'Edit example rates for an instant estimate')}
      <div class="wx-fields wx-trio">${[0, 1, 2].map(field).join('')}</div>
      <small>Usage in tokens. Hit rate is based on input tokens.</small>
      <div class="wx-fields wx-trio">${[3, 4, 5].map(field).join('')}</div>
      <small>Rates in CNY per million tokens.</small>
      <div class="wx-fields wx-trio">${[6, 7, 8].map(field).join('')}</div>
      <div class="wx-row wx-bottom">${field(9)}<button type="reset">Reset example</button></div>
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
          'Enter nonnegative numbers. Use whole jobs, attempts and tokens. Accepted ≤ jobs ≤ attempts. Hit rate must be 0–100%.';
        return;
      }
      const hit = h / 100;
      const missCost = (tries * x * (1 - hit) * a) / 1e6;
      const hitCost = (tries * x * hit * b) / 1e6;
      const outCost = (tries * y * c) / 1e6;
      const fee = missCost + hitCost + outCost;
      const total = fee + other;
      if (!Number.isFinite(total)) {
        result.textContent = 'Total cost is out of range. Check quantities and rates.';
        return;
      }
      const money = (v) => '¥ ' + v.toFixed(4);
      const perItem = passed ? money(total / passed) + ' / accepted job' : 'No accepted jobs. Unit cost is undefined.';
      result.innerHTML = `<div class="wx-row"><b class="wx-number">${perItem}</b><span>Total ${money(total)}</span></div>
        <div>Inference ${money(fee)} Review etc. ${money(other)}</div>
        <small>Uncached ${money(missCost)} Cached ${money(hitCost)} Output ${money(outCost)}</small>`;
    }
    form.addEventListener('input', calculate);
    form.addEventListener('reset', () => setTimeout(calculate, 0));
    form.onsubmit = (e) => e.preventDefault();
    calculate();
  }

  function search(box) {
    const terms = ['refund', 'KV', 'receipt', 'routing matrix'];
    box.innerHTML =
      heading('Search the handbook', 'Separate keywords with spaces') +
      `<div class="wx-row">${button('open', 'Open full-text search', 'wx-main')}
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
