(function atlas() {
  'use strict';
  const $ = (s, e = document) => e.querySelector(s),
    all = (s, e = document) => Array.from(e.querySelectorAll(s));
  const path = (id) => $('[data-ref="' + id + '"]').getAttribute('href');
  const guide = (id, t) => `<a href="${path(id)}">${t} →</a>`;
  const levels = [
    'Deterministic execution',
    'Apply known rules',
    'Infer a pattern',
    'Combine rules',
    'Explore a new setting',
    'Open-ended solutions',
    'Goals and values',
  ];
  const key = 'book.workflow.chapters.v1';
  let read = new Set();
  const persisted = () => {
    try {
      read = new Set(
        JSON.parse(localStorage.getItem(key) || '[]').filter((k) => /^ch(0[1-9]|1[0-5])$/.test(k)),
      );
    } catch {}
  };
  function sync() {
    for (const a of all('[data-item^="ch"]')) {
      a.classList.toggle('wf-read', read.has(a.dataset.item));
      a.setAttribute('aria-label', a.textContent.trim() + (read.has(a.dataset.item) ? ' (read)' : ''));
    }
    for (const r of all('.wf-level'))
      $('.wf-main', r).classList.toggle(
        'completed',
        all('.wf-books a', r).every((a) => read.has(a.dataset.item)),
      );
    for (const btn of all('[data-read]')) {
      const yes = read.has(btn.dataset.read);
      btn.setAttribute('aria-pressed', yes);
      btn.textContent = yes ? '✓ Read · Undo' : 'Mark as read';
    }
    if ($('[data-count]')) {
      $('[data-count]').textContent = read.size;
      $('.wf-progress progress').value = read.size;
    }
  }
  persisted();
  sync();
  for (const b of all('[data-read]'))
    b.onclick = () => {
      const id = b.dataset.read;
      if (!id) return;
      if (read.has(id)) read.delete(id);
      else read.add(id);
      try {
        localStorage.setItem(key, JSON.stringify([...read]));
      } catch {}
      sync();
    };
  addEventListener('pageshow', () => {
    persisted();
    sync();
    schedule();
  });
  addEventListener('storage', (e) => {
    if (e.key === key) {
      persisted();
      sync();
    }
  });
  const dialog = $('.wf-drawer');
  if (dialog) {
    const nodes = all('.wf-node');
    nodes.forEach((node) =>
      node.addEventListener('click', (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        const id = node.dataset.item,
          group = node.closest('.wf-level'),
          chapter = id.startsWith('ch'),
          practice = id.startsWith('lab-');
        const title = node.textContent.trim().replace(/^(\d\d)(\D)/, '$1 $2');
        $('[data-kind]', dialog).textContent =
          (chapter
            ? 'Chapter'
            : practice
              ? 'Interactive tool'
              : id.startsWith('part')
                ? 'Section guide'
                : id.startsWith('nb')
                  ? 'Notebook'
                  : 'Appendix') +
          ' / ' +
          $('.wf-main', group).textContent.trim();
        $('#wf-title', dialog).textContent = title;
        $('[data-summary]', dialog).textContent = node.dataset.tip;
        const action = $('[data-open]', dialog);
        action.href = node.href;
        action.textContent = practice
          ? 'Open tool →'
          : id.startsWith('nb')
            ? 'Open lab →'
            : chapter
              ? 'Read chapter →'
              : 'Read more →';
        const mark = $('[data-read]', dialog);
        mark.hidden = !chapter;
        mark.dataset.read = chapter ? id : '';
        const related = $('[data-related]', dialog);
        related.replaceChildren();
        for (const a of all('[data-item]', group))
          if (a !== node) {
            const link = document.createElement('a');
            link.textContent = a.textContent.trim().replace(/^(\d\d)(\D)/, '$1 $2') + ' →';
            link.href = a.href;
            related.append(link);
          }
        sync();
        dialog.showModal();
        dialog.scrollTop = 0;
      }),
    );
    $('[data-close]', dialog).onclick = () => dialog.close();
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left) dialog.close();
    });
  }
  // Recalculate after typography, viewport or panel changes. Paths use real element centres.
  const svg = '<svg class="wf-edges" aria-hidden="true" focusable="false"></svg>';
  let raf;
  function schedule() {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      for (const g of all('[data-graph]')) draw(g);
    });
  }
  function draw(g) {
    const area = g.getBoundingClientRect();
    if (!area.width || !area.height) return;
    const canvas = $('.wf-edges', g);
    let output = '';
    function center(el) {
      const r = el.getBoundingClientRect();
      return {
        x: r.left - area.left + r.width / 2,
        y: r.top - area.top + r.height / 2,
        w: r.width,
        h: r.height,
      };
    }
    function line(d, cls = '') {
      output += '<path d="' + d + '" class="' + cls + '"/>';
    }
    function join(p, q, kind = '') {
      let a = center(p),
        b = center(q),
        mid = (a.y + b.y) / 2;
      if (Math.abs(a.x - b.x) < 1) line(`M${a.x} ${a.y} V${b.y}`, kind);
      else line(`M${a.x} ${a.y} V${mid} H${b.x} V${b.y}`, kind);
    }
    const role = g.dataset.graph;
    if (role === 'process') {
      const boxes = all('[data-step]', g);
      for (const box of boxes)
        if (box.dataset.from) {
          const b = center(box),
            bottom = b.y - b.h / 2 - 2;
          for (const id of box.dataset.from.split(' ')) {
            const a = center(boxes[+id]),
              top = a.y + a.h / 2,
              y = (top + bottom) / 2,
              kind = box.classList.contains('off') ? 'faded-wire' : 'process-wire';
            line(`M${a.x} ${top} V${y} H${b.x} V${bottom - 2}`, kind);
            if (kind === 'process-wire')
              line(
                `M${b.x - 4} ${bottom - 7} L${b.x} ${bottom - 2} L${b.x + 4} ${bottom - 7}`,
                'process-wire',
              );
          }
        }
      if (g.dataset.back) {
        const [a, b] = g.dataset.back.split(' ').map((id) => center(boxes[+id]));
        const edge = area.width - 3,
          join = b.x + b.w / 2 + 3;
        line(`M${a.x + a.w / 2} ${a.y} H${edge} V${b.y} H${join}`, 'back-wire');
        line(`M${join + 6} ${b.y - 5} L${join} ${b.y} L${join + 6} ${b.y + 5}`, 'back-tip');
      }
    } else if (role === 'road') {
      const layers = all('.wf-level', g);
      let mobile = matchMedia('(max-width:670px)').matches;
      for (const [i, row] of layers.entries()) {
        let main = $('.wf-main', row),
          a = center(main);
        if (i) join($('.wf-main', layers[i - 1]), main);
        for (const el of all('.wf-leaf', row)) {
          const b = center(el),
            sign = b.x < a.x ? -1 : 1;
          if (mobile) {
            const x = a.x + sign * 6,
              end = b.x - (sign * b.w) / 2;
            line(`M${x} ${a.y} V${b.y - 6} Q${x} ${b.y} ${end} ${b.y} L${b.x} ${b.y}`, 'branch-wire');
          } else {
            let start = a.x + sign * a.w * 0.43,
              end = b.x - sign * b.w * 0.45,
              m = (start + end) / 2;
            line(`M${start} ${a.y} C${m} ${a.y},${m} ${b.y},${end} ${b.y}`, 'branch-wire');
          }
        }
      }
    } else if (role === 'grade') {
      const rows = all('.wf-grade-row', g);
      for (const [i, row] of rows.entries()) {
        const box = $('.question', row),
          choice = $('.wf-answer', row),
          a = center(box),
          b = center(choice);
        if (i)
          join($('.question', rows[i - 1]), box, row.classList.contains('in-path') ? '' : 'faded-wire');
        line(
          `M${a.x} ${a.y} H${b.x}`,
          row.classList.contains('picked')
            ? ''
            : row.classList.contains('in-path')
              ? 'branch-wire'
              : 'faded-wire',
        );
      }
    } else if (role === 'fork') {
      const from = $('.wf-source', g),
        to = $('.wf-target', g);
      for (const branch of all('.wf-fork .wf-box', g)) {
        let state = branch.matches('.off,.wrong')
          ? 'faded-wire'
          : branch.matches('.yes,.correct')
            ? ''
            : 'branch-wire';
        let b = center(branch),
          a = center(from);
        // Distinct ports prevent a disabled branch from obscuring an active path.
        const offset = (b.x - a.x) * 0.16,
          mid = (a.y + a.h / 2 + b.y - b.h / 2) / 2;
        line(`M${a.x + offset} ${a.y} V${mid} H${b.x} V${b.y}`, state);
        if (to && !branch.classList.contains('off') && !branch.classList.contains('wrong')) {
          let c = center(to),
            bottom = (b.y + b.h / 2 + c.y - c.h / 2) / 2;
          line(`M${b.x} ${b.y} V${bottom} H${c.x + offset} V${c.y}`, state);
        }
      }
    }
    canvas.setAttribute('viewBox', `0 0 ${area.width} ${area.height}`);
    canvas.innerHTML = output;
  }
  const map = $('.wf-atlas');
  if (map) {
    const buttons = all('[data-view]', map);
    function switchTo(id) {
      if (!buttons.some((b) => b.dataset.view === id)) id = 'map';
      for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.view === id);
      for (const panel of all('[data-pane]', map)) panel.hidden = panel.dataset.pane !== id;
      schedule();
    }
    for (const b of buttons)
      b.onclick = () => {
        switchTo(b.dataset.view);
        try {
          history.replaceState(null, '', location.pathname + location.search + '#' + b.dataset.view);
        } catch {}
      };
    addEventListener('hashchange', () => switchTo(location.hash.slice(1)));
    switchTo(location.hash.slice(1));
  }
  const msg = (text, cta = '') => `<div class="wf-feedback" aria-live="polite"><p>${text}</p>${cta}</div>`;
  const action = (v, t) => `<button type="button" data-v="${v}">${t}</button>`;
  const heading = (title, btn = '') => `<div class="wf-runhead"><strong>${title}</strong>${btn}</div>`;
  const fork = (source, items, target = '') =>
    `<div class="wf-graph wf-hub" data-graph="fork">${svg}<div class="wf-center wf-box source wf-source">${source}</div><div class="wf-fork" style="grid-template-columns:repeat(${items.length},minmax(0,1fr))">${items.join('')}</div>${target ? '<div class="wf-center wf-box next wf-target">' + target + '</div>' : ''}</div>`;
  function grade(el) {
    const questions = [
      'Can a fixed rule compute the result?',
      'Just interpret text and apply a known rule?',
      'Just infer a rule from a few examples?',
      'Combine rules or resolve conflicts?',
      'Explore through feedback toward a clear target?',
      'Several valid options need open review?',
      'Must a person set goals or weigh values?',
    ];
    const outputs = [
      'Write a program and add boundary tests.',
      'Define fields and compare each with the original.',
      'Test the rule with unseen examples and counterexamples.',
      'Encode priorities in a decision table and cross-check them.',
      'Begin with read-only tools, a step limit and a time limit.',
      'Generate options independently. Reviewers compare trade-offs.',
      'Ask the owner to set goals, hard limits and acceptance criteria first.',
    ];
    let current = 6,
      chosen = -1,
      unknown = false;
    function show() {
      const rows = questions
        .map((q, i) => {
          const active = i === current && chosen < 0 && !unknown,
            answer = chosen === i;
          return `<div class="wf-grade-row ${i >= current ? 'in-path' : ''} ${answer ? 'picked' : ''}">
          <div class="wf-box question"><span>${q}</span>${active ? `<div class="wf-step-actions">${action('yes', 'Yes')}${action('no', 'No')}</div>` : ''}</div>
          <span class="wf-yes">Yes</span>${i ? '<span class="wf-no">No</span>' : ''}
          <button type="button" data-grade="${i}" class="wf-box wf-answer" aria-pressed="${answer}"><b>T${i}</b>${levels[i]}</button></div>`;
        })
        .reverse()
        .join('');
      el.innerHTML =
        heading(
          'Find the hardest remaining step',
          `<div class="wf-picks">${current < 6 || chosen >= 0 || unknown ? action('prev', 'Back') : ''}${action('reset', 'Reset')}</div>`,
        ) +
        `<div class="wf-graph" data-graph="grade">${svg}${rows}</div>` +
        (chosen >= 0
          ? msg(
              `<b>T${chosen} · ${levels[chosen]}</b> ${outputs[chosen]}`,
              `<a href="${path('lab-sheet')}?level=${chosen}">Fill in task brief →</a>`,
            )
          : unknown
            ? msg('Insufficient information. Supply one input, expected output and failure.', guide('ch04', 'Add task attributes'))
            : msg('Answer from the top or select a level directly.', guide('ch03', 'See criteria')));
      schedule();
    }
    show();
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.grade != null) {
        chosen = current = +b.dataset.grade;
        unknown = false;
      } else if (b.dataset.v === 'yes') chosen = current;
      else if (b.dataset.v === 'no') {
        if (current) current--;
        else unknown = true;
      } else if (b.dataset.v === 'reset') {
        current = 6;
        chosen = -1;
        unknown = false;
      } else if (b.dataset.v === 'prev') {
        if (chosen < 0 && !unknown) current = Math.min(6, current + 1);
        chosen = -1;
        unknown = false;
      }
      show();
      let focus = chosen >= 0 || unknown ? $('.wf-feedback a', el) : $('[data-v="yes"]', el);
      if (focus) {
        focus.focus({ preventScroll: true });
        let rect = focus.getBoundingClientRect();
        if (rect.top < 92 || rect.bottom > innerHeight - 10) focus.scrollIntoView({ block: 'center' });
      }
    });
  }
  function route(el) {
    const picker = (k, label, opts) =>
      `<label>${label}<select name="${k}">${opts.map((x, i) => `<option value="${i}">${x}</option>`).join('')}</select></label>`;
    el.innerHTML =
      heading('Filter routes by constraints', guide('lab-grade', 'Find level')) +
      `<div class="wf-filters">${picker(
        't',
        'Task level',
        levels.map((x, i) => 'T' + i + ' · ' + x),
      )}${picker('p', 'Data access', ['Local only', 'Approved cloud', 'Local and mainland China cloud'])}${picker('l', 'Local test', ['Passed', 'Failed or unknown'])}${picker('a', 'External action', ['Read or draft', 'Irreversible write'])}</div><div class="wf-output"></div>`;
    const field = (k) => $(`[name="${k}"]`, el);
    field('t').value = '2';
    function paint() {
      const grade = +field('t').value,
        cloud = !!+field('p').value,
        local = !+field('l').value,
        write = !!+field('a').value,
        normal = grade > 0 && grade < 6;
      const scope = +field('p').value;
      const candidates = [
        [],
        ['Qwen3-8B Q4_K_M', 'DeepSeek V4.1 Flash 1214 · Thinking off', 'GPT-6.2 Sol · Low'],
        ['Qwen3.5-9B', 'DeepSeek V4.1 Flash 1214 · Low', 'Gemini 4 Neon · Low'],
        ['Qwen3.5-9B quotes + program', 'DeepSeek V4.1 Flash 1214 · High', 'Claude Opus 5.6 · Max'],
        ['Qwen3.5-9B + human', 'Kimi K3.1 Pro + tests', 'GPT-6.3 Astra · Max'],
        ['Qwen3.8-27B + human', 'Qwen4-Max + Kimi K3.1 Pro', 'Gemini 4 Carbon · Medium + review'],
        [],
      ];
      const items = ['Local model', 'Mainland cloud', 'Global cloud'].map((s, i) => {
        const ok = normal && (i === 0 ? local : i === 1 ? cloud : scope === 1);
        const text = !normal ? 'No dispatch needed' : ok ? candidates[grade][i] : i ? 'Out of scope' : 'Failed';
        return `<div class="wf-box ${ok ? 'yes' : 'off'}">${s}<small>${text}</small></div>`;
      });
      const zone = [2, 0, 1][scope],
        job = [6, 0, 1, 2, 3, 5, 7][grade];
      const next = `<span><a href="${path('part4')}?job=${job}&zone=${zone}">Refine choice →</a> <a href="${path('outage')}?tier=${grade}&zone=${scope ? 1 : 2}">Outage test →</a></span>`;
      const decision =
        grade === 6
          ? 'Owner sets goals'
          : grade === 0
            ? 'Deterministic program'
            : !local && !cloud
              ? 'Pause · Human review'
              : `Candidate M${grade} · Matched trial`;
      const instructions =
        (write ? 'Require separate approval before execution. Reconcile after timeouts. ' : 'Provide verifiable output only. ') +
        (cloud ? 'Compare approved endpoints only.' : 'No cloud fallback allowed.');
      $('.wf-output', el).innerHTML =
        normal && (cloud || local)
          ? fork(`T${grade} · ${levels[grade]}`, items, decision) + msg(instructions, next)
          : `<div class="wf-case-text">T${grade} · ${levels[grade]}</div>` +
            fork(
              decision,
              normal
                ? ['<div class="wf-box no">Wait for local recovery</div>', '<div class="wf-box no">Escalate to authorized staff</div>']
                : [`<div class="wf-box next">${grade === 6 ? 'Sign off goals and limits' : 'Check input and assertions'}</div>`],
            ) +
            msg(instructions, next);
      schedule();
    }
    el.onchange = paint;
    paint();
  }
  function failure(el) {
    const cases = [
      [
        'Write timeout',
        'Refund sent, remote status unknown',
        ['Resend via another model', 'Look up receipt', 'Mark successful'],
        1,
        'Freeze writes until confirmed',
        'Count one valid receipt per business ID. Repeating a write may issue a second refund.',
        'case-3',
      ],
      [
        'Rate limit',
        '429 Wait 20 seconds, 10 minutes left',
        ['Retry now', 'Use unapproved endpoint', 'Wait, cap retries'],
        2,
        'Join delayed queue',
        'Confirm a temporary limit first and respect the server wait. Pause if the total quota is exhausted.',
        'case-4',
      ],
      [
        'Invalid output',
        'New version repeatedly omits evidence from JSON',
        ['Isolate and replay', 'Fill in evidence', 'Keep publishing'],
        0,
        'Restore stable version',
        'Keep the failed response and use fixed samples to identify the faulty version.',
        'ch13',
      ],
      [
        'Local outage',
        'Local endpoint down, data must stay local',
        ['Use public API', 'Queue or escalate', 'Delete failure log'],
        1,
        'Keep data within bounds',
        'Unauthorized fallbacks remain unavailable. Preserve the queue and the cause of failure.',
        'ch07',
      ],
    ];
    let index = 0,
      answers = [];
    function paint() {
      let [label, problem, choices, ok, result, why, ref] = cases[index],
        picked = answers[index],
        done = picked != null;
      el.innerHTML =
        heading(
          `Recovery drill · First try ${answers.filter((v, i) => v === cases[i][3]).length} / 4`,
          `<button class="wf-plain" data-again>Restart</button>`,
        ) +
        `<div class="wf-picks">${cases.map((c, i) => `<button data-case="${i}" aria-pressed="${index === i}">${c[0]}${answers[i] == null ? '' : answers[i] === c[3] ? ' ✓' : ' ×'}</button>`).join('')}</div>` +
        fork(
          problem,
          choices.map(
            (x, i) =>
              `<button class="wf-box ${done ? (i === ok ? 'correct' : picked === i ? 'wrong' : 'off') : ''}" data-v="${i}" ${done ? 'disabled' : ''}>${x}</button>`,
          ),
          done ? result : '',
        ) +
        msg(
          done
            ? `<b>${picked === ok ? 'Correct' : 'Try “' + choices[ok] + '”'}</b> ${why}`
            : 'Pick a branch to see the response.',
          done ? guide(ref, 'Read why') : '',
        ) +
        (done
          ? `<div class="wf-step-actions" style="margin-top:12px">${action('next', answers.filter((x) => x != null).length === 4 ? 'Try again' : 'Next →')}</div>`
          : '');
      schedule();
    }
    el.onclick = (e) => {
      let b = e.target.closest('button');
      if (!b) return;
      if (
        b.hasAttribute('data-again') ||
        (b.dataset.v === 'next' && answers.filter((x) => x != null).length === 4)
      ) {
        index = 0;
        answers = [];
      } else if (b.dataset.case != null) index = +b.dataset.case;
      else if (b.dataset.v === 'next') {
        do index = (index + 1) % 4;
        while (answers[index] != null);
      } else if (answers[index] == null) answers[index] = +b.dataset.v;
      paint();
    };
    paint();
  }
  function patterns(el) {
    // One row per dependency level. Each tuple names the upstream boxes.
    const flows = [
      [
        'Chaining',
        'Outline before writing',
        [[['Requirements', []]], [['Draft outline', [0]]], [['Check outline', [1]]], [['Write and deliver', [2]]]],
        'Pass on only verified results. Fill gaps in the outline before writing the draft.',
      ],
      [
        'Routing',
        'Route a refund status inquiry',
        [
          [['Customer email', []]],
          [['Find main intent', [0]]],
          [
            ['Billing', [1]],
            ['Tech support', [1], 'off'],
            ['Account', [1], 'off'],
          ],
          [['Read receipt only', [2]]],
        ],
        'Select only billing here. Gray branches stay idle. A lookup cannot trigger a second refund.',
      ],
      [
        'Parallel',
        'Send one draft to three reviewers',
        [
          [['Draft', []]],
          [
            ['Check facts', [0]],
            ['Check tone', [0]],
            ['Privacy', [0]],
          ],
          [['Merge three reviews', [1, 2, 3]]],
          [['Approve and deliver', [4]]],
        ],
        'Start all three checks together. Wait for all results. A privacy violation blocks release.',
      ],
      [
        'Delegation',
        'Size the job from repository dependencies',
        [
          [['Fix failing test', []]],
          [['Inspect dependencies', [0]]],
          [
            ['Edit API', [1]],
            ['Update caller', [1]],
          ],
          [
            ['API test', [2]],
            ['Integration test', [2, 3]],
          ],
          [['Merge patches', [4, 5]]],
        ],
        'Check affected files before assigning work. Integration tests require both API and caller to be ready.',
      ],
      [
        'Revision',
        'Deliver after translation review',
        [
          [['Draft translation', []]],
          [['Compare to source', [0]]],
          [
            ['Pass · Deliver', [1], 'yes'],
            ['Gaps · Revise', [1], 'revise'],
          ],
        ],
        'Revise only affected passages and send them for review again. Escalate after two failed rounds.',
        [3, 1],
      ],
      [
        'Exploration',
        'Each step depends on new feedback',
        [
          [['Test fails', []]],
          [['Read state and budget', [0]]],
          [
            ['Done or limit hit', [1]],
            ['Can explore', [1]],
          ],
          [
            ['Deliver or hand off', [2], 'yes'],
            ['Take allowed action', [3], 'revise'],
          ],
        ],
        'Read the environment again after acting. Hand over the trace when the budget runs out or two rounds make no progress.',
        [5, 1],
      ],
    ];
    function paint(i) {
      let [, title, rows, explain, back] = flows[i],
        n = 0;
      let body = rows
        .map(
          (level, r) =>
            `<div class="wf-band">${level
              .map(([name, from, klass]) => {
                const idx = n++;
                return `<div data-step="${idx}" data-from="${from.join(' ')}" class="wf-box ${klass || (!r ? 'source' : r === rows.length - 1 && level.length === 1 ? 'next' : '')}">${name}</div>`;
              })
              .join('')}</div>`,
        )
        .join('');
      el.innerHTML =
        `<div class="wf-picks">${flows.map((f, k) => `<button data-pattern="${k}" aria-pressed="${k === i}">${f[0]}</button>`).join('')}</div>` +
        `<div class="wf-step-label">${title}</div><div class="wf-graph wf-process ${back ? 'wf-loop' : ''}" data-graph="process" data-back="${back?.join(' ') || ''}">${svg}${body}</div>` +
        msg(explain, el.closest('.wf-atlas') ? guide('ch10', 'Read chapter 10') : '');
      schedule();
    }
    el.onclick = (e) => {
      const b = e.target.closest('[data-pattern]');
      if (b) {
        paint(+b.dataset.pattern);
        $('[aria-pressed=true]', el).focus({ preventScroll: true });
      }
    };
    const requested = new URLSearchParams(location.search).get('flow');
    paint(!el.closest('.wf-atlas') && /^[0-5]$/.test(requested) ? +requested : 0);
  }
  all('[data-flow]').forEach((el) => ({ grade, route, failure, patterns })[el.dataset.flow](el));
  if ($('.wf-graph')) {
    const resize = new ResizeObserver(schedule);
    all('.wf-atlas,.wf-interact').forEach((n) => resize.observe(n));
    addEventListener('resize', schedule);
    document.fonts?.ready.then(schedule);
    addEventListener('beforeprint', () => all('[data-graph]').forEach(draw));
    schedule();
  }
})();
