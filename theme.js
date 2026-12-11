(() => {
  const storageKey = 'appearance';
  const root = document.documentElement;

  function apply(value) {
    if (value === 'light' || value === 'dark') {
      root.dataset.theme = value;
    } else {
      delete root.dataset.theme;
    }
  }

  // Restore the choice before the stylesheet paints the page.
  try {
    apply(localStorage.getItem(storageKey));
  } catch {
    // Storage can be unavailable in a restricted browsing session.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.getElementById('appearance');
    picker.value = root.dataset.theme || 'system';
    picker.hidden = false;
    picker.addEventListener('change', () => {
      apply(picker.value);
      try {
        if (picker.value === 'system') {
          localStorage.removeItem(storageKey);
        } else {
          localStorage.setItem(storageKey, picker.value);
        }
      } catch {
        // The choice still applies to this page.
      }
    });

    window.addEventListener('storage', event => {
      if (event.key === storageKey || event.key === null) {
        apply(event.newValue);
        picker.value = root.dataset.theme || 'system';
      }
    });
  });
})();
