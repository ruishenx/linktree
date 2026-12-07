const home = document.querySelector('.jb-home');
if (home) {
  const tabs = [...home.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  function select(index, focus = false) {
    for (const [i, tab] of tabs.entries()) {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    }
    if (focus) tabs[index].focus();
  }
  if (tabs.length && panels.every(Boolean)) {
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', event => {
        let next = i;
        switch (event.key) {
          case 'ArrowRight': next = (i + 1) % tabs.length; break;
          case 'ArrowLeft': next = (i + tabs.length - 1) % tabs.length; break;
          case 'Home': next = 0; break;
          case 'End': next = tabs.length - 1; break;
          default: return;
        }
        event.preventDefault();
        select(next, true);
      });
    });
    function revealHashPanel() {
      const index = panels.findIndex(panel => '#' + panel.id === location.hash);
      if (index >= 0) select(index);
    }
    revealHashPanel();
    window.addEventListener('hashchange', revealHashPanel);
  }

  const copy = home.querySelector('[data-jb-copy]');
  const code = home.querySelector('.jb-code pre code');
  if (copy && code) {
    let feedbackTimer;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        copy.textContent = 'Copied';
      } catch {
        const selection = window.getSelection();
        if (!selection) return;
        selection.selectAllChildren(code);
        copy.textContent = 'Selected';
      }
      copy.dataset.shown = '';
      window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => {
        copy.textContent = 'Copy';
        delete copy.dataset.shown;
      }, 2000);
    });
  }
}
