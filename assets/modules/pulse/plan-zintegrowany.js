
'use strict';
(()=>{
// Osobna baza planu — nie zmienia portfela i nie wykonuje transakcji.
const KEY='nobody-pulse-plan-v1', currencies=['PLN','USDC','EUR','USD'],accounts=['Bybit EU','XTB','Inne'], statuses={planned:'Planowane',open:'Oczekujące',filled:'Kupione',cancelled:'Anulowane'};
const root=document.getElementById('pl-root'),$=id=>document.getElementById('pl-'+id),blank=()=>({format:'pulse-plan',version:1,budgets:{},entries:[]}),validNumber=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0,positive=n=>validNumber(n)&&n>0, str=(s,max)=>typeof s==='string'&&s.length<=max;
const key=(a,c)=>a+' / '+c, keys=accounts.flatMap(a=>currencies.map(c=>key(a,c)));
const fmt=(n,d=2)=>new Intl.NumberFormat('pl-PL',{minimumFractionDigits:0,maximumFractionDigits:d}).format(n);
function validate(x){
 if(!x||x.format!=='pulse-plan'||x.version!==1||!Array.isArray(x.entries)||x.entries.length>5000||!x.budgets||typeof x.budgets!=='object'||Array.isArray(x.budgets))throw Error('Nieobsługiwany format pliku PULSE.');
 const budgets={};for(const [k,v] of Object.entries(x.budgets)){if(!keys.includes(k)||!validNumber(v))throw Error('Niepoprawny budżet.');budgets[k]=v}
 const ids=new Set(),entries=x.entries.map(r=>{
 if(!r||!str(r.id,100)||!r.id||ids.has(r.id)||!str(r.asset,100)||!r.asset.trim()||!accounts.includes(r.account)||!currencies.includes(r.currency)||!currencies.includes(r.quote)||!positive(r.amount)||!Object.hasOwn(statuses,r.status)||!(r.price===null||positive(r.price))||!(r.qty===null||positive(r.qty))||!str(r.note,300)||!str(r.date,10)||(r.date&&!/^\d{4}-\d{2}-\d{2}$/.test(r.date))||typeof r.delta!=='boolean')throw Error('Niepoprawny lub powtarzający się wpis.');
 ids.add(r.id);return {id:r.id,asset:r.asset,account:r.account,currency:r.currency,quote:r.quote,amount:r.amount,price:r.price,qty:r.qty,status:r.status,date:r.date,note:r.note,delta:r.status==='filled'&&r.delta};
 });return {format:'pulse-plan',version:1,budgets,entries};
}
let state=blank(),editing=null,pending=null,view='filled';
function tell(s){$('notice').textContent=s}
try{const raw=localStorage.getItem(KEY);if(raw)state=validate(JSON.parse(raw))}catch{tell('Nie udało się odczytać lokalnego planu. Wczytaj kopię zapasową.')}
function save(next){try{const data=validate(next);localStorage.setItem(KEY,JSON.stringify(data));state=data;render();tell('Zapisano na tym urządzeniu.');return true}catch(e){tell('Nie zapisano: '+e.message);return false}}
function el(t,s,c){const n=document.createElement(t);if(s!==undefined)n.textContent=s;if(c)n.className=c;return n}
function btn(s,f,c){const n=el('button',s,c);n.type='button';n.onclick=f;return n}
function rowCard(r,preview=false){
 const a=el('article'),row=el('div',undefined,'pl-row'),left=el('div'),right=el('div',undefined,'pl-amount');
 left.append(el('div',r.asset,'pl-asset'),el('small',r.account+' · '+statuses[r.status],'pl-status '+r.status));
 right.append(el('div',fmt(r.amount,8)+' '+r.currency));row.append(left,right);a.append(row);
 if(r.price!==null)a.append(el('div','Cena / próg: '+fmt(r.price,8)+' '+r.quote,'pl-sub'));
 if(r.qty!==null)a.append(el('div','Ilość: '+fmt(r.qty,12),'pl-sub'));
 if(r.date||r.note)a.append(el('div',[r.date,r.note].filter(Boolean).join(' · '),'pl-sub'));
 if(!preview){const actions=el('div',undefined,'pl-entry-actions');actions.append(btn('Edytuj',()=>openEdit(r)));
 if(r.status==='planned')actions.append(btn('Wystawiono',()=>openEdit(r,'open')));
 if(r.status==='open'||r.status==='planned')actions.append(btn('Zrealizowano',()=>openEdit(r,'filled')));
 if(r.status!=='cancelled'&&r.status!=='filled')actions.append(btn('Anuluj',()=>{if(confirm('Oznaczyć zlecenie jako anulowane? Zmień je też na giełdzie, jeśli istnieje.'))save({...state,entries:state.entries.map(x=>x.id===r.id?{...x,status:'cancelled'}:x)})}));
 actions.append(btn('Usuń',()=>{if(confirm('Usunąć wpis z planu?'))save({...state,entries:state.entries.filter(x=>x.id!==r.id)})},'pl-danger'));a.append(actions);
 if(r.status==='filled'){const l=el('label',undefined,'pl-delta'),c=el('input');c.type='checkbox';c.checked=r.delta;c.onchange=()=>{if(!save({...state,entries:state.entries.map(x=>x.id===r.id?{...x,delta:c.checked}:x)}))c.checked=r.delta};l.append(c,document.createTextNode('Dodane do Delta'));a.append(l)}
 }return a;
}
function render(){
 const summary=$('summary');summary.replaceChildren();
 const used=new Set(['Bybit EU / USDC','XTB / PLN',...Object.keys(state.budgets),...state.entries.map(r=>key(r.account,r.currency))]);
 for(const k of used){const [a,c]=k.split(' / '),items=state.entries.filter(r=>key(r.account,r.currency)===k),sum=s=>items.filter(r=>r.status===s).reduce((n,r)=>n+r.amount,0),open=sum('open'),planned=sum('planned'),filled=sum('filled'),b=state.budgets[k],tile=el('div',undefined,'pl-tile');
 tile.append(el('small',a+' · '+c),el('div',b===undefined?'—':fmt(b-open-filled,8)+' '+c,'pl-metric'),el('small','Wolne wg planu','pl-sub'),el('small','Otwarte: '+fmt(open,8),'pl-sub'),el('small','Planowane: '+fmt(planned,8),'pl-sub'),el('small','Kupione: '+fmt(filled,8),'pl-sub'),el('small',b===undefined?'Ustaw budżet':('Po realizacji planów: '+fmt(b-open-filled-planned,8)),'pl-sub'));summary.append(tile)}
 if(!used.size)summary.append(el('small','Ustaw budżet lub wczytaj plik.'));
 const list=$('list');list.replaceChildren();for(const [title,status] of [['Otwarte zlecenia','open'],['Planowane zakupy','planned'],['Kupione','filled'],['Anulowane','cancelled']]){const rows=state.entries.filter(r=>r.status===status);if(status==='cancelled'&&!rows.length)continue;const section=el('div',undefined,'pl-section');section.dataset.plView=status;section.hidden=status!==view;section.append(el('h3',title+' · '+rows.length));const cards=el('div',undefined,'pl-list');cards.append(...rows.map(r=>rowCard(r)));if(!rows.length)cards.append(el('small','Brak wpisów.'));section.append(cards);list.append(section)}
}
const f=$('form'),more=$('more'),entry=$('entry-panel');function chooseView(v){view=v;root.querySelectorAll('[data-pl-view-button]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.plViewButton===v)));root.querySelectorAll('[data-pl-view]').forEach(e=>e.hidden=e.dataset.plView!==v)}root.querySelectorAll('[data-pl-view-button]').forEach(b=>b.onclick=()=>chooseView(b.dataset.plViewButton));$('addEntry').onclick=()=>{reset();chooseStatus(view==='cancelled'?'open':view);entry.showModal()};const statusLabel={open:'Dodaj zlecenie',planned:'Dodaj plan',filled:'Dodaj zakup',cancelled:'Zapisz anulowanie'};
function chooseStatus(s){f.elements.status.value=s;root.querySelectorAll('[data-pl-status]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.plStatus===s)));$('submit').textContent=editing?'Zapisz zmiany':'＋ '+statusLabel[s];f.elements.price.required=s==='open';calc()}
function accountDefault(){const c=f.elements.account.value==='Bybit EU'?'USDC':'PLN';f.elements.currency.value=c;f.elements.quote.value=c;calc()}
function calc(){const a=Number(f.elements.amount.value),p=Number(f.elements.price.value);$('calc').textContent=positive(a)&&positive(p)&&f.elements.currency.value===f.elements.quote.value?'Szacowana ilość: '+fmt(a/p,12)+(f.elements.qty.value?' · ręczna ilość ma pierwszeństwo':''):'Kwota i cena w tej samej walucie → ilość obliczy się sama.'}
function reset(){editing=null;f.reset();more.open=false;$('editTitle').textContent='Dodaj wpis';$('cancelEdit').hidden=true;chooseStatus('open');accountDefault()}
function openEdit(r,override){editing=r.id;f.reset();for(const k of ['asset','account','currency','amount','price','quote','qty','status','date','note'])f.elements[k].value=r[k]??'';if(override==='filled')f.elements.date.value=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Warsaw'});$('editTitle').textContent=override==='filled'?'Potwierdź zakup — sprawdź rzeczywiste dane':'Edytuj '+r.asset;$('cancelEdit').hidden=false;more.open=override==='filled'||!!r.qty||!!r.note||r.currency!==r.quote;chooseStatus(override||r.status);if(!entry.open)entry.showModal();f.elements.asset.focus({preventScroll:true})}
root.querySelectorAll('[data-pl-status]').forEach(b=>b.onclick=()=>chooseStatus(b.dataset.plStatus));
root.querySelectorAll('[data-pl-asset]').forEach(b=>b.onclick=()=>{const name=b.dataset.plAsset;f.elements.asset.value=name;f.elements.account.value=['BTC','ETH','SOL'].includes(name)?'Bybit EU':'XTB';accountDefault();f.elements.amount.focus()});
f.elements.account.onchange=accountDefault;f.elements.currency.onchange=()=>{if(!more.open)f.elements.quote.value=f.elements.currency.value;calc()};f.addEventListener('input',calc);$('cancelEdit').onclick=()=>{entry.close();reset()};
f.onsubmit=e=>{e.preventDefault();const d=new FormData(f),s=k=>String(d.get(k)||''),n=k=>s(k)===''?null:Number(s(k)),old=state.entries.find(r=>r.id===editing);const amount=n('amount'),price=n('price'),qty=n('qty')??(positive(amount)&&positive(price)&&s('currency')===s('quote')?amount/price:null);const r={id:editing||crypto.randomUUID(),asset:s('asset').trim(),account:s('account'),currency:s('currency'),amount,price,quote:s('quote'),qty,status:s('status'),date:s('date')||(s('status')==='filled'?new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Warsaw'}):''),note:s('note').trim(),delta:old?.delta||false};if(save({...state,entries:editing?state.entries.map(x=>x.id===editing?r:x):[...state.entries,r]})){chooseView(r.status);entry.close();reset()}else alert('Nie udało się zapisać. Sprawdź dane.')};
$('budgetBtn').onclick=()=>{const root=$('budgetFields');root.replaceChildren();for(const k of [...new Set(['Bybit EU / USDC','XTB / PLN',...Object.keys(state.budgets),...state.entries.map(r=>key(r.account,r.currency)),...keys])]){const l=el('label',k),i=el('input');i.name=k;i.type='number';i.min='0';i.step='any';i.value=state.budgets[k]??'';l.append(i);root.append(l)}$('budget').showModal()};
$('budgetForm').onsubmit=e=>{e.preventDefault();const budgets={};for(const [k,v] of new FormData(e.target))if(v!=='')budgets[k]=Number(v);if(save({...state,budgets}))$('budget').close()};
$('saveFile').onclick=()=>{const b=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=el('a');a.href=u;a.download='PULSE-plan-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000)};
$('openFile').onclick=()=>$('file').click();$('file').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;try{if(file.size>5000000)throw Error('Plik jest za duży.');pending=validate(JSON.parse(await file.text()));$('previewInfo').textContent=file.name+' · '+pending.entries.length+' wpisów';$('previewRows').replaceChildren(...pending.entries.map(r=>rowCard(r,true)));$('preview').showModal()}catch(err){pending=null;tell('Nie można otworzyć pliku: '+err.message)}};
$('applyFile').onclick=()=>{if(pending&&confirm('Zastąpić bieżący plan zawartością pliku?')&&save(pending)){$('preview').close();pending=null}};

root.querySelectorAll('dialog').forEach(d=>{d.querySelectorAll('.pl-handle,[data-pl-dismiss]').forEach(b=>b.onclick=()=>d.close());let y=null;const h=d.querySelector('.pl-handle');if(!h)return;h.style.touchAction='none';h.addEventListener('pointerdown',e=>{y=e.clientY;h.setPointerCapture(e.pointerId)});h.addEventListener('pointerup',e=>{if(y!==null&&e.clientY-y>45)d.close();y=null});h.addEventListener('pointercancel',()=>y=null)});
// Stare dane są dostępne do dobrowolnego przeniesienia, nie nadpisujemy ich.
const legacyKey='nobody-pulse-portfolio-v1';let legacy=[],legacyHistory=[];try{const l=JSON.parse(localStorage.getItem(legacyKey)||'[]'),h=JSON.parse(localStorage.getItem(legacyKey+'-history')||'[]');if(Array.isArray(l))legacy=l;if(Array.isArray(h))legacyHistory=h}catch{}
if(legacy.length){$('legacy').hidden=false;$('legacySave').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({lots:legacy,history:legacyHistory},null,2)],{type:'application/json'})),a=el('a');a.href=u;a.download='PULSE-stary-portfel.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000)};$('legacyImport').onclick=()=>{if(!confirm('Przenieść stare zakupy jako wpisy Kupione (Inne / PLN)? Mogą pokrywać się z już wpisanymi transakcjami. Oryginał pozostanie zachowany.'))return;const existing=new Set(state.entries.map(r=>r.id));const entries=legacy.flatMap((r,i)=>r&&positive(r.paid)&&positive(r.qty)&&typeof r.name==='string'&&r.name.trim()?[{id:'legacy-'+i+'-'+String(r.date||'').slice(0,10),asset:r.name.slice(0,100),account:'Inne',currency:'PLN',amount:r.paid,price:r.paid/r.qty,quote:'PLN',qty:r.qty,status:'filled',date:typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)?r.date:'',note:'Przeniesiono ze starego portfela',delta:false}]:[]).filter(r=>!existing.has(r.id));if(!entries.length){tell('Brak nowych wpisów do przeniesienia.');return}save({...state,entries:[...state.entries,...entries]})}}
reset();render();
})();
