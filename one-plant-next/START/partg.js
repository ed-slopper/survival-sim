// ---------- the ground, before anything has grown. It is laid out like something else and then worn down until nobody would think of it:
// one wide way with long gentle bends (mid, HALF), blocks on both sides at almost even distances, each block made of lots with their own height and
// narrow gaps between them. l.blocks=[{id,side:-1 far bank|1 near bank,x,y,w,h,spur,lots:[{x,y,w,h,z}],alleys:[{x,y,w,h}]}] in tiles, before the wearing, nearest to l.mouth first
const SIZE=[400,364],HALF=128,PLAIN=16,RIM=28,SHELF=5,LEDGE=8;
const midOf=l=>{const s=(l.seed%97)/97*TAU,H=l.H;return x=>H/2+10+13*Math.sin(x/88+s)+4*Math.sin(x/37+s*2)};
function layout(l,r,hx,side){const{W}=l,mid=midOf(l),B=[],P=46;let id=0;for(const sd of[-1,1]){const off=r.int(12);for(let x=-off;x<W;x+=P+r.int(5)-2){const w=P-9,cx=x+w/2,front=rd(mid(clamp(cx,0,W))+sd*HALF),b={id:id++,side:sd,x,w,h:32,y:sd<0?front-32:front,lots:[],alleys:[],spur:0};B.push(b);
   let a=0;const low=r.chance(.34)?r.int(3):-1;for(let n=0;a<w-6;n++){let lw=mn(w-a,10+r.int(5));if(w-a-lw<9)lw=w-a;const set=r.int(6),z=n===low?(r.chance(.3)?10:SHELF):r.pick([PLAIN,PLAIN,PLAIN,20]);b.lots.push({x:x+a,y:sd<0?front-15-set:front+set,w:lw,h:15,z});b.lots.push({x:x+a,y:sd<0?front-32:front+18,w:lw,h:14,z:r.pick([PLAIN,PLAIN,PLAIN,20])});a+=lw+2;if(a<w-4)b.alleys.push({x:x+a-2,y:b.y,w:2,h:32})}
   b.alleys.push({x,y:sd<0?front-18:front+15,w,h:3})}}
 // the block that stands forward, on the far bank, a long walk from the spring
 const far=B.filter(b=>b.side<0),t=hx-side*(58+r.int(18)),s=far.reduce((a,b)=>ab(b.x+b.w/2-t)<ab(a.x+a.w/2-t)?b:a);s.spur=1;{const cx=s.x+(s.w>>1),fy=s.y+s.h+22;s.lots=s.lots.filter(q=>q.y<s.y+10);s.lots.push({x:cx-13,y:fy-10,w:28,h:10,z:LEDGE,front:1},{x:cx-22,y:fy-12,w:12,h:9,z:4,front:1},{x:cx-13,y:s.y+8,w:12,h:fy-10-s.y-8,z:PLAIN},{x:cx+1,y:s.y+8,w:13,h:fy-10-s.y-8,z:PLAIN});s.alleys.push({x:cx-1,y:s.y+8,w:2,h:fy-10-s.y-8});s.cx=cx;s.fy=fy}
 return B}
// heights from the plan, then weather: every line wanders, corners go, thin things fall
function heights(l){const{W,H,N,blocks:B}=l,mid=midOf(l),sd=l.seed%83,raw=new Uint8Array(N),M=new Float32Array(W);for(let x=0;x<W;x++)M[x]=mid(x);
 // corners toward the open are worn round, most of all where a block ends
 const cut=(b,q,x,y)=>{const v=b.side<0?q.y+q.h-y:y-q.y,L=x-q.x,R=q.x+q.w-x,o=q.front?9:0,ra=o||(q.x-b.x<3?9:3),rb=o||(b.x+b.w-q.x-q.w<3?9:3),ry=q.front?8:9,c=(d,k)=>{if(d>=k||v>=ry)return false;const m=(k-d)/k,n=(ry-v)/ry;return m*m+n*n>1};return c(L,ra)||c(R,rb)};
 // the plan itself, at any point
 const plan=(x,y)=>{const dy=y-M[clamp(x|0,0,W-1)],a=ab(dy);{const e=mn(x,W-1-x)-(1-a/HALF*a/HALF)*-14-(vnoise(y/33+sd,x<W/2?3:9)-.5)*34+(a>HALF*.62?(a-HALF*.62)*-.55:0);if(e<38)return e<22?PLAIN:e<29?10:SHELF}if(a<HALF-26&&!(dy<0&&a>HALF-36))return 0;let z=-1,ib=0;for(const b of B){if((dy<0)!==(b.side<0)||x<b.x-1||x>b.x+b.w)continue;ib=1;for(const q of b.lots)if(x>=q.x-1.2&&x<q.x+q.w+1.2&&y>=q.y&&y<q.y+q.h&&!cut(b,q,x,y))z=mx(z,q.z);if(b.spur&&z<0&&a<HALF)return 0}
  if(z>=0)return z;if(a<HALF+3)return 0;if(ib)return PLAIN;return a<HALF+11?0:a<HALF+18?5:a<HALF+25?10:PLAIN};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=ab(y-M[x]);if(a<HALF-42&&x>84&&x<W-85)continue;const wx=x+(vnoise(x/15+sd,y/13)-.5)*11+(vnoise(x/5,y/5+sd)-.5)*4,wy=y+(vnoise(x/17,y/15+sd)-.5)*10+(vnoise(x/6+sd,y/6)-.5)*3.4;raw[i]=plan(wx,wy)}
 // worn: each spot takes the height most of its neighbours have
 let a=raw,b=new Uint8Array(N);const cnt=new Uint8Array(64);for(let k=0;k<4;k++){b.set(a);for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x,v=a[i];if(a[i-2]===v&&a[i+2]===v&&a[i-2*W]===v&&a[i+2*W]===v&&a[i-2*W-2]===v&&a[i+2*W+2]===v&&a[i-2*W+2]===v&&a[i+2*W-2]===v)continue;cnt.fill(0);let best=v,bn=0;for(let q=-2;q<3;q++)for(let p=-2;p<3;p++){const z=a[i+q*W+p],n=++cnt[z];if(n>bn){bn=n;best=z}}b[i]=best}[a,b]=[b,a]}
 // mountains of mud all round
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(y<HZ+3){a[y*W+x]=PLAIN;continue}const e=mn(x,W-1-x,H-1-y);if(e<10&&e<4+(vnoise(x/14+sd,y/14)-.5)*6)a[y*W+x]=RIM}
 return a}
// every edge gets the slope and the breadth weather leaves: no notch, spike or step narrower than a few strides
function ease(l,w,R=3){const{W,H,N}=l,d=new Uint8Array(N),far=(S,v)=>{for(let i=0;i<N;i++)d[i]=S[i]===v?0:99;for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){if(!d[i])continue;let q=d[i];if(x&&d[i-1]+1<q)q=d[i-1]+1;if(y&&d[i-W]+1<q)q=d[i-W]+1;d[i]=q}for(let y=H-1,i=N-1;y>=0;y--)for(let x=W-1;x>=0;x--,i--){if(!d[i])continue;let q=d[i];if(x<W-1&&d[i+1]+1<q)q=d[i+1]+1;if(y<H-1&&d[i+W]+1<q)q=d[i+W]+1;d[i]=q}},S=new Uint8Array(N),o=new Uint8Array(N),lv=[...new Set(w)].filter(v=>v).sort((a,b)=>a-b);
 for(const t of lv){for(let i=0;i<N;i++)S[i]=w[i]>=t?1:0;far(S,0);for(let i=0;i<N;i++)S[i]=d[i]>R?1:0;far(S,1);for(let i=0;i<N;i++)S[i]=d[i]<=R?1:0;far(S,1);for(let i=0;i<N;i++)S[i]=d[i]<=R?1:0;far(S,0);for(let i=0;i<N;i++)if(d[i]>R)o[i]=t}w.set(o)}
function gen(l,r){const{W,H,N}=l,k=l.n%5,P=EARTH[k],hard=mn(.35,l.hard),sd=l.seed%50;l.v3=true;l.marks=[];l.spots=[];l.rooms=[];l.relics=[];l.faces=[];l.canX=0;l.sunk=[];l.goal=.5;
 const side=l.side=r.chance(.5)?1:-1,mid=midOf(l),hx=(W>>1)+r.int(17)-8,hy=rd(mid(hx))-2,X=d=>hx+d*side;l.home=[hx,hy];l.blocks=layout(l,r,hx,side);const w=l.wall=heights(l),sp=l.blocks.find(b=>b.spur);
 // the hole in the hillside: where the terrace of the forward block meets what stands behind it, at the gap between two lots
 {let best=null;for(let x=sp.cx-9;x<sp.cx+9;x++)for(let y=sp.fy-24;y<sp.fy+4;y++){if(w[l.I(x,y)]!==LEDGE||w[l.I(x,y-1)]<=LEDGE)continue;const rise=w[l.I(x,y-1)]-LEDGE,q=-ab(x-sp.cx);if(!best||q>best[0])best=[q,x,y,rise]}
  if(best){const[,x,y,rise]=best;for(let a=-10;a<11;a++){const X=x+a,t=smooth(clamp((ab(a)-2)/8)),z=q=>w[l.I(X,q)];let e=y,k=0;for(;k<14&&!(z(e)===LEDGE&&z(e-1)>LEDGE);k++)e=y+(k%2?1:-1)*(k+1>>1);if(k>=14&&t>.4)continue;if(k>=14)e=y;let f=e;while(f<e+16&&z(f)===LEDGE)f++;const E=rd(lerp(y,e,t)),Q=rd(lerp(y+rise+2,f,t));for(let q=E-9;q<Q;q++)w[l.I(X,q)]=q<E?mx(z(q),LEDGE+rise):LEDGE;for(let q=Q;q<f;q++)w[l.I(X,q)]=0}ease(l,w);let Y=y;for(let k=0;k<14&&!(w[l.I(x,Y)]===LEDGE&&w[l.I(x,Y-1)]>LEDGE);k++)Y=y+(k%2?1:-1)*(k+1>>1);l.mouth=[x,Y+w[l.I(x,Y-1)]-LEDGE]}else{ease(l,w);l.mouth=[sp.cx,sp.fy-4]}}
 const rock=()=>{l.solid.fill(0);relief(l);for(let a=-1;a<2;a++)for(let b=0;b<2;b++)l.solid[l.I(l.mouth[0]+a,l.mouth[1]-b)]=0};rock();
 // a hollow that would let you in and not out again lets nobody in
 l.hz=HZ;l.shut=leads(l,hx,hy).o;
 const dm=b=>Math.hypot(b.x+b.w/2-l.mouth[0],b.y+b.h/2-l.mouth[1]);l.blocks.sort((a,b)=>dm(a)-dm(b));
 // what each piece of ground is like. The troubles lie far out and never between the spring and the forward block
 const place=(d,a)=>[clamp(hx+Math.cos(a)*d*2.7,24,W-25)|0,clamp(hy+Math.sin(a)*d*2.1,40,H-41)|0],ax=sp.cx-hx,ay=sp.fy-hy,al=ax*ax+ay*ay,Z=l.zones=P.z.map(([nd,d,a,s,q])=>[nd,...place(d,a),s*1.5,mn(.98,q+hard)]).filter(([,x,y,s])=>{const u=clamp(((x-hx)*ax+(y-hy)*ay)/al);return Math.hypot(x-hx-ax*u,y-hy-ay*u)>s*1.5});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,hd=Math.hypot(x-hx,y-hy);l.need[0][i]=clamp(.42+.4*fbm(x/18+sd,y/18)+hard*.3-clamp(1-hd/16)*.18-[0,.1,.12,.16,.1][k]);l.need[4][i]=clamp(.2+.52*vnoise(x/14+40+sd,y/14)-clamp(1-hd/14)*.25);for(const[nd,cx,cy,s,q]of Z)if(ab(x-cx)<s*2.1&&ab(y-cy)<s*2)l.need[nd][i]=mx(l.need[nd][i],q*l.blob(x,y,cx,cy,s));if(x<2||y<HZ+1||x>=W-2||y>=H-2)l.solid[i]=1}
 l.block=(x,y,w,h,v=1)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(l.in(x+a,y+b))l.solid[l.I(x+a,y+b)]=v};
 l.put=(t,x,y,o={})=>{const p={t,x,y,v:o.v||0,...o};l.props.push(p);if(o.b)l.block(fl(x-o.b[0]/2+.5),fl(y-o.b[1]+.01),o.b[0],o.b[1]);return p};
 // one ledge, one spring, a little soft earth beside it, and the place you woke
 const px=X(7),py=hy-6;l.pod=[px+.5,py+.4];tiles('ledge',l.seed%3,side<0,0,(a,b)=>{const x=px+rd(side*2.375)+a,y=py+b+1,d=(x-px)*side;if(ab(x-px)<3&&y>py-2||y>py)return;l.solid[l.I(x,y)]=1});
 l.spring=l.pond=[X(-8),hy+2];l.plantAt=[X(-6),hy+3];l.soft=[l.plantAt];l.wake=[X(9)+.5,hy+6.5];l.fire=[-60,-60];l.hearth=[X(3)+.5,hy-3.6];l.stairs=[-60,-60];l.church=l.gate=null;
 // the bed of the stream that cut all this: down the middle, dry
 const bed=l.bed=new Uint8Array(N),run=l.run=[],by=x=>rd(mid(x)+15+5*Math.sin(x/23+sd));{let y=by(W-26);for(let x=W-26;x>25;x--){const t=by(x);run.push(y*W+x);while(y!==t){y+=y<t?1:-1;run.push(y*W+x)}}for(const i of run)for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const j=i+b*W+a;if(!l.solid[j]&&!w[j])bed[j]=1}}
 // how the land lies: down to the bed, and one long shallow trough from the foot of the forward block past the spring
 const L=l.low=new Float32Array(N),fy=sp.fy+7;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,u=clamp(((x-hx)*ax+(y-hy)*(fy-hy))/(ax*ax+(fy-hy)*(fy-hy))),g=Math.hypot(x-hx-ax*u+Math.sin(u*9+sd)*5,y-hy-(fy-hy)*u),d=Math.hypot(x-l.spring[0],y-l.spring[1]),q=ab(y-by(clamp(x,26,W-26)));L[i]=clamp(.42+mn(1,ab(y-mid(x))/HALF)*.22+(vnoise(x/21+sd*2,y/17)-.5)*.5+(vnoise(x/7+sd,y/7+9)-.5)*.2-clamp(1-g/6)*.22-clamp(1-q/4)*.3-clamp(1-d/9)*.12)}
 for(let x=26;x<W-26;x++){const y0=rd(mid(x)-19);for(let b=-1;b<2;b++){const i=l.I(x,y0+b);l.need[0][i]=clamp(l.need[0][i]-.07);l.need[4][i]=clamp(l.need[4][i]-.09)}}for(const b of l.blocks){const c=b.x+b.w+4.5;if(c<40||c>W-40)continue;const y0=rd(mid(c)),e=y0+b.side*(HALF-2);for(let y=y0+15;y!==e;y+=Math.sign(e-y)){const x=rd(c+(vnoise(y/19,b.id+sd)-.5)*7),k=.13*clamp(ab(y-hy)/40);for(let a=-1;a<2;a++){const i=l.I(x+a,y);L[i]=clamp(L[i]-(a?k*.6:k))}}}
 for(let x=30;x<W-30;x+=23){const y0=rd(mid(x)+36);for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)L[l.I(x+a,y0+b)]=clamp(L[l.I(x+a,y0+b)]-(a||b?.1:.18))}
 // the way on lies up there, beyond the rim. In a later land the way back lies on the floor
 {const wx=hx+side*rd(W*.3),wy=rd(mid(wx)-HALF-24);let tx=wx,y=wy,bd=1e9;for(let b=HZ+6;b<hy-60;b++)for(let a=20;a<W-20;a+=2){const d=ab(a-wx)+ab(b-wy)*1.5;if(d<bd&&(a-hx)*side>30&&clearAt(l,a,b,PLAIN)){bd=d;tx=a;y=b}}l.pass=[tx,y];for(let b=-2;b<3;b++)for(let a=-3;a<4;a++)l.keep[l.I(tx+a,y+b)]=1;if(l.n>0){l.back=[X(26),hy-14];for(let b=-2;b<3;b++)for(let a=-3;a<4;a++)l.keep[l.I(l.back[0]+a,l.back[1]+b)]=1}}
 // later lands have no hole in a hillside: there the ground sinks
 if(l.n>0){for(let t=0,b=null;t<900;t++){const d=r.range(40,90),a=r.range(0,TAU),x=rd(hx+Math.cos(a)*d*1.15),y=rd(hy+Math.sin(a)*d);if(!open(l,x-5,y-4,11,9)||w[l.I(x,y)]||bed[l.I(x,y)])continue;const q=L[l.I(x,y)];if(!b||q<b){b=q;l.sink=[x,y]}}if(!l.sink)l.sink=[X(-50),hy+30];for(let b=-3;b<4;b++)for(let a=-4;a<5;a++){const i=l.I(l.sink[0]+a,l.sink[1]+b);l.keep[i]=1;L[i]=mn(L[i],.05+Math.hypot(a/1.3,b)*.07)}}
 // stones: loose ones on the plain, more of them where the walls drop them, river stones in the bed
 const far=(x,y,d)=>Math.hypot(x-hx,y-hy)>d&&Math.hypot(x-l.wake[0],y-l.wake[1])>d,rocks=(x,y,n)=>{for(let j=0;j<n;j++){const X=x+j*2+(j>1?1:0),Y=y+(j?(j&1?2:-1)+r.int(2):0);if(l.in(X,Y)&&open(l,X,Y,1,1)&&(j<1||l.wall[l.I(X,Y)]===l.wall[l.I(x,y)]))l.put('rock',X+.5,Y+1,{v:r.int(8),b:[1,1],rock:1})}};
 for(let c=0,t=0;c<P.stone*4&&t<900;t++){const x=6+r.int(W-14),y=8+r.int(H-14);if(!far(x,y,22)||!open(l,x-3,y-2,8,5))continue;c++;rocks(x,y,1+r.int(3))}
 for(let c=0,t=0;c<70&&t<2500;t++){const x=22+r.int(W-44),y=30+r.int(H-60),i=l.I(x,y);if(l.solid[i]||!(l.face[i-W]||l.face[i-2*W])||ab(x-l.mouth[0])<6)continue;c++;rocks(x,y,1+r.int(2))}
 for(let c=0;c<40;c++){const i=r.pick(run);if(far(i%W,i/W|0,16))rocks(i%W,i/W|0,1)}
 // great blocks that came off the walls, close to where they came from
 l.fell=[];for(let c=0,t=0;c<46&&t<4000;t++){const s=r.pick([2,3,3,4,5]),x=24+r.int(W-54),y=26+r.int(H-50),i=l.I(x,y);let f=0;for(let b=1;b<7&&!f;b++)f=l.face[i-b*W];if(!f||f<1||l.wall[i]||ab(x-l.mouth[0])<9||l.fell.some(q=>ab(q.x-x)<9&&ab(q.y-y)<6)||!open(l,x-1,y-1,s+2,4))continue;let hi=0;for(let b=1;b<20;b++)hi=mx(hi,l.wall[i-b*W]||0);if(hi<8)continue;c++;l.fell.push({x,y,s,v:r.int(7)});l.block(x,y,s,s>3?2:1)}
 // the ground's own marks: sand and a few very long cracks
 const clear=(x,y)=>{for(let b=-3;b<4;b+=3)for(let a=-8;a<9;a+=4){const i=l.I(clamp(x+a,1,W-2),clamp(y+b,1,H-2));if(l.solid[i]||bed[i])return false}return true},apart=(x,y,a,b)=>!l.marks.some(m=>ab(m.x-x)<a&&ab(m.y-y)<b);
 for(let i=0,t=0;i<P.dune*5&&t<1500;t++){const x=9+r.int(W-18),y=8+r.int(H-14);if(L[l.I(x,y)]<.42||!clear(x,y)||Math.hypot((x-hx)/1.5,y-hy)<9||!apart(x,y,11,4))continue;l.marks.push({t:'st_dune',a:[r.int(4)],x,y,f:1});i++}
 for(let i=0,t=0;i<P.rift*4&&t<900;t++){const x=10+r.int(W-20),y=9+r.int(H-16);if(!clear(x,y)||!apart(x,y,17,8)||Math.hypot((x-hx)/1.6,y-hy)<9)continue;l.marks.push({t:'st_rift',a:[r.int(4)],x,y,f:1});i++}
 l.marks.sort((a,b)=>a.y-b.y);
 for(let b=0;b<2;b++)for(let a=-2;a<3;a++)l.keep[l.I(px+a,py+b)]=1;l.start();l.soil0=Uint8Array.from(l.soil,v=>v*255)}
const clearAt=(l,x,y,z)=>{for(let b=-5;b<4;b++)for(let a=-7;a<8;a++){if(!l.in(x+a,y+b))return false;const i=l.I(x+a,y+b);if(l.solid[i]||l.wall[i]!==z)return false}return true};
// every spot from which you get home on your own feet: walking, and sliding where it goes down. o: 1 where you would not
function leads(l,hx,hy){const{W,N}=l,o=new Uint8Array(N),q=[l.I(hx,hy)];let n=0;for(let i=0;i<N;i++)o[i]=l.solid[i]?0:1;o[q[0]]=0;for(let k=0;k<q.length;k++){const i=q[k],x=i%W,y=i/W|0;for(const[a,b]of DIR){if(!l.in(x+a,y+b))continue;let j=i+a+b*W;if(l.solid[j]){const B=beyond(l,x,y,a,b,1);if(!B||B.rise<0)continue;j=l.I(B.x,B.y)}if(o[j]===1){o[j]=0;q.push(j)}}}for(let i=W*15;i<N;i++)n+=o[i];return{o,n}}
