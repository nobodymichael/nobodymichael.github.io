/* UNZIP — interfejs MONO, pliki tylko w pamięci. */
'use strict';
const $=id=>document.getElementById(id);
const ui={unpack:$('uz-unpack'),pack:$('uz-pack'),files:$('uz-files'),folder:$('uz-folder'),drop:$('uz-drop'),selection:$('uz-selection'),clear:$('uz-clear'),format:$('uz-format'),level:$('uz-level'),name:$('uz-name'),password:$('uz-password'),show:$('uz-show'),start:$('uz-start'),cancel:$('uz-cancel'),status:$('uz-status'),progress:$('uz-progress'),results:$('uz-results'),save:$('uz-save-folder')};
const LIMIT=100*1024*1024;let mode='unpack',selected=[],results=[],worker=null,timer=null;
function bytes(n){return n<1024?n+' B':n<1024**2?(n/1024).toFixed(1)+' KiB':(n/1024**2).toFixed(1)+' MiB';}
function status(text,error=false){ui.status.textContent=text;ui.status.classList.toggle('error',error);}
function valid(){return selected.length>0&&selected.length<=2000&&selected.reduce((s,f)=>s+f.file.size,0)<=LIMIT;}
function controls(){
  const busy=!!worker;
  for(const field of [ui.unpack,ui.pack,ui.files,ui.folder,ui.clear,ui.format,ui.level,ui.name,ui.password,ui.show])field.disabled=busy;
  ui.start.disabled=busy||!valid();ui.cancel.hidden=!busy;ui.progress.hidden=!busy;ui.clear.hidden=!selected.length;
}
function clearResults(){
  for(const f of results)URL.revokeObjectURL(f.url);
  results=[];ui.results.replaceChildren();$('uz-count').textContent='0';$('uz-size').textContent='0 B';ui.save.hidden=true;
}
function makeRow(path,size){const row=document.createElement('div'),info=document.createElement('div'),title=document.createElement('strong'),meta=document.createElement('small');row.className='uz-file';title.textContent=path;meta.textContent=bytes(size);info.append(title,meta);row.append(info);return row;}
function renderSelected(){
  ui.selection.replaceChildren();
  selected.forEach((f,i)=>{const row=makeRow(f.path,f.file.size),remove=document.createElement('button');remove.type='button';remove.textContent='Usuń';remove.onclick=()=>{if(worker)return;selected.splice(i,1);renderSelected();};row.append(remove);ui.selection.append(row);});
  controls();
  if(!selected.length)status(mode==='pack'?'Dodaj pliki.':'Wybierz archiwum.');
  else if(!valid())status('Limit to 100 MiB i 2000 plików.',true);
  else status(selected.length+' plików · '+bytes(selected.reduce((s,f)=>s+f.file.size,0)));
}
function setMode(m){
  if(worker)return;mode=m;selected=[];ui.files.value='';ui.folder.value='';ui.password.value='';clearResults();
  ui.unpack.setAttribute('aria-pressed',String(m==='unpack'));ui.pack.setAttribute('aria-pressed',String(m==='pack'));
  $('uz-heading').textContent=m==='pack'?'Nowe archiwum':'Otwórz archiwum';ui.start.textContent=m==='pack'?'Spakuj':'Rozpakuj';
  ui.files.multiple=m==='pack';if(m==='pack')ui.files.removeAttribute('accept');else ui.files.accept='.zip,.7z,.rar,.tar,.gz,.gzip,.tgz,.bz2,.tbz2,.xz,.txz,.cab,.iso,.z,.lzma';
  $('uz-folder-label').hidden=m!=='pack';$('uz-pack-fields').hidden=m!=='pack';ui.format.value='zip';updateFormat();renderSelected();
}
function updateFormat(){
  const tar=mode==='pack'&&ui.format.value==='tar';
  $('uz-password-label').hidden=tar;ui.level.disabled=tar||!!worker;
  if(tar)ui.password.value='';
  $('uz-format-note').textContent=mode==='unpack'?'ZIP, 7z, RAR, TAR, GZ, BZ2, XZ i inne formaty silnika 7-Zip. Archiwa wieloczęściowe nie są obsługiwane. W TAR.GZ może być potrzebny drugi etap rozpakowania.':tar?'TAR łączy pliki bez kompresji i bez szyfrowania.':ui.format.value==='7z'?'Opcjonalne hasło: AES-256, również szyfrowanie nazw plików.':'Opcjonalne hasło: ZIP AES-256. Nazwy plików pozostają widoczne. Niektóre systemowe rozpakowywarki nie obsługują AES.';
}
function addFiles(files){
  if(worker||!files.length)return;
  if(mode==='unpack'&&files.length!==1){status('Wybierz jedno archiwum.',true);return;}
  const incoming=Array.from(files,file=>({file,path:file.webkitRelativePath||file.name}));
  selected=mode==='unpack'?incoming:[...selected,...incoming];clearResults();renderSelected();
}
ui.unpack.onclick=()=>setMode('unpack');ui.pack.onclick=()=>setMode('pack');ui.format.onchange=updateFormat;
ui.files.onchange=()=>{addFiles(ui.files.files);ui.files.value='';};ui.folder.onchange=()=>{addFiles(ui.folder.files);ui.folder.value='';};
ui.clear.onclick=()=>{selected=[];clearResults();renderSelected();};
ui.drop.addEventListener('dragover',e=>{e.preventDefault();if(!worker)ui.drop.classList.add('drag');});
ui.drop.addEventListener('dragleave',()=>ui.drop.classList.remove('drag'));
ui.drop.addEventListener('drop',e=>{e.preventDefault();ui.drop.classList.remove('drag');addFiles(e.dataTransfer.files);});
ui.show.onclick=()=>{const show=ui.password.type==='password';ui.password.type=show?'text':'password';ui.show.textContent=show?'Ukryj':'Pokaż';ui.show.setAttribute('aria-pressed',String(show));ui.show.setAttribute('aria-label',show?'Ukryj hasło':'Pokaż hasło');};
function stop(){if(worker)worker.terminate();worker=null;clearTimeout(timer);controls();updateFormat();}
ui.cancel.onclick=()=>{stop();status('Anulowano.');};
function renderResults(files,name){
  clearResults();
  results=files.map(f=>{const blob=new Blob([f.buffer]);return {path:mode==='pack'?name+'.'+ui.format.value:f.path,blob,url:URL.createObjectURL(blob)};});
  for(const f of results){const row=makeRow(f.path,f.blob.size),a=document.createElement('a');a.textContent='Pobierz';a.href=f.url;a.download=f.path.split('/').pop();row.append(a);ui.results.append(row);}
  $('uz-count').textContent=String(results.length);$('uz-size').textContent=bytes(results.reduce((s,f)=>s+f.blob.size,0));
  ui.save.hidden=typeof window.showDirectoryPicker!=='function'||mode==='pack';
  $('uz-result-note').textContent=mode==='pack'?'Pobierz gotowe archiwum.':'Pobieranie pojedyncze zapisuje pliki bez struktury folderów. Opcja zapisu do folderu zachowuje strukturę.';
}
ui.save.onclick=async()=>{
  try{
    const snapshot=results.slice(),root=await window.showDirectoryPicker({mode:'readwrite'});
    for(const f of snapshot){const parts=f.path.split('/');let dir=root;for(const p of parts.slice(0,-1))dir=await dir.getDirectoryHandle(p,{create:true});
      const name=parts.at(-1);try{await dir.getFileHandle(name);throw Error('Plik już istnieje: '+name+'. Wybierz pusty folder.');}catch(e){if(e.name!=='NotFoundError')throw e;}
      const handle=await dir.getFileHandle(name,{create:true}),out=await handle.createWritable();await out.write(f.blob);await out.close();}
    status('Zapisano pliki do folderu.');
  }catch(e){if(e.name!=='AbortError')status('Zapis przerwany: '+e.message,true);}
};
ui.start.onclick=()=>{
  if(worker||!valid())return;
  clearResults();const name=ui.name.value.trim().replace(/[\x00-\x1f\\/:*?"<>|]/g,'_').replace(/\.+$/,'')||'archiwum';
  try{worker=new Worker('worker.js?v=1');}catch(e){status('Nie można uruchomić silnika.',true);return;}
  const current=worker;controls();status('Ładowanie silnika 7-Zip…');
  current.onmessage=({data})=>{
    if(current!==worker)return;
    if(data.kind==='status'){status(data.text);return;}
    stop();
    if(data.kind==='done'){renderResults(data.files,name);status('Gotowe.');}
    else status(data.text||'Operacja nie powiodła się.',true);
  };
  current.onerror=()=>{if(current===worker){stop();status('Nie udało się uruchomić silnika lub zabrakło pamięci.',true);}};
  timer=setTimeout(()=>{if(current===worker){stop();status('Przerwano po 3 minutach. Spróbuj z mniejszym archiwum.',true);}},180000);
  current.postMessage({mode,files:selected,format:ui.format.value,password:ui.password.value,level:Number(ui.level.value)});
};
window.addEventListener('pagehide',()=>{if(worker)stop();});
setMode('unpack');