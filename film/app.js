import { GRADES, gradeLook } from './looks.mjs';
// LUT: standard RGB, czerwony zmienia się najszybciej. Wszystko działa lokalnie.
const $=id=>document.getElementById(id), clamp=x=>Math.max(0,Math.min(1,x));
const labels={
'soft-veil':'Soft Veil','film-classic':'Film Classic','cinema-teal':'Cinema Teal','mono-classic':'Mono Classic','mono-contrast':'Mono Contrast','warm-sun':'Warm Sun','cool-shade':'Cool Shade','punch':'Punch','faded-matte':'Faded Matte','airy-day':'Airy Day','vintage-70':'Vintage 70','haze-dream':'Haze Dream','leica-classic':'Leica Classic','leica-modern':'Leica Modern','leica-vivid':'Leica Vivid','leica-ccd':'Leica CCD','leica-mono':'Leica Mono','leica-mono-contrast':'Leica Mono HC','hasselblad-natural':'Hasselblad Natural','hasselblad-portrait':'Hasselblad Portrait','hasselblad-landscape':'Hasselblad Landscape','hasselblad-cream':'Hasselblad Cream','hasselblad-cool':'Hasselblad Cool','hasselblad-mono':'Hasselblad Mono','cinema-709':'Cinema 709','cinema-blue':'Cinema Blue','cinema-noir':'Cinema Noir','film-eter':'Cinema Green','film-bleach':'Bleach Bypass','film-doc':'Documentary','film-neg-hi':'Pro Negative','film-green-neg':'Green Negative','film-tungsten':'Tungsten Night','film-cream':'Cream Negative','bw-bleach':'Bleach B&W','bw-silver':'Silver Gelatin','bw-red':'Red Filter','vintage-instant':'Instant Film','vintage-gold':'Golden Film','vintage-mag':'Magazine Fade','airy-mist':'Mist','airy-cream':'Cream Highlight','style-dusk':'Blue Dusk','style-warmth':'Warm Interior','kodak-portra-400':'Kodak Portra 400','kodak-portra-160':'Kodak Portra 160','kodak-ektar-100':'Kodak Ektar 100','kodak-gold-200':'Kodak Gold 200','kodachrome-64':'Kodachrome 64','kodak-trix-400':'Kodak Tri-X 400','fuji-pro400h':'Fujifilm Pro 400H','fuji-velvia-50':'Fujifilm Velvia 50','fuji-provia-100f':'Fujifilm Provia 100F','fuji-astia-100f':'Fujifilm Astia 100F','fuji-classic-chrome':'Fujifilm Classic Chrome','fuji-acros-100':'Fujifilm Acros 100','ricoh-positive':'Ricoh GR Positive','ricoh-negative':'Ricoh GR Negative','ricoh-hi-bw':'Ricoh GR Hi-Contrast B&W','ricoh-teal':'Ricoh GR Teal','pana-l-monochrome':'Lumix L. Monochrome','pana-l-monochrome-d':'Lumix L. Monochrome D','pana-cine-d':'Lumix Cinelike D','pana-cine-v':'Lumix Cinelike V'};
const groups=id=>id.startsWith('fuji-')?'Fujifilm':id.startsWith('kodak')?'Kodak':id.startsWith('leica-')?'Leica':id.startsWith('hasselblad-')?'Hasselblad':id.startsWith('ricoh-')?'Ricoh':id.startsWith('pana-')?'Lumix':'Pozostałe';
const presets=$('preset'), quick=$('quick'), cache=new Map();
presets.add(new Option('Bez profilu','none'));
for(const group of ['Fujifilm','Kodak','Leica','Hasselblad','Ricoh','Lumix','Pozostałe']){
 const og=document.createElement('optgroup');og.label=group;
 for(const p of GRADES.filter(x=>groups(x.id)===group))og.append(new Option(labels[p.id]||p.id,p.id));presets.append(og);
}
for(const id of ['fuji-classic-chrome','fuji-provia-100f','fuji-velvia-50','fuji-acros-100','kodak-portra-400','kodak-gold-200']){
 const b=document.createElement('button');b.type='button';b.dataset.id=id;b.textContent=labels[id].replace(/^(Fujifilm|Kodak) /,'');const small=document.createElement('small');small.textContent=groups(id);b.append(small);b.addEventListener('click',()=>{presets.value=id;selectPreset()});quick.append(b);
}
presets.value='fuji-classic-chrome';
function syncQuick(){for(const b of quick.children)b.setAttribute('aria-pressed',String(b.dataset.id===presets.value))}
function status(t,error=false){$('status').textContent=t;$('status').classList.toggle('error',error)}
function parseCube(text){
 let n=0,min=[0,0,0],max=[1,1,1],data=[];
 for(const raw of text.replace(/^\uFEFF/,'').split(/\r?\n/)){
  const s=raw.split('#')[0].trim();if(!s)continue;const a=s.split(/\s+/);
  if(a[0]==='TITLE')continue;
  if(a[0]==='LUT_1D_SIZE')throw Error('Obsługiwane są LUT-y 3D.');
  if(a[0]==='LUT_3D_SIZE'){n=Number(a[1]);continue}
  if(a[0]==='DOMAIN_MIN'){min=a.slice(1).map(Number);continue}
  if(a[0]==='DOMAIN_MAX'){max=a.slice(1).map(Number);continue}
  if(a.length!==3||a.some(x=>!Number.isFinite(Number(x))))throw Error('Nieprawidłowy wiersz LUT.');
  data.push(...a.map(Number));
 }
 if(!Number.isInteger(n)||n<2||n>65||data.length!==n*n*n*3||min.length!==3||max.length!==3||min.some((x,i)=>!Number.isFinite(x)||!Number.isFinite(max[i])||max[i]<=x))throw Error('Nieprawidłowy LUT 3D (2–65).');
 return prepare({n,min,max,data:Float32Array.from(data)});
}
// Tablice współrzędnych przyspieszają interpolację trójliniową każdego piksela.
function prepare(lut){
 const {n,min,max}=lut;lut.axes=Array.from({length:3},(_,c)=>{
  const lo=new Uint16Array(256),frac=new Float32Array(256);
  for(let v=0;v<256;v++){const f=clamp((v/255-min[c])/(max[c]-min[c]))*(n-1);lo[v]=Math.min(n-2,Math.floor(f));frac[v]=f-lo[v]}
  return {lo,frac};
 });return lut;
}
async function getLut(id){
 if(id==='none')return null;if(cache.has(id))return cache.get(id);
 const p=GRADES.find(x=>x.id===id);if(!p)throw Error('Brak profilu.');
 let lut;
 if(p.measured){const response=await fetch('./'+id+'.cube');if(!response.ok)throw Error('Nie udało się odczytać profilu.');lut=parseCube(await response.text())}
 else{
  const n=33,data=new Float32Array(n*n*n*3);let i=0;
  for(let b=0;b<n;b++)for(let g=0;g<n;g++)for(let r=0;r<n;r++){
   const rgb=gradeLook(p,[r/(n-1),g/(n-1),b/(n-1)]);for(const v of rgb)data[i++]=clamp(v);
  }lut=prepare({n,min:[0,0,0],max:[1,1,1],data});
 }
 cache.set(id,lut);return lut;
}
let image=null,source=null,active=null,revision=0,frame=0,busy=false,loading=false,photoRev=0,customCount=0;
const original=$('original'),graded=$('graded'),stage=$('stage'),ctx=graded.getContext('2d',{willReadFrequently:true}),origCtx=original.getContext('2d',{willReadFrequently:true});
const inputs=['strength','grain','warmth','exposure','quality'];
function settings(){return {strength:+$('strength').value/100,grain:+$('grain').value/100,warmth:+$('warmth').value/100,exposure:+$('exposure').value/100,quality:+$('quality').value/100}}
function controls(){for(const id of inputs)$(id+'Val').value=$(id).value+(['strength','grain','quality'].includes(id)?'%':'')}
function buttons(){const disabled=!image||busy||loading;$('export').disabled=disabled;$('share').disabled=disabled||!navigator.share;$('before').disabled=!image}
function fit(w,h,maxEdge=Infinity,maxPixels=Infinity){const s=Math.min(1,maxEdge/Math.max(w,h),Math.sqrt(maxPixels/(w*h)));return [Math.max(1,Math.floor(w*s)),Math.max(1,Math.floor(h*s))]}
function paint(data,lut,opts,w,yOffset=0,scale=1){
 const {strength,grain,warmth,exposure}=opts;
 const n=lut?.n||0,d=lut?.data,a=lut?.axes, stride=n*3,plane=n*stride;
 const gain=2**(exposure*0.8),warm=warmth*13;
 for(let i=0;i<data.length;i+=4){
  const r=data[i],g=data[i+1],b=data[i+2];let rr=r,gg=g,bb=b;
  if(lut&&strength){
   const x=a[0].lo[r],y=a[1].lo[g],z=a[2].lo[b],fx=a[0].frac[r],fy=a[1].frac[g],fz=a[2].frac[b],k=x*3+y*stride+z*plane;
   const X=1-fx,Y=1-fy,Z=1-fz;
   const w0=X*Y*Z,w1=fx*Y*Z,w2=X*fy*Z,w3=fx*fy*Z,w4=X*Y*fz,w5=fx*Y*fz,w6=X*fy*fz,w7=fx*fy*fz;
   for(let c=0;c<3;c++){const j=k+c,v=(d[j]*w0+d[j+3]*w1+d[j+stride]*w2+d[j+stride+3]*w3+d[j+plane]*w4+d[j+plane+3]*w5+d[j+plane+stride]*w6+d[j+plane+stride+3]*w7)*255;if(c===0)rr=r+(v-r)*strength;else if(c===1)gg=g+(v-g)*strength;else bb=b+(v-b)*strength;}
  }
  let noise=0;if(grain){const x=Math.floor((i/4%w)*scale),y=Math.floor((Math.floor(i/4/w)+yOffset)*scale);let hash=Math.imul(x+12345,374761393)^Math.imul(y+321,668265263);hash=Math.imul(hash^(hash>>>13),1274126177);noise=((hash>>>0)/4294967295-.5)*grain*36*(.4+.6*Math.sin(Math.PI*(r+g+b)/765))}
  data[i]=rr*gain+warm+noise;data[i+1]=gg*gain+noise;data[i+2]=bb*gain-warm+noise;
 }
}
function render(){if(!source)return;const d=ctx.createImageData(source.width,source.height);d.data.set(source.data);paint(d.data,active,settings(),d.width,0,Math.max(image.naturalWidth,image.naturalHeight)/Math.max(d.width,d.height));ctx.putImageData(d,0,0)}
function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}
async function selectPreset(){
 const id=presets.value,rev=++revision;syncQuick();loading=true;buttons();
 try{const lut=await getLut(id);if(rev!==revision)return;active=lut;loading=false;buttons();schedule();if(image)status('Profil: '+(labels[id]||presets.selectedOptions[0].textContent));}
 catch(e){if(rev!==revision)return;loading=false;presets.value='none';active=null;syncQuick();buttons();schedule();status(e.message,true)}
}
function drawCompare(){const v=+$('compare').value;original.style.clipPath='inset(0 '+(100-v)+'% 0 0)';$('line').style.left=v+'%';stage.toggleAttribute('data-compare',v>0&&v<100);$('before').setAttribute('aria-pressed',String(v===100));$('before').textContent=v===100?'Pokaż efekt':'Pokaż oryginał'}
async function openPhoto(file){
 if(!file||busy)return;const rev=++photoRev;
 if(file.size>80*1024*1024){status('Plik przekracza 80 MB.',true);return}
 const url=URL.createObjectURL(file),img=new Image();status('Otwieranie zdjęcia…');
 try{
  img.src=url;await img.decode();if(rev!==photoRev)return;
  if(!img.naturalWidth||!img.naturalHeight)throw Error('Brak obrazu');
  const [w,h]=fit(img.naturalWidth,img.naturalHeight,1200);original.width=graded.width=w;original.height=graded.height=h;
  origCtx.fillStyle='#fff';origCtx.fillRect(0,0,w,h);origCtx.drawImage(img,0,0,w,h);source=origCtx.getImageData(0,0,w,h);image=img;stage.style.width=Math.min(w,1200)+'px';$('drop').hidden=true;stage.hidden=false;$('compareWrap').hidden=false;$('compare').value=0;drawCompare();
  $('dimensions').textContent=img.naturalWidth+' × '+img.naturalHeight+' px';buttons();render();status('Zdjęcie gotowe do edycji.');
 }catch(e){if(rev===photoRev)status('Nie udało się otworzyć zdjęcia. Jeżeli to HEIC, wybierz JPG lub przekonwertuj plik.',true)}finally{URL.revokeObjectURL(url)}
}
async function exportPhoto(share){
 if(!image||busy||loading)return;busy=true;buttons();
 const im=image,lut=active,opts=settings(),[w,h]=fit(im.naturalWidth,im.naturalHeight,8192,16000000);let canvas;
 try{
  status('Eksportowanie '+w+' × '+h+' px…');await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
  canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const c=canvas.getContext('2d',{willReadFrequently:true});if(!c)throw Error('Brak pamięci na obraz.');
  c.fillStyle='#fff';c.fillRect(0,0,w,h);c.drawImage(im,0,0,w,h);
  const step=Math.max(1,Math.min(256,Math.floor(1000000/w)));
  for(let y=0;y<h;y+=step){const d=c.getImageData(0,y,w,Math.min(step,h-y));paint(d.data,lut,opts,w,y,im.naturalWidth/w);c.putImageData(d,0,y);await new Promise(r=>setTimeout(r,0));}
  const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',opts.quality));if(!blob)throw Error('Nie udało się zapisać obrazu.');
  const name='FILM-'+Date.now()+'.jpg',file=new File([blob],name,{type:'image/jpeg'});
  if(share&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});status('Gotowe.');return}catch(e){if(e.name==='AbortError'){status('Anulowano udostępnianie.');return}}}
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);status('Gotowe: '+w+' × '+h+' px · JPG');
 }catch(e){status('Eksport nie powiódł się: '+e.message,true)}finally{if(canvas){canvas.width=1;canvas.height=1}busy=false;buttons()}
}
$('photo').addEventListener('change',e=>{openPhoto(e.target.files[0]);e.target.value=''});
$('drop').addEventListener('click',()=>$('photo').click());$('drop').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('photo').click()}});
for(const el of [$('drop'),stage]){el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('drag')});el.addEventListener('dragleave',()=>el.classList.remove('drag'));el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('drag');openPhoto(e.dataTransfer.files[0])})}
$('cube').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>20*1024*1024)throw Error('LUT przekracza 20 MB.');const lut=parseCube(await f.text()),id='custom-'+(++customCount);cache.set(id,lut);presets.add(new Option(f.name,id));presets.value=id;selectPreset()}catch(e){status(e.message,true)}});
presets.addEventListener('change',selectPreset);
for(const id of inputs)$(id).addEventListener('input',()=>{controls();if(id!=='quality')schedule()});
$('compare').addEventListener('input',drawCompare);$('before').addEventListener('click',()=>{$('compare').value=+$('compare').value===100?0:100;drawCompare()});
$('reset').addEventListener('click',()=>{for(const [id,val] of Object.entries({strength:100,grain:0,warmth:0,exposure:0,quality:95}))$(id).value=val;presets.value='fuji-classic-chrome';$('compare').value=0;drawCompare();controls();selectPreset()});
$('export').addEventListener('click',()=>exportPhoto(false));$('share').addEventListener('click',()=>exportPhoto(true));
controls();selectPreset();
