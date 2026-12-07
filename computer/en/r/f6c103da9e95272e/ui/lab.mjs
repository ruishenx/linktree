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
  const title = el('h3', 'Serial workbench');
  const heading = el('div', undefined, 'm1-heading');
  heading.append(title, el('span', 'RV32I · 5 instructions', 'm1-chip'));

  const form = el('form', undefined, 'm1-form');
  const charLabel = el('label', 'Enter one ASCII character');
  const char = el('input');
  char.type = 'text';
  char.value = 'A';
  char.maxLength = 1;
  char.autocomplete = 'off';
  char.spellcheck = false;
  charLabel.append(char);
  const generate = action('Run character', 'm1-accent');
  generate.type = 'submit';
  form.append(charLabel, generate);

  const sourceBox = el('details', undefined, 'm1-editor');
  const summary = el('summary', 'Edit assembly');
  const help = el('p', 'Supports lui, addi, add, sb and beq with registers x0–x31. Use branch labels and # for comments. Step or run after editing.');
  const sourceLabel = el('label', 'RV32I assembly');
  const source = el('textarea');
  source.rows = 5;
  source.spellcheck = false;
  source.maxLength = 24000;
  source.setAttribute('autocapitalize', 'off');
  source.value = programForChar('A');
  sourceLabel.append(source);
  const assembleButton = action('Load program');
  sourceBox.append(summary, help, sourceLabel, assembleButton);

  const controls = el('div', undefined, 'm1-controls');
  const stepButton = action('Step');
  const runButton = action('Run', 'm1-accent');
  runButton.title = 'Up to 256 steps per run';
  const resetButton = action('Reset');
  controls.append(stepButton, runButton, resetButton);
  const status = el('p', '', 'm1-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const current = el('p', '', 'm1-current');

  const dashboard = el('div', undefined, 'm1-dashboard');
  const registerBox = el('div', undefined, 'm1-register-box');
  const registerTitle = el('h4', 'Registers');
  const registers = el('dl', undefined, 'm1-registers');
  registerBox.append(registerTitle, registers);
  const serialBox = el('div', undefined, 'm1-serial');
  const serialTitle = el('h4', 'Serial output');
  const output = el('pre');
  output.setAttribute('aria-label', 'Serial output text');
  const outputNote = el('small');
  serialBox.append(serialTitle, output, outputNote);
  dashboard.append(registerBox, serialBox);
  const traceBox = el('div', undefined, 'm1-trace');
  const traceTitle = el('h4', 'Execution trace');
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
    current.textContent = 'PC ' + hex(machine.pc) + ' · executed ' + machine.steps + ' Step' +
      (machine.done ? ' · program boundary reached' : next ? ' · source line ' + next.line + '：' + next.text : '');
    const visible = [];
    machine.registers.forEach((value, id) => {
      if (id <= 2 || value !== 0) {
        const pair = el('div');
        pair.append(el('dt', 'x' + id), el('dd', hex(value)));
        visible.push(pair);
      }
    });
    registers.replaceChildren(...visible);
    output.textContent = machine.output.length ? printable(machine.output.slice(-160)) : 'Waiting for output';
    output.classList.toggle('m1-empty', !machine.output.length);
    outputNote.textContent = machine.output.length ? machine.output.length + ' bytes · last byte 0x' +
      machine.output.at(-1).toString(16).padStart(2, '0').toUpperCase() +
      (machine.output.length > 160 ? ' · showing last 160 bytes' : '') : 'TX address 0x10000000';
    const entries = trace.slice(-8).map(item => {
      const li = el('li');
      li.append(el('code', hex(item.pc) + '  ' + item.op), el('span', item.effect),
        el('small', 'Machine code ' + hex(item.word)));
      return li;
    });
    if (!entries.length) entries.push(el('li', 'Step to see the machine code and the result of each instruction.', 'm1-no-trace'));
    traceEntries.start = Math.max(1, machine.steps - 7);
    traceEntries.replaceChildren(...entries);
    traceTitle.textContent = machine.steps > 8 ? 'Execution trace · last 8 steps' : 'Execution trace';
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
      if (machine.done) render('Run complete. PC reached the end of the program and the emulator paused.');
      else if (machine.steps === MAX_STEPS) {
        fault = true;
        render('Reached ' + MAX_STEPS + ' steps. Check the loop condition or reset.');
      } else if (n > 1) render('Executed ' + n + ' steps and paused. Continue or step to inspect.');
      else render('Executed one step. Continue to inspect.');
    } catch (error) {
      fault = source.value === compiledSource;
      render(error.message);
    }
  }

  function reset() {
    try {
      load();
      render('Loaded ' + machine.program.lines.length + ' instructions. Step from the beginning.');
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
  source.addEventListener('input', () => render('Program edited. Load, step or run to start at the new entry.'));
  assembleButton.addEventListener('click', reset);
  resetButton.addEventListener('click', reset);
  runButton.addEventListener('click', () => execute(256));
  stepButton.addEventListener('click', () => execute(1));
  render('Loaded the program that prints A. Step through it or enter your own character and run.');
}
document.querySelectorAll('[data-machine-lab]').forEach(mountLab);
