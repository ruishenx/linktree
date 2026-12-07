const root = document.documentElement;
const themeButton = document.querySelector('[data-toggle-theme]');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const syncTheme = () => themeButton?.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
syncTheme();
themeButton?.addEventListener('click', () => {
  const value = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = value;
  try { localStorage.setItem('starlight-theme', value); } catch {}
  syncTheme();
});
systemTheme.addEventListener('change', event => {
  try { if (localStorage.getItem('starlight-theme')) return; } catch {}
  root.dataset.theme = event.matches ? 'dark' : 'light';
  syncTheme();
});
const drawer = document.querySelector('#book-drawer');
const toggle = document.querySelector('[data-open-drawer]');
toggle?.addEventListener('click', () => {
  drawer.showModal(); toggle.setAttribute('aria-expanded','true');
});
drawer?.addEventListener('close', () => toggle.setAttribute('aria-expanded','false'));
drawer?.querySelector('[data-close-drawer]')?.addEventListener('click',()=>drawer.close());
drawer?.addEventListener('click', e => {
  const r = drawer.getBoundingClientRect();
  if (e.target === drawer && (e.clientX>r.right || e.clientX<r.left || e.clientY>r.bottom)) drawer.close();
});
const menu = document.querySelector('.file-menu');
menu?.querySelector('[data-print-page]')?.addEventListener('click', () => {menu.open=false; window.print();});
if (menu) {
  document.addEventListener('pointerdown', e=>{if (!menu.contains(e.target)) menu.open=false;});
  menu.addEventListener('keydown', e=>{if (e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus();}});
}
const languageSwitch = document.querySelector('[data-language-switch]');
if (languageSwitch) {
  const original = languageSwitch.href;
  const syncFragment = () => {
    const url = new URL(original);
    try {
      const current = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (current) url.hash = current.dataset.peerAnchor || current.id;
    } catch {}
    languageSwitch.href = url.href;
  };
  syncFragment();
  window.addEventListener('hashchange', syncFragment);
}
