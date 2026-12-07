// All fields and results for this lesson stay in the current browser.
export function serialFrame(message, baud) {
  if (!/^[\x20-\x7e]{1,256}$/.test(message)) throw Error('请输入 1 至 256 个可打印 ASCII 字符。');
  if (!Number.isFinite(baud) || baud <= 0) throw Error('速率需要大于零。');
  const value = message.charCodeAt(0);
  const bits = Array.from({length:8}, (_, bit) => (value >> bit) & 1);
  const count = message.length * 10;
  return {bits, count, seconds:count / baud};
}

function setupUart(form) {
  const field = form.querySelector('[data-uart-input]');
  const rate = form.querySelector('[data-uart-rate]');
  const result = form.querySelector('[data-uart-time]');
  const count = form.querySelector('[data-uart-count]');
  const bits = form.querySelector('[data-uart-bits]');
  const error = form.querySelector('[data-uart-error]');
  function update() {
    try {
      const frame = serialFrame(field.value, Number(rate.value));
      field.removeAttribute('aria-invalid');
      bits.textContent = '0 | ' + frame.bits.join(' ') + ' | 1';
      count.textContent = frame.count + ' 位';
      result.textContent = frame.seconds < 0.001
        ? (frame.seconds * 1e6).toFixed(3) + ' µs' : (frame.seconds * 1e3).toFixed(4) + ' ms';
      error.textContent = '';
    } catch (reason) {
      field.setAttribute('aria-invalid','true');
      bits.textContent = count.textContent = result.textContent = '—';
      error.textContent = reason.message;
    }
  }
  field.addEventListener('input', update);
  rate.addEventListener('change', update);
  update();
}

function setupCopy(button) {
  const enclosing = button.closest('.jb-input-main, .jb-code-example');
  const code = enclosing?.querySelector('pre code');
  if (!code) return;
  button.hidden = false;
  let timer;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = '已复制';
    } catch {
      // Local reading and older browsers may block Clipboard. Leave the text selected.
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = '已选中，请复制';
    }
    timer = setTimeout(() => { button.textContent = '复制'; }, 2200);
  });
}

if (typeof document !== 'undefined') {
  document.querySelectorAll('[data-jb-uart]').forEach(setupUart);
  document.querySelectorAll('[data-jb-copy]').forEach(setupCopy);
}
