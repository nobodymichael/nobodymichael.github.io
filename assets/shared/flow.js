/* Wspólny mechanizm etapów: QRGEN, EXIF i LABEL STUDIO.
 * Odpowiada za nawigację, układ desktop/mobile i animację panelu.
 * Walidację i zasady przechodzenia dalej definiuje każda aplikacja.
 */
(() => {
  'use strict';
  function create(root, nextClass = 'button') {
    root.classList.add('nb-flow');
    const caption = document.createElement('p');
    caption.className = 'nb-flow-caption';
    caption.setAttribute('role', 'status');
    root.prepend(caption);
    const nav = document.createElement('div');
    nav.className = 'nb-flow-nav';
    const back = document.createElement('button');
    const next = document.createElement('button');
    back.type = next.type = 'button';
    back.className = 'ghost';
    next.className = nextClass;
    nav.append(back, next);
    root.append(nav);
    const desktop = matchMedia('(min-width:1001px) and (pointer:fine)');
    function layout() {
      root.classList.toggle('nb-desktop', desktop.matches);
      root.classList.toggle('nb-flow', !desktop.matches);
      caption.hidden = nav.hidden = desktop.matches;
      return desktop.matches;
    }
    return { caption, back, next, desktop, layout };
  }
  // Zachowujemy istniejącą animację CSS, także obsługę reduced motion.
  function enter(panel) {
    panel.classList.remove('nb-enter');
    void panel.offsetWidth;
    panel.classList.add('nb-enter');
  }
  window.NobodyFlow = Object.freeze({ create, enter });
})();
