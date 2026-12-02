/* LABEL STUDIO — formularz, kolejka etykiet i podgląd A4. */
window.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const workspace = $('label-module');
  const panels = [...workspace.querySelectorAll('.ls-card')];
  const print = $('label-print');
  const flow = NobodyFlow.create(workspace, 'ghost');
  const { caption, back, next, desktop } = flow;
  let stage = 0;

  function show(n) {
    stage = n;
    if (flow.layout()) {
      panels.forEach(panel => panel.hidden = false);
      return;
    }
    panels.forEach((panel, i) => panel.hidden = i !== n);
    caption.textContent = ['1 / 3 · Etykieta', '2 / 3 · Kolejka', '3 / 3 · Wydruk'][n];
    back.hidden = n === 0;
    back.textContent = n === 1 ? 'Dodaj kolejną' : 'Kolejka';
    next.hidden = n === 2;
    next.textContent = n === 0 ? 'Zobacz kolejkę' : 'Podgląd A4';
    next.className = n === 0 ? 'ghost' : 'button';
    next.disabled = n < 2 && print.disabled;
    NobodyFlow.enter(panels[n]);
  }
  desktop.addEventListener('change', () => show(stage));
  back.onclick = () => show(stage - 1);
  next.onclick = () => show(stage + 1);

  // Przejście do kolejki tylko wtedy, gdy generator zaakceptował etykietę.
  $('label-form').addEventListener('submit', () => {
    if (!print.disabled && /etykiet w kolejce/.test($('label-status').textContent)) show(1);
  });
  new MutationObserver(() => {
    if (stage < 2) next.disabled = print.disabled;
  }).observe(print, { attributes: true, attributeFilter: ['disabled'] });
  show(0);
});
