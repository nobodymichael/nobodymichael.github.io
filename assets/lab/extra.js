// NØBODY — lokalne narzędzia. Obliczenia oddzielone od obsługi formularzy.
function build(l,w,n,d,z,p,c){const net=l*w*n-d;if(![l,w,n,d,z,p,c].every(Number.isFinite)||l<=0||w<=0||!Number.isInteger(n)||n<1||d<0||net<=0||z<0||p<=0||c<0)throw Error("Sprawdź dane, w tym odliczenia.");const target=net*(1+z/100),r=target/p,k=Math.round(r),boxes=Math.abs(r-k)<=Number.EPSILON*8*Math.abs(r)?k:Math.ceil(r);if(!Number.isSafeInteger(boxes)||!Number.isFinite(boxes*c))throw Error("Wynik poza zakresem.");return{net,target,boxes,bought:boxes*p,cost:boxes*c};}
function shift(a,b,p){const minutes=s=>{if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s))throw Error("Podaj poprawny czas.");const [h,m]=s.split(":").map(Number);return h*60+m;};const total=(minutes(b)-minutes(a)+1440)%1440;if(!Number.isInteger(p)||p<0||p>total)throw Error("Przerwa nie może przekraczać długości zmiany.");return{total,p,net:total-p};}
function strip(input){const match=input.match(/^([^?#]*)(?:\?([^#]*))?(#.*)?$/s);if(!match)throw Error("Niepoprawny adres.");const names=[],known=new Set(["fbclid","gclid","msclkid","dclid","ttclid","twclid","igshid","mc_cid","mc_eid"]);const kept=(match[2]??"").split("&").filter(part=>{let key;try{key=decodeURIComponent(part.split("=")[0].replace(/\+/g," ")).toLowerCase();}catch{return true;}if(key.startsWith("utm_")||known.has(key)){names.push(key);return false;}return true;});return{url:names.length?match[1]+(kept.join("&")?"?"+kept.join("&"):"")+(match[3]||""):input,names};}
const $=id=>document.getElementById(id);
const fmt=(n,d=2)=>n.toLocaleString("pl-PL",{maximumFractionDigits:d});
const duration=n=>Math.floor(n/60)+" h "+String(n%60).padStart(2,"0")+" min";
function status(t="",error=false){$("status").textContent=t;$("status").classList.toggle("error",error);}
function stats(items){$("results").replaceChildren();for(const [name,value] of items){const card=document.createElement("div"),small=document.createElement("small"),strong=document.createElement("strong");card.className="stat";small.textContent=name;strong.textContent=value;card.append(small,strong);$("results").append(card);}}
function run(fn){try{status();fn();}catch(e){if($("results"))$("results").replaceChildren();status(e.message||"Nie udało się obliczyć.",true);}}
function invalidate(){if($("results"))$("results").replaceChildren();status("Przelicz po zmianie danych.");}
const tool=document.body.dataset.tool;
if(tool==="build"){
 const calculate=()=>run(()=>{const r=build(...["l","w","n","d","z","p","c"].map(id=>$(id).valueAsNumber));stats([["Powierzchnia netto",fmt(r.net)+" m²"],["Z zapasem",fmt(r.target)+" m²"],["Opakowania",fmt(r.boxes,0)+" szt."],["Kupowana powierzchnia",fmt(r.bought)+" m²"],["Nadwyżka względem netto",fmt(r.bought-r.net)+" m²"],["Koszt",fmt(r.cost)+" zł"]]);});
 $("form").addEventListener("submit",e=>{e.preventDefault();calculate();});$("form").addEventListener("input",invalidate);calculate();
}
if(tool==="shift"){
 const rows=$("rows");
 function add(){if(rows.children.length>=62){status("Maksymalnie 62 zmiany.",true);return;}const row=document.createElement("div");row.className="shift-row fields";row.innerHTML='<label>Początek<input type="time" value="07:00" required></label><label>Koniec<input type="time" value="15:00" required></label><label>Przerwa (min)<input type="number" min="0" max="1439" step="1" value="0" required></label><button type="button" class="remove-shift">Usuń</button>';row.querySelector("button").addEventListener("click",()=>{row.remove();if(!rows.children.length)add();invalidate();});rows.append(row);}
 function calculate(){run(()=>{let total=0,p=0,net=0;for(const [i,row] of [...rows.children].entries()){const [a,b,c]=row.querySelectorAll("input");let r;try{r=shift(a.value,b.value,c.valueAsNumber);}catch(e){throw Error("Zmiana "+(i+1)+": "+e.message);}total+=r.total;p+=r.p;net+=r.net;}stats([["Liczba zmian",String(rows.children.length)],["Czas od–do",duration(total)],["Przerwy",duration(p)],["Czas po odjęciu przerw",duration(net)],["Godziny dziesiętne",fmt(net/60)+" h"]]);});}
 $("add").addEventListener("click",()=>{invalidate();add();});$("reset").addEventListener("click",()=>{rows.replaceChildren();add();calculate();});$("form").addEventListener("input",invalidate);$("form").addEventListener("submit",e=>{e.preventDefault();calculate();});add();calculate();
}
if(tool==="link"){
 $("source").addEventListener("input",()=>{$("output").value="";$("copy").disabled=true;status();});
 $("form").addEventListener("submit",e=>{e.preventDefault();$("output").value="";$("copy").disabled=true;run(()=>{const input=$("source").value.trim();const url=new URL(input);if(!/^https?:\/\//i.test(input)||!/^(http:|https:)$/.test(url.protocol)||url.username||url.password||/[\u0000-\u0020\u007f]/.test(input))throw Error("Podaj pełny adres HTTP lub HTTPS bez danych logowania i spacji.");const r=strip(input);$("output").value=r.url;$("copy").disabled=false;status(r.names.length?"Usunięto "+r.names.length+" parametrów: "+r.names.join(", "):"Nie znaleziono obsługiwanych parametrów śledzących.");});});
 $("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("output").value);status("Skopiowano adres.");}catch{$("output").focus();$("output").select();status("Zaznaczono adres — skopiuj go ręcznie.");}});
}
