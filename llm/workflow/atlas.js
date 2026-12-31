(function atlas() {
  'use strict';
  const $ = (s, e = document) => e.querySelector(s),
    all = (s, e = document) => Array.from(e.querySelectorAll(s));
  const path = (id) => $('[data-ref="' + id + '"]').getAttribute('href');
  const guide = (id, t) => `<a href="${path(id)}">${t} →</a>`;
  const levels = [
    '确定性执行',
    '已知知识应用',
    '局部规律归纳',
    '多规则组合',
    '陌生环境探索',
    '开放式求解',
    '目标与价值',
  ];
  const key = 'book.workflow.chapters.v1';
  // Stable IDs preserve bookmarks and progress when visible numbers change.
  const chapters = new Set($('[data-workflow-chapters]').dataset.workflowChapters.split(' '));
  let read = new Set();
  const persisted = () => {
    try {
      read = new Set(
        JSON.parse(localStorage.getItem(key) || '[]').filter((k) => chapters.has(k)),
      );
    } catch {}
  };
  function sync() {
    for (const a of all('.wf-books [data-item]')) {
      a.classList.toggle('wf-read', read.has(a.dataset.item));
      a.setAttribute('aria-label', a.textContent.trim() + (read.has(a.dataset.item) ? '（已读）' : ''));
    }
    for (const r of all('.wf-level'))
      $('.wf-main', r).classList.toggle(
        'completed',
        all('.wf-books a', r).every((a) => read.has(a.dataset.item)),
      );
    for (const btn of all('[data-read]')) {
      const yes = read.has(btn.dataset.read);
      btn.setAttribute('aria-pressed', yes);
      btn.textContent = yes ? '✓ 已读 · 撤销' : '标记本章已读';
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
          chapter = chapters.has(id),
          practice = id.startsWith('lab-');
        const title = node.textContent.trim().replace(/^(\d\d)(\D)/, '$1　$2');
        $('[data-kind]', dialog).textContent =
          (chapter
            ? '章节'
            : practice
              ? '交互工具'
              : id.startsWith('part')
                ? '分部导读'
                : id.startsWith('nb')
                  ? 'Notebook'
                  : '附录') +
          '　/　' +
          $('.wf-main', group).textContent.trim();
        $('#wf-title', dialog).textContent = title;
        $('[data-summary]', dialog).textContent = node.dataset.tip;
        const action = $('[data-open]', dialog);
        action.href = node.href;
        action.textContent = practice
          ? '打开工具 →'
          : id.startsWith('nb')
            ? '打开实验 →'
            : chapter
              ? '阅读章节 →'
              : '进入正文 →';
        const mark = $('[data-read]', dialog);
        mark.hidden = !chapter;
        mark.dataset.read = chapter ? id : '';
        const related = $('[data-related]', dialog);
        related.replaceChildren();
        for (const a of all('[data-item]', group))
          if (a !== node) {
            const link = document.createElement('a');
            link.textContent = a.textContent.trim().replace(/^(\d\d)(\D)/, '$1　$2') + ' →';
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
      '能否直接按确定规则计算？',
      '只要理解文字并套用已知规则？',
      '只需从几个例子归纳局部规则？',
      '需组合多条规则或处理冲突？',
      '要靠环境反馈探索，成功标准明确？',
      '有多种可行方案，需开放评审？',
      '还需要人决定目标或价值取舍？',
    ];
    const outputs = [
      '写程序，补上边界测试。',
      '约定字段并逐项核对原文。',
      '用未见过的例子和反例检验规则。',
      '把优先级写入判定表，交叉检查。',
      '先限定只读工具、步数和时间。',
      '独立提出候选，由评审比较取舍。',
      '先请负责人确定目标、红线和验收标准。',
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
          <div class="wf-box question"><span>${q}</span>${active ? `<div class="wf-step-actions">${action('yes', '是')}${action('no', '否')}</div>` : ''}</div>
          <span class="wf-yes">是</span>${i ? '<span class="wf-no">否</span>' : ''}
          <button type="button" data-grade="${i}" class="wf-box wf-answer" aria-pressed="${answer}"><b>T${i}</b>${levels[i]}</button></div>`;
        })
        .reverse()
        .join('');
      el.innerHTML =
        heading(
          '判断当前最难的一步',
          `<div class="wf-picks">${current < 6 || chosen >= 0 || unknown ? action('prev', '上一步') : ''}${action('reset', '重置')}</div>`,
        ) +
        `<div class="wf-graph" data-graph="grade">${svg}${rows}</div>` +
        (chosen >= 0
          ? msg(
              `<b>T${chosen} · ${levels[chosen]}</b>　${outputs[chosen]}`,
              `<a href="${path('lab-sheet')}?level=${chosen}">填写任务单 →</a>`,
            )
          : unknown
            ? msg('暂时无法判级。补充一个输入、期望输出和失败样本。', guide('ch04', '补齐任务属性'))
            : msg('从上往下回答，也可直接选择右侧等级。', guide('ch03', '查看判级标准')));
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
    const {L,model,choose,assess,plan,auxOnly}=window.bookFit;
    const picker=(k,label,options,initial=0)=>`<label>${label}<select name="${k}">${options.map((x,i)=>`<option value="${i}" ${i===initial?'selected':''}>${x}</option>`).join('')}</select></label>`;
    el.innerHTML=heading(L('三路适配度','Compare the three routes'),guide('lab-grade',L('先判级','Find level')))+
    '<div class="wf-filters fit-filters">'+
    picker('t',L('任务等级','Task'),levels.map((x,i)=>'T'+i+' · '+x),2)+
    picker('r',L('指令与参考','Evidence'),L(['R0 意图','R1 要求','R2 原件与样例','R3 反例与验收'],['R0 Intent','R1 Brief','R2 Examples','R3 Checks']),2)+
    picker('grant',L('愿意授权','Discretion'),L(['A0 照做','A1 局部调整','A2 自选方法','A3 限步探索'],['A0 Fixed','A1 Local edits','A2 Methods','A3 Explore']),2)+
    picker('p',L('数据范围','Data access'),L(['仅限本地','允许获批云端','本地及中国大陆云'],['Local only','Approved cloud','Local and mainland China']),1)+
    picker('l',L('本地实测','Local test'),L(['达标','未达标或未知'],['Passed','Unknown or failed']),1)+
    picker('a',L('外部动作','Action'),L(['只读或草稿','不可逆写入'],['Read or draft','Irreversible write']))+
    '</div><div class="wf-output"></div>';
    const read=k=>+$(`[name="${k}"]`,el).value;
    function paint() {
      const t=read('t'),r=read('r'),a=read('grant'),access=[2,0,1][read('p')],checked=1-read('l'),write=read('a');
      const aux=auxOnly(t,r),hold=access===2&&!checked;
      const params={tier:t,r,aLevel:a,access,checked,write};
      const url=i=>path('part4')+'?'+new URLSearchParams({...params,zone:i});
      const items=L(['国际云','大陆云','本地模型'],['International cloud','Mainland cloud','Local model']).map((n,i)=>{
        const key=choose(t,r,a,i,0,0)[0], fit=assess(key,t,r,a), denied=i<access, pending=i===2&&!checked;
        const status=denied?L('未授权','Blocked'):pending?L('待本机验收','Retest locally'):aux?L('仅辅助','Assist only'):L('可试用','Trial');
        const value=`<strong>${n}</strong><small>${model[key].name}</small><small>${L('独立','Solo')} ${fit.direct.value} · ${L('协作','Assist')} ${fit.support.value}</small><small>${status}</small>`;
        return denied?`<div class="wf-box off">${value}</div>`:`<a href="${url(i)}" class="wf-box ${pending?'off':'yes'}">${value}</a>`;
      });
      const decision=t===6?L('负责人确定目标','Owner sets goals'):t===0?L('程序复算','Verify in code'):r<2?L('先补材料','Request evidence'):L('同题验证','Matched trial');
      const s=plan(t,r,a);
      const note=(hold?L('暂停派单，先完成本地测试。','Hold. Verify locally first. '):'')+
        (aux?s.action+' '+s.gate:L('辅助时只做“','Support scope: “')+s.label+L('”。','”. '))+
        (write?L('任何写入先独立审批。','Approve writes separately. '):'')+
        L('分值为 0–100 的试选建议，未授权路线仅供对照。','Fit is a 0–100 trial rubric. Blocked routes are hypothetical.');
      const next=`<span><a href="${url(access)}">${L('细选配置与查看算式','Settings and scoring')} →</a>　<a href="${path('outage')}?${new URLSearchParams({...params,zone:access===2?2:1})}">${L('断网压测','Outage drill')} →</a></span>`;
      $('.wf-output',el).innerHTML=fork(`T${t} · ${levels[t]} · R${r} · A${a}`,items,decision)+msg(note,next);
      schedule();
    }
    el.onchange=paint;
    paint();
  }

  function failure(el) {
    const cases = [
      [
        '写入超时',
        '退款已发出，远端状态未知',
        ['换模型重发', '查询业务回执', '标记成功'],
        1,
        '未确认前冻结写入',
        '同一业务编号只认一次有效回执。重复写入可能导致二次退款。',
        'case-3',
      ],
      [
        '请求限流',
        '429 要求等待 20 秒，剩余 10 分钟',
        ['立即重试', '换未授权端点', '等待并限次重试'],
        2,
        '进入延迟队列',
        '先确认属于临时限流，再服从服务端等待时间。总额度不足时应暂停。',
        'case-4',
      ],
      [
        '无效输出',
        '新版本反复返回缺少证据的 JSON',
        ['隔离并回放', '补写证据', '继续发布'],
        0,
        '恢复稳定版本',
        '保留失败响应，使用固定样本定位出错版本。',
        'ch13',
      ],
      [
        '本地掉线',
        '本地端点离线，数据禁止外发',
        ['走公共 API', '排队或交人工', '删除失败记录'],
        1,
        '保持原数据边界',
        '未获授权的备路不可用。保留队列和失败原因。',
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
          `故障演练 · 首次答对 ${answers.filter((v, i) => v === cases[i][3]).length} / 4`,
          `<button class="wf-plain" data-again>重练</button>`,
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
            ? `<b>${picked === ok ? '正确' : '建议选择「' + choices[ok] + '」'}</b>　${why}`
            : '选择上方分支，查看后续处理。',
          done ? guide(ref, '查阅依据') : '',
        ) +
        (done
          ? `<div class="wf-step-actions" style="margin-top:12px">${action('next', answers.filter((x) => x != null).length === 4 ? '重新演练' : '下一题 →')}</div>`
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
        '串联',
        '先列提纲，再写正文',
        [[['需求', []]], [['起草大纲', [0]]], [['检查大纲', [1]]], [['写作与交付', [2]]]],
        '每一步只接收通过检查的上一步结果。大纲缺项时，先补齐再写正文。',
      ],
      [
        '路由',
        '为查询退款进度的邮件选一条路径',
        [
          [['客户邮件', []]],
          [['识别主要意图', [0]]],
          [
            ['账单查询', [1]],
            ['技术支持', [1], 'off'],
            ['账号问题', [1], 'off'],
          ],
          [['只读查询回执', [2]]],
        ],
        '本次只选账单查询。灰色分支不执行，查询结果不会触发第二次退款。',
      ],
      [
        '并行',
        '同一份草稿分给三位检查者',
        [
          [['待审草稿', []]],
          [
            ['核对事实', [0]],
            ['审查措辞', [0]],
            ['隐私检查', [0]],
          ],
          [['合并三份意见', [1, 2, 3]]],
          [['审定后交付', [4]]],
        ],
        '三项检查可以同时开始。等三份结果到齐后汇总，隐私违规具有否决权。',
      ],
      [
        '动态分工',
        '根据仓库依赖决定工作量',
        [
          [['修复失败测试', []]],
          [['协调者读取依赖', [0]]],
          [
            ['修改接口', [1]],
            ['更新调用方', [1]],
          ],
          [
            ['接口测试', [2]],
            ['集成测试', [2, 3]],
          ],
          [['协调者合并补丁', [4, 5]]],
        ],
        '先检查受影响的文件，再分配任务。集成测试要等接口和调用方都就绪。',
      ],
      [
        '评估与修订',
        '译文通过审核后交付',
        [
          [['译文草稿', []]],
          [['对照原文检查', [0]]],
          [
            ['通过 · 交付', [1], 'yes'],
            ['遗漏 · 修订', [1], 'revise'],
          ],
        ],
        '发现遗漏时只修改有关片段，再送回评估。到达两轮仍未通过就转人工。',
        [3, 1],
      ],
      [
        '自主探索',
        '每一步取决于环境的新反馈',
        [
          [['测试失败', []]],
          [['读取状态与剩余预算', [0]]],
          [
            ['已完成或到限', [1]],
            ['仍可探索', [1]],
          ],
          [
            ['交付或移交', [2], 'yes'],
            ['执行受限动作', [3], 'revise'],
          ],
        ],
        '执行动作后重新读取环境。预算耗尽或连续两轮没有进展，就带着轨迹移交。',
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
        msg(explain, el.closest('.wf-atlas') ? guide('ch10', '阅读第 10 章') : '');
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
