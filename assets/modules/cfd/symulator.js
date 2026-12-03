// Model izolowanego depozytu. Ceny i wszystkie kwoty w USD.
function outcome(p, price) {
  const exposure = p.margin * p.leverage;
  const raw = p.side * (price / p.entry - 1) * exposure - p.fee;
  return Math.max(-p.margin, raw);
}
function stopPrice(p) {
  const ratio = 1 + p.side * (p.fee - p.margin / 2) / (p.margin * p.leverage);
  return p.entry * ratio;
}
function account(s) {
  const realized = s.history.reduce((sum,p)=>sum+p.result,0);
  const used = s.positions.reduce((sum,p)=>sum+p.margin,0);
  const floating = s.positions.reduce((sum,p)=>sum+outcome(p,p.mark),0);
  const balance = s.initial + realized;
  return {realized,used,floating,equity:balance+floating,free:Math.max(0,Math.min(balance,balance+floating)-used)};
}
(() => {
  'use strict';
  const KEY='nobody-pulse-cfd-v1', $=id=>document.getElementById(id);
  const money=n=>new Intl.NumberFormat('pl-PL',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
  const num=n=>new Intl.NumberFormat('pl-PL',{maximumFractionDigits:8}).format(n);
  const value=id=>$(id).valueAsNumber;
  const valid=n=>Number.isFinite(n)&&n>0;
  const names=Object.fromEntries([...$('asset').options].map(o=>[o.value,o.textContent]));
  const supported=['XAU','XAG','bitcoin','ethereum'];
  const leverages=[1,2,5,10,20,30];
  const fresh=(initial=10000)=>({initial,positions:[],history:[]});
  let state=fresh(), side=1, storageOK=true;
  const isPosition=p=>p&&typeof p.id==='string'&&Object.hasOwn(names,p.asset)&&[1,-1].includes(p.side)&&valid(p.entry)&&valid(p.mark)&&valid(p.margin)&&leverages.includes(p.leverage)&&Number.isFinite(p.fee)&&p.fee>=0&&p.fee<p.margin/2;
  try {
    const saved=JSON.parse(localStorage.getItem(KEY)||'null');
    if(saved&&valid(saved.initial)&&Array.isArray(saved.positions)&&Array.isArray(saved.history)&&saved.positions.every(isPosition)&&saved.history.every(p=>isPosition(p)&&Number.isFinite(p.result)))state=saved;
    $('capital').value=state.initial;
  } catch { storageOK=false; }
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true}catch{storageOK=false}$('storage').textContent=storageOK?'Dane zapisywane lokalnie w tej przeglądarce.':'Zapis niedostępny — dane znikną po opuszczeniu strony.'}
  function quote(asset){
    try{
      const q=JSON.parse(localStorage.getItem('nobody-pulse-market-v1')||'{}')[asset];
      if(!supported.includes(asset)||!q||!valid(q.price)||!valid(q.time))return null;
      const age=Math.max(0,Date.now()-q.time);
      return {price:q.price,label:(q.source||'PULSE')+' · '+new Date(q.time).toLocaleString('pl-PL')+(q.stale||age>300000?' · zapisany/starszy odczyt':'')+' · cena referencyjna, nie CFD'};
    }catch{return null}
  }
  function put(id,n,format=money,sign=false){
    const e=$(id);e.textContent=Number.isFinite(n)?format(n):'—';
    if(sign){e.classList.toggle('pos',n>0);e.classList.toggle('neg',n<0)}
  }
  function parameters(){
    return {asset:$('asset').value,side,entry:value('entry'),margin:value('margin'),leverage:Number($('leverage').value),fee:value('fee')};
  }
  function acceptable(p){return valid(p.entry)&&valid(p.margin)&&p.margin<=1e9&&leverages.includes(p.leverage)&&Number.isFinite(p.fee)&&p.fee>=0&&p.fee<p.margin/2}
  function preview(){
    const p=parameters(), target=value('target'), ok=acceptable(p);
    put('notional',valid(p.margin)?p.margin*p.leverage:NaN);
    put('threshold',ok?stopPrice(p):NaN,num);
    const result=ok&&valid(target)?outcome(p,target):NaN;
    put('scenario',result,money,true);put('roi',result/p.margin,n=>num(n*100)+'%',true);
  }
  function el(tag,txt,cls){const node=document.createElement(tag);if(txt!==undefined)node.textContent=txt;if(cls)node.className=cls;return node}
  function button(txt,fn,cls){const b=el('button',txt,cls);b.type='button';b.addEventListener('click',fn);return b}
  function settle(p,price,reason){p.mark=price;state.positions=state.positions.filter(x=>x.id!==p.id);state.history.unshift({...p,result:outcome(p,price),reason,closed:Date.now()});save();render()}
  function update(p,price){if(!valid(price))return;p.mark=price;if(outcome(p,price)<=-p.margin/2){settle(p,price,'Próg depozytu');return}save();render()}
  function render(){
    const a=account(state);
    put('equity',a.equity);put('free',a.free);put('used',a.used);put('floating',a.floating,money,true);put('realized',a.realized,money,true);put('total-pnl',a.equity-state.initial,n=>'Łączny wynik: '+money(n),true);
    $('count').textContent='· '+state.positions.length;
    const container=$('positions');container.replaceChildren();
    if(!state.positions.length)container.append(el('p','Brak otwartych pozycji.'));
    for(const p of state.positions){
      const card=el('article',undefined,'position'),head=el('header'),dir=el('span',p.side===1?'LONG':'SHORT',p.side===1?'pos':'neg');
      head.append(el('b',names[p.asset]),dir);
      const pnl=outcome(p,p.mark);
      const details=el('small','Wejście '+num(p.entry)+' · ostatnia '+num(p.mark)+' USD · 1:'+p.leverage+' · depozyt '+money(p.margin)+' · koszty '+money(p.fee));
      const label=el('label','Nowa cena (USD)'),input=el('input');input.type='number';input.min='0.00000001';input.step='any';input.value=p.mark;label.append(input);
      const note=el('small','Próg demo: '+num(stopPrice(p))+' USD');
      const status=el('small','');status.setAttribute('role','status');
      const actions=el('div',undefined,'actions');
      const read=()=>{const n=input.valueAsNumber;if(!valid(n)){status.textContent='Wpisz prawidłowy dodatni kurs.';return null}return n};
      actions.append(button('Aktualizuj',()=>{const n=read();if(n!==null)update(p,n)}),button('Cena PULSE',()=>{const q=quote(p.asset);if(!q){status.textContent='Brak zapisanego odczytu. Odśwież rynek PULSE lub wpisz kurs.';return}input.value=q.price;status.textContent=q.label+' — zatwierdź aktualizację.'}),button('Zamknij pozycję',()=>{const n=read();if(n!==null)settle(p,n,'Ręczne zamknięcie')},'close'));
      card.append(head,details,el('div',money(pnl)+' · '+num(pnl/p.margin*100)+'%', 'resultline '+(pnl>0?'pos':pnl<0?'neg':'')),label,note,actions,status);container.append(card);
    }
    const hist=$('history');hist.replaceChildren();
    if(!state.history.length)hist.append(el('p','Brak zamkniętych transakcji.'));
    for(const p of state.history){const row=el('div',undefined,'history-entry'),desc=el('div');desc.append(el('div',names[p.asset]+' · '+(p.side===1?'LONG':'SHORT')),el('small',num(p.entry)+' → '+num(p.mark)+' · '+p.reason+' · '+new Date(p.closed).toLocaleString('pl-PL')));row.append(desc,el('b',money(p.result),p.result>0?'pos':p.result<0?'neg':''));hist.append(row)}
  }
  function setSide(n){side=n;$('long').setAttribute('aria-pressed',String(n===1));$('short').setAttribute('aria-pressed',String(n===-1));preview()}
  $('long').onclick=()=>setSide(1);$('short').onclick=()=>setSide(-1);
  function assetChanged(){ $('entry').value='';$('target').value='';$('reference').disabled=!supported.includes($('asset').value);$('source').textContent='Cena ręczna. Notowania PULSE to ceny referencyjne spot, nie CFD.';preview() }
  $('asset').addEventListener('change',assetChanged);
  $('reference').onclick=()=>{const q=quote($('asset').value);if(!q){$('source').textContent='Brak zapisanego odczytu. Odśwież rynek PULSE lub wpisz kurs.';return}$('entry').value=q.price;$('source').textContent=q.label;preview()};
  $('entry').addEventListener('input',()=>{$('source').textContent='Cena ręczna.'});
  $('trade').addEventListener('input',preview);$('trade').addEventListener('change',preview);
  $('trade').addEventListener('submit',e=>{e.preventDefault();const p=parameters(),err=$('error');err.textContent='';
    if(!acceptable(p)){err.textContent='Sprawdź cenę, depozyt i koszty (poniżej 50% depozytu).';return}
    if(p.margin>account(state).free+1e-8){err.textContent='Za mało wolnego depozytu.';return}
    state.positions.push({...p,id:crypto.randomUUID?.()||String(Date.now())+Math.random(),mark:p.entry});save();render();
  });
  $('reset').onclick=()=>{const n=value('capital');if(!valid(n)||n<1||n>1e9){alert('Kapitał musi wynosić od 1 do 1 000 000 000 USD.');return}if(!confirm('Usunąć wszystkie pozycje i historię konta demo?'))return;state=fresh(n);save();render()};
  preview();render();if(!storageOK)$('storage').textContent='Nie można odczytać zapisu lokalnego.';
})();