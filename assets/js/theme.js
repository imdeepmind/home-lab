/**
 * Home Lab - Theme Manager
 */
window.HomeLabTheme = (() => {
  'use strict';

  const STORAGE_KEY = window.HomeLabConfig?.STORAGE_KEYS?.THEME || 'theme';

  function isDark() {
    return localStorage.getItem(STORAGE_KEY) === 'dark';
  }

  function applyTheme(dark) {
    if (dark) {
      document.body.classList.add('dark-mode');
      document.body.classList.remove('light-mode');
    } else {
      document.body.classList.add('light-mode');
      document.body.classList.remove('dark-mode');
    }
    localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
  }

  function initTheme() {
    applyTheme(isDark());
  }

  function setTheme(dark) {
    applyTheme(Boolean(dark));
  }

  function toggleTheme() {
    const nextDark = !isDark();
    applyTheme(nextDark);
    return nextDark;
  }

  return {
    isDark,
    initTheme,
    setTheme,
    toggleTheme,
  };
})();
