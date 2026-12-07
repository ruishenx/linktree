// The controller stays on the reading page. Simulation modules live entirely in the worker.
const WINDOW_SIZE = 8;
const numberDefaults = {
  bandwidthMbps: 10, delayUs: 50, queueCapacity: 8, dropNthIPv4: 0, backgroundFrames: 0, steps: 12000
};

function readRun(form, mode) {
  const field = form.elements.namedItem('message');
  const message = field.value;
  const local = mode === 'board' || mode === 'kernel';
  const valid = local ? /^[\x20-\x7e]$/.test(message) : new TextEncoder().encode(message).length <= 96;
  const error = local ? 'Enter a printable ASCII character, such as A, 7 or a space.' : 'The message can contain up to 96 UTF-8 bytes.';
  field.setCustomValidity(valid ? '' : error);
  if (!form.reportValidity()) return null;
  const config = { mode, message };
  for (const [name, fallback] of Object.entries(numberDefaults)) {
    const input = form.elements.namedItem(name);
    config[name] = input ? input.valueAsNumber : fallback;
  }
  return config;
}

function cell(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value == null ? '—' : String(value);
  return element;
}

function pcapBytes(value) {
  if (value instanceof Uint8Array) return value;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  return null;
}

export function mountSystemLab(panel) {
  const mode = panel.dataset.systemLab;
  const element = name => panel.querySelector('[data-sys-' + name + ']');
  const controls = Object.fromEntries(
    ['status','stop','results','stats','trace','position','parent','back','next','jump','rows','detail',
     'export','pcap','copy','copy-status'].map(name => [name, element(name)])
  );
  const form = panel.querySelector('form');
  const runButton = form.querySelector('[type="submit"]');
  const fieldset = form.querySelector('fieldset');
  let instance = null;
  let pending = false;
  let result = null;
  let events = [];
  let position = 0;
  let indexById = new Map();
  let lastInput = null;

  const notify = (text, issue = false) => {
    controls.status.textContent = text;
    controls.status.classList.toggle('sys-issue', issue);
  };
  function busy(value) {
    pending = value;
    fieldset.disabled = value;
    runButton.disabled = value;
    controls.stop.hidden = !value;
    panel.setAttribute('aria-busy', String(value));
  }

  function showPosition(index, focusRow = false) {
    if (!events.length) return;
    position = Math.max(0, Math.min(events.length - 1, index));
    const event = events[position];
    controls.position.textContent = (position + 1) + ' / ' + events.length;
    controls.jump.value = String(position + 1);
    controls.jump.max = String(events.length);
    controls.back.disabled = position === 0;
    controls.next.disabled = position === events.length - 1;
    const parentIndex = event.parent == null ? undefined : indexById.get(String(event.parent));
    controls.parent.disabled = parentIndex === undefined || parentIndex === position;
    controls.parent.title = controls.parent.disabled ? 'No parent event is available in this window' : 'Go to event ' + (parentIndex + 1) + ' records';
    controls.detail.textContent = [event.kind, event.detail].filter(Boolean).join(' · ');

    const rows = document.createDocumentFragment();
    const start = Math.floor(position / WINDOW_SIZE) * WINDOW_SIZE;
    let selectedButton;
    events.slice(start, start + WINDOW_SIZE).forEach((entry, offset) => {
      const i = start + offset;
      const row = document.createElement('tr');
      const numberCell = document.createElement('td');
      const button = cell('button', i + 1);
      button.type = 'button';
      button.setAttribute('aria-label', 'Show event ' + (i + 1) + ' records');
      button.addEventListener('click', () => showPosition(i, true));
      if (i === position) {
        row.className = 'sys-selected';
        button.setAttribute('aria-current', 'step');
        selectedButton = button;
      }
      numberCell.append(button);
      row.append(numberCell, cell('td', entry.time), cell('td', entry.host), cell('td', entry.kind));
      rows.append(row);
    });
    controls.rows.replaceChildren(rows);
    if (focusRow) selectedButton?.focus({preventScroll:true});
  }

  function showResult(data) {
    result = data;
    controls.results.hidden = false;
    const fragment = document.createDocumentFragment();
    for (const item of data.summary || []) {
      const group = document.createElement('div');
      group.append(cell('dt', item.label), cell('dd', item.value));
      fragment.append(group);
    }
    controls.stats.replaceChildren(fragment);
    controls.stats.hidden = !controls.stats.childElementCount;
    events = data.events || [];
    indexById = new Map(events.flatMap((entry, i) => entry.id == null ? [] : [[String(entry.id), i]]));
    controls.trace.hidden = !events.length;
    showPosition(0);
    controls.export.hidden = !pcapBytes(data.pcap)?.length;
    controls['copy-status'].textContent = '';
    controls.results.querySelector('.sys-copy-fallback')?.remove();
    const label = data.ok ? 'Run complete' : 'Result';
    notify(label + (data.status ? ' · ' + data.status : ''), !data.ok);
  }

  function terminate() {
    if (instance) instance.terminate();
    instance = null;
    busy(false);
  }

  function ensureWorker() {
    if (instance) return instance;
    const worker = new Worker(new URL(document.documentElement.lang === 'en' ? '../runtime/scenarios/worker.mjs' : '../src/scenarios/worker.mjs', import.meta.url), {type:'module'});
    instance = worker;
    worker.onmessage = ({data}) => {
      if (instance !== worker || !pending) return;
      if (data?.type === 'result') {
        busy(false);
        showResult(data.result);
      } else if (data?.type === 'error') {
        busy(false);
        notify('Experiment error · ' + data.message, true);
      }
    };
    worker.onerror = event => {
      if (instance !== worker) return;
      terminate();
      notify('The runner could not complete this experiment.' + (event.message || 'Check the connection and run again.'), true);
    };
    worker.onmessageerror = () => {
      if (instance !== worker) return;
      terminate();
      notify('The browser could not read the result. Run again.', true);
    };
    return worker;
  }

  form.addEventListener('input', () => {
    form.elements.namedItem('message').setCustomValidity('');
    if (result) notify('Inputs changed. The previous trace remains below. Run again to recalculate.');
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (pending) return;
    const input = readRun(form, mode);
    if (!input) return;
    controls.results.hidden = true;
    result = null;
    lastInput = input;
    busy(true);
    notify('Running…');
    try {
      ensureWorker().postMessage(input);
    } catch (error) {
      terminate();
      notify('Could not start runner · ' + error.message, true);
    }
  });
  busy(false);
  controls.stop.addEventListener('click', () => {
    terminate();
    notify('Stopped. Change inputs and run again.');
    runButton.focus();
  });

  controls.back.addEventListener('click', () => showPosition(position - 1));
  controls.next.addEventListener('click', () => showPosition(position + 1));
  controls.parent.addEventListener('click', () => {
    const parent = events[position]?.parent;
    const index = parent == null ? undefined : indexById.get(String(parent));
    if (index !== undefined) showPosition(index);
  });
  controls.jump.addEventListener('change', () => {
    const value = controls.jump.valueAsNumber;
    if (!Number.isInteger(value) || value < 1 || value > events.length) {
      controls.jump.reportValidity();
      controls.jump.value = String(position + 1);
      return;
    }
    showPosition(value - 1);
  });

  controls.pcap.addEventListener('click', () => {
    const bytes = pcapBytes(result?.pcap);
    if (!bytes?.length) return;
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([bytes], {type:'application/vnd.tcpdump.pcap'}));
    link.href = url;
    link.download = 'computer-systems-' + lastInput.mode + '.pcap';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  controls.copy.addEventListener('click', async () => {
    const bytes = pcapBytes(result?.pcap);
    if (!bytes?.length) return;
    const current = result;
    let raw = '';
    for (let i = 0; i < bytes.length; i += 8192) {
      raw += String.fromCharCode(...bytes.subarray(i, i + 8192));
    }
    const encoded = btoa(raw);
    try {
      await navigator.clipboard.writeText(encoded);
      if (result === current) controls['copy-status'].textContent = 'Copied the Base64 capture.';
    } catch {
      if (result !== current) return;
      let field = controls.results.querySelector('.sys-copy-fallback');
      if (!field) {
        field = document.createElement('textarea');
        field.className = 'sys-copy-fallback';
        field.readOnly = true;
        field.setAttribute('aria-label', 'Capture as Base64');
        controls.results.append(field);
      }
      field.value = encoded;
      field.focus();
      field.select();
      controls['copy-status'].textContent = 'Clipboard access unavailable. The encoded capture is selected for copying.';
    }
  });
}

if (typeof document !== 'undefined') {
  document.querySelectorAll('[data-system-lab]').forEach(mountSystemLab);
}
