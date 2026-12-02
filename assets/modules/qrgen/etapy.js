/* QRGEN — format, zawartość, podgląd, Print Studio. */
window.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const workspace = document.querySelector('.workspace');
  const generator = workspace.querySelector('.generator-panel');
  const appearance = workspace.querySelector('.appearance-panel');
  const result = workspace.querySelector('.result-panel');
  const studio = $('studio');
  const formats = generator.querySelector('.format-tiles');
  const formatTitle = generator.querySelector('h2');
  const inputTitle = generator.querySelector('.input-heading');
  const value = $('value');
  const message = $('message');
  const png = $('png');

  workspace.append(studio);
  const flow = NobodyFlow.create(workspace);
  const { caption, back, next, desktop } = flow;
  const labels = ['1 / 3 · Format', '2 / 3 · Zawartość', '3 / 3 · Podgląd', 'Projekt wydruku'];
  let stage = 0;

  // Przełączanie widoku nie resetuje kodu ani projektu wydruku.
  function show(n) {
    stage = n;
    if (flow.layout()) {
      const printing = n === 3;
      generator.parentElement.hidden = printing;
      generator.hidden = formatTitle.hidden = formats.hidden = inputTitle.hidden = value.hidden = message.hidden = appearance.hidden = false;
      result.hidden = printing;
      studio.hidden = !printing;
      return;
    }
    generator.parentElement.hidden = false;
    caption.textContent = labels[n];
    generator.hidden = n > 1;
    formatTitle.hidden = formats.hidden = n !== 0;
    inputTitle.hidden = value.hidden = message.hidden = n !== 1;
    appearance.hidden = result.hidden = n !== 2;
    studio.hidden = n !== 3;
    back.hidden = n === 0;
    back.textContent = n === 1 ? 'Format' : n === 2 ? 'Zawartość' : 'Podgląd';
    next.hidden = n >= 2;
    next.textContent = n === 0 ? 'Dalej' : 'Pokaż kod';
    next.disabled = n === 1 && png.disabled;
    NobodyFlow.enter(n < 2 ? generator : n === 2 ? result : studio);
  }
  desktop.addEventListener('change', () => {
    if (desktop.matches) appearance.open = true;
    show(stage);
  });
  if (desktop.matches) appearance.open = true;

  // Przycisk PNG odzwierciedla poprawność wygenerowanego kodu.
  formats.addEventListener('click', event => {
    if (!desktop.matches && event.target.closest('[data-format]')) show(1);
  });
  back.onclick = () => show(Math.max(0, stage - 1));
  next.onclick = () => show(stage + 1);
  new MutationObserver(() => {
    if (stage === 1) next.disabled = png.disabled;
  }).observe(png, { attributes: true, attributeFilter: ['disabled'] });
  $('open-studio').addEventListener('click', () => show(3));
  $('close-studio').addEventListener('click', () => show(2));
  show(0);
});
