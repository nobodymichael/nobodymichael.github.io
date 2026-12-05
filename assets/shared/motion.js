/* NØBODY MOTION — bez ingerencji w obliczenia, zapisy i natywne gesty. */
(()=>{'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');if(reduce.matches)return;
const body=document.body;
function markButtons(root){root.querySelectorAll('button:not(:disabled):not(.nb-modal-dismiss):not(#pt-close):not([type=submit]),a.core-tool').forEach(e=>{e.dataset.nbPressable=''})}
markButtons(document);
let frame=0;new MutationObserver(records=>{if(!records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('button,a.core-tool')||n.querySelector('button,a.core-tool')))))return;if(frame)return;frame=requestAnimationFrame(()=>{frame=0;markButtons(document)})}).observe(body,{childList:true,subtree:true});
if(body.classList.contains('nb-home')){
 const arrive=()=>{body.classList.remove('nb-motion-arrive');requestAnimationFrame(()=>body.classList.add('nb-motion-arrive'))};if(document.querySelector('.nb-cinema'))document.addEventListener('nb:intro-done',arrive,{once:true});else arrive();
 // Nawigacja natywna: tylko docelowa aplikacja może pokazać intro.
}
if(body.dataset.app==='pulse'){let previous=body.dataset.pulseView;new MutationObserver(()=>{const v=body.dataset.pulseView;if(v===previous)return;previous=v;body.classList.remove('nb-motion-view');requestAnimationFrame(()=>body.classList.add('nb-motion-view'))}).observe(body,{attributes:true,attributeFilter:['data-pulse-view']})}
for(const id of ['nb-mm-fear','nb-mm-ratio','fear-value','ratio']){const el=document.getElementById(id);if(!el)continue;let last=el.textContent;let timer=0;new MutationObserver(()=>{const next=el.textContent;if(next===last)return;last=next;if(next==='—'||reduce.matches)return;clearTimeout(timer);el.classList.remove('nb-value-change');requestAnimationFrame(()=>el.classList.add('nb-value-change'));timer=setTimeout(()=>el.classList.remove('nb-value-change'),420)}).observe(el,{childList:true,characterData:true,subtree:true})}
})();