/* Nawigacja LIQUID / STUDIO.
 * Jedna instancja narzędzia na sesję. Nie przeładowujemy jej przy powrocie.
 * Adres w hash pozwala używać przycisków Wstecz/Dalej w przeglądarce.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const studio = document.body.dataset.launcher === 'studio';
  const apps=[['pulse','PULSE','/pulse/','#14291e','#ecf2e7','#d2fd39',50,9,'<path d="M4 19 9 12l5 4 7-11M4 4v16h17"/>'],['leber','LEBERCUT','/lebercut/?mode=pro','#183047','#eaf1f5','#94c7ff',86,29,'<rect x="3" y="3" width="18" height="18"/><path d="M10 3v18m0-10h11M3 16h7"/>'],['qr','QRGEN','/qrgen/','#6a2330','#fff2e8','#ffd1b6',86,71,'<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h3v3h-3zm4 4h3v3h-3z"/>'],['exif','EXIF','/exif/','#274c42','#f1f3df','#cdf5bf',50,91,'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m3 17 6-7 5 5 3-3 4 5"/><circle cx="16" cy="8" r="2"/>'],['label','LABEL','/label-studio/','#ead7a0','#3d3122','#fff8dc',14,71,'<path d="M3 5v14m4-14v14m3-14v14m4-14v14m2-14v14m5-14v14"/>'],['calc','CALC','/pulse/kalkulatory/','#493456','#fff0ff','#edc7ff',14,29,'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8m-8 5h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2"/>']];
  const titles = ['Rynek.', 'Rozkrój.', 'Kod.', 'Czyste.', 'Etykieta.', 'Kapitał.'];
  const names = ['PULSE', 'LEBERCUT', 'QRGEN', 'EXIF', 'LABEL STUDIO', 'KALKULATORY'];
  const descriptions = ['Notowania i portfel', 'Formatki i rozkrój płyt', 'Generator i wydruk', 'Prywatność zdjęć', 'EAN i wydruk A4', 'Symulacje inwestycji'];
  const foreground = ['#d2fd39', '#94c7ff', '#ffd1b6', '#cdf5bf', '#3d3122', '#edc7ff'];
  // Kolory wybranej identyfikacji wizualnej, wspólne z widokiem narzędzi.
  const palettes = ['#14291e', '#183047', '#6a2330', '#274c42', '#ead7a0', '#493456'];
  const entries = apps.map((item, index) => ({
    id: item[0], short: item[1], url: item[2], bg: palettes[index],
    ink: item[4], accent: foreground[index], title: titles[index],
    name: names[index], description: descriptions[index], icon: item[8]
  }));
  const frames = new Map();
  const host = $('app-view');
  $('app').remove();
  let active = '';
  let overlay = null;
  let revision = 0;

  // Wszystkie kafle mają tę samą strukturę; dane pochodzą z listy powyżej.
  for (const app of entries) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.id = 'tile-' + app.id;
    button.style.setProperty('--tile-bg', app.bg);
    button.style.setProperty('--tile-fg', app.accent);
    button.innerHTML = '<span class="tile-head"><span class="tile-name">' + app.name +
      '</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      app.icon + '</svg></span><span class="tile-title">' + app.title + '</span>' +
      (studio ? '<span class="tile-description">' + app.description + '</span>' : '') +
      '<span class="tile-line" aria-hidden="true"></span>';
    button.setAttribute('aria-label', 'Otwórz ' + app.name);
    button.onclick = () => { location.hash = app.id; };
    $('nodes').append(button);
  }

  function urlFor(app, embedded = false) {
    const url = new URL(app.url, location.origin);
    url.searchParams.set('liquid', '1');
    if (studio) url.searchParams.set('studio', '1');
    if (embedded) url.searchParams.set('embed', '1');
    return url;
  }

  function clearMorph() {
    overlay?.remove();
    overlay = null;
  }

  // Jedno przejście zamiast dodatkowego ekranu powitalnego.
  function morph(rect, color, reverse, done) {
    clearMorph();
    if (!rect || matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) {
      done();
      return;
    }
    const el = document.createElement('div');
    overlay = el;
    el.className = 'morph';
    el.style.cssText = 'inset:0;background:' + color;
    document.body.append(el);
    const small = {
      transform: 'translate(' + rect.left + 'px,' + rect.top + 'px) scale(' +
        rect.width / innerWidth + ',' + rect.height / innerHeight + ')',
      borderRadius: '24px'
    };
    const big = { transform: 'none', borderRadius: '0px' };
    const animation = el.animate(reverse ? [big, small] : [small, big], {
      duration: 300, easing: 'cubic-bezier(.22,.75,.22,1)', fill: 'forwards'
    });
    animation.finished.then(() => {
      if (overlay === el) { clearMorph(); done(); }
    }).catch(() => {});
  }

  function getFrame(app) {
    if (frames.has(app.id)) return frames.get(app.id);
    const frame = document.createElement('iframe');
    frame.title = app.name;
    frame.allow = 'clipboard-read; clipboard-write';
    frame.hidden = true;
    frame.dataset.ready = '0';
    frame.addEventListener('load', () => {
      frame.dataset.ready = '1';
      if (active === app.id) $('loading').hidden = true;
      // Zachowujemy nawigację wewnątrz launchera, ale nie przechwytujemy eksportu.
      try {
        frame.contentDocument?.addEventListener('click', event => {
          const link = event.target.closest?.('a[href]');
          if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey ||
              event.shiftKey || event.altKey || link.hasAttribute('download') || link.target === '_blank') return;
          const url = new URL(link.href, location.origin);
          if (url.origin !== location.origin) return;
          const path = url.pathname.replace(/index\.html$/, '').replace(/\/$/, '');
          if (!path || path === '/studio' || path === '/liquid') {
            event.preventDefault();
            location.hash = '';
            return;
          }
          const target = entries.find(item => new URL(item.url, location.origin).pathname.replace(/\/$/, '') === path);
          if (target) { event.preventDefault(); location.hash = target.id; }
        }, true);
      } catch {}
    });
    frame.src = urlFor(app, true).href;
    host.append(frame);
    frames.set(app.id, frame);
    return frame;
  }

  function showHome() {
    document.body.classList.remove('open');
    document.body.style.background = '#e1e2db';
    document.body.style.color = '#161b19';
    $('home').hidden = false;
    host.hidden = true;
    $('back').hidden = true;
    $('classic').hidden = false;
    $('direct').hidden = true;
    $('year').hidden = false;
    $('status').textContent = 'WYBIERZ NARZĘDZIE';
    $('dots').textContent = '';
    for (const frame of frames.values()) frame.hidden = true;
    if (studio) {
      $('brand-image').src = '/assets/brand/wordmark-no-r-black.svg';
      $('brand-image').alt = 'NØBODY';
      $('active-name').hidden = true;
    }
  }

  function showApp(app) {
    const frame = getFrame(app);
    document.body.classList.add('open');
    document.body.style.background = app.bg;
    document.body.style.color = app.ink;
    $('home').hidden = true;
    host.hidden = false;
    $('back').hidden = false;
    $('classic').hidden = true;
    $('direct').hidden = false;
    $('year').hidden = true;
    $('status').textContent = app.name + (studio ? ' / STUDIO' : ' / LIQUID');
    $('dots').textContent = '';
    $('direct').href = urlFor(app).href;
    for (const item of frames.values()) item.hidden = item !== frame;
    $('loading').hidden = frame.dataset.ready === '1';
    if (studio) {
      $('brand-image').src = '/assets/brand/monogram-' + (app.id === 'label' ? 'black' : 'white') + '.svg';
      $('brand-image').alt = 'NØBODY';
      $('active-name').textContent = app.name;
      $('active-name').hidden = false;
    }
  }

  function route() {
    const target = entries.find(item => item.id === location.hash.slice(1));
    const previous = entries.find(item => item.id === active);
    if (target?.id === active || (!target && !active)) return;
    const rev = ++revision;
    clearMorph();
    if (!target) {
      active = '';
      showHome();
      const tile = previous && $('tile-' + previous.id);
      morph(tile?.getBoundingClientRect(), previous?.bg || '#e1e2db', true, () => {
        if (rev === revision) tile?.focus({ preventScroll: true });
      });
      return;
    }
    const rect = !previous ? $('tile-' + target.id).getBoundingClientRect() : null;
    active = target.id;
    showApp(target);
    if (rect) morph(rect, target.bg, false, () => {});
  }

  $('back').onclick = () => { location.hash = ''; };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) location.hash = '';
  });
  window.addEventListener('hashchange', route);
  if (location.hash) route(); else showHome();
})();
