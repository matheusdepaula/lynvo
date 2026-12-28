// Apply the theme before the stylesheet paints. Storage is optional.
(() => {
  let theme;
  try { theme = localStorage.getItem('lynvo-theme'); } catch {}
  document.documentElement.dataset.theme = ['light', 'dark'].includes(theme)
    ? theme : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.classList.add('js');
})();
