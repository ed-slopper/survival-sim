'use strict';
// ---------- the second land. The floor of a sea that was taken away: wide, white, flat, open to the north as far as one can see.
// What is special: the ground is salt. Plants that learn to drink it blush red, and behind them it turns sweet and brown and everything else can follow.
// It lies like a coast that sank: a shore in the south with four worn tongues reaching out, long low humps that lie all the same way, a reef full of holes in the west, a last strip of water in the north.
// l.salt0: the salt as the land was made. Kept in l.ex.salt: how far each tile has been washed, 0 to 200
const Quay=(()=>{
const ab=Math.abs,rd=Math.round,fl=Math.floor,mn=Math.min,mx=Math.max;
const HZ=14,DIRT=['#57525e','#7a737a','#a0969a','#c2b5ae','#dccfc0'],SALT_=['#a7a8bf','#c6c9d8','#dfe0e6','#f0ece9','#fdf8f0'],GRASS=['#27565a','#33786a','#4f9b78','#7cbc88','#b0d9a0'],
 // chalk, sea clay, shell sand, old peat, a bed of shells, a gravel of the shore
 TONE=[['#6d6c80','#918f9f','#b7b4bb','#d6d1cf','#efe9e0'],['#36505a','#4f7074','#71938e','#98b4a8','#c0d2c0'],['#6a5148','#94755e','#bb9b7a','#d8bf9a','#ecdcba'],['#2e2f42','#45465a','#626174','#85828f','#aba6ac'],['#8d8a9c','#b3afb8','#d3cdcb','#e9e2d8','#fbf5e8'],['#4c4654','#6d6470','#918690','#b5a9aa','#d5cac2']];
const v=l=>!!(l&&l.salt0&&!l.deep);
// ---------- heights
function plan(l,r){const{W,H}=l,sd=l.seed%83,T=[],gap=rd(W/5.1),t0=rd(W*.2)+r.int(8);for(let k=0;k<4;k++)T.push({x:t0+k*gap+r.int(7)-3,l:21+r.int(12),w:7.5+r.next()*2.5,z:k===1?6:4,m:.34+r.next()*.2,q:r.chance(.5)?1:-1});
 const sh=x=>H-29+(vnoise(x/19+sd,3)-.5)*9,ye=rd(H*.5)+r.int(13)-6,th=.3+r.next()*.12,B=[];
 // the humps: a row where the water was deepest, then one that never got there
 for(let k=0;k<5;k++)B.push({x:rd(W*.31)+k*rd(W*.125)+r.int(7),y:rd(H*.33)+(k%2)*9+r.int(9),L:11+r.next()*4,w:4+r.next(),a:th+(r.next()-.5)*.14,s:r.chance(.5)?1:-1});B.push({x:rd(W*.42)+r.int(10),y:rd(H*.56)+r.int(8),L:8,w:3.6,a:th+.5,s:1});
 return{T,sh,ye,B,f(x,y){let z=0;const e=y-sh(x);if(e>0)z=e<8?4:e<17?9:14;for(const t of T){const v_=sh(t.x)-y,u=x-t.x-v_*t.m,q=u*t.q/t.w,e=v_/t.l;/* they all lean one way, broken off square, one corner gone, the outer part sunk lower */if(v_>=-2&&e<1&&ab(q)<1+mx(0,6-v_)*.12&&!(e>.68&&q>.1)&&!(e>.3&&e<.42&&q<-.55))z=mx(z,e>.6?2:t.z);}
  // the bank one comes through
  {const d=x-(W-25)-(vnoise(y/13,sd+4)-.5)*9;if(d>0&&ab(y-ye)>8+(vnoise(x/5,sd)-.5)*3){const o=y<ye?ye-y-8:99;z=mx(z,mn(d<7?4:d<14?9:15,o<7?4:o<14?9:15))}}
  for(const b of B){const c=Math.cos(b.a),s=Math.sin(b.a),u=((x-b.x)*c+(y-b.y)*s)*b.s/b.L,q=((y-b.y)*c-(x-b.x)*s)/b.w;if(u<-1||u>1)continue;const m=u>0?1-u**1.7:u<-.82?.72:1-.1*ab(u);if(ab(q)<m)z=mx(z,ab(q)<m*.5&&u<.55&&u>-.75?4:2)}
  // the reef
  {const w=52+(vnoise(y/23,sd+8)-.5)*22,d=w-x;if(d>0&&e<-6&&y>HZ+12){const n=fbm(x/19+sd,y/15+sd),k=clamp(d/16);if(n>.63-k*.1)z=mx(z,n>.7-k*.09?8:4)}}
  if(x<9+(vnoise(y/9,sd+2)-.5)*7&&e<0)z=mx(z,x<4?15:9);return z}}}
function gen(l,r){const{W,H,N}=l,sd=l.seed%50,I_=Start.I_;Object.assign(l,{v3:true,marks:[],spots:[],rooms:[],relics:[],faces:[],canX:0,sunk:[],goal:.5,side:1,blocks:[],tones:TONE});
 l.L={...l.L,dirt:DIRT,grass:GRASS};l.pal={...l.pal,dirt:P5(DIRT),grass:P5(GRASS),salt:P5(SALT_)};l._yw=rd(H*.42)+r.int(20);
 const P=l.plan=plan(l,r),raw=new Uint8Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x+(vnoise(x/13+sd,y/11)-.5)*8+(vnoise(x/4.6,y/4.6+sd)-.5)*3,Y=y+(vnoise(x/14,y/12+sd)-.5)*7+(vnoise(x/5+sd,y/5)-.5)*2.6;raw[y*W+x]=y<HZ+8?0:P.f(X,Y)}
 let a=raw,b=new Uint8Array(N);const cnt=new Uint8Array(32);for(let k=0;k<3;k++){b.set(a);for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=y*W+x;cnt.fill(0);let best=a[i],bn=0;for(let q=-2;q<3;q++)for(let p=-2;p<3;p++){const z=a[i+q*W+p],n=++cnt[z];if(n>bn){bn=n;best=z}}b[i]=best}[a,b]=[b,a]}
 const w=l.wall=a;I_.ease(l,w,2);
 // the shore keeps its south side closed: high ground to the edge
 for(let y=H-5;y<H;y++)for(let x=0;x<W;x++)w[y*W+x]=14;
 // where one comes in from the ravine
 {let y=P.ye;for(let q=0;q<9;q++){const s=[q,-q].find(s=>!w[l.I(W-6,P.ye+s)]&&!w[l.I(W-16,P.ye+s)]);if(s!==undefined){y=P.ye+s;break}}l._ye=y;for(let x=W-30;x<W;x++)for(let b=-3;b<6;b++)w[l.I(x,y+b)]=0}
 l.solid.fill(0);Start.relief(l);
 // home: on the bottom, in the lee of a tongue, where the only sweet water comes up
 const t=P.T[2];let hx=rd(t.x+t.w+15),hy=rd(P.sh(t.x+15)-14);const room=(x,y)=>{for(let b=-9;b<10;b++)for(let a=-11;a<14;a++)if(!l.in(x+a,y+b)||l.solid[l.I(x+a,y+b)]||w[l.I(x+a,y+b)])return 0;return 1};{let bd=1e9,B=null;for(let y=hy-30;y<hy+12;y++)for(let x=hx-24;x<hx+30;x++){const d=Math.hypot(x-hx,(y-hy)*1.3);if(d<bd&&room(x,y)){bd=d;B=[x,y]}}if(B)[hx,hy]=B}l.home=[hx,hy];
 const px=hx+7,py=hy-6;l.pod=[px+.5,py+.4];I_.tiles('ledge',l.seed%3,false,0,(a,b)=>{const x=px+2+a,y=py+b+1;if(ab(x-px)<3&&y>py-1||y>py)return;l.solid[l.I(x,y)]=1});
 l.spring=l.pond=[hx-6,hy+2];l.plantAt=[hx-4,hy+3];l.soft=[l.plantAt];l.wake=[hx+9.5,hy+6.5];l.fire=[-60,-60];l.hearth=[hx+3.5,hy-3.6];l.stairs=[-60,-60];l.church=l.gate=null;
 l.hz=HZ;
 // ---- the ground. Salt lies thickest where water stood last; the shore and the sheltered corner by the spring have the least
 const L=l.low=new Float32Array(N),n=l.need,by=x=>rd(HZ+16+H*.12+9*Math.sin(x/31+sd)+4*Math.sin(x/12));l.bed=new Uint8Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,hd=Math.hypot((x-hx)/1.15,y-hy),e=P.sh(x)-y;L[i]=clamp(.3+clamp((y-HZ)/H)*.3+(vnoise(x/23+sd*2,y/19)-.5)*.5+(vnoise(x/7+sd,y/7+9)-.5)*.16-clamp(1-hd/9)*.12);
  let s=.5+clamp(e/70)*.42+(fbm(x/15+sd,y/11+5)-.5)*.62;if(e<9)s-=.3;if(w[i]>3)s-=.34;s*=smooth(clamp((hd-7-vnoise(x/5,y/5+sd)*6)/15));s=mx(s,y<HZ+14?.8:0);
  n[0][i]=clamp(.34+.3*fbm(x/18+sd,y/18)-clamp(1-hd/16)*.2);n[1][i]=clamp(s,0,.98);n[2][i]=0;n[3][i]=0;n[4][i]=clamp(.16+.34*vnoise(x/14+40+sd,y/14)-clamp(1-hd/14)*.2);if(x<2||x>=W-2||y>=H-2||y<=HZ)l.solid[i]=1}
 for(let b=-2;b<3;b++)for(let x=W-2;x<W;x++)l.solid[l.I(x,l._ye+b)]=0;
 // the water that is left, and pans where it stands
 for(let x=0;x<W;x++){const y1=HZ+1+vnoise(x/21,sd+3)*8+(vnoise(x/5,sd)-.5)*2;for(let y=HZ-1;y<y1;y++){const i=y*W+x;l.water[i]=1;w[i]=0}}
 l.brine=[];for(let k=0,t=0;k<5&&t<600;t++){const x=70+r.int(W-120),y=HZ+22+r.int(rd(H*.42)),s=3+r.next()*2.4;let ok=Math.hypot(x-hx,y-hy)>34&&!l.brine.some(q=>Math.hypot(q[0]-x,q[1]-y)<30);for(let b=-7;b<8&&ok;b+=2)for(let a=-10;a<11;a+=2)if(w[l.I(x+a,y+b)])ok=false;if(!ok)continue;k++;l.brine.push([x,y,s]);for(let b=-7;b<8;b++)for(let a=-10;a<11;a++){const d=Math.hypot(a/1.7,b)+(fbm((x+a)/3,(y+b)/3)-.5)*2.4;if(d<s)l.water[l.I(x+a,y+b)]=1}}
 // no stream ever ran here, but the last of the tide drew one line on its way out
 l.run=[];for(let x=W-34;x>30;x--){const i=l.I(x,by(x));if(!w[i]&&!l.water[i])l.run.push(i)}
 l.block=(x,y,w_,h,v_=1)=>{for(let b=0;b<h;b++)for(let a=0;a<w_;a++)if(l.in(x+a,y+b))l.solid[l.I(x+a,y+b)]=v_};
 l.put=(t,x,y,o={})=>{const p={t,x,y,v:o.v||0,...o};l.props.push(p);if(o.b)l.block(fl(x-o.b[0]/2+.5),fl(y-o.b[1]+.01),o.b[0],o.b[1]);return p};
 l.shut=I_.leads(l,hx,hy).o;l.doors=[{to:0,at:[W-15.5,l._ye+1],hit:m=>m.x>W-13.4&&ab(m.y-l._ye)<9&&!w[l.I(m.x,m.y)]}];
 // the hole in the reef where the land goes on
 {let b=null;for(let y=HZ+20;y<H-46;y++)for(let x=12;x<48;x++){if(w[l.I(x,y)]||l.shut[l.I(x,y)]||!I_.open(l,x-3,y-2,7,5))continue;const d=x*1.6+ab(y-l._yw);if(!b||d<b[0])b=[d,x,y]}l.pass=b?[b[1],b[2]]:[hx-30,hy];for(let q=-2;q<3;q++)for(let p=-3;p<4;p++)l.keep[l.I(l.pass[0]+p,l.pass[1]+q)]=1}
 {let b=null;for(let t=0;t<1200;t++){const d=r.range(34,80),a=r.range(Math.PI,TAU),x=rd(hx+Math.cos(a)*d*1.15),y=rd(hy+Math.sin(a)*d);if(!l.in(x-6,y-6)||!l.in(x+6,y+6)||y<HZ+20||!I_.open(l,x-5,y-4,11,9)||w[l.I(x,y)]||l.shut[l.I(x,y)])continue;const q=L[l.I(x,y)];if(!b||q<b[0])b=[q,x,y]}l.sink=b?[b[1],b[2]]:[hx-30,hy-18];for(let b=-3;b<4;b++)for(let a=-4;a<5;a++){const i=l.I(l.sink[0]+a,l.sink[1]+b);l.keep[i]=1;L[i]=mn(L[i],.05+Math.hypot(a/1.3,b)*.07)}}
 // blocks that came off the reef and the shore; a few loose stones; nothing at all on the open white
 l.fell=[];for(let c=0,t=0;c<13&&t<3000;t++){const s=r.pick([2,2,3,4]),x=12+r.int(W-46),y=HZ+14+r.int(H-46),i=l.I(x,y);let f=0;for(let b=1;b<6&&!f;b++)f=l.face[i-b*W];if(!f||w[i]||l.fell.some(q=>ab(q.x-x)<9&&ab(q.y-y)<6)||!I_.open(l,x-1,y-1,s+2,4)||Math.hypot(x-hx,y-hy)<14)continue;c++;l.fell.push({x,y,s,v:r.int(7)});l.block(x,y,s,s>3?2:1)}
 for(let c=0,t=0;c<34&&t<2500;t++){const x=8+r.int(W-42),y=HZ+12+r.int(H-30),i=l.I(x,y);if(!I_.open(l,x,y,1,1)||n[1][i]>.4&&!(l.face[i-W]||l.face[i-2*W])||Math.hypot(x-hx,y-hy)<11)continue;c++;l.put('rock',x+.5,y+1,{v:r.int(8),b:[1,1],rock:1})}
 // plates of crust pushed up against each other, in long lines
 l.crust=[];for(let c=0,t=0;c<30&&t<2500;t++){const x=24+r.int(W-58),y=HZ+16+r.int(rd(H*.62)),i=l.I(x,y);if(!I_.open(l,x-4,y-1,9,3)||n[1][i]<.62||Math.hypot(x-hx,y-hy)<20||l.crust.some(q=>ab(q.x-x)<12&&ab(q.y-y)<6))continue;c++;l.crust.push({x,y,v:r.int(5)})}
 for(let b=0;b<2;b++)for(let a=-2;a<3;a++)l.keep[l.I(px+a,py+b)]=1;l.far=far;
 l.hollow=(x,y)=>w[y*W+x]?0:clamp((l.salt0[y*W+x]-.5)*1.7)*(.55+.45*vnoise(x/9+sd,y/6));
 White.lay(l,r,HZ);l.salt0=Float32Array.from(n[1]);l.start();White.soil(l);l.soil0=Uint8Array.from(l.soil,v=>v*255)}
// ---------- salt. Each morning a plant that bears it takes some up, from under itself and from round about. Rain washes a little out of all of it
const power=s=>speciesPower(s,1,{cold:0,dark:0});
const sw=l=>{if(l._sw)return l._sw;const e=l.ex=l.ex||{},t=e.salt;let a=null;if(typeof t==='string'){a=Game.unpack(t,Uint8Array);if(a.length!==l.N)a=null}return l._sw=a||new Uint8Array(l.N)};
function wash(l){const a=sw(l),n=l.need[1],s=l.salt0,B=l.tB;for(let i=0;i<l.N;i++){n[i]=s[i]*(1-a[i]/200);if(B)B[i*4+1]=n[i]*255}if(GL.land===l)GL.land=null}
function*morningG(l0){for(const l of G.lands)if(v(l)&&(l===l0||G.day%2===0))yield*day(l)}
function*day(l){const a=sw(l),W=l.W,k=l===G.land?1:2,A=new Uint16Array(l.N),S=G.species,P=S.map(power),wt=typeof Water!=='undefined'&&Water.of(l);
 for(let i=W*2;i<l.N-W*2;i++){if(i%9000===0)yield;if(l.rain&&!l.wall[i])A[i]+=2;if(wt&&wt._M&&wt._M[i]>.5&&!l.water[i])A[i]+=3;const id=l.live[i];if(!id||l.age[i]<8)continue;const p=P[id-1]||0;if(p<.2)continue;const q=mn(1.6,p*1.4);A[i]+=q*13;for(const d of[1,-1,W,-W])A[i+d]+=q*7;for(const d of[W+1,W-1,1-W,-1-W])A[i+d]+=q*4;for(const d of[2,-2,2*W,-2*W])A[i+d]+=q*2.2}
 if(l.wetland)White.wash(l,A,a);for(let i=0;i<l.N;i++)if(A[i])a[i]=mn(200,a[i]+A[i]*k);wash(l);yield}
// ---------- looks
const bay=(x,y)=>[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]][y&3][x&3]/16,one=c=>[c,c,c,c,c];
const FAR=.12,PV=178,UP=44;
// far out: water, then white floor without end, paler and bluer, and where it meets the sky a thin dark line, dead straight. It could be haze
function away(l,k){const p=new Sculpt(PV,HZ*TS,3),B=HZ*TS-UP,sd=l.seed%71,S=['#8fb0c8','#a9c2d0','#c6d3d6','#e0ddd2','#efe2cc'];for(let i=0;i<PV;i++){const x=k*PV+i;for(let y=0;y<HZ*TS;y++){const u=y-B,d=bay(i,y);let c;if(u<0){c=S[clamp(rd(clamp(y/B)*4.2+d-.5),0,4)];if(u>-3)c='#8fa3b6';else if(u>-5&&d>.4)c=mix(c,'#8fa3b6',.5)}
   else{const q=u/UP,e=vnoise(x/(18+q*70)+y*.11,y/(1.5+q*7)+sd),f=clamp(q*1.1+(d-.5)*.14);c=mix('#c3ccd6','#f3ede4',f);if(e>.66)c=mix(c,'#a9bccb',.5-q*.2);else if(e<.25)c=mix(c,'#fdf9f0',.7);
    // small dark reefs, very far
    const g=fl(x/61),rx=(g+.3+hash2(g,sd)*.4)*61,ry=6+hash2(g+3,sd)*20,rw=5+hash2(g,sd+5)*13;if(hash2(g+9,sd)>.42&&ab(x-rx)<rw&&u<ry&&u>ry-(2+ry*.16)*(1-Math.pow(ab(x-rx)/rw,2))*(.6+vnoise(x/3,g)*.8))c=mix('#8b93a9','#b7b3bb',f*.5+(d>.6?.25:0));
    if(q>.72){const w=clamp((q-.72)/.2+(vnoise(x/21,sd)-.5)*.5+(d-.5)*.3);c=mix(c,e>.6?'#a7d0d0':'#6fa3b0',w)}}
   p.set(i,y,2,0,0,one(c),0,0,1)}}return p.bake({line:0})}
function far(l,vw){const c=Game.cam;if(!c||c[1]>HZ*TS+8||l.deep)return;const q=c[0]*FAR,y=HZ*TS;for(let k=0;k<8;k++){const x=rd(c[0]-q)+k*PV;if(x<c[0]+vw&&x+PV>c[0])GL.sprite(Atlas.get('qy_f'+k,()=>away(l,k)),x+PV/2,y+8,{flat:1,sink:0,z:-6.93e4})}
 if(c[1]<10)for(let x=fl(c[0]/64)*64;x<c[0]+vw+64;x+=64)GL.sprite(Atlas.get('qy_s',()=>{const p=new Sculpt(64,240,3);p.rect(0,0,64,240,one('#8fb0c8'),{flat:1});return p.bake({line:0})}),x+32,12,{flat:1,sink:0,z:-6.95e4})}
// crust that has broken and slid over itself
function plates(v_){const W=132,H=34,p=new Sculpt(W,H,v_+5),C=['#8a8aa6','#b4b6ca','#d9d9e2','#f1ede9','#ffffff'];let x=6;for(let k=0;x<W-24;k++){const w=9+hash2(k,v_)*15,y=22+Math.sin(k*.9+v_)*4,h=3+hash2(v_,k)*6,t=(hash2(k,v_+3)-.5)*6;for(let i=0;i<w;i++){const u=i/w,top=y-h*(.35+.65*u)+t*(u-.5)*.5+(vnoise((x+i)/2.5,k)-.5)*1.5;for(let j=rd(top);j<y+2;j++)p.set(x+i,j,4+k,0,j-top<1.6?-.6:.1,C,j-top<1.6?.8:-1.1+(hash2(x+i,j)-.5)*.5)}for(let i=-2;i<w*.8;i++)if(hash2(i,k+v_)>.3)p.set(x+i,y+2,1,0,0,C,-1.2);x+=w*.72}return p.bake({line:0})}
// where the salt lies thick it has dried in great plates, each with a raised rim. One pattern of sixteen by sixteen tiles that joins on to itself, cut in sixteen; a piece is laid where all of its ground is salt
let NET=null;function net(){if(NET)return NET;const Z=256,r=new Rng(41),P=[];for(let b=0;b<4;b++)for(let a=0;a<4;a++)if((a*7+b*5)%9)P.push([(a+.5+(r.next()-.5)*.95)*64,(b+.5+(r.next()-.5)*.95)*64]);const e=new Float32Array(Z*Z);for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const X=x+Math.sin(y*Math.PI/32)*2.5+Math.sin(y*Math.PI/12.8+1)*1.4,Y=y+Math.sin(x*Math.PI/32+2)*2.5+Math.sin(x*Math.PI/12.8)*1.4;let d1=1e9,d2=1e9;for(const p of P){let dx=ab(X-p[0])%Z,dy=ab(Y-p[1])%Z;dx=mn(dx,Z-dx);dy=mn(dy,Z-dy)*1.35;const d=Math.hypot(dx,dy);if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}e[y*Z+x]=d2-d1}return NET=e}
const rim=k=>Atlas.get('qy_n'+k,()=>{const e=net(),x0=(k&3)*64,y0=(k>>2)*64,p=new Sculpt(64,64,3),HI=one('#ffffff'),LO=one('#9aa0bd'),MI=one('#c3c7d8');for(let y=0;y<64;y++)for(let x=0;x<64;x++){const X=x0+x,Y=y0+y,q=e[Y*256+X],u=e[((Y+254)&255)*256+X],h=hash2(X>>1,Y>>1);if(q<1.9){if(h>.1)p.set(x,y,3,0,-.5,HI,0,0,1)}else if(u<1.9){if(h>.16)p.set(x,y,2,0,.3,LO,0,0,1)}else if(e[((Y+253)&255)*256+X]<1.9&&h>.55)p.set(x,y,2,0,.3,MI,0,0,1)}return p.bake({line:0})});
function rims(l,w){const n1=l.need[1],W=l.W,W_=l.wall,ok=(x,y)=>{if(!l.in(x,y)||y<=HZ)return false;const i=y*W+x;return n1[i]>.52&&!W_[i]&&!l.water[i]&&!l.face[i]};for(let Y=fl(w.y0/4);Y<=w.y1/4+1;Y++)for(let X=fl(w.x0/4);X<=w.x1/4+1;X++){const x=X*4,y=Y*4;if(ok(x,y)&&ok(x+3,y)&&ok(x,y+3)&&ok(x+3,y+3)&&ok(x+1,y+2)&&ok(x+2,y+1))GL.sprite(rim((X&3)+(Y&3)*4),(x+2)*TS,(y+4)*TS,{flat:1,sink:0,z:-6.6e4})}}
function draw(l,w){if(!v(l))return;rims(l,w);for(const q of l.crust)if(q.x>w.x0-6&&q.x<w.x1+6&&q.y>w.y0-2&&q.y<w.y1+3&&l.need[1][l.I(q.x,q.y)]>.36)GL.sprite(Atlas.get('qy_p'+q.v,()=>plates(q.v)),(q.x+.5)*TS,(q.y+1)*TS,{sink:0,flat:1,z:-6.4e4});
 // white dust running low over the ground when it blows
 if(!G.deep){const t=G.time,dt=clamp(t-(l._qt||t),0,.05);l._qt=t;if(rnd()<dt*9*(.3+(w.wind||.5))){const x=w.x0+rnd()*(w.x1-w.x0),y=w.y0+2+rnd()*(w.y1-w.y0-8),i=l.in(x,y)?l.I(x,y):0;if(i&&l.need[1][i]>.45&&!l.wall[i]&&!l.water[i])Juice.bit({x,y,z:.05+rnd()*.2,vx:3+rnd()*2.4,vy:(rnd()-.5)*.4,vz:.05,g:0,c:rnd()<.7?'#ffffff':'#d6d8e4',w:1,l:.9})}}}
// what stands in salt blushes
if(typeof GL!=='undefined'){const fx=GL.fx;GL.fx=(a,k,s,X,Y,o)=>{if(fx)fx(a,k,s,X,Y,o);const l=G.land;if(!l||!l.salt0||G.deep||s.flex!==1||o.flat)return;const x=X/TS|0,y=fl(Y/TS-.2);if(!l.in(x,y))return;const q=clamp((l.need[1][y*l.W+x]-.2)*2.2);if(q<=0)return;a[k-8]*=1+.5*q;a[k-7]*=1-.42*q;a[k-6]*=1+.12*q}}
let tied=0;function init(){if(!tied){tied=1;if(typeof Weather!=='undefined'&&Weather.light){const was=Weather.light;Weather.light=(l,sky)=>{const S=was(l,sky);if(v(l)){
   // white ground gives the sky back: hardly any dark in the shadows at noon
   // what the wind carries here is salt: it makes the air white, not red
   let w=null;try{w=Season.at(l)}catch(e){}const u=w&&w.dust>.02?clamp(w.dust):0;if(u){S.sunC=S.sunC.map((q,i)=>q/lerp(1,[.62,.4,.24][i],u)*lerp(1,.62,u));S.amb=S.amb.map((q,i)=>q/lerp(1,[1.02,.78,.6][i],u)*lerp(1,1.06,u))}
   const n=clamp((S.sunC[0]+S.sunC[1])*.8);S.amb=S.amb.map((q,i)=>q*(1+n*[-.1,-.05,.1][i]));S.sunC=S.sunC.map(q=>q*(1-.1*n))}return S}}
  const sv=Game.save;Game.save=function(){for(const l of G.lands||[])if(l._sw)(l.ex=l.ex||{}).salt=Game.pack(l._sw);return sv.call(this)}}for(const l of G.lands||[])if(v(l)){l._sw=null;wash(l)}}
return{gen,init,morningG,draw,wash,sw,power,v,HZ,sweet:l=>{let a=0,b=0;for(let i=0;i<l.N;i++)if(l.salt0[i]>.42&&!l.wall[i]&&!l.water[i]){a++;if(l.need[1][i]<.3)b++}return[b,a]}}})();
