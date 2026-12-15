(() => {
  try {
    const script = document.currentScript;
    const storageKey =
      (script && script.getAttribute('data-storage-key')) || 'color-scheme';
    const stored = localStorage.getItem(storageKey);
    const scheme = stored === 'light' || stored === 'dark' ? stored : 'light dark';

    let meta = document.querySelector('meta[name="color-scheme"]');
    if (!meta && document.head) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'color-scheme');
      document.head.appendChild(meta);
    }
    if (meta) meta.setAttribute('content', scheme);

    const isDark =
      scheme === 'dark' ||
      (scheme === 'light dark' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);

    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.setAttribute('content', isDark ? '#131418' : '#f3f3f1');
    }

    const stone = localStorage.getItem('mason-stone-finish');
    if (stone === 'basalt' || stone === 'limestone') {
      document.documentElement.setAttribute('data-mason-stone', stone);
    }
  } catch {
    /* Keep default light dark scheme when storage is unavailable */
  }
})();
