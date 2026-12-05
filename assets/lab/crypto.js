(()=>{'use strict';
// Dokładna arytmetyka jednostek, bez utraty precyzji przez Number.
function btcToSats(value){const v=value.trim().replace(',','.');if(!/^\d{1,20}(?:\.\d{0,8})?$/.test(v))throw Error('Podaj nieujemne BTC, maksymalnie 8 miejsc po przecinku.');const [whole,frac='']=v.split('.');return BigInt(whole)*100000000n+BigInt(frac.padEnd(8,'0'));}
function satsToBtc(value){const n=BigInt(value);if(n<0n)throw Error('Wartość nie może być ujemna.');return String(n/100000000n)+'.'+String(n%100000000n).padStart(8,'0');}
function parseSats(v){if(!/^\d{1,28}$/.test(v.trim()))throw Error('Podaj pełną, nieujemną liczbę satoshi.');return BigInt(v.trim());}
function estimateFee(size,rate){const v=size.trim(),r=rate.trim().replace(',','.');if(!/^\d{1,9}$/.test(v)||BigInt(v)===0n||!/^\d{1,9}(?:\.\d{1,6})?$/.test(r))throw Error('Podaj dodatni całkowity rozmiar i nieujemną stawkę (maks. 6 miejsc po przecinku).');const [w,f='']=r.split('.');const scaled=BigInt(w)*1000000n+BigInt(f.padEnd(6,'0'));return (BigInt(v)*scaled+999999n)/1000000n;}
function parseRolls(v){if(!/^[1-6\s]*$/.test(v))throw Error('Dozwolone są wyłącznie cyfry 1–6 i białe znaki.');return v.replace(/\s/g,'');}
function demoRolls(n){const values=[];const bytes=new Uint8Array(32);while(values.length<n){crypto.getRandomValues(bytes);for(const b of bytes){if(b<252){values.push(b%6+1);if(values.length===n)break;}}}return values.join(' ');}

const $=id=>document.getElementById(id),status=msg=>{$('status').textContent=msg;};
const kind=document.body.dataset.tool;
if(kind==='dice'){
 const rolls=$('rolls'),fmt=n=>n.toLocaleString('pl-PL',{minimumFractionDigits:2,maximumFractionDigits:2});
 function update(){try{const n=parseRolls(rolls.value).length,b=n*Math.log2(6);$('bits').textContent=fmt(b)+' bitów';$('count').textContent=n+' rzutów';$('meter').style.width=Math.min(100,b/256*100)+'%';$('targets').textContent='Do teoretycznych 128 bitów: '+Math.max(0,Math.ceil(128/Math.log2(6))-n)+' rzutów; do 256 bitów: '+Math.max(0,Math.ceil(256/Math.log2(6))-n)+' rzutów.';status('');}catch(e){$('bits').textContent='—';$('count').textContent='Nieprawidłowy zapis';$('meter').style.width='0';$('targets').textContent='';status(e.message);}}
 function append(v){const next=(rolls.value.trim()+' '+v).trim();if(next.length>4096){status('Osiągnięto limit pola.');return;}rolls.value=next;update();}
 rolls.addEventListener('input',update);document.querySelectorAll('[data-roll]').forEach(b=>b.onclick=()=>append(b.dataset.roll));$('random').onclick=()=>{try{append(demoRolls(10))}catch{status('Losowanie przeglądarki niedostępne.')}};$('clear').onclick=()=>{rolls.value='';update()};update();
}else if(kind==='sats'){
 const btc=$('btc'),sat=$('sats');
 function fromBtc(){try{sat.value=String(btcToSats(btc.value));status('');}catch(e){sat.value='';status(e.message)}}
 function fromSat(){try{btc.value=satsToBtc(parseSats(sat.value));status('');}catch(e){btc.value='';status(e.message)}}
 btc.addEventListener('input',fromBtc);sat.addEventListener('input',fromSat);
 async function copy(el){if(!el.value||$('status').textContent.startsWith('Podaj'))return;try{await navigator.clipboard.writeText(el.value);status('Skopiowano.')}catch{status('Nie udało się skopiować. Zaznacz wartość ręcznie.')}}
 $('copy-btc').onclick=()=>copy(btc);$('copy-sats').onclick=()=>copy(sat);fromBtc();
}else if(kind==='fee'){
 function update(){try{const n=estimateFee($('size').value,$('rate').value);$('fee-sat').textContent=n.toLocaleString('pl-PL')+' sat';$('fee-btc').textContent=satsToBtc(n)+' BTC';status('')}catch(e){$('fee-sat').textContent='—';$('fee-btc').textContent='—';status(e.message)}}
 $('size').addEventListener('input',update);$('rate').addEventListener('input',update);update();
}
})();