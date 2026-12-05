// NØBODY — lokalne narzędzia. Obliczenia oddzielone od obsługi formularzy.


function strip(input){const match=input.match(/^([^?#]*)(?:\?([^#]*))?(#.*)?$/s);if(!match)throw Error("Niepoprawny adres.");const names=[],known=new Set(["fbclid","gclid","msclkid","dclid","ttclid","twclid","igshid","mc_cid","mc_eid"]);const kept=(match[2]??"").split("&").filter(part=>{let key;try{key=decodeURIComponent(part.split("=")[0].replace(/\+/g," ")).toLowerCase();}catch{return true;}if(key.startsWith("utm_")||known.has(key)){names.push(key);return false;}return true;});return{url:names.length?match[1]+(kept.join("&")?"?"+kept.join("&"):"")+(match[3]||""):input,names};}
const $=id=>document.getElementById(id);


function status(t="",error=false){$("status").textContent=t;$("status").classList.toggle("error",error);}

function run(fn){try{status();fn();}catch(e){if($("results"))$("results").replaceChildren();status(e.message||"Nie udało się obliczyć.",true);}}

const tool=document.body.dataset.tool;
if(tool==="link"){
 $("source").addEventListener("input",()=>{$("output").value="";$("copy").disabled=true;status();});
 $("form").addEventListener("submit",e=>{e.preventDefault();$("output").value="";$("copy").disabled=true;run(()=>{const input=$("source").value.trim();const url=new URL(input);if(!/^https?:\/\//i.test(input)||!/^(http:|https:)$/.test(url.protocol)||url.username||url.password||/[\u0000-\u0020\u007f]/.test(input))throw Error("Podaj pełny adres HTTP lub HTTPS bez danych logowania i spacji.");const r=strip(input);$("output").value=r.url;$("copy").disabled=false;status(r.names.length?"Usunięto "+r.names.length+" parametrów: "+r.names.join(", "):"Nie znaleziono obsługiwanych parametrów śledzących.");});});
 $("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("output").value);status("Skopiowano adres.");}catch{$("output").focus();$("output").select();status("Zaznaczono adres — skopiuj go ręcznie.");}});
}
