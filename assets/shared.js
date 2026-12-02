/* Wspólny przycisk powrotu na górę strony. */
(() => {
  'use strict';
  const button = document.querySelector('.back-top');
  if (!button) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function update() {
    const top = document.scrollingElement?.scrollTop || window.scrollY || 0;
    button.classList.toggle('at-top', top < 16);
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('pageshow', update);
  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
  update();
})();
