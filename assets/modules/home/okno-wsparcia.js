/* CLASSIC — strona główna, wskaźniki i wsparcie projektu.
 * Moduł: okno-wsparcia. Logika przeniesiona z HTML bez zmiany działania.
 * Kolejność ładowania jest określona w index.html; nie zmieniaj identyfikatorów DOM bez aktualizacji modułu.
 */
(()=>{const d=document.getElementById('support'),b=document.getElementById('donate-open');b.addEventListener('click',()=>{if(!d.open)d.showModal()});d.querySelector('.support-close').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});d.addEventListener('close',()=>b.focus())})();
