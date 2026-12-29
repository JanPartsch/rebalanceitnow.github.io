// Loaded in the head without "defer" so that the page never flashes in the wrong theme.
(function (global) {
  'use strict';

  const STORAGE_KEY = 'rebalanceit.theme';
  const BAR_COLORS = { light: '#ffffff', dark: '#141c26' };
  const system = global.matchMedia('(prefers-color-scheme: dark)');
  const listeners = [];
  let chosen = null;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored in BAR_COLORS) chosen = stored;
  } catch (error) {
    // Storage can be unavailable in private mode; the system setting is used instead.
  }

  function get() {
    return chosen || (system.matches ? 'dark' : 'light');
  }

  function apply() {
    document.documentElement.dataset.theme = get();
    document.querySelector('meta[name="theme-color"]').setAttribute('content', BAR_COLORS[get()]);
    listeners.forEach((listener) => listener());
  }

  function set(theme) {
    chosen = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      // The choice then only applies until the page is closed.
    }
    apply();
  }

  system.addEventListener('change', apply);
  apply();

  global.Theme = { get, set, onChange: (listener) => listeners.push(listener) };
})(window);
