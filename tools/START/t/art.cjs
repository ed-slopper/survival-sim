// draws heaps without a browser
const vm=require('vm'),fs=require('fs');const g=__dirname+'/../whole/w13/src/';globalThis.window=globalThis;globalThis.ImageData=class{constructor(w,h){this.width=w;this.height=h;this.data=new Uint8ClampedArray(w*h*4)}};globalThis.document={createElement:()=>({getContext:()=>({})}),addEventListener(){}};
globalThis.addEventListener=()=>{};let t=fs.readFileSync(g+'core.js','utf8')+'\n'+fs.readFileSync(g+'art.js','utf8');
const h=fs.readFileSync(__dirname+'/../parth.js','utf8');const a=h.indexOf('function heapArt('),b=h.indexOf('function drawHeaps(');
t+=`\n{const mn=Math.min,mx=Math.max,ab=Math.abs,fl=Math.floor,rd=Math.round;${h.slice(a,b)};const D=['#5a2c20','#8f4a2c','#c4763c','#e39a55','#f4c486'];globalThis.OUT=[[1,0,1],[3,1,0],[5,2,1],[7,3,0],[8,4,1],[10,1,1]].map(q=>heapArt(q[0],q[1],D,q[2]))}`;
vm.runInThisContext(t);let W=0,H=0;for(const s of OUT){W+=s.w+6;H=Math.max(H,s.h)}H+=8;const o=Buffer.alloc(W*H*3);for(let i=0;i<W*H;i++){o[i*3]=226;o[i*3+1]=142;o[i*3+2]=72}let X=3;for(const s of OUT){for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const k=(y*s.w+x)*4,d=s.c.data;if(d[k+3]){const j=((H-3-s.h+y)*W+X+x)*3;o[j]=d[k];o[j+1]=d[k+1];o[j+2]=d[k+2]}}X+=s.w+6}
fs.writeFileSync(__dirname+'/../pic/art.ppm',Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),o]));console.log(W,H)
