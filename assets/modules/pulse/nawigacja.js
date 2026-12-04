/* PULSE — tylko Rynek i Portfel. Analityka pozostaje częścią rynku. */
(()=>{const $=id=>document.getElementById(id),market=$('pn-market'),wallet=$('pp-toggle'),f=$('fear-label');
function sync(){const portfolio=document.body.dataset.pulseView==='portfolio';market.setAttribute('aria-pressed',String(!portfolio));wallet.setAttribute('aria-pressed',String(portfolio))}
market.onclick=()=>{if(document.body.dataset.pulseView==='portfolio')document.dispatchEvent(new Event('pulse:market'));sync();requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'auto'})))};
new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-pulse-view']});
function fearColor(){const colors={'Skrajny strach':'#ff3658','Strach':'#ff8b38','Neutralnie':'#ffd43b','Neutralny':'#ffd43b','Neutral':'#ffd43b','Chciwość':'#a1f84b','Skrajna chciwość':'#20e39a'};const color=colors[f.textContent.trim()];$('fear-value').style.color=color||'#f5f5f5';f.style.color='#a3a3a3'}
new MutationObserver(fearColor).observe(f,{childList:true,characterData:true,subtree:true});fearColor();sync();if(location.hash==='#portfel'&&document.body.dataset.pulseView!=='portfolio')wallet.click()})();
