import './navigation.mjs';
const machine = document.querySelector('[data-machine-lab]');
if (machine) {
  const load = () => import('./lab.mjs').catch(() => {
    machine.textContent = 'Emulator resources could not load. Check the connection and refresh.';
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {observer.disconnect(); load();}
    }, {rootMargin:'150px'});
    observer.observe(machine);
  } else { load(); }
}
const byte = document.querySelector('[data-byte-lab]');
if (byte) {
  const bits = [...byte.querySelectorAll('[data-bit]')];
  const input = byte.querySelector('input');
  const terminal = byte.querySelector('[data-terminal]');
  const error = byte.querySelector('[data-error]');
  function update(value) {
    for (const btn of bits) {
      const one = Boolean(value & (1 << Number(btn.dataset.bit)));
      btn.setAttribute('aria-pressed', String(one));
      btn.querySelector('b').textContent = one ? '1' : '0';
    }
    const printable = value >= 32 && value <= 126;
    terminal.textContent = value === 32 ? '␠' : printable ? String.fromCharCode(value) : '·';
    input.value = printable ? String.fromCharCode(value) : '';
    byte.querySelector('[data-decimal]').textContent = value;
    byte.querySelector('[data-hex]').textContent = '0x'+value.toString(16).toUpperCase().padStart(2,'0');
    error.textContent = value > 127 ? 'This byte exceeds the seven-bit ASCII range.' : printable ? '' : 'This is an ASCII control character.';
    input.removeAttribute('aria-invalid');
    byte.dataset.value = value;
  }
  bits.forEach(btn => btn.addEventListener('click', () => update(Number(byte.dataset.value) ^ (1 << Number(btn.dataset.bit)))));
  input.addEventListener('input', () => {
    const code = input.value.charCodeAt(0);
    if (input.value.length === 1 && code >= 32 && code <= 126) update(code);
    else {
      input.setAttribute('aria-invalid','true');
      error.textContent = 'Enter one printable ASCII character or flip a bit below. The last valid result remains visible.';
    }
  });
}
const pageLab = document.querySelector('[data-pages]');
if (pageLab) {
  const button = pageLab.querySelector('button');
  button.addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src = button.dataset.url;
    frame.title = 'Interactive page replacement';
    frame.className = 'pages-frame';
    pageLab.replaceChildren(frame);
  });
}

// Portable Pages copies expose an HTML source view for Markdown. Download its
// original bytes on demand so opening a chapter never fetches the source file.
document.querySelectorAll('a[data-source-download]').forEach(link => {
  link.addEventListener('click', async event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    try {
      const response = await fetch(link.href);
      if (!response.ok) throw Error('Source unavailable');
      const raw = new DOMParser().parseFromString(await response.text(), 'text/html')
        .querySelector('a[data-exact-source]');
      if (!raw?.href.startsWith('data:application/octet-stream;base64,')) throw Error('Invalid source');
      const download = document.createElement('a');
      download.href = raw.href;
      download.download = link.dataset.sourceDownload;
      download.click();
    } catch { location.assign(link.href); }
  });
});
