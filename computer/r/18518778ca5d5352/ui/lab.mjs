import {assemble, createMachine, hex, MAX_STEPS, programForChar, stepMachine} from './machine-core.mjs';

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function action(title, cls) {
  const button = el('button', title, cls);
  button.type = 'button';
  return button;
}

function printable(bytes) {
  return bytes.map(byte => {
    if (byte === 10) return '\n';
    if (byte === 32) return '␠';
    if (byte >= 33 && byte <= 126) return String.fromCharCode(byte);
    return '⟨' + byte.toString(16).toUpperCase().padStart(2, '0') + '⟩';
  }).join('');
}

export function mountLab(root) {
  if (root.dataset.loaded) return;
  root.dataset.loaded = 'true';
  root.classList.add('m1-lab');
  const title = el('h3', '串口实验台');
  const heading = el('div', undefined, 'm1-heading');
  heading.append(title, el('span', 'RV32I · 5 条指令', 'm1-chip'));

  const form = el('form', undefined, 'm1-form');
  const charLabel = el('label', '输入一个 ASCII 字符');
  const char = el('input');
  char.type = 'text';
  char.value = 'A';
  char.maxLength = 1;
  char.autocomplete = 'off';
  char.spellcheck = false;
  charLabel.append(char);
  const generate = action('运行字符', 'm1-accent');
  generate.type = 'submit';
  form.append(charLabel, generate);

  const sourceBox = el('details', undefined, 'm1-editor');
  const summary = el('summary', '改写汇编程序');
  const help = el('p', '支持 lui、addi、add、sb、beq，寄存器为 x0–x31。分支可写标签，# 后为注释。编辑后可直接单步或运行。');
  const sourceLabel = el('label', 'RV32I 汇编');
  const source = el('textarea');
  source.rows = 5;
  source.spellcheck = false;
  source.maxLength = 24000;
  source.setAttribute('autocapitalize', 'off');
  source.value = programForChar('A');
  sourceLabel.append(source);
  const assembleButton = action('装入程序');
  sourceBox.append(summary, help, sourceLabel, assembleButton);

  const controls = el('div', undefined, 'm1-controls');
  const stepButton = action('单步执行');
  const runButton = action('连续运行', 'm1-accent');
  runButton.title = '每次最多执行 256 步';
  const resetButton = action('复位');
  controls.append(stepButton, runButton, resetButton);
  const status = el('p', '', 'm1-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const current = el('p', '', 'm1-current');

  const dashboard = el('div', undefined, 'm1-dashboard');
  const registerBox = el('div', undefined, 'm1-register-box');
  const registerTitle = el('h4', '寄存器');
  const registers = el('dl', undefined, 'm1-registers');
  registerBox.append(registerTitle, registers);
  const serialBox = el('div', undefined, 'm1-serial');
  const serialTitle = el('h4', '串口输出');
  const output = el('pre');
  output.setAttribute('aria-label', '串口输出内容');
  const outputNote = el('small');
  serialBox.append(serialTitle, output, outputNote);
  dashboard.append(registerBox, serialBox);
  const traceBox = el('div', undefined, 'm1-trace');
  const traceTitle = el('h4', '执行记录');
  const traceEntries = el('ol');
  traceBox.append(traceTitle, traceEntries);

  root.append(heading, form, sourceBox, controls, status, current, dashboard, traceBox);
  let compiledSource = source.value;
  let machine = createMachine(assemble(compiledSource));
  let trace = [];
  let fault = false;

  function render(message) {
    const pending = source.value !== compiledSource;
    stepButton.disabled = runButton.disabled = !pending && (machine.done || fault);
    status.textContent = message;
    const next = machine.program.lines[machine.pc / 4];
    current.textContent = 'PC ' + hex(machine.pc) + ' · 已执行 ' + machine.steps + ' 步' +
      (machine.done ? ' · 已到程序边界' : next ? ' · 源码行 ' + next.line + '：' + next.text : '');
    const visible = [];
    machine.registers.forEach((value, id) => {
      if (id <= 2 || value !== 0) {
        const pair = el('div');
        pair.append(el('dt', 'x' + id), el('dd', hex(value)));
        visible.push(pair);
      }
    });
    registers.replaceChildren(...visible);
    output.textContent = machine.output.length ? printable(machine.output.slice(-160)) : '等待输出';
    output.classList.toggle('m1-empty', !machine.output.length);
    outputNote.textContent = machine.output.length ? machine.output.length + ' 字节 · 最近字节 0x' +
      machine.output.at(-1).toString(16).padStart(2, '0').toUpperCase() +
      (machine.output.length > 160 ? ' · 显示末尾 160 字节' : '') : 'TX 地址 0x10000000';
    const entries = trace.slice(-8).map(item => {
      const li = el('li');
      li.append(el('code', hex(item.pc) + '  ' + item.op), el('span', item.effect),
        el('small', '机器码 ' + hex(item.word)));
      return li;
    });
    if (!entries.length) entries.push(el('li', '单步执行后，可查看机器码和每一步的结果。', 'm1-no-trace'));
    traceEntries.start = Math.max(1, machine.steps - 7);
    traceEntries.replaceChildren(...entries);
    traceTitle.textContent = machine.steps > 8 ? '执行记录 · 最近 8 步' : '执行记录';
  }

  function load() {
    const program = assemble(source.value);
    machine = createMachine(program);
    compiledSource = source.value;
    trace = [];
    fault = false;
  }

  function execute(limit) {
    try {
      if (source.value !== compiledSource) load();
      let n = 0;
      while (!machine.done && n < limit && machine.steps < MAX_STEPS) {
        trace.push(stepMachine(machine));
        n++;
      }
      trace = trace.slice(-8);
      if (machine.done) render('本次运行已结束。PC 到达程序末尾，教学机暂停。');
      else if (machine.steps === MAX_STEPS) {
        fault = true;
        render('达到 ' + MAX_STEPS + ' 步上限。请检查循环条件或复位。');
      } else if (n > 1) render('已运行 ' + n + ' 步并暂停，可继续运行或单步检查。');
      else render('已执行一步，可继续观察。');
    } catch (error) {
      fault = source.value === compiledSource;
      render(error.message);
    }
  }

  function reset() {
    try {
      load();
      render('已装入 ' + machine.program.lines.length + ' 条指令。可从第一条开始单步执行。');
    } catch (error) { render(error.message); }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    try {
      source.value = programForChar(char.value);
      load();
      execute(256);
    } catch (error) { render(error.message); }
  });
  source.addEventListener('input', () => render('程序已编辑。装入、单步或运行将从新程序起点开始。'));
  assembleButton.addEventListener('click', reset);
  resetButton.addEventListener('click', reset);
  runButton.addEventListener('click', () => execute(256));
  stepButton.addEventListener('click', () => execute(1));
  render('已装入用于输出 A 的程序。可以单步执行，或输入自己的字符后运行。');
}
document.querySelectorAll('[data-machine-lab]').forEach(mountLab);
