// node thoughts.mjs <folder with recordings> <game folder> [voice 1 to 6] : makes spoken recordings ready for the game, needs ffmpeg.
// The voice is moved down together with the size of the throat, so it sounds like another, bigger person and not like a slowed-down tape. The recordings themselves are never changed and never copied
import fs from'fs';import path from'path';import{spawnSync}from'child_process';
const[IN,GAME,V='5']=process.argv.slice(2),OUT=path.join(GAME,'audio/thoughts');fs.mkdirSync(OUT,{recursive:true});
// [pitch, low warmth dB, treble dB, room, pace, throat]. 1 to 3 go deep and dark, 4 to 6 are gentle: 4 close to the real voice, 5 a little lower and softer, 6 a little lighter
const KIND={1:[.89,2,-1,.1],2:[.8,3,-2.5,.14],3:[.71,3.5,-4,.2],4:[.95,1,-2,.03,1,'preserved'],5:[.9,1.5,-3,.04,1,'preserved'],6:[1.07,.5,-2.5,.03,.98,'shifted']}[V];if(!KIND)throw Error('voice 1 to 6');const[p,lo,hi,room,pace=.96,throat='shifted']=KIND;
// listens to a recording first and finds where somebody speaks. The game may be playing in the room behind the voice: its music is low, words reach higher up (above 2500), so the high part tells them apart
const F0=.02,levels=(f,af)=>{const b=spawnSync('ffmpeg',['-v','error','-i',f,'-vn','-ac','1','-ar','16000','-af',af,'-f','s16le','-'],{maxBuffer:1<<28}).stdout,k=16000*F0,n=b.length/2/k|0,a=[];for(let i=0;i<n;i++){let q=0;for(let j=0;j<k;j++){const v=b.readInt16LE((i*k+j)*2)/32768;q+=v*v}a.push(10*Math.log10(q/k+1e-10))}return a};
const at=(a,q)=>[...a].sort((x,y)=>x-y)[Math.min(a.length-1,a.length*q|0)];
// words.json beside the recordings names moments with very quiet words that are easily missed, in seconds: {"New_Recording_68":[[3,6.8]]}
let words={};try{words=JSON.parse(fs.readFileSync(path.join(IN,'words.json'),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
const hear=f=>{const hi=levels(f,'highpass=f=2500:p=2,highpass=f=2500:p=2'),all=levels(f,'highpass=f=100'),n=hi.length,q=at(hi,.25),top=at(hi,.97),T=q+Math.max(5,(top-q)*.28);
 let seg=[];for(let i=0;i<n;i++)if(hi[i]>T){const l=seg[seg.length-1];if(l&&i-l[1]<.42/F0){l[1]=i;l[2]++}else seg.push([i,i,1])}
 seg=seg.filter(g=>g[2]*F0>=.1);
 // a short knock at the very end or start, apart from the words, is the finger on the record button
 while(seg.length>1){const g=seg[seg.length-1];if(n-g[1]<.5/F0&&g[1]-g[0]<.95/F0&&g[0]-seg[seg.length-2][1]>1.4/F0)seg.pop();else break}
 while(seg.length>1){const g=seg[0];if(g[0]<.4/F0&&g[1]-g[0]<.3/F0&&seg[1][0]-g[1]>.5/F0)seg.shift();else break}
 for(const[a,b]of words[path.basename(f).replace(/\.[^.]+$/,'')]||[])seg.push([Math.round(a/F0),Math.min(n-1,Math.round(b/F0)),9]);seg.sort((a,b)=>a[0]-b[0]);
 if(!seg.length)seg=[[0,n-1,n]];
 // words begin and end softer than their middle: follow them outwards while a little of the voice is still there
 const sm=hi.map((_,i)=>{let q=0,c=0;for(let j=Math.max(0,i-3);j<=Math.min(n-1,i+3);j++){q+=hi[j];c++}return q/c}),lowT=Math.max(at(sm,.25)+1.5,T-6);
 for(const g of seg){let k=0;while(g[0]>0&&k<.8/F0&&sm[g[0]-1]>lowT){g[0]--;k++}k=0;while(g[1]<n-1&&k<.6/F0&&sm[g[1]+1]>lowT){g[1]++;k++}}
const lv=[];for(const g of seg)for(let i=g[0];i<=g[1];i++)lv.push(all[i]);// a phrase spoken more quietly than the others comes up a little: third number, times
 const V=at(lv,.8),sg=seg.map(g=>[Math.max(0,g[0]*F0-.25),Math.min(n*F0,g[1]*F0+.38),10**(Math.max(0,Math.min(7,(V-at(all.slice(g[0],g[1]+1),.8))*.75))/20)]);
 return{seg:sg,s:Math.max(0,sg[0][0]-.1),e:Math.min(n*F0,Math.max(...sg.map(g=>g[1]))+.1),voice:V,room:at(all,.2),n:n*F0}};
// loudness over time as a sound of its own: 1 where somebody speaks, 0 between, with soft edges
const gate=h=>{const R=8000,N=Math.ceil(h.n*R),b=Buffer.alloc(N*2);for(let i=0;i<N;i++){const t=i/R;let v=0;for(const[a,z,u]of h.seg)if(t>a&&t<z){const w=Math.min(1,(t-a)/.12,(z-t)/.24);v=Math.max(v,w*w*(3-2*w)*u)}v*=.44;b.writeInt16LE(Math.round(v*32767),i*2)}return b};
// under it all lies one soft even hush, the same in every recording, instead of whatever was in the room
const HUSH=.011;
const graph=h=>{const d=h.e-h.s;return`[1:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=mono[g];[0:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=mono,highpass=f=105:p=2,afftdn=nr=18:nf=${Math.max(-70,Math.min(-25,h.room)).toFixed(0)}:gs=6[v];[v][g]amultiply,atrim=${h.s.toFixed(2)}:${h.e.toFixed(2)},asetpts=PTS-STARTPTS,volume=${(-23-h.voice+7.13).toFixed(1)}dB,`+[`rubberband=pitch=${p}:tempo=${pace}:formant=${throat}:pitchq=quality:transients=smooth:detector=soft`,`equalizer=f=130:t=q:w=0.9:g=${lo}`,`highshelf=f=4200:g=${hi}`,'deesser=i=0.25','acompressor=threshold=-22dB:ratio=2.2:attack=12:release=180','apad=pad_dur=1',`aecho=0.95:0.9:23|41|67:${room}|${(room*.7).toFixed(3)}|${(room*.45).toFixed(3)}`,'volume=5dB','alimiter=limit=0.8:level=0'].join(',')+`[w];anoisesrc=color=brown:r=48000:a=1:d=${(d+4).toFixed(2)}:seed=7,highpass=f=140,lowpass=f=1100,volume=${HUSH*8},tremolo=f=0.13:d=0.45,aformat=sample_fmts=fltp:channel_layouts=mono,afade=t=in:d=0.8[h];[w][h]amix=inputs=2:duration=first:normalize=0,afade=t=in:d=0.04,areverse,afade=t=in:d=0.8,areverse[o]`};
// parts.json beside the recordings says which part of the game each belongs to: {"New_Recording_43":"start garden"}; words: start garden family cave lands night, "start+night" = both at once, nothing = anywhere, off = leave it out
let parts={};try{parts=JSON.parse(fs.readFileSync(path.join(IN,'parts.json'),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
const list=[];let n=0;for(const f of fs.readdirSync(IN).filter(f=>/\.(m4a|mp3|wav|ogg|opus|aac|flac|webm|mp4|3gp|amr|wma|mov)$/i.test(f)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))){
 const o='philosophize-'+String(++n).padStart(2,'0')+'.mp3',skip=parts[f.replace(/\.[^.]+$/,'')]==='off';if(skip){console.log(f,'left out');continue}const h=hear(path.join(IN,f)),r=spawnSync('ffmpeg',['-v','error','-y','-i',path.join(IN,f),'-f','s16le','-ar','8000','-ac','1','-i','pipe:0','-filter_complex',graph(h),'-map','[o]','-ar','44100','-c:a','libmp3lame','-q:a','4','-map_metadata','-1',path.join(OUT,o)],{input:gate(h)});if(r.status){console.log('could not read',f,String(r.stderr).slice(0,300));n--;continue}{const w=parts[f.replace(/\.[^.]+$/,'')];list.push(w?[o,w]:o)}console.log(f,'->',o,'speaks',h.seg.map(g=>g.slice(0,2).map(v=>v.toFixed(1)).join('-')).join(' '),'of',h.n.toFixed(1))}
fs.writeFileSync(path.join(OUT,'list.js'),'window.THOUGHTS='+JSON.stringify(list)+';\n');console.log(list.length,'ready')
