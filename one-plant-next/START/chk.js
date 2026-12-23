(()=>{
// ---------- the walls. l.wall: how high the ground stands, in tiles, 0 the floor. relief() works out from it alone what is rock:
// l.face: rows of a face turned to you, counted up from its foot. l.bank: ground at an edge that falls away sideways or behind. Both are solid
const CH=8,near4=[[1,0],[-1,0],[0,-1]];
function relief(l){const{W,H,N,wall:w}=l,F=l.face=new Uint8Array(N),B=l.bank=new Uint8Array(N);
 for(let x=0;x<W;x++){let rem=0;for(let y=1;y<H;y++){const i=y*W+x,d=w[i-W]-w[i];rem=mx(0,rem+d);if(rem>0){F[i]=mn(255,rem);rem--}}}
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(F[i]||!w[i])continue;
  if(w[i-W]<w[i])B[i]=1;else for(const s of[-1,1])for(let k=1;k<4;k++){const X=x+s*k;if(X<0||X>=W)break;const j=y*W+X,r=w[i]-w[j];if(F[j])break;if(r>0){if(k<=1+(r>5)+(r>11))B[i]=1;break}}}
 for(let i=0;i<N;i++)if(F[i]||B[i])l.solid[i]=1}
// the layers: what the mud brought down, one flood after the other. Hard ones stand out, soft ones wash back
const TONES=[['#3e3844','#5f5862','#837a7c','#a89e96','#c9bfae'],['#4f3230','#7a5238','#a17645','#c39a62','#dfc293'],['#46252c','#6b3533','#8f4c3e','#b06c50','#cf9a75'],['#372c46','#52435b','#715d73','#927d90','#b5a2ae'],['#5f5660','#857b80','#aba09b','#cdc2b3','#e8decb'],['#38333a','#584f50','#7b7068','#a09384','#c3b7a4']];
const strata=l=>{if(l._st)return l._st;const r=new Rng(l.seed%9973+5),o=[];let e=-40,p=-1;while(e<1100){let k;do k=r.pick([0,0,1,1,2,2,3,4,5]);while(k===p);p=k;const t=k===4?r.range(3,6):k===5?r.range(6,13):r.chance(.3)?r.range(26,54):r.range(7,20);o.push({e,t,k,hard:k===5||k===4?1:r.chance(.3)?1:0,b:r.next()});e+=t}
 const at=new Uint8Array(1200);for(let i=0;i<1200;i++){let k=0;while(k<o.length-1&&o[k+1].e<=i-40)k++;at[i]=k}
 const D=l.L.dirt;return l._st={o,at,m:TONES.map(T=>[0,1,2].map(h=>T.map((c,i)=>mix(mix(c,D[i],.3),['#6d6480','#8d849c','#aca4b4','#c8c2c8','#e0dcda'][i],h*.24))))}};
// one piece of wall, eight tiles by eight. Every point asks the ground what it is, so pieces always meet
function cliff(l,cx,cy){const{W,H,wall:w,face:F,bank:B}=l,px=CH*TS,p=new Sculpt(px,px,3),st=strata(l),sd=l.seed%61,D=l.L.dirt,x0=cx*CH,y0=cy*CH;let any=0;
 const I=(x,y)=>clamp(y,0,H-1)*W+clamp(x,0,W-1),FT=new Map(),foot=(x,y)=>{const k=y*512+x;let v=FT.get(k);if(v===undefined){let s=0,n=0;for(let a=-4;a<5;a++){let q=0;for(let b=0;b<4&&!q;b++)for(const c of b?[b,-b]:[0])if(!q&&F[I(x+a,y+c)])q=y+c+F[I(x+a,y+c)];if(q&&ab(q-y-F[I(x,y)])<5){const g=5-ab(a);s+=q*g;n+=g}}v=n?s/n:y+1;FT.set(k,v)}return v};
 for(let j=0;j<px;j++)for(let i=0;i<px;i++){const X=x0*TS+i,Y=y0*TS+j,qx=X+(vnoise(X/9+sd,Y/6)-.5)*6+(vnoise(X/3,Y/3+sd)-.5)*2,qy=Y+(vnoise(X/7,Y/9+sd)-.5)*5+(vnoise(X/2.5+sd,Y/4)-.5)*2,tx=fl(qx/TS),ty=fl(qy/TS),n=I(tx,ty),f=F[n];if(!f&&!B[n])continue;any=1;
  let u,rise,e,side=0,first=0;
  if(f){const a=qx/TS-tx-.5,s=a<0?-1:1,g=foot(tx,ty),o=F[I(tx+s,ty)]?foot(tx+s,ty):g;u=lerp(g,o,ab(a))*TS-Y;first=f*TS-(qy-ty*TS);rise=f;for(let k=1;k<40&&F[I(tx,ty-k)];k++)rise=f+k;u=mx(0,mn(u,rise*TS));e=w[n]*TS+u}
  else{let d=99,r=1,lo=0;for(const[a,b]of near4)for(let k=1;k<4;k++){const q=I(tx+a*k,ty+b*k);if(F[q]&&!b)break;if(w[q]<w[n]){const dd=a>0?(tx+k)*TS-qx:a<0?qx-(tx-k+1)*TS:qy-(ty-k+1)*TS;if(dd<d){d=dd;r=w[n]-w[q];lo=w[q];side=a||2}break}}const bw=side===2?9:TS*(1+(r>5)+(r>11))-3;if(d>bw+2)continue;u=clamp(d/bw)*r*TS;rise=r;first=u;e=lo*TS+u}
  const big=rise>7,A=vnoise(X/38+sd,e/190+sd),A1=vnoise((X+2)/38+sd,e/190+sd),R=ab(vnoise(X/11+sd+e/70,e/90)-.5)*2,R1=ab(vnoise((X+1.5)/11+sd+e/70,e/90)-.5)*2,fold=(vnoise(X/120+sd,7)-.5)*30+A*34+(vnoise(X/19,e/40+sd)-.5)*7-R*9,E=clamp(e+fold+40,0,1199)|0,L=st.o[st.at[E]],q=E-40-L.e,up=L.t-q,hs=hash2(X,Y),hz=clamp((u/TS-4)/12)*2.2+(hs-.5)*.9,m=st.m[L.k][big?clamp(rd(hz),0,2):0];
  let nx=clamp((A-A1)*20+(R-R1)*2.4,-.85,.85),ny=-.12,t=-.35+(R-.35)*1.3+(A-.5)*1.9+(L.b-.5)*.5+(A1-A)*16,br=vnoise(X/13+sd,L.e/9);
  if(side===1||side===-1){nx=side*.6;t-=side>0?.55:.1;ny=-.1}
  if(L.hard){if(up<1.6&&br>.42){t+=.9;ny=-.6}else if(q<1.6)t-=.3}else{if(up<1+br*4)t-=1.2;else if(up<4+br*5)t-=.45}
  t+=(vnoise(X/17+sd,(E-R*3)/2.4)-.5)*1.1+(vnoise(X/2.2,E/3+sd)-.5)*.55;
  if(L.k===5){const c=5,gx=fl(X/c),gy=fl(E/c);let b=9,bx=0,by=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const hx=(gx+x+.2+hash2(gx+x,gy+y)*.6)*c,hy=(gy+y+.2+hash2(gy+y+5,gx+x)*.6)*c,dd=Math.hypot(X-hx,E-hy)/(1.7+hash2(gx+x+9,gy+y)*1.5);if(dd<b){b=dd;bx=X-hx;by=hy-E}}if(b<1){nx=clamp(bx*.3,-.7,.7);ny=clamp(by*.3,-.8,.6);t=.35-b*.5-by*.06}else t-=.9}
  if(R<.07+A1*.05&&u>10)t-=1.3;
  // the end of a trunk the flood took with it
  const lx=fl(X/86),ly=fl(e/58);if(f&&hash2(lx+sd,ly*7+3)>.8){const hx=(lx+.3+hash2(lx,ly)*.4)*86,hy=(ly+.4+hash2(ly,lx+3)*.3)*58,rr=4+hash2(lx+1,ly)*3.5,dd=Math.hypot(X-hx,(e-hy)*1.08);if(dd<rr+1.4&&hy>14){if(dd>rr)t=-1.5;else{const g=dd/rr;p.set(i,j,5,(X-hx)/rr*.3,-(e-hy)/rr*.3,['#3a2430','#5c3b36','#85584a','#ac7d5e','#cda680'],g>.78?-.9:.2+Math.sin(dd*2.6)*.7,0);continue}}}
  // fallen earth along the foot
  const sc=(6+vnoise(X/31+sd,3)*24*clamp(rise/6)+vnoise(X/8,sd)*5)*clamp(rise/3)*(f?1:.25);let mt=m;if(u<sc){const v=u/sc;mt=D;t=-.75+v*.9+(hash2(fl(X/2),fl(Y/2))>.86?.9:0)+(hs>.93?-.8:0)+(vnoise(X/5,Y/3)-.5)*.9;nx*=.5;ny=-.45;if(v>.86)t-=.5}
  if(first<2.5)t=-1.6;const top=rise*TS-first;if(top<2.4){t=1.15;ny=-.75;mt=D}else if(top<6&&f)t-=.7;
  p.set(i,j,4,nx,ny,mt,t,0)}
 return any?p.bake({line:0}):0}
const cliffAt=(l,cx,cy)=>{const s=l._ca||(l._ca=new Map()),k=cy*256+cx;let v=s.get(k);if(v===undefined){v=0;for(let b=-1;b<=CH&&!v;b++)for(let a=-1;a<=CH;a++){const x=cx*CH+a,y=cy*CH+b;if(l.in(x,y)&&(l.face[y*l.W+x]||l.bank[y*l.W+x])){v=1;break}}s.set(k,v)}return v};
function walls(l,x0,x1,y0,y1,most){if(!l.face)return;let n=most;const a0=mx(0,fl(x0/CH)),a1=mn(fl((l.W-1)/CH),fl(x1/CH)),b0=mx(0,fl(y0/CH)),b1=mn(fl((l.H-1)/CH),fl(y1/CH));for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){if(!cliffAt(l,a,b))continue;const k='st_w'+l.n+'_'+a+'_'+b;if(!Atlas.all[k]){if(n<=0||Atlas.full)continue;n--;const c=cliff(l,a,b);if(!c){l._ca.set(b*256+a,0);continue}Atlas.get(k,()=>c)}GL.sprite(Atlas.all[k],(a+.5)*CH*TS,(b+1)*CH*TS,{flat:1,sink:0,z:-7e4+b})}}
// ---------- the ground, before anything has grown. It is laid out like something else and then worn down until nobody would think of it:
// one wide way with long gentle bends (mid, HALF), blocks on both sides at almost even distances, each block made of lots with their own height and
// narrow gaps between them. l.blocks=[{id,side:-1 far bank|1 near bank,x,y,w,h,spur,lots:[{x,y,w,h,z}],alleys:[{x,y,w,h}]}] in tiles, before the wearing, nearest to l.mouth first
const SIZE=[400,340],HALF=126,PLAIN=12,RIM=26,SHELF=5;
const midOf=l=>{const s=(l.seed%97)/97*TAU,H=l.H;return x=>H/2+13*Math.sin(x/88+s)+4*Math.sin(x/37+s*2)};
function layout(l,r,hx,side){const{W}=l,mid=midOf(l),B=[],P=46;let id=0;for(const sd of[-1,1]){const off=r.int(12);for(let x=-off;x<W;x+=P+r.int(5)-2){const w=P-9,cx=x+w/2,front=rd(mid(clamp(cx,0,W))+sd*HALF),b={id:id++,side:sd,x,w,h:32,y:sd<0?front-32:front,lots:[],alleys:[],spur:0};B.push(b);
   let a=0;const low=r.chance(.34)?r.int(3):-1;for(let n=0;a<w-6;n++){let lw=mn(w-a,10+r.int(5));if(w-a-lw<9)lw=w-a;const set=r.int(6),z=n===low?SHELF+(r.chance(.3)?3:0):r.pick([13,14,15,16,14,PLAIN]);b.lots.push({x:x+a,y:sd<0?front-15-set:front+set,w:lw,h:15,z});b.lots.push({x:x+a,y:sd<0?front-32:front+18,w:lw,h:14,z:r.pick([12,12,13,14,15])});a+=lw+2;if(a<w-4)b.alleys.push({x:x+a-2,y:b.y,w:2,h:32})}
   b.alleys.push({x,y:sd<0?front-18:front+15,w,h:3})}}
 // the block that stands forward, on the far bank, a long walk from the spring
 const far=B.filter(b=>b.side<0),t=hx-side*(58+r.int(18)),s=far.reduce((a,b)=>ab(b.x+b.w/2-t)<ab(a.x+a.w/2-t)?b:a);s.spur=1;{const cx=s.x+(s.w>>1),fy=s.y+s.h+22;s.lots=s.lots.filter(q=>q.y<s.y+10);s.lots.push({x:cx-15,y:fy-10,w:30,h:10,z:SHELF,front:1},{x:cx-13,y:s.y+8,w:12,h:fy-10-s.y-8,z:11},{x:cx+1,y:s.y+8,w:13,h:fy-10-s.y-8,z:11});s.alleys.push({x:cx-1,y:s.y+8,w:2,h:fy-10-s.y-8});s.cx=cx;s.fy=fy}
 return B}
// heights from the plan, then weather: every line wanders, corners go, thin things fall
function heights(l){const{W,H,N,blocks:B}=l,mid=midOf(l),sd=l.seed%83,raw=new Uint8Array(N),M=new Float32Array(W);for(let x=0;x<W;x++)M[x]=mid(x);
 // the plan itself, at any point
 const plan=(x,y)=>{const dy=y-M[clamp(x|0,0,W-1)],a=ab(dy);if(x<20||x>W-21)return x<13||x>W-14?PLAIN:SHELF;if(a<HALF-26&&!(dy<0&&a>HALF-36))return 0;let z=-1,ib=0;for(const b of B){if((dy<0)!==(b.side<0)||x<b.x-1||x>b.x+b.w)continue;ib=1;for(const q of b.lots)if(x>=q.x-1.2&&x<q.x+q.w+1.2&&y>=q.y&&y<q.y+q.h)z=mx(z,q.z);if(b.spur&&z<0&&a<HALF)return 0}
  if(z>=0)return z;if(a<HALF+3)return 0;if(ib)return PLAIN;return a<HALF+11?0:a<HALF+19?4:a<HALF+27?8:PLAIN};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=ab(y-M[x]);if(a<HALF-42&&x>28&&x<W-29)continue;const wx=x+(vnoise(x/15+sd,y/13)-.5)*11+(vnoise(x/5,y/5+sd)-.5)*4,wy=y+(vnoise(x/17,y/15+sd)-.5)*10+(vnoise(x/6+sd,y/6)-.5)*3.4;raw[i]=plan(wx,wy)}
 // worn: each spot takes the height most of its neighbours have
 let a=raw,b=new Uint8Array(N);const cnt=new Uint8Array(64);for(let k=0;k<4;k++){b.set(a);for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x,v=a[i];if(a[i-2]===v&&a[i+2]===v&&a[i-2*W]===v&&a[i+2*W]===v&&a[i-2*W-2]===v&&a[i+2*W+2]===v&&a[i-2*W+2]===v&&a[i+2*W-2]===v)continue;cnt.fill(0);let best=v,bn=0;for(let q=-2;q<3;q++)for(let p=-2;p<3;p++){const z=a[i+q*W+p],n=++cnt[z];if(n>bn){bn=n;best=z}}b[i]=best}[a,b]=[b,a]}
 // mountains of mud all round
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const e=mn(x,W-1-x,y,H-1-y);if(e<10&&e<6+(vnoise(x/14+sd,y/14)-.5)*6)a[y*W+x]=RIM}
 return a}
function gen(l,r){const{W,H,N}=l,k=l.n%5,P=EARTH[k],hard=mn(.35,l.hard),sd=l.seed%50;l.v3=true;l.marks=[];l.spots=[];l.rooms=[];l.relics=[];l.faces=[];l.canX=0;l.sunk=[];l.goal=.5;
 const side=l.side=r.chance(.5)?1:-1,mid=midOf(l),hx=(W>>1)+r.int(17)-8,hy=rd(mid(hx))-2,X=d=>hx+d*side;l.home=[hx,hy];l.blocks=layout(l,r,hx,side);const w=l.wall=heights(l),sp=l.blocks.find(b=>b.spur);
 // the hole in the hillside: where the terrace of the forward block meets what stands behind it, at the gap between two lots
 {let best=null;for(let x=sp.cx-9;x<sp.cx+9;x++)for(let y=sp.fy-24;y<sp.fy+4;y++){if(w[l.I(x,y)]!==SHELF||w[l.I(x,y-1)]<=SHELF)continue;const rise=w[l.I(x,y-1)]-SHELF,q=-ab(x-sp.cx);if(!best||q>best[0])best=[q,x,y,rise]}
  if(best){const[,x,y,rise]=best;for(let a=-4;a<5;a++)for(let b=-9;b<10+rise;b++){const i=l.I(x+a,y+b);if(b<0)w[i]=mx(w[i],SHELF+rise);else if(b<rise+4)w[i]=SHELF}l.mouth=[x,y+rise]}else l.mouth=[sp.cx,sp.fy-4]}
 relief(l);for(let a=-1;a<2;a++)for(let b=0;b<2;b++)l.solid[l.I(l.mouth[0]+a,l.mouth[1]-b)]=0;
 const dm=b=>Math.hypot(b.x+b.w/2-l.mouth[0],b.y+b.h/2-l.mouth[1]);l.blocks.sort((a,b)=>dm(a)-dm(b));
 // what each piece of ground is like. The troubles lie far out and never between the spring and the forward block
 const place=(d,a)=>[clamp(hx+Math.cos(a)*d*2.7,24,W-25)|0,clamp(hy+Math.sin(a)*d*2.1,40,H-41)|0],ax=sp.cx-hx,ay=sp.fy-hy,al=ax*ax+ay*ay,Z=l.zones=P.z.map(([nd,d,a,s,q])=>[nd,...place(d,a),s*1.5,mn(.98,q+hard)]).filter(([,x,y,s])=>{const u=clamp(((x-hx)*ax+(y-hy)*ay)/al);return Math.hypot(x-hx-ax*u,y-hy-ay*u)>s*1.5});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,hd=Math.hypot(x-hx,y-hy);l.need[0][i]=clamp(.42+.4*fbm(x/18+sd,y/18)+hard*.3-clamp(1-hd/16)*.18-[0,.1,.12,.16,.1][k]);l.need[4][i]=clamp(.2+.52*vnoise(x/14+40+sd,y/14)-clamp(1-hd/14)*.25);for(const[nd,cx,cy,s,q]of Z)if(ab(x-cx)<s*2.1&&ab(y-cy)<s*2)l.need[nd][i]=mx(l.need[nd][i],q*l.blob(x,y,cx,cy,s));if(x<2||y<2||x>=W-2||y>=H-2)l.solid[i]=1}
 l.block=(x,y,w,h,v=1)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(l.in(x+a,y+b))l.solid[l.I(x+a,y+b)]=v};
 l.put=(t,x,y,o={})=>{const p={t,x,y,v:o.v||0,...o};l.props.push(p);if(o.b)l.block(fl(x-o.b[0]/2+.5),fl(y-o.b[1]+.01),o.b[0],o.b[1]);return p};
 // one ledge, one spring, a little soft earth beside it, and the place you woke
 const px=X(7),py=hy-6;l.pod=[px+.5,py+.4];tiles('ledge',l.seed%3,side<0,0,(a,b)=>{const x=px+rd(side*2.375)+a,y=py+b+1,d=(x-px)*side;if(ab(x-px)<3&&y>py-2||y>py)return;l.solid[l.I(x,y)]=1});
 l.spring=l.pond=[X(-8),hy+2];l.plantAt=[X(-6),hy+3];l.soft=[l.plantAt];l.wake=[X(9)+.5,hy+6.5];l.fire=[-60,-60];l.hearth=[X(3)+.5,hy-3.6];l.stairs=[-60,-60];l.church=l.gate=null;
 // the bed of the stream that cut all this: down the middle, dry
 const bed=l.bed=new Uint8Array(N),run=l.run=[],by=x=>rd(mid(x)+15+5*Math.sin(x/23+sd));{let y=by(W-26);for(let x=W-26;x>25;x--){const t=by(x);run.push(y*W+x);while(y!==t){y+=y<t?1:-1;run.push(y*W+x)}}for(const i of run)for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const j=i+b*W+a;if(!l.solid[j]&&!w[j])bed[j]=1}}
 // how the land lies: down to the bed, and one long shallow trough from the foot of the forward block past the spring
 const L=l.low=new Float32Array(N),fy=sp.fy+7;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,u=clamp(((x-hx)*ax+(y-hy)*(fy-hy))/(ax*ax+(fy-hy)*(fy-hy))),g=Math.hypot(x-hx-ax*u+Math.sin(u*9+sd)*5,y-hy-(fy-hy)*u),d=Math.hypot(x-l.spring[0],y-l.spring[1]),q=ab(y-by(clamp(x,26,W-26)));L[i]=clamp(.42+mn(1,ab(y-mid(x))/HALF)*.22+(vnoise(x/21+sd*2,y/17)-.5)*.5+(vnoise(x/7+sd,y/7+9)-.5)*.2-clamp(1-g/6)*.22-clamp(1-q/4)*.3-clamp(1-d/9)*.12)}
 // the way on lies up there, beyond the rim. In a later land the way back lies on the floor
 {const tx=hx+side*rd(W*.3),y0=rd(mid(tx)-HALF-24);let y=y0;for(let t=1;t<50&&!clearAt(l,tx,y,PLAIN);t++)y=clamp(y0+(t%2?1:-1)*(t>>1),16,H-20);l.pass=[tx,y];for(let b=-2;b<3;b++)for(let a=-3;a<4;a++)l.keep[l.I(tx+a,y+b)]=1;if(l.n>0){l.back=[X(26),hy-14];for(let b=-2;b<3;b++)for(let a=-3;a<4;a++)l.keep[l.I(l.back[0]+a,l.back[1]+b)]=1}}
 // later lands have no hole in a hillside: there the ground sinks
 if(l.n>0){for(let t=0,b=null;t<900;t++){const d=r.range(40,90),a=r.range(0,TAU),x=rd(hx+Math.cos(a)*d*1.15),y=rd(hy+Math.sin(a)*d);if(!open(l,x-5,y-4,11,9)||w[l.I(x,y)]||bed[l.I(x,y)])continue;const q=L[l.I(x,y)];if(!b||q<b){b=q;l.sink=[x,y]}}if(!l.sink)l.sink=[X(-50),hy+30];for(let b=-3;b<4;b++)for(let a=-4;a<5;a++){const i=l.I(l.sink[0]+a,l.sink[1]+b);l.keep[i]=1;L[i]=mn(L[i],.05+Math.hypot(a/1.3,b)*.07)}}
 // stones: loose ones on the plain, more of them where the walls drop them, river stones in the bed
 const far=(x,y,d)=>Math.hypot(x-hx,y-hy)>d&&Math.hypot(x-l.wake[0],y-l.wake[1])>d,rocks=(x,y,n)=>{for(let j=0;j<n;j++){const X=x+j,Y=y+r.int(2);if(open(l,X,Y,1,1))l.put('rock',X+.5,Y+1,{v:r.int(8),b:[1,1],rock:1})}};
 for(let c=0,t=0;c<P.stone*4&&t<900;t++){const x=6+r.int(W-14),y=8+r.int(H-14);if(!far(x,y,22)||!open(l,x-3,y-2,8,5))continue;c++;rocks(x,y,1+r.int(3))}
 for(let c=0,t=0;c<70&&t<2500;t++){const x=22+r.int(W-44),y=30+r.int(H-60),i=l.I(x,y);if(l.solid[i]||!(l.face[i-W]||l.face[i-2*W])||ab(x-l.mouth[0])<6)continue;c++;rocks(x,y,1+r.int(2))}
 for(let c=0;c<40;c++){const i=r.pick(run);if(far(i%W,i/W|0,16))rocks(i%W,i/W|0,1)}
 // the ground's own marks: sand and a few very long cracks
 const clear=(x,y)=>{for(let b=-3;b<4;b+=3)for(let a=-8;a<9;a+=4){const i=l.I(clamp(x+a,1,W-2),clamp(y+b,1,H-2));if(l.solid[i]||bed[i])return false}return true},apart=(x,y,a,b)=>!l.marks.some(m=>ab(m.x-x)<a&&ab(m.y-y)<b);
 for(let i=0,t=0;i<P.dune*5&&t<1500;t++){const x=9+r.int(W-18),y=8+r.int(H-14);if(L[l.I(x,y)]<.42||!clear(x,y)||Math.hypot((x-hx)/1.5,y-hy)<9||!apart(x,y,11,4))continue;l.marks.push({t:'st_dune',a:[r.int(4)],x,y,f:1});i++}
 for(let i=0,t=0;i<P.rift*4&&t<900;t++){const x=10+r.int(W-20),y=9+r.int(H-16);if(!clear(x,y)||!apart(x,y,17,8)||Math.hypot((x-hx)/1.6,y-hy)<9)continue;l.marks.push({t:'st_rift',a:[r.int(4)],x,y,f:1});i++}
 l.marks.sort((a,b)=>a.y-b.y);
 for(let b=0;b<2;b++)for(let a=-2;a<3;a++)l.keep[l.I(px+a,py+b)]=1;l.start()}
const clearAt=(l,x,y,z)=>{for(let b=-3;b<4;b++)for(let a=-5;a<6;a++){if(!l.in(x+a,y+b))return false;const i=l.I(x+a,y+b);if(l.solid[i]||l.wall[i]!==z)return false}return true};
})()
