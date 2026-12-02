/* EXIF — etap wyboru zdjęć i etap wyniku czyszczenia. */
window.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const workspace = document.querySelector('.workspace');
  const upload = workspace.querySelector('.upload-panel');
  const download = workspace.querySelector('.stack > .panel:not(.upload-panel)');
  const inspect = workspace.querySelector('.inspector-panel');
  const details = $('details');
  const files = $('files');
  const batchStatus = $('batch-status');
  const zip = $('zip');
  const flow = NobodyFlow.create(workspace);
  const { caption, back, next, desktop } = flow;
  back.textContent = 'Zdjęcia';
  next.textContent = 'Podgląd i pobieranie';
  let stage = 0;

  function show(n) {
    stage = n;
    if (flow.layout()) {
      upload.hidden = download.hidden = inspect.hidden = false;
      return;
    }
    upload.hidden = n !== 0;
    download.hidden = inspect.hidden = n !== 1;
    back.hidden = n === 0;
    next.hidden = n === 1;
    next.disabled = details.hidden || files.disabled;
    caption.textContent = n === 0 ? '1 / 2 · Zdjęcia' : '2 / 2 · Wynik';
    NobodyFlow.enter(n === 0 ? upload : inspect);
  }
  desktop.addEventListener('change', () => show(stage));
  back.onclick = () => show(0);
  next.onclick = () => show(1);

  // Obserwacja stanu istniejącego silnika EXIF, bez zmiany przetwarzania zdjęć.
  new MutationObserver(() => {
    next.disabled = details.hidden;
    if (stage === 1 && details.hidden) show(0);
  }).observe(details, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(() => {
    next.disabled = files.disabled || details.hidden;
  }).observe(files, { attributes: true, attributeFilter: ['disabled'] });
  new MutationObserver(() => {
    const clean = $('clean-status').textContent;
    if (stage === 0 && !files.disabled && !zip.disabled &&
        !/błędy [1-9]/.test(clean) && !/pominięto/.test(batchStatus.textContent)) show(1);
  }).observe(batchStatus, { childList: true, characterData: true, subtree: true });
  show(0);
});
