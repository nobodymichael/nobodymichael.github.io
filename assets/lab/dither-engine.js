/* DITHER — niezależna implementacja klasycznych algorytmów. Bez bibliotek. */
(function(root){
'use strict';
const clamp=(v)=>Math.max(0,Math.min(255,v));
const kernels={
 floyd:[16,[[1,0,7],[-1,1,3],[0,1,5],[1,1,1]]],
 atkinson:[8,[[1,0,1],[2,0,1],[-1,1,1],[0,1,1],[1,1,1],[0,2,1]]],
 jarvis:[48,[[1,0,7],[2,0,5],[-2,1,3],[-1,1,5],[0,1,7],[1,1,5],[2,1,3],[-2,2,1],[-1,2,3],[0,2,5],[1,2,3],[2,2,1]]],
 stucki:[42,[[1,0,8],[2,0,4],[-2,1,2],[-1,1,4],[0,1,8],[1,1,4],[2,1,2],[-2,2,1],[-1,2,2],[0,2,4],[1,2,2],[2,2,1]]],
 burkes:[32,[[1,0,8],[2,0,4],[-2,1,2],[-1,1,4],[0,1,8],[1,1,4],[2,1,2]]],
 sierra:[32,[[1,0,5],[2,0,3],[-2,1,2],[-1,1,4],[0,1,5],[1,1,4],[2,1,2],[-1,2,2],[0,2,3],[1,2,2]]],
 sierra2:[16,[[1,0,4],[2,0,3],[-2,1,1],[-1,1,2],[0,1,3],[1,1,2],[2,1,1]]],
 lite:[4,[[1,0,2],[-1,1,1],[0,1,1]]]
};
function bayer(n){let a=[[0]];while(a.length<n){let k=a.length,b=Array.from({length:k*2},()=>Array(k*2));for(let y=0;y<k;y++)for(let x=0;x<k;x++){let v=a[y][x]*4;b[y][x]=v;b[y][x+k]=v+2;b[y+k][x]=v+3;b[y+k][x+k]=v+1}a=b}return a}
const matrices={bayer2:bayer(2),bayer4:bayer(4),bayer8:bayer(8),cluster:[[12,5,6,13],[4,0,1,7],[11,3,2,8],[15,10,9,14]]};
const modes=[['floyd','Floyd–Steinberg','Dyfuzja błędu'],['atkinson','Atkinson / Macintosh','Dyfuzja błędu'],['jarvis','Jarvis–Judice–Ninke','Dyfuzja błędu'],['stucki','Stucki','Dyfuzja błędu'],['burkes','Burkes','Dyfuzja błędu'],['sierra','Sierra','Dyfuzja błędu'],['sierra2','Two-row Sierra','Dyfuzja błędu'],['lite','Sierra Lite','Dyfuzja błędu'],['bayer2','Bayer 2×2','Matryce'],['bayer4','Bayer 4×4','Matryce'],['bayer8','Bayer 8×8','Matryce'],['cluster','Clustered dot','Matryce'],['noise','Losowe ziarno','Tekstury'],['threshold','Próg / bitmapa','Tekstury'],['dots','Halftone · kropki','Tekstury'],['lines','Halftone · linie','Tekstury'],['cross','Halftone · krzyż','Tekstury'],['scan','CRT · linie skanowania','Tekstury']];
const lum=(r,g,b)=>.2126*r+.7152*g+.0722*b;
function rgb(s){if(!/^#[a-f0-9]{6}$/i.test(s))throw Error('Niepoprawny kolor');return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16))}
function hash(x,y){let v=Math.imul(x+12345,374761393)+Math.imul(y+6789,668265263)|0;v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967296}
function process(data,w,h,opt){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||data.length!==w*h*4||w*h>2100000)throw Error('Nieobsługiwany rozmiar siatki.');
 const palette=opt.palette.map(rgb),colors=palette.length;if(colors<2||colors>8)throw Error('Paleta wymaga 2–8 kolorów.');
 const out=new Uint8ClampedArray(data.length),buf=new Float32Array(w*h*3),kernel=kernels[opt.mode],matrix=matrices[opt.mode],strength=opt.strength/100,contrast=opt.contrast/100+1,gamma=opt.gamma/100,grain=opt.grain/100;
 const mono=opt.color==='mono',step=255/(colors-1),threshold=opt.threshold-50,period=Math.max(2,opt.pattern|0);
 for(let i=0,j=0;i<data.length;i+=4,j+=3){const l=lum(data[i],data[i+1],data[i+2]);for(let c=0;c<3;c++){let v=mono?l:data[i+c];v=clamp((v-127.5)*contrast+127.5+opt.brightness*2.55);v=255*Math.pow(v/255,1/gamma);if(opt.invert)v=255-v;buf[j+c]=clamp(v-threshold*2.55+(hash(i/4,99)-.5)*grain*100)}}
 for(let y=0;y<h;y++){const dir=kernel&&opt.serpentine&&y%2?-1:1;for(let t=0;t<w;t++){const x=dir===1?t:w-1-t,i=(y*w+x)*4,j=(y*w+x)*3,alpha=data[i+3];if(!alpha){out[i+3]=0;continue}let r=buf[j],g=buf[j+1],b=buf[j+2],off=0;
 if(matrix){const n=matrix.length;off=((matrix[y%n][x%n]+.5)/(n*n)-.5)*step*strength}
 else if(opt.mode==='noise')off=(hash(x,y)-.5)*step*strength;
 else if(['dots','lines','cross'].includes(opt.mode)){const u=((x+.5)%period)/period-.5,v=((y+.5)%period)/period-.5;let m=opt.mode==='dots'?Math.min(1,Math.PI*(u*u+v*v)):opt.mode==='lines'?2*Math.abs(v):Math.min(1,4*Math.min(Math.abs(u),Math.abs(v)));off=(m-.5)*step*strength}
 else if(opt.mode==='scan')off=(y%period===0?-.65:.12)*step*strength;
 r=clamp(r+off);g=clamp(g+off);b=clamp(b+off);
 let p;if(mono){p=palette[Math.min(colors-1,Math.max(0,Math.round(lum(r,g,b)/step)))]}else{let best=Infinity;p=palette[0];for(const q of palette){const d=.2126*(r-q[0])**2+.7152*(g-q[1])**2+.0722*(b-q[2])**2;if(d<best){best=d;p=q}}}
 out[i]=p[0];out[i+1]=p[1];out[i+2]=p[2];out[i+3]=alpha;
 if(kernel){const target=mono?Math.round(lum(r,g,b)/step)*step:null,err=mono?[r-target,g-target,b-target]:[r-p[0],g-p[1],b-p[2]];for(const [dx,dy,k] of kernel[1]){const xx=x+dx*dir,yy=y+dy;if(xx<0||xx>=w||yy>=h||!data[(yy*w+xx)*4+3])continue;const z=(yy*w+xx)*3,f=k/kernel[0]*strength;for(let c=0;c<3;c++)buf[z+c]+=err[c]*f}}
 }}return out
}
function svg(data,w,h,width,height){if(w*h>300000)throw Error('SVG: zwiększ rozmiar piksela lub zmniejsz rozdzielczość (limit 300 tys. pól).');const paths=new Map();let total=0;for(let y=0;y<h;y++){for(let x=0;x<w;){let i=(y*w+x)*4,key=[...data.slice(i,i+4)].join(','),end=x+1;while(end<w){const j=(y*w+end)*4;if(data[j]!==data[i]||data[j+1]!==data[i+1]||data[j+2]!==data[i+2]||data[j+3]!==data[i+3])break;end++}if(data[i+3]){if(!paths.has(key))paths.set(key,[]);paths.get(key).push('M'+x+' '+y+'h'+(end-x)+'v1h-'+(end-x)+'z');total++}x=end}}const content=[...paths].map(([key,d])=>{const [r,g,b,a]=key.split(',').map(Number);return '<path fill="rgb('+r+','+g+','+b+')" fill-opacity="'+(a/255).toFixed(4)+'" d="'+d.join('')+'"/>'}).join('');return '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" shape-rendering="crispEdges">'+content+'</svg>'}
root.DitherEngine={process,svg,modes,bayer};
})(typeof globalThis!=='undefined'?globalThis:this);