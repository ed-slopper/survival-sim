// offline sketch of the compounding rule. node sim.js seed [k=v...]
const a=process.argv.slice(3).map(s=>s.split('='));const K={soil:.11,rain:.05,w0:.04,w1:1.0,wm:.62,up:.45,down:.3,skin:.5,sp:.1,hand:3,a0:.0,pow:.8,days:42};for(const[k,v]of a)K[k]=+v;
let S=+process.argv[2]||1;const rnd=()=>{S=(S+0x6D2B79F5)|0;let t=Math.imul(S^S>>>15,1|S);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const W=360,H=260,N=W*H,cx=180,cy=130,live=new Uint8Array(N),age=new Uint8Array(N),so=new Float32Array(N),M=new Float32Array(N),C=new Float32Array(N),nz=Float32Array.from({length:N},()=>.65+.7*rnd());
const LV=8,py=[];for(let j=0;j<LV;j++){const w=Math.ceil(W/(1<<j)),h=Math.ceil(H/(1<<j));py.push({w,h,a:new Float32Array(w*h)})}
function build(){const p=py[0].a;for(let i=0;i<N;i++)p[i]=live[i]?Math.min(1,.15+age[i]*.03):0;for(let j=1;j<LV;j++){const A=py[j-1],B=py[j];B.a.fill(0);for(let y=0;y<A.h;y++)for(let x=0;x<A.w;x++)B.a[(y>>1)*B.w+(x>>1)]+=A.a[y*A.w+x]*.25}}
function at(j,x,y){const P=py[j],s=1<<j,u=(x+.5)/s-.5,v=(y+.5)/s-.5,X=Math.floor(u),Y=Math.floor(v),f=u-X,g=v-Y,q=(a,b)=>a<0||b<0||a>=P.w||b>=P.h?0:P.a[b*P.w+a];return(q(X,Y)*(1-f)+q(X+1,Y)*f)*(1-g)+(q(X,Y+1)*(1-f)+q(X+1,Y+1)*f)*g}
so[cy*W+cx+2]=.7;live[cy*W+cx+2]=1;age[cy*W+cx+2]=10;let n5=0;for(let b=-1;b<2;b++)for(let c=-2;c<3;c++)if(n5++<9)so[(cy+b)*W+cx+c+1]=Math.max(.5,so[(cy+b)*W+cx+c+1]);
const nb=[1,-1,W,-W,1+W,1-W,W-1,-W-1];const out=[];let RR=4;
for(let d=1;d<=K.days;d++){for(let t=0;t<6;t++){build();let pop=0;const q=1/6;for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){if(Math.abs(x-cx)>RR*2.6+16||Math.abs(y-cy)>RR*2.6+16)continue;const i=y*W+x;let L=0;for(let j=6;j<LV;j++)L+=at(j,x,y);if(L<1e-6&&Math.hypot(x-cx,y-cy)>12)continue;let big=L;for(let j=3;j<6;j++)big+=at(j,x,y);let A=big;for(let j=1;j<3;j++)A+=at(j,x,y);
 const ds=Math.hypot(x-cx,y-cy),spr=ds>16?0:Math.max(0,1-(.36-.29*Math.min(1,A*.4))*ds);let T=Math.max(spr,K.wm*Math.min(1,Math.max(0,(big-K.w0)*K.w1)));M[i]+=(T-M[i])*(T>M[i]?1-Math.pow(1-K.up,q):1-Math.pow(1-K.down,q));const wet=M[i]>.3;
 if(wet)C[i]=Math.min(1,C[i]+K.skin*q*(M[i]+.3));else C[i]=Math.max(0,C[i]-.03*q);
 const f=Math.min(2.4,Math.pow(Math.max(0,A-K.a0),K.pow))*(wet?1:.12+M[i]*.4)*(.25+.75*C[i])*nz[i];if(so[i]<.45)so[i]+=K.soil*6*q*f/6*6/6;else so[i]=Math.min(1,so[i]+.06*q*f);
 if(live[i]){if(age[i]<250)age[i]++;if(age[i]>4&&rnd()<K.sp){const j=i+nb[(rnd()*8)|0];if(!live[j]&&so[j]>=.45){live[j]=1;age[j]=0}}}else if(so[i]>=.45&&wet&&rnd()<K.rain*Math.min(1,A)){live[i]=1;age[i]=0}}}
 let pl=0,op=[],dm=0,pop=0,r=0;for(let i=0;i<N;i++){if(so[i]>=.45){pl++;if(!live[i])op.push(i)}if(M[i]>.3)dm++;if(live[i]){pop++;r=Math.max(r,Math.hypot(i%W-cx,(i/W|0)-cy))}}RR=r;if(d>1)for(let k=0;k<K.hand&&op.length;k++){const i=op.splice(rnd()*op.length|0,1)[0];live[i]=1;age[i]=0}
 if(r>150)d=99;if(d%4===2||d>90)out.push(`${d}:${pl}/${pop}/R${r|0}`)}
console.log(out.join(' '));;
