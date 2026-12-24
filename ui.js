// The query string carries preferences between offline file:// pages, too.
(() => {
  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  function read(key) {
    try { return localStorage.getItem(key) } catch { return null }
  }
  const initial = (key,valid,fallback) => [query.get(key),read(key)].find(x=>valid.includes(x)) || fallback;
  let lang = initial('lang',['zh','en'],'zh');
  let theme = initial('theme',['light','dark'],root.dataset.startTheme || 'light');
  function apply() {
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    root.dataset.theme = theme;
    const en = lang === 'en';
    document.querySelectorAll('[data-en]').forEach(node=>{
      if (!node.hasAttribute('data-zh')) node.dataset.zh = node.textContent;
      node.textContent = en ? node.dataset.en : node.dataset.zh;
    });
    const language = document.getElementById('lang-toggle');
    const light = document.getElementById('theme-toggle');
    if(language) {
      language.textContent = en ? '中' : 'EN';
      language.title = en ? 'Switch to Chinese' : '切换到英文';
      language.setAttribute('aria-label',language.title);
    }
    if(light) {
      light.title = theme === 'dark' ? (en?'Light mode':'切换到浅色模式') : (en?'Dark mode':'切换到深色模式');
      light.setAttribute('aria-label',light.title);
    }
    document.querySelectorAll('a[data-pref]').forEach(a=>{
      const url = new URL(a.href);
      url.searchParams.set('lang',lang);
      url.searchParams.set('theme',theme);
      a.setAttribute('href',a.getAttribute('href').split('?')[0]+url.search);
    });
    document.dispatchEvent(new Event('uiupdate'));
  }
  apply();
  document.addEventListener('DOMContentLoaded',()=>{
    const toolbar = document.querySelector('.tools');
    toolbar.innerHTML = `<button type="button" id="lang-toggle"></button>
      ${toolbar.hasAttribute('data-language-only')?'':`<button type="button" id="theme-toggle">
        <svg viewBox="0 0 32 32" aria-hidden="true"><defs>
          <mask id="phase"><rect width="32" height="32" fill="white"/><circle class="cut" cx="22" cy="10" r="9" fill="black"/></mask>
          <linearGradient id="sun" x2=".4" y2="1"><stop stop-color="#ffce40"/><stop offset="1" stop-color="#ff8812"/></linearGradient>
        </defs>
        <g mask="url(#phase)"><circle class="orb" cx="16" cy="16" r="10.5"/></g>
        <path class="rays" fill="none" stroke="#ff9d14" stroke-width="2.2" stroke-linecap="round" d="M16 2v3m0 22v3M2 16h3m22 0h3M6 6l2.3 2.3m15.4 15.4L26 26M6 26l2.3-2.3M23.7 8.3L26 6"/>
        <path class="stars" fill="#73d9ff" d="M21 4q0 4-4 4 4 0 4 4 0-4 4-4-4 0-4-4M26 12q0 3-3 3 3 0 3 3 0-3 3-3-3 0-3-3"/>
        </svg></button>`}`;
    apply();
    toolbar.addEventListener('click',e=>{
      const id = e.target.closest('button')?.id;
      if (id === 'lang-toggle') lang = lang === 'zh' ? 'en' : 'zh';
      else if(id === 'theme-toggle') theme = theme === 'light' ? 'dark' : 'light';
      else return;
      try {localStorage.setItem('lang',lang);localStorage.setItem('theme',theme)} catch {}
      if(query.has('lang') || query.has('theme')) {
        query.set('lang',lang); query.set('theme',theme);
        try {history.replaceState(null,'','?'+query+location.hash)} catch {}
      }
      apply();
    });
  });
})();

// 兼容仍在引用根目录旧文件名的 v3 页面。新页面直接加载各栏目的文件。
(() => {
  const oldHome = document.querySelector('link[rel="stylesheet"][href="./linktree_style.css"],link[rel="stylesheet"][href="linktree_style.css"]');
  if (oldHome) oldHome.href = './style.css';

  const base = new URL('.', document.baseURI);
  const local = /\/_animations\/(ae|cn)\/$/.test(base.pathname) ? '../'
              : /\/_films\/$/.test(base.pathname) ? './' : null;
  if (!local) return;
  const rootCSS = new URL('carousel.css', document.currentScript.src).href;
  const legacy = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
    .find(link => link.href === rootCSS);
  if (legacy) legacy.href = local + 'carousel.css';

  // 正常情况下，页面末尾的本地 carousel.js 会在首次调用前定义 gallery。
  if (typeof window.gallery === 'function') return;
  window.gallery = function loadGallery(...args) {
    const script = document.createElement('script');
    script.src = local + 'carousel.js';
    script.onload = () => {
      if (window.gallery !== loadGallery) window.gallery(...args);
    };
    document.head.append(script);
  };
})();
