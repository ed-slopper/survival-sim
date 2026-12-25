// Turns the game into the phone version.  node build.mjs [game folder] [out folder]
// One source, two outputs: nothing here is a copy of the game, only ways to make it small.
//   code     every script of index.html in its order + pocket/src, joined, made short, squeezed
//   looks    all style sheets joined, their small pictures and letters put inside
//   sound    effects and air in one file each, music shortened and lighter (needs ffmpeg, kept in .cache)
//   patches  pocket/patches/*.json: [{file,old,new,count}] applied to the text of the scripts, must match
import fs from'fs';import path from'path';import zlib from'zlib';import crypto from'crypto';import{execFileSync as run}from'child_process';import{createRequire}from'module';import{fileURLToPath}from'url';
const D=path.dirname(fileURLToPath(import.meta.url)).replace(/\\/g,'/'),GAME=path.resolve(process.argv[2]||D+'/../one-plant'),HALF=process.env.EDITION==='half'?JSON.parse(fs.readFileSync(D+'/half.json','utf8')):null,OUT=path.resolve(process.argv[3]||D+(HALF?'/out-half':'/out')),MAX=HALF?524288:5e6;
// the half megabyte edition (EDITION=half): half.json says which scripts stay at home, what is cut, which sheets and letters it keeps; src/half.js stands in for the rest
const like=(a,n)=>a.some(p=>p.endsWith('*')?n.startsWith(p.slice(0,-1)):n===p);
const es=createRequire(import.meta.url)('esbuild'),rd=f=>fs.readFileSync(f,'utf8'),C=D+'/.cache';fs.mkdirSync(C,{recursive:true});fs.mkdirSync(OUT,{recursive:true});
const html=rd(GAME+'/index.html'),have=f=>fs.existsSync(f);
const key=(...a)=>crypto.createHash('md5').update(a.map(String).join('|')).digest('hex').slice(0,14);
// ---- code
const list=[...html.matchAll(/<script[^>]*src="?([^">\s]+)/g)].map(m=>[m[1],GAME+'/'+m[1]]).filter(l=>!/(saves|dev)\.js$/.test(l[0])).filter(l=>!HALF||!like(HALF.drop,l[0])),main=list.findIndex(l=>/main\.js$/.test(l[0]));
// what the game brings itself is not put in twice: the game's own wins, and the patches made for it are not needed
const names=[...html.matchAll(/<script[^>]*src="?([^">\s]+)/g)].map(m=>path.basename(m[1])),own=f=>names.includes(f),DONE={'speed.json':'pace.js','zgrass.json':'grass.js'};
for(const f of['seedbook.js','phone.js','herd.js','grass.js','tapgo.js','touch.js','pace.js'])if(have(D+'/src/'+f)&&!own(f)){const e=[f,D+'/src/'+f];/^(seedbook|phone|herd|grass)/.test(f)?list.splice(list.findIndex(l=>/main\.js$/.test(l[0])),0,e):list.push(e)}
if(HALF)list.splice(list.findIndex(l=>/main\.js$/.test(l[0])),0,['half.js',D+'/src/half.js']);if(HALF)list.splice(list.findIndex(l=>/core\.js$/.test(l[0]))+1,0,['half0.js',D+'/src/half0.js']);
// pictures as letters (half/pics.py), painted when the game opens
const PIC=HALF&&JSON.parse(rd(D+'/half/pics.json')),PN=HALF?Object.keys(PIC):[];
const PT=fs.readdirSync(D+'/patches').filter(f=>f.endsWith('.json')&&!own(DONE[f])).sort().flatMap(f=>JSON.parse(rd(D+'/patches/'+f)).map(p=>({...p,from:f}))).filter(p=>!HALF||!like(HALF.drop,/^src/.test(p.file)?p.file:'src/'+p.file)).concat(HALF?HALF.patches.map(p=>({...p,from:'half.json'})):[]);let miss=0;
const code=list.map(([n,f])=>{let s=rd(f);for(const p of PT)if(n===p.file||n==='src/'+p.file){const c=s.split(p.old).length-1;if(p.count==='*'?!c:c!==(p.count||1)){console.log('PATCH DOES NOT FIT',p.from,n,c,p.old.slice(0,70));miss++;continue}s=s.split(p.old).join(p.new)}
 if(HALF)for(const q of HALF.cut)if(q.file===n){const a=s.indexOf(q.from),b=s.indexOf(q.to,a+1);if(a<0||b<0){console.log('CUT DOES NOT FIT',n,q.from);miss++}else s=s.slice(0,a)+(q.put||'')+s.slice(b)}
 if(HALF)for(const q of HALF.strip||[])if(q.file===n){const b=s.length;s=s.replace(new RegExp(q.re,'g'),q.put||'');if(s.length===b){console.log('STRIP DOES NOT FIT',n);miss++}}
 return s});
// a piece of a script that stays at home, wanted by one that does not
if(HALF)code[list.findIndex(l=>l[0]==='half0.js')]+=(HALF.take||[]).map(q=>{const s=rd(GAME+'/'+q.file),a=s.indexOf(q.from),b=s.indexOf(q.to,a+1);if(a<0||b<0){console.log('TAKE DOES NOT FIT',q.file,q.from);miss++;return''}return s.slice(a,b)}).join('\n');
if(HALF)code[list.findIndex(l=>l[0]==='half.js')]='const MINIPIC=`'+PN.map(n=>PIC[n][0]+'\n'+PIC[n][1].join('\n')).join('\n\n')+'`;\n'+code[list.findIndex(l=>l[0]==='half.js')];
if(process.env.DUMP)fs.writeFileSync(process.env.DUMP,code.map((s,i)=>'// @@ '+list[i][0]+'\n'+s.replace(/^'use strict';/,'')).join('\n;\n'));  // the joined text, for tools/undef.cjs
// each script by itself. One that hands its own functions as text to a worker keeps its names
const min=code.map(s=>es.transformSync(s,{minifyWhitespace:true,minifySyntax:true,minifyIdentifiers:!/new Worker\(/.test(s),target:'safari16.4',charset:'utf8',legalComments:'none'}).code).join('\n;')+'\n;window.__up=1;';
// ---- looks
const MIME={'.png':'image/png','.woff2':'font/woff2','.jpg':'image/jpeg','.webp':'image/webp'};
const sheets=[...html.matchAll(/<link[^>]*href="?([^">\s]+\.css)/g)].map(m=>m[1]).filter(f=>!HALF||like(HALF.css,f)).map(f=>GAME+'/'+f);if(have(D+'/src/phone.css'))sheets.push(D+'/src/phone.css');
// the same picture is written once and named, so forty uses cost the same as one
const vars=new Map();const slim=s=>!HALF?s:s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/[^{}]+\{[^{}]*\}/g,m=>HALF.cssCut.some(c=>new RegExp(c).test(m.split('{')[0]+(/@font-face/.test(m)?m:'')))?'':m).replace(/url\(["']?([^"')]+)["']?\)/g,(m,u)=>{let k=Object.keys(HALF.noPic).find(q=>u.endsWith(q));if(k!==undefined&&!HALF.noPic[k])return'none';if(k)u=HALF.noPic[k];const i=PN.findIndex(q=>u.endsWith(q));return i<0?m:`var(--p${i})`});
const css=sheets.map(f=>slim(rd(f)).replace(/url\(\s*["']?([^"')]+)["']?\s*\)/g,(m,u)=>{if(/^(data:|#|https?:)/.test(u))return m;let p=path.resolve(path.dirname(f),decodeURI(u));if(!have(p)){console.log('missing',u);return m}if(HALF&&have(D+'/half/'+path.basename(p)))p=D+'/half/'+path.basename(p);return`url(data:${MIME[path.extname(p)]};base64,${fs.readFileSync(p).toString('base64')})`})).join('\n');
const seen=new Set(),one=css.replace(/@font-face\s*\{[^}]*\}/g,m=>{const k=m.replace(/\s+/g,'');return seen.has(k)?'':(seen.add(k),m)});
const cmin=es.transformSync(one,{loader:'css',minify:true,target:'safari16.4'}).code;
if(HALF){const pic=[...new Set(cmin.match(/base64,[^)"]+/g))].reduce((a,m)=>a+m.length*.75-5,0)|0;console.log('half: scripts',Buffer.byteLength(min),'style',Buffer.byteLength(cmin)-cmin.match(/base64,[^)"]+/g).join('').length,'letters and pictures',pic,'of which letters',[...new Set(cmin.match(/woff2;base64,[^)"]+/g))].reduce((a,m)=>a+m.length*.75,0)|0)}
// one binary file holds the game: the unpacker is a small WebAssembly program and the squeezed text rides inside it. The five megabyte version uses LZMA (squeeze/pack.py, opened by src/lzma.js in half a second), the half one the strong kind (squeeze/)
const text=Buffer.from(cmin+'\0'+min),stamp=key(crypto.createHash('md5').update(text).digest('hex'));let z;const STRONG=HALF&&!process.env.QUICK; // QUICK=1: weakly squeezed, for tests
if(STRONG){const f=C+'/'+key('sq',stamp,fs.statSync(D+'/squeeze/squeeze.wasm').mtimeMs)+'.sq';if(!have(f)){const{squeeze}=await import('./squeeze/squeeze.mjs');fs.writeFileSync(f,squeeze(text))}z=fs.readFileSync(f)}else if(HALF)z=zlib.deflateRawSync(text,{level:9});else{const f=C+'/'+key('lz',stamp)+'.lz';if(!have(f))fs.writeFileSync(f,run(process.platform==='win32'?'py':'python3',[D+'/squeeze/pack.py'],{input:text,maxBuffer:1e8}));z=fs.readFileSync(f)}
const leb=n=>{const o=[];do{let b=n&127;n>>>=7;if(n)b|=128;o.push(b)}while(n);return Buffer.from(o)},pack=Buffer.concat([STRONG?fs.readFileSync(D+'/squeeze/squeeze.wasm'):Buffer.from([0,97,115,109,1,0,0,0]),Buffer.from([0]),leb(z.length+2),Buffer.from('\x01g'),z]);
// letters the css never asks for by url are already gone; loose pictures a script asks for by name
const loose=[...new Set([...code.join('\n').matchAll(/["'`]((?:ui|data)\/[\w./-]+\.(?:png|jpg|webp))/g)].map(m=>m[1]))].filter(f=>have(GAME+'/'+f));
// ---- sound
const mp3=(f,args)=>{const o=C+'/'+key(f,fs.statSync(f).size,args.join(' '))+'.mp3';const t=o+'.'+process.pid;if(!have(o)){run('ffmpeg',['-v','error','-y','-i',f,...args,'-map_metadata','-1','-write_xing','0','-id3v2_version','0','-f','mp3',t]);fs.renameSync(t,o)}const b=fs.readFileSync(o);if(b.length<200){throw Error('empty sound '+f)}return b};
const dur=f=>+run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]).toString();
const A=GAME+'/audio',MUSIC=+(process.env.MUSIC||39),RATE=process.env.RATE||'32k',map={fx:{},amb:{}};
const join=(k,fs_,args)=>{const b=[];let at=0;for(const[n,f,x=[]]of fs_){const d=mp3(f,[...x,...args]);map[k][n]=[at,d.length];at+=d.length;b.push(d)}return Buffer.concat(b)};
const fx=fs.readdirSync(A+'/fx').filter(f=>/\.(ogg|mp3|wav)$/.test(f)&&!/^v[bc]_/.test(f)).sort().map(f=>[f.replace(/\.\w+$/,''),A+'/fx/'+f]);
const amb=fs.readdirSync(A+'/amb').filter(f=>/\.ogg$/.test(f)).sort().map(f=>[f.slice(0,-4),A+'/amb/'+f,
 // eleven seconds whose end melts into its beginning
 ['-filter_complex','[0]asplit[p][q];[p]atrim=2:13,asetpts=PTS-STARTPTS,afade=t=out:st=9:d=2:curve=qsin[a];[q]atrim=0:2,asetpts=PTS-STARTPTS,afade=t=in:st=0:d=2:curve=qsin,adelay=9000:all=1[b];[a][b]amix=inputs=2:duration=first:normalize=0']]);
const files=HALF?{}:{'fx.mp3':join('fx',fx,['-ac','1','-ar','22050','-b:a','32k']),'amb.mp3':join('amb',amb,['-ac','1','-ar','22050','-b:a','32k'])};
if(!HALF)for(const f of fs.readdirSync(A+'/music').filter(f=>/\.ogg$/.test(f))){const d=dur(A+'/music/'+f),t=Math.min(d,MUSIC);files['m-'+f.slice(0,-4)+'.mp3']=mp3(A+'/music/'+f,['-t',String(t),'-af',(d>t?`afade=t=out:st=${t-5}:d=5,`:'')+'loudnorm=I=-17:TP=-2:LRA=9','-ac','1','-ar','24000','-b:a',RATE])}
// ---- the page
const boot=rd(D+'/src/page.html').replace('/*MAP*/',()=>JSON.stringify(map)).replace('/*INFO*/',()=>JSON.stringify({n:text.length,half:STRONG?1:0,id:stamp})).replace('/*LZ*/',()=>HALF?'const lz=null;':es.transformSync(rd(D+'/src/lzma.js'),{minify:true}).code);
files['index.html']=boot;files['game.wasm']=pack;for(const f of loose)files[f]=fs.readFileSync(GAME+'/'+f);
for(const f of fs.readdirSync(OUT))fs.rmSync(OUT+'/'+f,{recursive:true});
let sum=0;for(const n in files){fs.mkdirSync(path.dirname(OUT+'/'+n),{recursive:true});fs.writeFileSync(OUT+'/'+n,files[n]);sum+=Buffer.byteLength(files[n])}
const S=n=>Object.keys(files).filter(n).reduce((s,f)=>s+Buffer.byteLength(files[f]),0),mb=v=>(v/1e6).toFixed(2);
console.log(`scripts ${list.length}, code ${mb(code.join('').length)} -> ${mb(z.length)} MB, page and looks ${mb(S(f=>f==='index.html'))}, effects ${mb(S(f=>/^(fx|amb)/.test(f)))}, music ${mb(S(f=>/^m-/.test(f)))}, pictures ${mb(S(f=>/^(ui|data)/.test(f)))}\nTOGETHER ${mb(sum)} MB of ${mb(MAX)}${sum>MAX?'   TOO BIG':''}${miss?'   '+miss+' PATCHES DID NOT FIT':''}`);if(sum>MAX||miss)process.exitCode=1;
