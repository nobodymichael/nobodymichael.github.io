/* UNZIP: oddzielny worker i wirtualny system plików 7-Zip. */
'use strict';
importScripts('/assets/lab/7zip/7zz.umd.js');
const INPUT_LIMIT=100*1024*1024, OUTPUT_LIMIT=250*1024*1024, COUNT_LIMIT=2000;
function safePath(value){
  const parts=value.split('/');
  if(!parts.length||parts.length>64||parts.some(p=>!p||p==='.'||p==='..'||/[\x00-\x1f\\:*?"<>|]/.test(p)))throw Error('Nieobsługiwana nazwa pliku lub ścieżka.');
  return parts.join('/');
}
self.onmessage=async({data})=>{
  try{
    const {mode,files,format,password,level}=data;
    if(!Array.isArray(files)||!files.length||files.length>COUNT_LIMIT||files.reduce((s,f)=>s+f.file.size,0)>INPUT_LIMIT)throw Error('Przekroczony limit wejścia.');
    if(typeof password!=='string'||password.includes('\0'))throw Error('Niepoprawne hasło.');
    if(mode==='pack'&&!['zip','7z','tar'].includes(format))throw Error('Nieobsługiwany format.');
    if(mode==='unpack'&&files.length!==1)throw Error('Wybierz jedno archiwum.');
    let messages=[],exitCode;
    const log=s=>{messages.push(String(s));if(messages.length>16)messages.shift()};
    const engine=await SevenZip({locateFile:p=>'/assets/lab/7zip/'+p,print:log,printErr:log,stdin:()=>null,onExit:c=>{exitCode=c}});
    const FS=engine.FS;
    FS.mkdir('/in');FS.mkdir('/out');
    let args,archive;
    if(mode==='pack'){
      const seen=new Set(),top=new Set();
      for(const item of files){
        const path=safePath(item.path);
        if(seen.has(path))throw Error('Powtarzająca się nazwa: '+path);
        seen.add(path);top.add(path.split('/')[0]);
        const target='/in/'+path,dir=target.slice(0,target.lastIndexOf('/'));
        FS.mkdirTree(dir);FS.writeFile(target,new Uint8Array(await item.file.arrayBuffer()));
      }
      FS.chdir('/in');archive='/out/archive.'+format;
      args=['a','-t'+format,'-y','-spd'];
      if(format!=='tar')args.push('-mx='+([1,5,9].includes(level)?level:5));
      if(password&&format!=='tar'){args.push('-p'+password);args.push(format==='zip'?'-mem=AES256':'-mhe=on');}
      args.push(archive,...Array.from(top,p=>'./'+p));
    }else{
      // Nazwa archiwum nie jest interpretowana jako argument CLI.
      const ext=(files[0].file.name.match(/\.[a-z0-9]{1,10}$/i)||['.bin'])[0];
      archive='/in/archive'+ext;
      FS.writeFile(archive,new Uint8Array(await files[0].file.arrayBuffer()));
      args=['x','-y','-o/out'];
      if(password)args.push('-p'+password);
      args.push(archive);
    }
    let bytesWritten=0;
    const write=FS.write;
    FS.write=function(stream,buffer,offset,length,...rest){
      if(FS.isFile(stream.node.mode)){bytesWritten+=length;if(bytesWritten>OUTPUT_LIMIT)throw Error('Przekroczony limit rozpakowanych danych.');}
      return write.call(FS,stream,buffer,offset,length,...rest);
    };
    self.postMessage({kind:'status',text:mode==='pack'?'Kompresowanie…':'Rozpakowywanie…'});
    const code=engine.callMain(args);
    if((typeof code==='number'&&code!==0)||(typeof exitCode==='number'&&exitCode!==0)||messages.some(s=>/Wrong password|ERROR:|Can not open|Data Error|CRC Failed/i.test(s)))throw Error('Nie udało się przetworzyć archiwum. Sprawdź hasło, format i integralność pliku.');
    const result=[];
    let sum=0;
    function walk(dir,prefix=''){
      for(const name of FS.readdir(dir)){
        if(name==='.'||name==='..')continue;
        const path=dir+'/'+name,stat=FS.lstat(path);
        if(FS.isLink(stat.mode))continue;
        const relative=safePath(prefix+name);
        if(FS.isDir(stat.mode))walk(path,relative+'/');
        else if(FS.isFile(stat.mode)){
          sum+=stat.size;
          if(sum>OUTPUT_LIMIT||result.length>=COUNT_LIMIT)throw Error('Przekroczony limit wyniku.');
          const buffer=FS.readFile(path);
          result.push({path:relative,buffer:buffer.buffer});
        }
      }
    }
    walk('/out');
    if(!result.length)throw Error('Archiwum nie zawiera plików do pobrania lub nie zostało poprawnie odczytane.');
    self.postMessage({kind:'done',files:result},result.map(f=>f.buffer));
  }catch(error){self.postMessage({kind:'error',text:String(error.message||error).slice(0,200)});}
};