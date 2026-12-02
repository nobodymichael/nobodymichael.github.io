/* Podświetlenie kart pod kursorem. Tylko precyzyjny wskaźnik i brak ograniczenia ruchu. */
(() => {
  'use strict';
  const media = matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)');
  const colors = {
    pulse: '#FFC247', qrgen: '#FF405B', lebercut: '#168AFF',
    exif: '#21E6A2', 'label-studio': '#FFE02E', grafik: '#FFAD42'
  };
  const selector = [
    '.core-tool',
    'body[data-app=pulse] #pulse-dashboard :is(.asset,.panel)',
    'body[data-app=qrgen] :is(.format-tile,.panel)',
    'body[data-app=exif] :is(.drop,.panel)',
    'body[data-app=label-studio] .ls-card',
    'body[data-app=lebercut] .panel',
    'body[data-app=grafik] .controls'
  ].join(',');
  let active = null;
  let raf = 0;
  let pending = null;

  // Zostawiamy oryginalne tło elementu i usuwamy wyłącznie warstwę światła.
  function clear() {
    active?.classList.remove('nb-lit');
    active = null;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    pending = null;
  }

  function paint() {
    raf = 0;
    if (!pending || !media.matches) return clear();
    const { target, x, y } = pending;
    if (!target.isConnected) return clear();

    if (active !== target) {
      active?.classList.remove('nb-lit');
      active = target;
      const style = getComputedStyle(target);
      const app = target.matches('.core-tool')
        ? (target.getAttribute('href') || '').split('/').filter(Boolean)[0]
        : document.body.dataset.app;
      const coin = target.matches('.asset') ? style.getPropertyValue('--coin').trim() : '';
      target.style.setProperty('--nb-light-color', coin && CSS.supports('color', coin) ? coin : colors[app] || '#aaa');
      target.style.setProperty('--nb-light-original', style.backgroundImage === 'none'
        ? 'linear-gradient(transparent,transparent)' : style.backgroundImage);
      target.style.setProperty('--nb-light-strength',
        target.matches('.core-tool,.asset,.format-tile,.drop,.pulse-lunar-tile') ? '30%' : '24%');
      target.classList.add('nb-lit');
    }

    const rect = target.getBoundingClientRect();
    target.style.setProperty('--nb-light-x', (x - rect.left) + 'px');
    target.style.setProperty('--nb-light-y', (y - rect.top) + 'px');
  }

  // Jedno malowanie na klatkę zamiast przeliczania przy każdym zdarzeniu myszy.
  document.addEventListener('pointermove', event => {
    if (!media.matches || event.pointerType !== 'mouse' || event.buttons ||
        !(event.target instanceof Element)) return clear();
    const target = event.target.closest(selector);
    if (!target || target.closest('[inert],dialog') || target.matches(':disabled')) return clear();
    pending = { target, x: event.clientX, y: event.clientY };
    if (!raf) raf = requestAnimationFrame(paint);
  }, { passive: true });
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) clear(); });
  for (const event of ['pointerdown', 'pointercancel', 'visibilitychange']) {
    document.addEventListener(event, clear);
  }
  window.addEventListener('scroll', clear, { capture: true, passive: true });
  window.addEventListener('resize', clear);
  window.addEventListener('blur', clear);
  media.addEventListener('change', clear);
})();
