/* CLASSIC — strona główna, wskaźniki i wsparcie projektu.
 * Moduł: terminal. Logika przeniesiona z HTML bez zmiany działania.
 * Kolejność ładowania jest określona w index.html; nie zmieniaj identyfikatorów DOM bez aktualizacji modułu.
 */
const d=document.getElementById('console');document.getElementById('console-open').onclick=()=>d.showModal();document.getElementById('console-close').onclick=()=>d.close();document.getElementById('command-form').onsubmit=e=>{e.preventDefault();const command=document.getElementById('command').value.trim().toLowerCase();if(command==='grafik')location.assign('/tools/grafik/');else if(command==='spell'||command==='pisownia')location.assign('https://www.euroalphabet.eu/sprawdzanie-pisowni/');else document.getElementById('command-status').textContent='Nieznane polecenie.'};
