(() => {
  const key = 'appearance';
  const root = document.documentElement;
  const preference = matchMedia('(prefers-color-scheme: dark)');

  function apply(value) {
    if (value === 'light' || value === 'dark') root.dataset.theme = value;
    else delete root.dataset.theme;
  }

  try { apply(localStorage.getItem(key)); } catch { /* Storage is optional. */ }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('appearance');
    const systemTheme = () => preference.matches ? 'dark' : 'light';
    const currentTheme = () => root.dataset.theme || systemTheme();

    function refresh() {
      const dark = currentTheme() === 'dark';
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    }

    button.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      // Switching back to the browser's appearance resumes automatic updates.
      apply(next === systemTheme() ? null : next);
      try {
        if (root.dataset.theme) localStorage.setItem(key, root.dataset.theme);
        else localStorage.removeItem(key);
      } catch { /* The choice still applies to this page. */ }
      refresh();
    });
    preference.addEventListener('change', refresh);
    window.addEventListener('storage', event => {
      if (event.key === key || event.key === null) {
        apply(event.newValue);
        refresh();
      }
    });
    refresh();
    button.hidden = false;
  });
})();
