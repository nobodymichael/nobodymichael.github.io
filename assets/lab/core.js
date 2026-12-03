/* Wspólne operacje. Bez przesyłania plików do sieci. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const bytes = n => (n/1024).toLocaleString('pl-PL',{maximumFractionDigits:2})+' KiB';
  const fmt = (n,d=2) => Number.isFinite(n) ? n.toLocaleString('pl-PL',{maximumFractionDigits:d}) : '—';
  function status(message,error=false){const e=$('status');if(e){e.textContent=message;e.classList.toggle('error',error);}}
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
  function file(id,max=50*1024*1024){const f=$(id).files[0];if(!f)throw Error('Wybierz plik.');if(f.size>max)throw Error('Plik jest zbyt duży (limit '+bytes(max)+').');return f;}
  function value(id,min=0,max=Infinity){const e=$(id);const n=Number(e.value);if(!e.value.trim()||!Number.isFinite(n)||n<min||n>max)throw Error('Sprawdź pole: '+(e.labels?.[0]?.textContent.trim()||id));return n;}
  function run(button,fn){button.addEventListener('click',async()=>{button.disabled=true;try{status('Przetwarzanie…');await fn();}catch(e){status(e.message||'Operacja nie powiodła się.',true);}finally{button.disabled=false;}});}
  function stats(node,items){node.replaceChildren(...items.map(([label,val])=>{const el=document.createElement('div');el.className='stat';const s=document.createElement('small');s.textContent=label;const b=document.createElement('strong');b.textContent=val;el.append(s,b);return el;}));}
  const hex=buffer=>Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,'0')).join('');
  window.Lab=Object.freeze({$,bytes,fmt,status,download,file,value,run,stats,hex});
})();