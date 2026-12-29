// Loaded in the head without "defer" so that the page never flashes in the wrong theme.
(function (global) {
  'use strict';

  const STORAGE_KEY = 'rebalanceit.theme';
  const DEFAULT_THEME = 'dark';
  const BAR_COLORS = { light: '#ffffff', dark: '#141c26' };
  const listeners = [];
  let theme = DEFAULT_THEME;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored in BAR_COLORS) theme = stored;
  } catch (error) {
    // Storage can be unavailable in private mode; the default is used instead.
  }

  function get() {
    return theme;
  }

  function apply() {
    document.documentElement.dataset.theme = get();
    document.querySelector('meta[name="theme-color"]').setAttribute('content', BAR_COLORS[get()]);
    listeners.forEach((listener) => listener());
  }

  function set(next) {
    theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (error) {
      // The choice then only applies until the page is closed.
    }
    apply();
  }

  apply();

  global.Theme = { get, set, onChange: (listener) => listeners.push(listener) };
})(window);
