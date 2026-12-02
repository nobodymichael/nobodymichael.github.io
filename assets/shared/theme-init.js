/* Wspólny start motywu. Skrypt synchroniczny w <head>: klasy muszą być ustawione przed pierwszym renderowaniem. */
(() => {
  const params = new URLSearchParams(location.search);
  if (params.get('liquid') !== '1') return;
  document.documentElement.classList.add('nb-liquid');
  if (params.get('embed') === '1') {
    document.documentElement.classList.add('nb-liquid-embed');
  }
})();
