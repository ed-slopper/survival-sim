// node sheet.cjs out.png zoom "js expression giving [[bake,flip],...rows]"
const fs=require('fs'),vm=require('vm'),zlib=require('zlib');const S='/home/user/game-plan/one-plant/src/',H=process.env.H||'/tmp/claude-0/s/948338513693/scratchpad/POCKET/HERD/v2.js';
const el=()=>({getContext:()=>({putImageData(){},clearRect(){},drawImage(){}}),style:{},classList:{add(){},toggle(){}},append(){},addEventListener(){}});
class ImageData{constructor(w,h){this.width=w;this.height=h;this.data=new Uint8ClampedArray(w*h*4)}}
const ctx={ImageData,console,Math,document:{createElement:el,head:{append(){}},querySelector:()=>null,addEventListener(){}},addEventListener(){},performance,localStorage:{getItem:()=>null},setTimeout,location:{search:''}};ctx.window=ctx;vm.createContext(ctx);
let src='';for(const f of['core.js','art.js'])src+=fs.readFileSync(S+f,'utf8')+'\n;';
src+='const L=()=>null,Season={},Wild={},Juice={};';let w=fs.readFileSync(S+'wild.js','utf8');src+=w.slice(0,w.indexOf('// --- fish.'))+'\n;';
src+=fs.readFileSync(S+'figures.js','utf8')+'\n;'+fs.readFileSync(S+'people.js','utf8').replace(/^const People=\{/m,'const People={')+'\n;';
if(fs.existsSync(H)&&process.argv[5]!=='no')src+=fs.readFileSync(H,'utf8')+'\n;';
src+='\nglobalThis.OUT='+process.argv[4]+';';vm.runInContext(src,ctx);
const rows=ctx.OUT,z=+process.argv[3]||4;let W=0,HH=0;const rh=rows.map(r=>{const w=r.reduce((a,b)=>a+(b[0]||b).w+3,3),h=Math.max(...r.map(b=>(b[0]||b).h))+4;W=Math.max(W,w);HH+=h;return h});
const px=Buffer.alloc(W*HH*4);for(let i=0;i<W*HH;i++){px[i*4]=112;px[i*4+1]=140;px[i*4+2]=84;px[i*4+3]=255}let y=0;rows.forEach((r,k)=>{let x=3;for(const q of r){const b=q[0]||q,fl=q[1];for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++){const s=(j*b.w+(fl?b.w-1-i:i))*4;if(b.c.data[s+3]<99)continue;const d=((y+rh[k]-2-b.h+j)*W+x+i)*4;for(let c=0;c<3;c++)px[d+c]=b.c.data[s+c]}x+=b.w+3}y+=rh[k]});
const X=W*z,Y=HH*z,raw=Buffer.alloc((X*3+1)*Y);for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const s=((j/z|0)*W+(i/z|0))*4,d=j*(X*3+1)+1+i*3;raw[d]=px[s];raw[d+1]=px[s+1];raw[d+2]=px[s+2]}
const crc=b=>{let c=~0;for(const v of b){c^=v;for(let k=0;k<8;k++)c=c>>>1^(c&1?0xedb88320:0)}return~c>>>0},ch=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),o=Buffer.alloc(8+b.length);o.writeUInt32BE(d.length);b.copy(o,4);o.writeUInt32BE(crc(b),4+b.length);return o},ih=Buffer.alloc(13);ih.writeUInt32BE(X);ih.writeUInt32BE(Y,4);ih[8]=8;ih[9]=2;
fs.writeFileSync(process.argv[2],Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw)),ch('IEND',Buffer.alloc(0))]));console.log(X,Y);
