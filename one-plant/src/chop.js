'use strict';
// ---------- wood: an axe, the cut it leaves, the chips, the fall, the log, the stump that grows back.
// Everything is cut out of the tree's own picture, so a wedge shows that tree's bark, sapwood and rings.
// Saved on the land as plain JSON in l.ex.chop: t cut trees, s stumps, g logs, b short lengths, c things lying about.
const Chop=(()=>{
const TAN=.46,BK=Flora.BK,hx=a=>a.map(hex); // TAN: how much of a level cut the camera sees from above
// what each wood is like inside. sap and heart run dark to light, h = share that is heartwood, hard = more, smaller chips
const WD=[
 {k:'oak',sap:hx(['#7a4a34','#b07f50','#e0b57c','#f6dcaa','#fff2d0']),heart:hx(['#5a2e2a','#8e5236','#bd7e4a','#d99e60','#ecc088']),h:.6,hard:1,chips:['block','flake','flake','block']},
 {k:'cherry',sap:hx(['#7d4640','#b57558','#deaa7e','#f3d0a4','#fdeaca']),heart:hx(['#571f28','#863636','#b0564a','#cd7c62','#e2a184']),h:.55,hard:.8,chips:['block','flake','spl']},
 {k:'grey',sap:hx(['#6b5a55','#9c8877','#c8b498','#e4d5b8','#f7eed8']),heart:hx(['#3a2a30','#5b4340','#7f6250','#a08266','#bfa284']),h:.5,hard:.9,chips:['block','flake','spl']},
 {k:'birch',sap:hx(['#8a6a58','#c09b78','#e6caa0','#f7e6c4','#fffaea']),heart:hx(['#8a5f4a','#b58760','#d9b184','#eccda2','#f8e4c2']),h:.35,hard:.6,chips:['curl','flake','block','curl']},
 {k:'pine',sap:hx(['#8a4c22','#c07c34','#e6ab55','#f8d184','#ffecb8']),heart:hx(['#7a3018','#ab4f24','#d27a38','#e99c55','#f6be7c']),h:.5,hard:.7,ooze:'#ffb43c',chips:['spl','block','spl','flake']},
 {k:'pith',sap:hx(['#5c6b38','#8c9a52','#bcc47c','#dee2a8','#f5f5d2']),heart:hx(['#7c7a48','#aaa768','#d2cd90','#ebe7b6','#fbf8dc']),h:.7,hard:.2,strings:1,chips:['strip','strip','flake']},
 {k:'bottle',sap:hx(['#8a4a48','#bb7a66','#e0ab8a','#f3d0b0','#ffeeda']),heart:hx(['#96524c','#c48470','#e6b496','#f6d6bc','#fff0e2']),h:.75,hard:.3,ooze:'#9fdcf0',strings:1,chips:['strip','block','strip']},
 {k:'shroom',sap:hx(['#8f6a72','#c09c98','#e6cdb4','#f8ead0','#fffcf0']),heart:hx(['#9a7278','#caa6a0','#ecd6c0','#fbf0dc','#fffdf6']),h:.4,hard:.1,plain:1,chips:['tear','tear','strip']},
 {k:'cactus',sap:hx(['#1f5a3c','#3f8f4c','#86c768','#bfe88e','#ecffc8']),heart:hx(['#3f8f4c','#74b85c','#b4e088','#dcf5ae','#f8ffe0']),h:.45,hard:.1,plain:1,ooze:'#c8f59a',chips:['wet','wet','flake']},
 {k:'dead',sap:hx(['#4d3a40','#7d6358','#ab9078','#d9c3a0','#f2e4c6']),heart:hx(['#3a2830','#60463f','#866656','#a98a70','#c6aa8c']),h:.5,hard:1,crack:1,chips:['spl','spl','block','flake']}];
const WI={};WD.forEach((w,i)=>WI[w.k]=i);
// form: wood, half width of the trunk in px, strokes to fell, length of trunk worth keeping
const FM={oak:['oak',8,8,52],nut:['grey',6,8,50],willow:['grey',6.6,8,50],pine:['pine',4.1,6,64],baobab:['bottle',16,10,54],blossom:['cherry',4.6,6,42],tree:['oak',3.7,5,42],apple:['cherry',4.6,6,40],pear:['cherry',4,6,44],orange:['grey',3.8,6,38],plum:['cherry',4.2,6,36],birch:['birch',3.4,5,58],palm:['pith',3.8,5,56],bamboo:['pith',12,5,60],shroom:['shroom',6.4,6,46],spiral:['pith',5,5,44],balloon:['oak',4.2,5,34],chime:['grey',3.7,6,56],dish:['oak',4.2,6,52],cactus:['cactus',6,5,38],hand:['pith',4.3,4,24],dead:['dead',4.4,6,34]};
const cache=new WeakMap(),C=o=>{let c=cache.get(o);if(!c)cache.set(o,c={});return c};
const st=l=>{const e=l.ex=l.ex||{};return e.chop=e.chop||{q:1,t:[],s:[],g:[],b:[],c:[]}},has=l=>l&&l.ex&&l.ex.chop;
const up16=n=>(n+15>>4)<<4,sgn=v=>v<0?-1:1;
const giant=(l,x,y)=>typeof Forest!=='undefined'&&Forest.at?Forest.at(l,x,y):null;
// our own places on the sheet are drawn over again instead of taking new room at every stroke
const slot=(name,im,o)=>{let s=Atlas.all[name];if(s&&s.w===im.w&&s.h===im.h&&s.name===name){Atlas.cx.putImageData(im.c,s.x,s.y);Atlas.nx.putImageData(im.n,s.x,s.y);GL.sub(s.x,s.y,im.c,im.n)}else s=Atlas.add(name,im);if(o)Object.assign(s,o);return s};
const img=(w,h)=>({w,h,c:new ImageData(w,h),n:new ImageData(w,h)});
const put=(im,x,y,c,nx=0,ny=0,e=0)=>{x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=im.w||y>=im.h)return;const k=(y*im.w+x)*4,d=im.c.data,n=im.n.data;d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255;n[k]=(nx*.45+.5)*255;n[k+1]=(ny*.45+.5)*255;n[k+2]=e*255;n[k+3]=255};
const wipe=(im,x,y)=>{if(x>=0&&y>=0&&x<im.w&&y<im.h){const k=((y|0)*im.w+(x|0))*4;im.c.data[k+3]=0;im.n.data[k+3]=0}};
const dark=(im,x,y,f)=>{if(x<0||y<0||x>=im.w||y>=im.h)return;const k=((y|0)*im.w+(x|0))*4,d=im.c.data;for(let q=0;q<3;q++)d[k+q]*=f};
const copy=b=>({w:b.w,h:b.h,c:new ImageData(new Uint8ClampedArray(b.c.data),b.w,b.h),n:new ImageData(new Uint8ClampedArray(b.n.data),b.w,b.h)});
const mirror=b=>{const o=img(b.w,b.h);for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const a=(y*b.w+x)*4,k=(y*b.w+b.w-1-x)*4;for(let q=0;q<4;q++){o.c.data[k+q]=b.c.data[a+q];o.n.data[k+q]=b.n.data[a+q]}o.n.data[k]=255-o.n.data[k]}return o};
// the colour of a spot on a cut face. r 0 heart .. 1 bark, a = angle round it, R = real size in px
const ring=(W,r,a,R,sd,bark,t=0)=>{const N=Math.max(2,R*.5),q=Math.max(0,1-1.15/R);if(r>q)return hex(bark[1]);let H=r<W.h?W.heart:W.sap,l=3;
 if(W.plain){const j=hash2(Math.round(a*R*1.1)+sd,Math.floor(r*R*.6));l=j<.25?2:j>.8?4:3;if(W.k==='cactus'){if(r>q-.16)l=1;else if(Math.abs(r-.46)<.07&&Math.sin(a*7)>.2)l=4}}
 else{const f=(r*N+.13*Math.sin(a*3+sd)+9)%1;l=f<.4?2:f>.86?4:3;if(r*R<.8)l=0;if(R>3){const c1=((a-sd%6)%TAU+TAU)%TAU;if(Math.min(c1,TAU-c1)*r*R<.55&&r<.78)l=W.crack?0:1}}
 return H[clamp(l+t,0,4)]};
// ---------- the tree before anybody touched it, turned the way it stands, and where its trunk runs
const lookOf=T=>T.k==='live'?(SP(T.sp)||{}).look:T.look;
const base=T=>{const c=C(T);if(c.base)return c.base;const lk=lookOf(T);let b=T.f==='dead'||!lk?PROPS.deadtree(T.v):Flora.art(lk,T.st||2,T.v)||plantArt(lk,2,T.v);b=T.flip?mirror(b):b;
 const F=lk&&lk.odd&&typeof Odd!=='undefined'&&Odd.chop(lk)||FM[T.f]||FM.tree,wd=T.f==='bamboo'?1:1.35,S=T.f==='dead'?1:(lk&&lk.giant?1.24:1)*(Flora.tier(T.f)>2?[1,.92,.97][T.v]:1),R0=F[1]*S,d=b.c.data,on=(x,h)=>x>=0&&x<b.w&&d[((b.h-1-h)*b.w+x)*4+3]>0;
 let m=b.w/2;if(T.f==='birch')m+=T.flip?-3:3;const ex=[];for(let h=3;h<34;h++){let x=Math.round(m),g=0;while(!on(x,h)&&g<9){g++;x=Math.round(m)+(g&1?1:-1)*(g+1>>1)}let a=x,e=x;const lim=R0*wd+(h<8?1.5:.5);while(on(a-1,h)&&m-a<lim)a--;while(on(e+1,h)&&e-m<lim)e++;if(g<9&&T.f!=='bamboo'){const q=(a+e+1)/2;m=clamp(q,m-1,m+1)}ex[h]=[m,clamp((e-a+1)/2,R0*.8,R0*wd)]}
 const e0=ex.map(e=>e&&[...e]);for(let h=6;h<28;h++){let a=99,e=-99;for(let q=-1;q<5;q++){a=Math.min(a,e0[h+q][0]-e0[h+q][1]);e=Math.max(e,e0[h+q][0]+e0[h+q][1])}ex[h]=[(a+e)/2,Math.min((e-a)/2,R0*1.4)]}
 const W=WD[WI[F[0]]],green=W.k==='cactus'||W.k==='pith';
 // bark: five steps read off the trunk itself
 const pal=[];for(let h=5;h<26;h++){const[m,R]=ex[h];for(let x=m-R|0;x<m+R;x++)if(on(x,h)){const k=((b.h-1-h)*b.w+x)*4;if(green||d[k+1]<=d[k]+4)pal.push([d[k],d[k+1],d[k+2]])}}const lum=p=>p[0]+p[1]+p[2];pal.sort((p,q)=>lum(p)-lum(q));const mid=pal.length?lum(pal[pal.length>>1]):0;while(pal.length>9&&lum(pal[pal.length-1])>mid*1.55+30)pal.pop(); // petals and fruit that hang in front are not bark
 const bark=pal.length>9?[.03,.25,.5,.76,.97].map(u=>rgb(...pal[Math.min(pal.length-1,u*pal.length|0)])):M.wood;
 return c.base={...b,ex,R0,F,bark,W,wi:WI[F[0]],green,S,leaf:(x,y)=>{const k=(y*b.w+x)*4;return d[k+1]>d[k]+4}}};
// half: undefined = the standing tree, 'stump' = below the cut, 'top' = above it
const carve=(T,half)=>{const b=base(T),{W,ex,bark,w,h}=b,o=copy(b),sd=T.id*7+3,B=bark.map(hex),last=T.n[T.last||0];
 for(const q of T.n){if(half&&q!==last&&(half==='top')!==(q.y>last.y))continue;const[m,R]=ex[Math.round(q.y)],y0=h-1-Math.round(q.y),L=q.s<0,rough=W.k==='shroom'?1.7:W.strings?1.1:.7,mine=half&&q===last;
  for(let x=Math.floor(m-R-4);x<=m+R+4;x++){const Q=L?x+.5-(m-R):(m+R)-x-.5,s=clamp(Q,0,2*R),c=Math.sqrt(Math.max(0,R*R-(R-s)*(R-s))),jt=(hash2(x+sd,q.y|0)-.5)*rough,D=mine?Math.min(q.d,1.5*R):q.d,cut=s<D,yl=cut?q.w*(1-s/D):0,yu=cut?q.u*(1-s/D):0;
   if(!cut&&!mine)continue;const op_=half?0:1,top=yu-TAN*c*(op_?.2:1)+jt,mid=op_?lerp(-yl-TAN*c,top,.5+.12*jt):-yl+TAN*c,bot=-yl-TAN*c+(cut?jt*.5:0),fr=D?clamp(s/D):0;
   if(half==='top'&&mine){for(let k=0;k<h;k++){const hh=y0-k;if(hh<top)wipe(o,x,k);else if(hh<top+1.6&&Q>-.5&&Q<2*R+.5){if(cut)dark(o,x,k,.62);else put(o,x,k,W.sap[2+(hash2(x,sd)*3|0)],0,.5)}}continue}
   for(let k=half?0:Math.max(0,y0-Math.ceil(q.u)-8);k<Math.min(h,y0+Math.ceil(q.w+TAN*R)+4);k++){const hh=y0-k,was=b.c.data[(k*w+x)*4+3]>0;if(!half&&!was)continue;if(!half&&!b.green&&b.leaf(x,k)&&hh>1)continue;
    if(!half&&hh>=top){if(hh<top+1&&Q>=0)dark(o,x,k,.5);else if(hh<top+2&&Q>=0&&hash2(x*3,sd+k)<.5)put(o,x,k,B[4],0,-.3);continue}
    if(!half&&hh>bot&&Q<D*.36*(1-Math.abs(2*(hh-bot)/Math.max(1,top-bot)-1))){wipe(o,x,k);continue}
    if(hh>mid+.5){ // above the lit face: a bite right through at the edge, further in the underside of the cut, in shade
     if(!half&&Q>=0){const v=(hh-mid)/Math.max(1,top-mid),g=hash2(Math.floor(x*.5+hh*(L?-.5:.5)),sd+3);put(o,x,k,(fr>.5&&!W.plain?W.heart:W.sap)[clamp((fr>.8||v<.25||v>.8?0:1)+(g>.7?1:0),0,4)],L?-.5:.5,.55)}else if(half==='stump'||Q>-3)wipe(o,x,k);continue}
    if(Q<0||Q>2*R){if(hh>bot)wipe(o,x,k);continue}
    if(hh>=bot){const X=(s-R)/R,Z=(hh+yl)/TAN/R,r=Math.min(1,Math.hypot(X,Z)),a=Math.atan2(Z,X);
     // each stroke left its own flat facet. The deepest part sits in the shade of what hangs above
     const fc=hash2(Math.floor(s/Math.max(2,R*.45)),sd+(q.k||1));let t=half?0:fc<.3?-1:fc>.7?1:0;if(T.f==='bamboo'&&!b.c.data[(y0*w+x)*4+3]){wipe(o,x,k);continue}if(!half){if(fr>.84)t-=2;else if(top-hh<2.2)t-=1}
     put(o,x,k,ring(W,r,a,R,sd,bark,t),cut?(L?-.35:.35):0,-.75);continue}
    if(hh>=bot-1.2){const j=hash2(x*5+sd,k);if(j<.3)put(o,x,k,W.sap[3],0,-.3);else put(o,x,k,B[j<.8?4:3],0,-.5)}else if(hh>=bot-2.2&&hash2(x*3+sd,k*7)<.3)put(o,x,k,B[0],0,.2)}
   // fibres that tore instead of being cut
   if(half==='stump'&&mine&&!cut&&Q>=0&&Q<=2*R){const n=hash2(x*3,sd+9),len=(n<.35?2:n<.75?5:9)*(W.plain?.5:W.strings?1.4:1)*Math.min(1,R/5+.3);for(let e=0;e<len;e++)put(o,x-(e>4?q.s:0),y0-Math.round(mid*.4)-e,W.sap[clamp(4-(e>len-2?0:hash2(x,e)<.4?2:1),0,4)],hash2(x,3)-.5,-.2)}}
  if(half==='top'&&q===last)continue;const op=(x,k)=>k>=0&&k<h&&o.c.data[(k*w+Math.floor(x))*4+3]>0;
  // a stroke still waiting for the one that meets it: a slit, its upper lip lifted
  if(!half&&q.D)for(let s=0;s<q.D;s+=.5){const z=Math.min(s,2*R),c=Math.sqrt(Math.max(0,R*R-(R-z)*(R-z))),H=q.U*(1-s/q.D)-TAN*c,x=L?m-R+s:m+R-s-1,k=y0-Math.round(H);if(k<1||!op(x,k))continue;put(o,x,k,[34,16,26],0,.7);if(op(x,k+1))put(o,x,k+1,W.sap[s/q.D>.75?2:4],0,-.6);if(s<q.D*.5&&op(x,k-1))put(o,x,k-1,B[4],0,-.4)}
  const mx=L?m-R:m+R-1,r=new Rng(sd+(q.k||1));
  // what this wood does when it is hurt
  if(W.crack)for(let i=0;i<Math.min(3,1+q.d*.3);i++){let X=L?m-R+r.next()*Math.max(2,q.d+2):m+R-1-r.next()*Math.max(2,q.d+2),dr=half==='stump'?1:i%2?1:-1,k=y0-dr*2+(dr>0?q.w|0:-(q.u|0));const n=4+r.next()*q.d*2.2;for(let e=0;e<n;e++){k+=dr;if(r.next()<.22)X+=r.next()<.5?-1:1;if(k<1||k>=h-3)break;if(!op(X,k)||!op(X-1,k))continue;put(o,X,k,[38,22,30],.5,0);if(op(X+1,k))put(o,X+1,k,W.sap[2],-.5,0)}}
  if(W.k==='birch'&&q.d>1&&!half)for(let i=0;i<3;i++){const k=y0+(i<2?-(q.u|0)-1-i:(q.w|0)+2),n=2+i+(q.d>3?1:0);for(let e=0;e<n;e++){const xx=mx+(L?-1:1)*e,yy=k+(i<2?-1:1)*Math.round(e*e*.22);put(o,xx,yy,hex(e<1?'#e8d8c0':e===n-1?'#b9906c':'#fffaf0'),L?-.4:.4,-.3);if(e)put(o,xx,yy+1,hex('#c9a27c'),0,.4)}}
  if(W.ooze&&q.d>.5){const col=hex(W.ooze),lt=hex(mix(W.ooze,'#ffffff',.6));for(let i=0;i<Math.min(W.k==='pine'?2:5,1+q.d*.3);i++){const s=((i+.5)/(W.k==='pine'?2:5)+r.next()*.1)*Math.min(q.d,1.7*R),X=L?m-R+s:m+R-1-s,c=Math.sqrt(Math.max(0,R*R-(R-s)*(R-s))),k0=y0+Math.round((s<q.d?q.w*(1-s/q.d):0)+TAN*c),n=2+r.next()*(W.k==='pine'?5:7);for(let e=0;e<n;e++){const k=k0+e;if(k>=h-2||!op(X,k))break;put(o,X,k,e>n-2?lt:col,-.2,-.3,W.k==='pine'?.22:.1)}}}
  if(W.strings&&!half&&q.d>2)for(let i=0;i<3+q.d*.2;i++){const s=q.d*(.45+r.next()*.55),X=L?m-R+s:m+R-1-s,a=y0-Math.ceil(q.u*(1-s/q.d))-1,e=y0+Math.ceil(q.w*(1-s/q.d))+1;for(let k=a;k<=e;k++)if(hash2(k,X|0)>.12)put(o,X,k,W.sap[3+(k&1)],.2,0)}}
 if(half==='stump'){const[m,R]=ex[Math.round(last.y)];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const H=h-1-y;if(H>last.y+12||(!b.green&&b.leaf(x,y)&&Math.abs(x-m)>R)||(H>7&&Math.abs(x+.5-m)>R+2.5)||(b.green&&Math.abs(x+.5-m)>R+5))wipe(o,x,y)}}
 return o};
const part=(o,hs,low)=>{const r=copy(o),n=o.h-1-hs;for(let y=0;y<o.h;y++)if((y>=n)!==low)for(let x=0;x<o.w;x++)wipe(r,x,y);return r};
// ---------- a log on its side. The butt end faces us a little, so its rings can be counted
const logArt=g=>{const W=WD[g.w],B=g.b.map(hex),r=g.r,e=Math.max(2,r*.55),w=Math.ceil(g.n+e*2+4),h=Math.ceil(r*2+9),o=img(w,h),cy=h-2-r,sd=g.id*13,mir=g.d<0,P=(x,y,c,nx,ny,z)=>{x=Math.floor(x);put(o,mir?w-1-x:x,y,c,mir?-nx:nx,ny,z)},x0=Math.ceil(e+1);
 const V=x=>{let d=0,sl=0;for(const c of g.c){const hw=c[1]*r*1.1+1,u=Math.abs(x-c[0]);if(u<hw){const q=c[1]*2*r*(1-u/hw);if(q>d){d=q;sl=x<c[0]?1:-1}}}return[d,sl]};
 for(let i=0;i<=g.n;i++){const q=r*(1-.24*i/g.n)*(1+.05*Math.sin(i*.37+sd)),[cut,sl]=g.c.length?V(i):[0,0];for(let j=-Math.ceil(q);j<=q;j++){const u=j/q;if(Math.abs(u)>1)continue;const y=cy+j+(r-q)*.75,X=x0+i,dep=(u+1)*q; // dep: px below the top edge
   if(dep<cut-.4)continue;if(cut>0&&dep<cut+1.6+r*.28){P(X,y,ring(W,Math.min(.88,Math.abs(dep-r)/r*.8+hash2(i,j)*.12),i*.7,r,sd,g.b,sl>0?0:-1),sl*.5,-.5,0);continue}
   const gr=hash2(Math.floor((i+hash2(j,sd)*9)/7),j+sd*3);let l=2.6-u*1.5+(gr<.24?-1:gr>.86?.7:0);if(W.k==='birch')l=hash2(Math.floor(i/1.2),Math.floor(j/2.4)+sd)<.13?0:3.4-u*1.3;if(W.k==='cactus')l=(j+99)%4<1?.6:2.6-u*1.4;if(W.k==='pith')l=i%5<1?1:2.6-u*1.4;if(j===Math.ceil(-q))l=Math.max(l,3);if(u>.82)l=0;if(i>g.n-2)l-=1;P(X,y,B[clamp(Math.round(l),0,4)],i>g.n-3?.4:0,u*.85)}}
 // stubs where branches were
 const R_=new Rng(sd+5);if(!g.p)for(let k=0;k<(g.n>30?3:g.n>18?1:0);k++){const i=6+R_.next()*(g.n-10)|0,s=3+R_.next()*3|0;if(g.c.some(c=>Math.abs(c[0]-i)<5))continue;const yt=cy-r*(1-.24*i/g.n)+(r*.24*i/g.n)*.75+1;for(let q=0;q<s;q++){P(x0+i+(q>>1),yt-q,B[3],-.4,-.2);P(x0+i+1+(q>>1),yt-q,B[1],.4,-.1)}P(x0+i+(s>>1),yt-s,W.sap[4],0,-.8);P(x0+i+1+(s>>1),yt-s,W.sap[2],0,-.8)}
 for(let j=-Math.ceil(r);j<=r;j++)for(let i=-Math.ceil(e);i<=e;i++){const a=i/e,b=j/r,q=a*a+b*b;if(q>1.04)continue;P(x0+i,cy+j,ring(W,Math.min(1,Math.sqrt(q)),Math.atan2(b,a),r,sd,g.b,b>.5?-1:0),-.6,.12)}return o};
// a short length, turned so its end looks at you
const shortArt=g=>{const W=WD[g.w],B=g.b.map(hex),r=g.r,L=Math.max(5,Math.min(9,g.n*.5)),w=up16(r*2+L+5),h=Math.ceil(r*2+L*.45+4),o=img(w,h),cy=h-2-r,cx=w/2-L*.35,sd=g.id*13,f=g.d<0,P=(x,y,c,nx,ny)=>{x=Math.floor(x);put(o,f?w-1-x:x,y,c,f?-nx:nx,ny)};
 for(let k=Math.ceil(L*2);k>=0;k--){const x=cx+k*.46,y=cy-k*.21;for(let j=-Math.ceil(r);j<=r;j++)for(let i=-Math.ceil(r*.86);i<=r*.86;i++){const a=i/(r*.86),b=j/r;if(a*a+b*b>1.02)continue;const s=a*.42+b*.92,gr=hash2(Math.round(Math.atan2(b,a)*r*1.4)+sd,k>>3);let l=2.4-s*1.7+(gr<.25?-1:gr>.85?.7:0);if(W.k==='birch')l=hash2(k>>1,Math.round(Math.atan2(b,a)*r*.5)+sd)<.14?0:3.4-s*1.4;P(x+i,y+j,B[clamp(Math.round(l),0,4)],a*.7,b*.8)}}
 for(let j=-Math.ceil(r);j<=r;j++)for(let i=-Math.ceil(r*.86);i<=r*.86;i++){const a=i/(r*.86),b=j/r,q=a*a+b*b;if(q>1.02)continue;P(cx+i,cy+j,ring(W,Math.min(1,Math.sqrt(q)),Math.atan2(b,a)+(g.a||0),r,sd,g.b,b>.62?-1:0),-.25,.1)}return o};
// ---------- small things that fly and then lie there. type 0..9 = wood, 20 = leaf, 21 = twig
const SH=['block','flake','spl','strip','curl','tear','wet','big'];
const bitArt=(ty,s,rot,col)=>Atlas.get('ch'+ty+'_'+s+'_'+rot+(col||''),()=>{const a=rot/8*TAU,c=Math.cos(a),n=Math.sin(a),big=SH[s]==='big',z=ty===21?15:ty===20?7:big?13:11,q=(x,y=0)=>[z/2+c*x-n*y,z/2+(n*x+c*y)*.86];
 return mk(z,z,p=>{if(ty===20){const m=[mix(col,'#1c1530',.45),mix(col,'#1c1530',.25),col,mix(col,'#fff2b0',.2),mix(col,'#fff2b0',.4)];p.stroke([q(-2.1),q(0,s%2?.5:-.5),q(2.1)],1.25,0,m,{leaf:1,vein:-.8,t:.3});return}
  if(ty===21){const m=col.split('.').map(h=>'#'+h);p.stroke([q(-6,1),q(0,0),q(6,-1)],1.1,.5,m,{});p.stroke([q(-1,0),q(3,s?-3:3)],.7,.35,m,{z:1});p.px(...q(-5.6,1),m[4],0);if(s>1)p.stroke([q(2,0),q(5,3)],.6,.3,m,{z:1});return}
  const W=WD[ty],S=W.sap.map(v=>rgb(...v)),H=W.heart.map(v=>rgb(...v)),bk=mix(S[0],'#1c1020',.35),k=SH[s];
  if(k==='block'){p.stroke([q(-1.7),q(1.7)],1.35,.6,S,{t:.4});p.stroke([q(-1.7,-1),q(.8,-.8)],.35,.25,bk,{flat:1,z:4})}
  if(k==='flake')p.stroke([q(-1.4),q(1.4)],.75,.3,S,{t:.7});
  if(k==='spl'){p.stroke([q(-3.2),q(3.2,.4)],.5,.2,S,{t:.5});p.px(...q(-2.6),H[3],0)}
  if(k==='strip'){p.stroke([q(-4.4,1),q(-1.6,-.9),q(1.6,-.9),q(4.4,1.2)],.75,.35,S,{t:.6});p.px(...q(-1,-.8),S[4],0)}
  if(k==='curl'){p.stroke([q(-3.4,1.4),q(-2.4,-1.4),q(.6,-2.2),q(2.8,-.4),q(1.4,1.4)],.8,.5,['#a88468','#c9b7a6','#efe7da','#fffaf0','#ffffff'],{t:.5});p.px(...q(-2.4,-1.2),'#4a3f50',0);p.px(...q(1.8,-1.4),'#4a3f50',0)}
  if(k==='tear'){p.ball(...q(0),2.6,1.8,S,{t:.4});for(let i=0;i<4;i++)p.stroke([q(0),q(Math.cos(i*1.7)*3.6,Math.sin(i*1.7)*2.4)],.6,.2,S,{t:.5,z:1})}
  if(k==='wet'){p.stroke([q(-2.4),q(2.4)],2.1,1,S,{t:.6});p.stroke([q(-2.4,-1.8),q(2,-1.4)],.6,.4,'#1f5a3c',{flat:1,z:5});p.px(...q(-.6,.3),'#ffffff',0)}
  if(k==='big'){p.stroke([q(-3.6),q(3.4)],2.4,.8,S,{t:.35});p.stroke([q(-3,.8),q(1.6,.5)],.35,.3,H[2],{flat:1,z:6});p.stroke([q(-2.8,-.3),q(2.4,0)],.3,.25,S[1],{flat:1,z:6});p.stroke([q(-3.7,-1.9),q(1.2,-1.2)],.5,.4,bk,{flat:1,z:7})}},1,{line:0})});
// a few blades of this land's grass, to stand in front of whatever sank between them
const blades=(l,v)=>Atlas.get('chb'+l.L.sky+'_'+v,()=>mk(11,9,p=>{const g=l.L.grass,n=3+v%3;for(let i=0;i<n;i++){const x=1.5+i*(8/n)+hash2(v,i),h=2.4+hash2(i,v)*3.6,b=(hash2(v+3,i)-.5)*2.4;for(let k=0;k<h;k++)p.set(x+(k>h*.55?b*.6:0),8-k,3+k*.1,0,-.2,g[k>h-1.4?3:k>h*.45?2:1],0,0,1);for(const y of[8,7])p.set(x+1,y,2,0,0,g[y>7?0:1],0,0,1)}},v+1,{line:0}));
const saw=(w,n)=>Atlas.get('chs'+w+'_'+n,()=>mk(40,14,p=>{const W=WD[w],r=new Rng(w*9+n);for(let i=0;i<n*26;i++){const a=r.next()*TAU,d=Math.pow(r.next(),.7)*(.45+n*.11),x=20+Math.cos(a)*19*d,y=7.5+Math.sin(a)*5.6*d;p.set(x,y,1,0,-.5,rgb(...W.sap[r.next()<.3?2:r.next()<.5?4:3]),0,0,1);if(r.next()<.4)p.set(x+1,y,1,0,-.5,rgb(...W.sap[3]),0,0,1)}},1,{line:0}));
// years of rain have eaten it: brown all over, the edge chipped, nothing on it shines
const DULL=.6,RUST=['#2a1a1e','#54302a','#7c4836','#96644a','#a98468'];
// the axe, baked at the angle it is held. side: which way the edge looks
const axe=(a,side=1)=>{const k=((Math.round(a/TAU*32)%32)+32)%32;return Atlas.get('chx'+k+(side>0?'a':'b'),()=>mk(48,48,p=>{const A=k/32*TAU,c=Math.cos(A),s=Math.sin(A),q=(x,y=0)=>[24+c*x-s*y*side,24+s*x+c*y*side];p.stroke([q(-4),q(5,.5),q(15.5,-.2)],1,.95,M.wood,{});p.stroke([q(-5),q(-2.6)],1.4,1.2,M.dark,{z:2});p.stroke([q(13,-2),q(13.2,1.6)],1.9,2,RUST,{z:4});p.stroke([q(13.2,1.4),q(13.4,4.8)],2,3.1,RUST,{z:5,t:-.1});p.stroke([q(10.4,5.6),q(11.8,6)],.5,.5,'#a89a92',{z:20,flat:1});p.stroke([q(14.6,6),q(15.4,5.6)],.5,.5,'#a89a92',{z:20,flat:1})}))};
ICON.axe=p=>{p.stroke([[3,17],[13,5]],1.15,1,M.wood,{});p.stroke([[9.5,3.5],[13.5,6.5]],2,2,RUST,{z:3});p.stroke([[13,6],[15.8,9.2]],2,3,RUST,{z:4,t:-.1});p.stroke([[13.4,12],[14.6,11.8]],.5,.5,'#a89a92',{z:20,flat:1});p.stroke([[17.2,9.6],[17.8,8.4]],.5,.5,'#a89a92',{z:20,flat:1})};
ICON.wood=p=>{const o=shortArt({w:0,b:BK.oak,r:5.6,n:16,id:1,d:1}),d=o.c.data;for(let y=0;y<o.h;y++)for(let x=0;x<o.w;x++){const k=(y*o.w+x)*4;if(d[k+3])p.set(x-1,y+2,5,0,0,rgb(d[k],d[k+1],d[k+2]),0,0,1)}};
// ---------- running
const twig=b=>b.bark.map(h=>h.slice(1)).join('.');
const me={WD,FM,dbg:{base,carve,logArt,shortArt,bitArt},fly:[],falls:[],birds:[],sw:null,kick:new Map(),rust:new Map(),HS:26,
 init(){this.fly=[];this.falls=[];this.birds=[];this.sw=null;this.gust=null;this.kick.clear();this.rust.clear();G.inv.wood=G.inv.wood||0;G.gear=G.gear||{};for(const l of G.lands||[])this.settle(l)},
 // cut trees and stumps take the place of the ones the land would draw
 settle(l){if(!has(l)){l._cut=null;return}const S=st(l),set=l._cut=new Set();for(const g of S.g)if(g.a&&!this.falls.some(f=>f.g===g))delete g.a;for(const T of[...S.t,...S.s]){if(T.k==='live'){set.add(T.i);continue}const i=l.I(T.x,T.y-.01);l.props=l.props.filter(p=>!(p.tree&&Math.abs(p.x-T.x)<.1&&Math.abs(p.y-T.y)<.1));l.solid[i]=1;if(T.k==='own')l.live[i]=0}},
 brow(l){if(!l.mouth||l.n!==0)return null;const[mx,my]=l.mouth,h=l.wall[l.I(mx,my+1)]||l.wall[l.I(mx,my)];if(!h)return null;let b=null,bs=1e9;const ok=(x,y)=>{const i=l.in(x,y)?l.I(x,y):-1;return i>=0&&l.wall[i]===h&&!l.solid[i]&&!l.water[i]&&!l.live[i]&&!l.can[i]&&!l.busy[i]&&!l.plots.has(i)};
  for(let y=my;y<my+6;y++)for(let x=mx-9;x<mx+10;x++){const d=Math.abs(x-mx);if(d<3||!ok(x,y)||!ok(x-1,y)||!(ok(x,y-1)||ok(x,y+1)))continue;const s=Math.abs(d-3.5)-(y-my)*2.5;if(s>=bs)continue;const p=Game.path(l,mx+.5,my+.9,x-.5,y+.9,1.2),e=p&&p[p.length-1];if(e&&Math.hypot(e[0]-x+.5,e[1]-y-.9)<1.2){bs=s;b=[x,y]}}return b},
 // a game begun before the tree stood up there: it moves, as long as the axe is still in it
 lifted(l){const S=st(l);S.up=1;const T=S.t.find(T=>T.ax),b=T&&this.brow(l);if(!b)return;l.solid[l.I(T.x,T.y-.01)]=0;T.x=b[0]+.5;T.y=b[1]+1;l.ok=0;this.settle(l);l.dirty=true},
 // the axe somebody left in a tree, half way through a cut
 left(l){const S=st(l);if(S.own||G.gear.axe||l.n!==0)return;const[x0,y0]=l.pod||l.home;let b=null;const fine=(x,y)=>{if(y<4||x<4||!l.in(x+2,y+2)||giant(l,x,y))return false;for(let q=-2;q<2;q++)for(let a=-1;a<2;a++){const i=l.I(x+a,y+q);if(l.solid[i]||l.water[i]||l.can[i]||l.busy[i]||l.keep[i]||l.plots.has(i)||l.floor[i]||i===l.homeI||l.live[i])return false}
   return!(l.props.some(p=>Math.hypot(p.x-x-.5,p.y-y-1)<2.4)||(l.vaults||[]).some(p=>Math.hypot(p.x-x,p.y-y)<4)||(G.homes||[]).some(h=>h.land===l.n&&Math.hypot(h.x-x,h.y-y)<7)||l.finds.some(f=>f.x===x&&f.y===y))},
   // somewhere one can walk to from the bed
   way=(x,y)=>{const p=Game.path(l,x0+.5,y0+1.6,x-.5,y+1.1,1.2),e=p&&p[p.length-1];return!!e&&Math.hypot(e[0]-x+.5,e[1]-y-1.1)<1.6};
  // before the cave, up on its ledge, where it is seen from below: whoever wants the axe has to climb. To one side, so the way in stays free
  b=this.brow(l);
  // a little way off, never the same place twice. Only where all of that is wild does it stand nearer
  for(const[lo,hi,n]of[[17,30,260],[12,38,260],[7,16,200]])for(let t=0;t<n&&!b;t++){const a=rnd()*TAU,d=lo+rnd()*(hi-lo),x=Math.round(x0+Math.cos(a)*d),y=Math.round(y0+Math.sin(a)*d);if(fine(x,y)&&way(x,y))b=[x,y]}
  if(!b){S.own=2;return}S.own=1;const T={id:S.q++,k:'own',x:b[0]+.5,y:b[1]+1,f:'dead',v:2,n:[{s:-1,y:11,u:3.4,w:2.6,d:3.6,U:0,D:0,k:4}],hit:4,ax:1};S.t.push(T);S.up=1;this.settle(l);l.dirty=true},
 // which tree, log or stump is under the hand
 find(o,l){const S=has(l)?st(l):null,wx=o.wx===undefined?o.x+.5:o.wx,wy=o.wy===undefined?o.y+.6:o.wy;let b=null,bs=9;const tr=(x,y,R,H,wide,make)=>{const up=y-wy,dx=Math.abs(wx-x);if(up<-.4||up>H)return;const s=up<2.2&&dx<R+.4?dx*.5-y*.001:dx<wide&&up>1.5?1+dx-y*.001:9;if(s<bs){bs=s;b=make}};
  if(S){for(const g of S.g)if(!g.a&&Math.abs(wy-g.y/TS+g.r/TS)<g.r/TS+.3){const u=(wx*TS-g.x)*g.d;if(u>-4&&u<g.n+3)return{log:g,u}}for(const T of S.t)tr(T.x,T.y,base(T).R0/TS,base(T).h/TS,base(T).w/TS*.4,()=>({T}));for(const T of S.s)tr(T.x,T.y,T.R/TS,1.1,0,()=>({S:T}))}
  for(const p of l.props)if(p.tree)tr(p.x,p.y,.4,4,1.2,()=>({p}));
  for(let q=8;q>=-1;q--)for(let a=-3;a<4;a++){const x=o.x+a,y=o.y+q;if(!l.in(x,y))continue;const i=y*l.W+x,id=l.live[i];if(!id||i===l.homeI||l.can[i])continue;const s=SP(id),F=s&&(s.look.odd&&typeof Odd!=='undefined'?Odd.chop(s.look):FM[s.look.form]);if(!F||!Flora.F[s.look.form]||Flora.shown(l,i,s)<2)continue;const h=hash2(x,y);tr(x+.5+(h-.5)*.4,y+.88+(hash2(y,x)-.5)*.2,F[1]/TS,Flora.height(s.look),Flora.wide(s.look)*.8,()=>({i,s,x,y}))}
  if(bs>=1){const g=giant(l,wx,wy)||giant(l,wx,wy+1)||giant(l,wx,wy+2);if(g)return{g}}return b?b():null},
 // give a tree its own entry the first time it is hit
 own(l,q){if(q.T)return q.T;const S=st(l);let T;if(q.p){const p=q.p,g=l.green[l.I(p.x,p.y-.5)];T={id:S.q++,k:'prop',x:p.x,y:p.y,f:'dead',v:p.v,pv:p.v,n:[],hit:0};if(g>.42){const n=p.v%3,f=['oak','birch','tree'][n];Object.assign(T,{f,v:n,look:{form:f,hue:[104,92,118][n]+(l.n===2?50:0),bloom:[340,40,20][n],seed:n+50}})}}
  else{const{x,y,s,i}=q,h=hash2(x,y);T={id:S.q++,k:'live',i,sp:s.id,f:s.look.form,x:x+.5+(h-.5)*.4,y:y+.88+(hash2(y,x)-.5)*.2,v:h*3|0,flip:h>.5?1:0,st:Flora.shown(l,i,s),n:[],hit:0}}S.t.push(T);this.settle(l);return T},
 has:k=>k==='axe'||k==='wood',
 tools(){const o=[];if(G.gear&&G.gear.axe)o.push({k:'axe',ic:icon('axe'),t:'Dull axe'});if(G.inv.wood>0)o.push({k:'wood',ic:icon('wood'),t:'Wood, for the fire',n:G.inv.wood});return o},
 pose(){const s=this.sw;return s?(s.log||s.st||s.low?'hew':'chop')+(s.hard&&s.t>.25?s.t<.34?2:4:s.t<.06?0:s.t<.15?1:s.t<.2?2:s.t<.36?3:4):''},
 thing(o,l){if(!o||l.deep||l!==G.land||!G.gear)return null;const A=(q,x,y,name,sub)=>({t:'chop',own:Chop,q,x,y,name,sub}),wx=o.wx===undefined?o.x+.5:o.wx,wy=o.wy===undefined?o.y+.5:o.wy;
  if(G.tool==='wood'&&l.fire&&Math.hypot(wx-l.fire[0],wy-l.fire[1]+.6)<1.2)return A({fire:1},l.fire[0],l.fire[1]+.6,'The fire','Put a length of wood on');
  if(has(l)&&!G.gear.axe){const T=st(l).t.find(T=>T.ax);if(T&&Math.abs(wx-T.x)<1.2&&T.y-wy>-.4&&T.y-wy<3)return A({ax:T},T.x-1,T.y+.15,'An old axe, left in a tree','Pull it out')}
  if(G.tool!=='axe'||!G.gear.axe)return null;const q=this.find(o,l);if(!q)return null;const s=q.T||q.p||q.S||q;
  if(q.g){const g=q.g,sd=sgn(G.me.x-g.x);return A(q,g.x+sd*(g.w+.5),g.y+.15,(SP(g.sp)||{}).name||'A great tree',g.cut?'Cut '+Math.round(g.cut*100)+' parts in a hundred':'Many days of work')}
  if(q.log)return A(q,(q.log.x+q.log.d*q.u)/TS,q.log.y/TS-.5,'A log',q.log.n<24?'':'Cut it into lengths');
  if(q.S)return A(q,q.S.x+sgn(G.me.x-q.S.x)*.9,q.S.y+.1,'A stump',q.S.yr+' rings'+(q.S.liv?'. It will grow back':''));
  const T=q.T,nm=q.s?q.s.name:T&&T.k==='live'?(SP(T.sp)||{}).name:null,f=T?T.f:q.p?l.green[l.I(q.p.x,q.p.y-.5)]>.42?['oak','birch','tree'][q.p.v%3]:'dead':0,x=q.i!==undefined?q.x+.5:s.x,y=q.i!==undefined?q.y+.88:s.y;q.my=y-wy;
  return A(q,x+sgn(G.me.x-x)*.95,y+.12,nm||{oak:'An oak',birch:'A birch',tree:'A tree',dead:'A dead tree'}[f],T&&T.n.length?'Half cut':this.clip(o,l)>=0?'Cut a trimming':'Cut it down')},
 do(T){const l=G.land,q=T.q;if(q.fire)return this.feed(l);if(q.ax){const t=q.ax;t.ax=0;G.gear.axe=1;G.tool='axe';UI.sig='';this.jolt(t.id,-1);Game.liftT=G.time;this.chips(l,t.x*TS-4,t.y*TS,11,9,-1,4,0);Juice.sound('chop',0);Juice.sound('find');UI.card({kind:'gift',i:'axe',s:'Left in the tree',t:'A dull axe',d:'Rusty, and blunt from years of rain. It takes a tree down slowly. What was alive grows back from the stump.'});return}this.swing(l,q)},
 // which grown plant under the hand would give a trimming now. All others are left to the older ways
 clip(o,l){if(l.deep||G.inv.trims.length>=G.pocket)return-1;const q=this.find(o,l);let i=-1;if(q){if(q.i!==undefined)i=q.i;else if(q.T&&q.T.k==='live'&&!q.T.n.length)i=q.T.i;else return-1}else for(const j of[o.i,o.i+l.W])if(i<0&&l.live[j]&&!l.solid[j])i=j;return i>=0&&l.live[i]&&!l.can[i]&&Plant.grown(i)&&(!q&&(!G.tools||G.tools.snips)||Start.cutAt(l,i,1))?i:-1},
 snip(l,i,o){const m=G.me,x=i%l.W+.5,y=(i/l.W|0)+.88,sd=m.x<x?-1:1;if(!Game.reach(x,y,o?2.4:3.1)){if(!o)return;Game.walk(o,x+sd*.95,y+.1);if(m.go){m.go.none=1;this.want={i,go:m.go}}return}this.one=1;this.sw={t:0,clip:i,hi:1,f:-sd,go:[x+sd*.95,y+.06]};m.dir=2;m.flip=sd>0;m.aim=sd<0?0:Math.PI;m.sw=.46;m.swT=G.time;m.go=null;Juice.sound('swing')},
 clipped(l,s){const i=s.clip;if(!l.live[i]||!Plant.grown(i))return;const x=i%l.W,y=i/l.W|0,q=this.find({x,y,i,wx:x+.5,wy:y+.6},l),tall=!!q&&(q.i===i||!!q.T&&q.T.i===i),lim=tall||G.tools&&!G.tools.snips;if(lim&&!Start.cutAt(l,i))return;const a=l.age[i];Plant.trim(i);if(tall)l.age[i]=a;else if(lim)l.age[i]=Tend.on(l)?Math.max(4,Math.min(a,30)-6):a>36?a-6:4;Juice.sound('chop',0)},
 use(k,o,first){if(!o)return;const l=L();if(k==='axe'&&l.deep){if(first&&Game.act(o))return;Game.face(o.wx,o.wy);Foes.swing();return}if(l!==G.land)return;if(k==='axe'&&this.foe()){this.strike();return}
  if(k==='axe'){if(!first&&this.one)return;if(first&&!this.sw&&!(G.me.sw>0)){this.one=0;this.want=null;const i=this.clip(o,l);if(i>=0){this.snip(l,i,o);return}}}
  const T=this.thing(o,l);if(k==='wood'&&!T){if(first)say('Wood. The fire would take it');return}if(this.sw||G.me.sw>0)return;if(T&&T.q.S&&!first)return;if(T&&Game.reach(T.x,T.y,2.6)){this.do(T);return}if(T){if(first)Game.walk(o,T.x,T.y);return}if(first){Game.face(o.wx,o.wy);{const m=G.me,Kn=typeof Knock!=='undefined'?Knock:null;let k=Kn&&Game.reach(o.wx,o.wy,2)?Kn.at(o,l):null;if(Kn&&!k){const wx=m.x+Math.cos(m.aim)*1.1,wy=m.y-.2+Math.sin(m.aim)*.9;if(l.in(wx,wy)){k=Kn.at({x:Math.floor(wx),y:Math.floor(wy),i:l.I(wx,wy),wx,wy},l);if(k&&(k.flat||k.k==='plant'))k=null}}this.sw={t:0,air:1,hi:1,f:sgn(o.wx-m.x),k,low:!!k&&(k.flat||/water|pebble|plant|fire/.test(k.k)||k.p&&k.p.t==='rock')}}G.me.sw=.46;G.me.swT=G.time;Juice.sound('swing')}},
 // something that wants to hurt you is in reach: the axe goes for that first
 foe(){const m=G.me;if(G.tool!=='axe'||!m)return null;let b=null,d=2.4;for(const f of Foes.list){const q=Math.hypot(f.x-m.x,f.y-m.y);if(!f.dead&&q<d){d=q;b=f}}return b},
 strike(){const m=G.me,f=this.foe();if(!f||this.sw||m.sw>0||m.sit)return;m.go=null;m.dir=2;m.flip=f.x<m.x;m.aim=Math.atan2(f.y-m.y,f.x-m.x);this.one=1;this.sw={t:0,air:1,hi:1,f:sgn(f.x-m.x),k:null};m.sw=.46;m.swT=G.time;Juice.sound('swing')},
 swing(l,q){const m=G.me;if(this.sw||m.sw>0||m.sit)return;const s={t:0,q};if(q.log){const g=q.log;if(g.n<24)return;const c=g.c.find(c=>Math.abs(c[0]-q.u)<7)||g.c[0],at=c?c[0]:Math.round(clamp(q.u,11,g.n-11));s.at=at;s.f=m.x*TS<g.x+g.d*at?1:-1;s.log=g;s.hi=1;s.go=[(g.x+g.d*at)/TS-s.f*.62,g.y/TS-.42]}
  else if(q.S){s.st=q.S;s.f=sgn(q.S.x-m.x);s.hi=1}
  else if(q.g){const g=q.g,sd=sgn(m.x-g.x);s.g=g;s.sd=sd;s.f=-sd;s.hi=(this.gk=(this.gk||0)+1)&1}
  else{const T=q.T||this.own(l,q);q.T=T;const sd=m.x<T.x?-1:1,b=base(T),y=clamp(Math.round((q.my||.6)*TS),8,14),n=T.n.find(n=>n.s===sd&&(Math.abs(n.y-y)<6||T.n.length>2))||T.n.find(n=>n.s===sd);s.T=T;s.sd=sd;s.f=-sd;s.y=n?n.y:clamp(y,T.f==='baobab'?11:8,T.f==='dead'?12:14);s.n=n;s.hi=!n||!n.D;s.go=[T.x+sd*(b.R0/TS+1),T.y+.06]}
  m.dir=q.log?0:2;m.flip=s.f<0;m.aim=s.f>0?0:Math.PI;m.sw=.46;m.swT=G.time;m.go=null;this.sw=s;Juice.sound('swing')},
 // one stiff knock, straight back to rest
 jolt(id,k){this.kick.set(id,{t:G.time,k})},
 joltOf(id){const k=this.kick.get(id);if(!k)return 0;const t=G.time-k.t;if(t>.13){this.kick.delete(id);return 0}return k.k*(1-t/.13)},
 // steel meets wood
 hit(l,s){Foes.cut();if(s.air){if(s.k&&Knock.hit(s.k,l,'axe'))s.hard=1;return}if(s.log)return this.hitLog(l,s);if(s.g)return this.hitGiant(l,s);if(s.st){const S=s.st;Juice.sound('chop',0);this.chips(l,S.x*TS-s.f*S.R,S.y*TS,S.cy,S.w,-s.f,3,0);Juice.shake(.6);return}
  const T=s.T,S=st(l),b=base(T),F=b.F,W=b.W;if(!S.t.includes(T))return;let n=s.n;if(!n){n={s:s.sd,y:s.y,u:0,w:0,d:0,U:0,D:0,k:0};T.n.push(n)}const[m0,R]=b.ex[Math.round(n.y)],str=typeof Wild!=='undefined'&&Wild.buff('strong')?1.4:1,dd=1.46*DULL*R/(F[2]/2)*str,X=T.x*TS+m0-b.w/2+n.s*(R-Math.min(n.d,R)*.4),Y=T.y*TS;T.hit++;n.k++;T.last=T.n.indexOf(n);
  if(s.hi){n.D=n.d+dd;n.U=Math.min(17,R+4,n.u+dd*.85+1.5)}else{n.d=n.D;n.u=n.U;n.w=Math.max(1,Math.min(7,R*.9+2,n.y-4-TAN*Math.min(R,6),n.w+dd*.42+.8));n.D=n.U=0}
  C(T).old=1;this.jolt(T.id,(R>6?.5:1)*n.s*-1.1);Juice.stop(W.hard>.5?.055:.03);Juice.shake(.9+(s.hi?0:.5));Juice.sound('chop',T.hit);if(W.plain)Juice.sound('squish');
  this.chips(l,X,Y,n.y+(s.hi?2:-1),b.wi,n.s,s.hi?2+W.hard*2|0:4+W.hard*3|0,s.hi?0:1,s.hi);if(W.ooze)for(let i=0;i<4;i++)Juice.bit({x:X/TS,y:Y/TS,z:n.y/TS,vx:n.s*(1+rnd()*2),vy:(rnd()-.4)*1.4,vz:1.5+rnd()*1.5,g:12,c:W.ooze,w:1,l:.6,d:1});
  this.loosen(l,T,b);let sum=n.d;for(const e of T.n)if(e.s!==n.s&&Math.abs(e.y-n.y)<8)sum+=e.d;if(sum>=1.44*R)this.fell(l,T,n)},
 // the giants are cut a little every day. Forest keeps the notch, the stump and the log
 hitGiant(l,s){const g=s.g,r=Forest.hit(l,g,s.sd);if(!r||!r.ok){Juice.sound('stone');Juice.shake(.5);if(this.gsay!==G.day){this.gsay=G.day;say('The axe will not go any deeper today')}return}const q1=(SP(g.sp)||{look:{}}).look,w=WI[(q1.odd&&typeof Odd!=='undefined'&&Odd.chop(q1)||FM[q1.form]||FM.oak)[0]],X=(g.x+s.sd*g.w)*TS,Y=g.y*TS,h=g.my||18;Juice.sound('chop',this.gk);Juice.stop(.06);Juice.shake(1.2);this.chips(l,X,Y,h,w,s.sd,9,1,s.hi);if(!s.hi)this.chips(l,X,Y,h-3,w,s.sd,4,1,0);if(GL.touch)GL.touch(X+s.sd*12,Y,12,.6,s.sd,0);
  // eight lengths for a full day of cutting, a sixth of the trunk
  const a=C(g),c0=a.c===undefined?r.cut:a.c;a.c=r.cut;a.w=(a.w||0)+Math.max(0,r.cut-c0)*48;while(a.w>=1){a.w--;Drops.add('wood',X/TS+s.sd*.5,g.y+.3,{vx:s.sd*2})}
  if(r.done){Juice.sound('creak');Juice.sound('fall');Juice.shake(7);for(let i=0;i<60;i++)Drops.add('wood',g.x-s.sd*rnd()*8,g.y+rnd()*.8,{vz:4+rnd()*3});this.blow(l,g.x*TS-s.sd*90,Y,170,0,2)}},
 // a hit runs up the trunk: leaves let go, now and then fruit or a bird
 loosen(l,T,b,all){if(T.f==='dead'){if(rnd()<.4)this.toss(l,{x:T.x*TS+(rnd()-.5)*24,y:T.y*TS+rnd()*5,z:34+rnd()*16,vx:(rnd()-.5)*20,vy:4,vz:0,ty:21,s:R.int(3),col:twig(b)});return}
  const P=this.leafPts(T,b),n=all?0:4+R.int(5);for(let i=0;i<n&&P.length;i++){const p=P[rnd()*P.length|0];this.toss(l,{x:T.x*TS+p[0],y:T.y*TS+(rnd()-.3)*14,z:p[1]-2,vx:(rnd()-.5)*14,vy:(rnd()-.4)*5,vz:4,ty:20,s:R.int(2),col:p[2]})}
  if(T.k==='live'&&T.st>2&&(T.pk||0)<3&&rnd()<.45){const id=Flora.food(lookOf(T));if(id){T.pk=(T.pk||0)+1;Drops.add('fruit',T.x+(rnd()-.5)*2,T.y+rnd()*.4,{id,z:2,vz:0})}}
  if(b.h>70&&!T.bd&&rnd()<.16){T.bd=1;this.bird(T.x,T.y,b.h/TS*.75)}},
 bird(x,y,z){this.birds.push({x,y,z,f:rnd()<.5?-1:1,t:0});Juice.sound('shake',9)},
 leafPts(T,b){const c=C(T);if(c.pts)return c.pts;const o=c.pts=[],d=b.c.data;for(let k=0;k<2600&&o.length<260;k++){const x=hash2(k,T.id)*b.w|0,y=hash2(T.id,k)*b.h*.8|0,i=(y*b.w+x)*4,lum=d[i]+d[i+1]+d[i+2];if(!d[i+3]||lum<150||!b.green&&!b.leaf(x,y)&&lum<330)continue;o.push([x-b.w/2,b.h-1-y,rgb(d[i]&224|16,d[i+1]&224|16,d[i+2]&224|16)])}return o},
 toss(l,o){if(this.fly.length<420)this.fly.push({t:0,b:0,r:rnd()*8,vr:(rnd()-.5)*22,s:0,...o})},
 chips(l,X,Y,h,w,side,n,big,hi){const W=WD[w];if(big)this.toss(l,{x:X,y:Y+2,z:h,vx:side*(34+rnd()*22),vy:6+rnd()*14,vz:62+rnd()*22,ty:w,s:7});for(let i=0;i<n;i++)this.toss(l,{x:X,y:Y+1+rnd()*2,z:h+(rnd()-.5)*4,vx:side*(18+rnd()*78),vy:(rnd()-.32)*36,vz:(hi?50:24)+rnd()*66,ty:w,s:SH.indexOf(R.pick(W.chips))});
  for(let i=0;i<7;i++)Juice.bit({x:X/TS,y:Y/TS,z:h/TS,vx:side*(.5+rnd()*2.6),vy:(rnd()-.4)*1.2,vz:rnd()*2.4,g:7,c:rgb(...W.sap[3+R.int(2)]),w:1,l:.35+rnd()*.35})},
 // ---------- down it comes
 fell(l,T,n){const S=st(l),b=base(T),h=Math.round(n.y),[m0,R0]=b.ex[h],dir=-n.s,liv=T.f!=='dead';T.last=T.n.indexOf(n);
  const top=carve(T,'top'),stump={...T,R:R0,cy:n.y,w:b.wi,d:G.day,liv:liv?1:0,yr:T.k==='live'?Math.max(3,(l.age[T.i]||12)>>1):liv?24+(T.id*7+T.v*5)%40:61+(T.id*13)%90};S.t.splice(S.t.indexOf(T),1);S.s.push(stump);
  // the log it will be. It stops short of walls and the edge
  const X0=T.x*TS+m0-b.w/2+dir*(R0*.6+5);let len=Math.round(b.F[3]*b.S);for(let q=8;q<len;q+=8){const x=(X0+dir*q)/TS,y=T.y-.1;if(!l.in(x,y)||l.solid[l.I(x,y)]&&!l.props.some(p=>p.rock&&l.I(p.x,p.y-.01)===l.I(x,y))){len=Math.max(14,q-4);break}}
  const g={id:S.q++,x:Math.round(X0),y:Math.round(T.y*TS),n:len,r:+clamp(R0*(T.f==='bamboo'?.3:.85),2.6,9).toFixed(1),d:dir,w:b.wi,b:b.bark,c:[],a:1,day:G.day};S.g.push(g);
  if(T.k==='live'){const s=SP(T.sp);l.age[T.i]=0;l.root[T.i]=255;if(s&&s.count<8&&G.inv.trims.length<G.pocket)Drops.add('trim',T.x,T.y,{id:s.id})}
  const d=top.c.data,ord=new Float32Array(top.w*top.h);for(let y=0;y<top.h;y++)for(let x=0;x<top.w;x++){const i=y*top.w+x;if(!d[i*4+3])continue;const H=top.h-1-y-h;ord[i]=(b.green||!b.leaf(x,y))&&Math.abs(x-m0)<R0+2&&H<len+4?-1:clamp(.08+.62*hash2((x+(y>>2)*3)/6|0,y/5|0)+.22*hash2(x>>1,y>>1))}
  typeof Deeds!=='undefined'&&Deeds.add('felled');this.falls.push({T,l,g,top,ord,b,px:m0+dir*R0*.7,py:h,wx:T.x*TS+m0-b.w/2+dir*R0*.7,wy:T.y*TS,dir,th:.012,om:0,t:0,ph:0,sq:1,shed:0,snap:0,liv,H:top.h-h,n:0});this.settle(l);Juice.sound('creak');Juice.stop(.05);l.dirty=true},
 tickFall(f,dt){const{l,T,b,dir}=f,H=f.H;f.t+=dt;const at=(u,side=0)=>[f.wx+dir*Math.sin(f.th)*u+Math.cos(f.th)*side,f.wy,f.py+Math.cos(f.th)*u];
  if(f.ph===0){ // it leans, holds, leans again. Fibres go one after another
   const k=Math.floor(f.t/.17);f.th=.012+.085*Math.pow(clamp(k*.17/.95),1.6);if(k>f.snap){f.snap=k;Juice.sound(k%3===2?'creak':'chop',0);this.chips(l,f.wx,f.wy,f.py,b.wi,-dir,2,0);Juice.shake(.5)}if(f.t>.95){f.ph=1;f.om=.16;Juice.sound('creak')}}
  else if(f.ph===1){f.om+=(3.1*Math.sin(f.th)+.12)*dt*Math.sqrt(90/Math.max(45,H));f.th+=f.om*dt;const w=clamp(f.th-.4);
   if(f.liv&&rnd()<dt*40*w){const P=this.leafPts(T,b),p=P[rnd()*P.length|0];if(p){const[x,y,z]=at(p[1]-f.py,p[0]);this.toss(l,{x,y:y+(rnd()-.5)*20,z:Math.max(2,z),vx:-dir*rnd()*20,vy:(rnd()-.5)*16,vz:20*rnd(),ty:20,s:R.int(2),col:p[2]})}}
   if(w>.35)this.blow(l,f.wx+dir*Math.sin(f.th)*H*.8,f.wy,34,dir*(10+30*w),w*dt*20);
   if(f.th>1.5){f.th=1.5;if(!f.n)this.land(l,f);f.n++;f.om*=-.13;if(f.n>1){f.ph=2;f.t=0}}}
  else{f.th=lerp(f.th,1.545,1-Math.pow(.01,dt));const s0=f.shed;f.shed=Math.min(1.02,f.shed+dt*(f.liv?.42:.9)*(.35+f.t));if(f.liv){const P=this.leafPts(T,b);let k=(f.shed-s0)*150;while(k>0&&P.length){if(k<1&&rnd()>k)break;k--;const p=P[rnd()*P.length|0],u=p[1]-f.py;if(u<0)continue;const lx=p[0]*.7;this.toss(l,{x:f.wx+dir*u,y:f.wy+3+Math.abs(lx)*.3+rnd()*6,z:Math.max(2,8+lx*dir*-.6),vx:(rnd()-.5)*46,vy:(rnd()-.4)*30,vz:18+rnd()*46,ty:20,s:R.int(2),col:p[2]})}}if(f.shed>=1)f.done=1}
  f.sq=1-.26*smooth(clamp((f.th-.6)/.9))}, // seen from above, a crown lying down looks flatter
 land(l,f){const{g,b,T,dir}=f,X=f.wx,Y=f.wy,H=f.H;delete g.a;Juice.sound('fall');Juice.sound('crumble');Juice.shake(clamp(H*.055,2,6));Juice.stop(.07);this.gust={x:X,y:Y,d:dir,H,t:G.time,l};this.blow(l,X+dir*H*.55,Y,H*.62,0,1.4);
  for(let i=0;i<26;i++)Juice.dust((X+dir*rnd()*H)/TS,Y/TS+(rnd()-.5)*.7,1,l.L.dirt[3]);for(let i=0;i<(f.liv?7:15);i++)this.toss(l,{x:X+dir*H*(.35+rnd()*.6),y:Y+(rnd()-.4)*22,z:5+rnd()*12,vx:dir*(rnd()*60)+(rnd()-.5)*30,vy:(rnd()-.5)*50,vz:45+rnd()*65,ty:21,s:R.int(3),col:twig(b)});this.chips(l,X+dir*4,Y,8,b.wi,dir,7,1);
  if(f.liv){const P=this.leafPts(T,b);for(let i=0;i<46&&P.length;i++){const p=P[i%P.length];this.toss(l,{x:X+dir*(p[1]-f.py),y:Y+p[0]*.42,z:3+rnd()*8,vx:dir*(10+rnd()*50),vy:p[0]*1.3+(rnd()-.5)*20,vz:50+rnd()*70,ty:20,s:R.int(2),col:p[2]})}}
  if(b.h>70&&rnd()<.5)this.bird(T.x+dir*3,T.y,2);if(T.k==='live'){const s=SP(T.sp),q=(k,o)=>{for(let i=0;i<3;i++)Drops.add(k,(X+dir*H*(.4+rnd()*.5))/TS,Y/TS+(rnd()-.4),o)};if(s){Drops.add('seed',(X+dir*H*.7)/TS,Y/TS+.2,{id:s.id});const id=T.st>2&&Flora.food(s.look);if(id){q('fruit',{id});((G.picked||(G.picked={}))[l.n]||(G.picked[l.n]={}))[T.i]=G.day}}}
  for(const w of l.beasts)if(Math.hypot(w.x*TS-X-dir*H*.5,w.y*TS-Y)<70){w.wait=0;w.tx=w.x+(w.x*TS>X+dir*H*.5?3:-3);w.ty=w.y+(rnd()-.5)*3}},
 // moving air picks up what is lying about
 blow(l,x,y,r,push,k){const c=st(l).c;let n=0;for(let i=c.length-1;i>=0&&n<40;i--){const q=c[i],dx=q[0]-x,dy=(q[1]-y)*1.5,d=Math.hypot(dx,dy);if(d>r||rnd()>(q[2]<20?.3:.6)*k)continue;c.splice(i,1);n++;const f=(1-d/r)*Math.min(1.4,k+.5);this.toss(l,{x:q[0],y:q[1],z:1,vx:push+dx/(d||1)*50*f*rnd(),vy:dy/(d||1)*34*f*rnd(),vz:(q[2]===20?46:26)*f*(.5+rnd()),ty:q[2],s:q[3],r:q[4],day:q[5],col:q[6],vr:(rnd()-.5)*14})}},
 // ---------- the log
 hitLog(l,s){const S=st(l),g=s.log;if(!S.g.includes(g))return;let c=g.c.find(c=>Math.abs(c[0]-s.at)<7);if(!c)g.c.push(c=[s.at,0,0]);const W=WD[g.w],n=Math.round(Math.max(2,Math.min(4,g.r*(W.hard>.5?.55:.35)))/DULL);c[1]=+(c[1]+1/n).toFixed(3);c[2]++;C(g).old=1;const X=g.x+g.d*c[0],sd=c[2]%2?-1:1;Juice.sound('chop',c[2]);Juice.stop(.04);Juice.shake(.8);this.chips(l,X,g.y,g.r*2-c[1]*g.r,g.w,sd,4+W.hard*4|0,c[2]%2?0:1,1);
  if(c[1]<.97)return;S.g.splice(S.g.indexOf(g),1);Juice.sound('place',2);Juice.shake(1.6);const p=c[0],oc=g.c.filter(q=>q!==c);for(const[a,e]of[[0,p],[p,g.n]]){const q={id:S.q++,x:Math.round(g.x+g.d*(a?a+1.5:-1)),y:g.y,n:e-a,r:+(g.r*(1-.24*a/g.n)).toFixed(1),d:g.d,w:g.w,b:g.b,c:oc.filter(k=>k[0]>a&&k[0]<e).map(k=>[k[0]-a,k[1],k[2]]),day:g.day,p:1};if(q.n<24)this.short(l,q,a?1:-1);else S.g.push(q)}},
 short(l,g,s){const q={id:g.id,x:g.x+g.d*g.n/2,y:g.y+1,r:g.r,n:g.n,d:g.d,w:g.w,b:g.b,day:G.day};st(l).b.push(q);Object.assign(C(q),{z:3,vz:62+rnd()*20,vx:g.d*s*(14+rnd()*12),vy:16+rnd()*12,spin:s})},
 feed(l){if(!(G.inv.wood>0))return;G.inv.wood--;UI.sig='';UI.bump('wood');const S=st(l),[x,y]=l.fire;S.hot=G.day;Juice.sound('fire');Juice.sound('place',0);Juice.flash(x,y-.5,'#ffb35a',7);Juice.sparks(x,y-.4,34,'#ffb35a');Juice.shake(.8);for(let i=0;i<22;i++)Juice.bit({x:x+(rnd()-.5)*.7,y:y-.1,z:.4+rnd()*.5,vx:(rnd()-.5)*1.4,vy:0,vz:2+rnd()*2.6,g:.4,c:R.pick(['#ffb35a','#ff8a3a','#ffe9a8']),w:1,l:.8+rnd()*1.1,e:1});if(!G.buff||G.buff.day!==G.day){G.buff={k:'warm',day:G.day};say('It burns high. The cold will bother you less today')}},
 // ---------- hooks
 morning(l){if(!has(l))return;const S=st(l);S.c=S.c.filter(c=>G.day-c[5]<7);for(const T of S.s.slice()){const a=G.day-T.d;C(T).old=1;if(!T.liv){if(T.k!=='live'&&l.green[l.I(T.x,T.y-.5)]>.42){T.liv=1;T.d=G.day;const n=(T.pv===undefined?T.v:T.pv)%3;T.look={form:['oak','birch','tree'][n],hue:[104,92,118][n],bloom:20,seed:n+50}}continue}
   if(T.k==='live'){if(l.live[T.i]!==T.sp){if(l.solid[T.i]||l.busy[T.i]||l.plots.has(T.i)){S.s.splice(S.s.indexOf(T),1);continue}l.live[T.i]=T.sp}l.age[T.i]=Math.min(l.age[T.i],9);l.root[T.i]=255;if(a>=4){l.age[T.i]=12;S.s.splice(S.s.indexOf(T),1)}}
   else if(a>=5){S.s.splice(S.s.indexOf(T),1);l.props.push({t:'deadtree',x:T.x,y:T.y,v:T.pv===undefined?T.v:T.pv,tree:1})}}this.settle(l);l.dirty=true},
 block(l,x,y){if(this.free||!has(l)||l.deep)return false;const S=l.ex.chop,X=x*TS,Y=y*TS;for(const T of S.s)if(T.k==='live'&&Math.abs(X-T.x*TS)<T.R+1&&Y>T.y*TS-7&&Y<T.y*TS+1)return true;for(const T of S.t)if(T.k==='live'&&Math.abs(X-T.x*TS)<6&&Y>T.y*TS-8&&Y<T.y*TS+1)return true;for(const g of S.g){if(g.a)continue;const u=(X-g.x)*g.d;if(u>-3&&u<g.n&&Y>g.y-6&&Y<g.y+1)return true}return false},
 tick(l,dt){const m=G.me;if(l!==G.land||l.deep){this.sw=null;return}if(l.n===0&&!G.gear.axe){if(!(has(l)&&l.ex.chop.own))this.left(l);else if(!l.ex.chop.up)this.lifted(l)}{const w=this.want;if(w&&m.go!==w.go){this.want=null;if(!m.go&&G.tool==='axe'&&!this.sw&&!(m.sw>0)&&l.live[w.i])this.snip(l,w.i)}}const s=this.sw;
  if(s){const t0=s.t;s.t+=dt;if(s.go&&s.t<.2){const dx=s.go[0]-m.x,dy=s.go[1]-m.y,d=Math.hypot(dx,dy);if(d>.04&&d<2.4){const v=Math.min(d,dt*13);this.free=1;Game.move(l,m,dx/d*v,dy/d*v);this.free=0}m.vx=m.vy=0}if(t0<.21&&s.t>=.21){if(s.clip!==undefined)this.clipped(l,s);else this.hit(l,s)}if(s.t>.46)this.sw=null}
  if(!has(l))return;const S=l.ex.chop;for(const f of this.falls)if(f.l===l)this.tickFall(f,dt);else{f.done=1;delete f.g.a}this.falls=this.falls.filter(f=>!f.done);
  const X=m.x*TS,Y=m.y*TS,who=[];if(m.mv)who.push([X,Y,m.vx||0,m.vy||0]);for(const b of l.beasts)if(b.mv&&b.kind!=='bee'&&Math.abs(b.x-m.x)<14&&Math.abs(b.y-m.y)<9)who.push([b.x*TS,b.y*TS,b.tx-b.x,b.ty-b.y]);
  // walking through them moves them
  if(who.length)for(let i=S.c.length-1;i>=0;i--){const c=S.c[i];for(const w of who){const dx=c[0]-w[0],dy=c[1]-w[1];if(Math.abs(dx)>7||Math.abs(dy)>5||rnd()>dt*16)continue;const sp=Math.hypot(w[2],w[3])||1;S.c.splice(i,1);this.toss(l,{x:c[0],y:c[1],z:1,vx:w[2]/sp*(8+rnd()*16)+dx*3,vy:w[3]/sp*(5+rnd()*10)+dy*3+(rnd()-.5)*8,vz:12+rnd()*(c[2]===20?26:14),ty:c[2],s:c[3],r:c[4],vr:(rnd()-.5)*12,day:c[5],col:c[6],b:1});break}}
  for(const b of S.b.slice()){const c=C(b);if(c.vz===undefined){if(m.mv&&!this.sw&&Math.hypot(b.x-X,(b.y-Y)*1.2)<13){S.b.splice(S.b.indexOf(b),1);Drops.add('wood',b.x/TS,b.y/TS,{vx:0,vy:0,vz:3.6})}continue}
   c.vz-=300*dt;c.z+=c.vz*dt;b.x+=c.vx*dt;b.y+=c.vy*dt;b.a=(b.a||0)+c.spin*dt*Math.abs(c.vx)*.3;c.old=1;if(c.z<0){c.z=0;c.vz*=-.36;c.vx*=.55;c.vy*=.4;if(Math.abs(c.vz)<14){c.vz=undefined;b.a=+b.a.toFixed(2);b.x=Math.round(b.x);b.y=Math.round(b.y)}else Juice.sound('step',0)}}
  this.fly=this.fly.filter(q=>{q.t+=dt;if(q.ty===20){q.vz=q.vz<-13?lerp(q.vz,-13,.4):q.vz-170*dt;q.x+=(q.vx*Math.exp(-q.t*1.6)+Math.sin(q.t*5+q.r)*9)*dt;q.y+=q.vy*Math.exp(-q.t*1.6)*dt;q.r+=dt*q.vr*.35}else{q.vz-=310*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.vr*dt}q.z+=q.vz*dt;if(q.z>0)return true;
   const x=q.x/TS,y=q.y/TS;if(!l.in(x,y))return false;const i=l.I(x,y);if(l.water[i]){Juice.drop(x,y);Juice.drop(x,y);return false}if(l.can[i])return false;const g=this.grass(l,i);
   if(!g&&!q.b&&q.ty!==20){q.b=1;q.z=.1;q.vz=Math.max(18,-q.vz*.36);q.vx*=.45;q.vy*=.45;q.vr*=.6;return true}
   if(q.ty===20&&!q.day&&rnd()<.45)return false;const c=[Math.round(q.x),Math.round(q.y),q.ty,q.s,((Math.round(q.r)%8)+8)%8,q.day||G.day];if(q.col)c.push(q.col);S.c.push(c);if(g)this.rust.set(c[0]+'.'+c[1],{t:G.time,k:clamp(q.vx/30,-2,2)||1});if(S.c.length>300){const k=S.c.findIndex(c=>c[2]===20);S.c.splice(Math.max(0,k),1)}return false});
  for(const b of this.birds){b.t+=dt;b.x+=b.f*dt*(3+b.t*3);b.z+=dt*(2+b.t*1.5);b.y-=dt*.6}this.birds=this.birds.filter(b=>b.t<4);if(this.rust.size>40)for(const[k,v]of this.rust)if(G.time-v.t>1)this.rust.delete(k)},
 grass:(l,i)=>l.green[i]>.38&&!(l.worn[i]>60)&&!l.floor[i],
 // ---------- drawing
 draw(l,e){if(l!==G.land||l.deep)return;const{x0,x1,y0,y1,t,night,wind}=e,m=G.me,see=(x,y,r=1)=>x>(x0-r)*TS&&x<(x1+r)*TS&&y>(y0-1)*TS&&y<(y1+r)*TS;
  if(has(l)){const S=l.ex.chop,K=l.n+'_';
   for(const T of S.t){const X=T.x*TS,Y=T.y*TS;if(!see(X,Y,7))continue;const b=base(T),nA='chT'+K+T.id,sw=(T.f==='dead'?0:Math.sin(t*(T.k==='live'?1.25:.8)+T.x*.55+T.y*.3)*wind*(T.k==='live'?1:.5))+this.joltOf(T.id),c=C(T);
    if(c.old||!Atlas.all[nA+'l']||!Atlas.all[nA+'u']){const o=carve(T);slot(nA+'l',part(o,this.HS,true));slot(nA+'u',part(o,this.HS,false));c.old=0}const o={sway:sw,sink:3,glow:.35+.65*night,...(T.k==='live'&&Flora.hides(SP(T.sp),T.x,T.y,m)?{a:.36}:null)};
    if(T.hit)GL.sprite(saw(b.wi,Math.min(5,1+T.hit/2.4|0)),X+(T.n[0]?T.n[0].s*b.R0*.8:0),Y+3,{flat:1,sink:0,z:Y-9});GL.sprite(Atlas.all[nA+'l'],X,Y,o);GL.sprite(Atlas.all[nA+'u'],X,Y,{...o,leafy:T.f==='dead'?0:1});
    if(T.ax){const n=T.n[0],a=b.ex[n.y];GL.sprite(axe(.35,1),X+a[0]-b.w/2-a[1]-11,Y-n.y-8+24,{z:Y+1,sink:0,flat:1});if(rnd()<.008)Juice.bit({x:T.x-1.3,y:T.y,z:1.3,vx:0,vy:0,vz:.4,g:0,c:'#fff3c8',w:1,l:.7,e:1})}}
   for(const T of S.s){const X=T.x*TS,Y=T.y*TS;if(!see(X,Y,3))continue;const c=C(T),nm='chS'+K+T.id;if(!Atlas.all[nm]||c.old){const q=carve(T,'stump'),H=Math.min(q.h,T.cy+15|0),o=img(q.w,H);for(const k of['c','n'])o[k].data.set(q[k].data.subarray((q.h-H)*q.w*4));slot(nm,o,{sh:T.R*2+6});c.old=0}GL.sprite(saw(T.w,5),X,Y+3,{flat:1,sink:0,z:Y-9});GL.sprite(Atlas.all[nm],X,Y,{sink:3,solid:1});
    const a=G.day-T.d;if(T.liv&&a>0){const lk=lookOf(T),b=base(T),m1=b.ex[Math.round(T.cy)][0]-b.w/2,n=T.n[T.last||0];if(lk)for(let k=0;k<Math.min(3,a+1);k++){const g=a>2&&!k?1:0,q=Atlas.get('chg'+(T.sp||'p'+lk.form+lk.hue)+'_'+g,()=>Flora.art(lk,g,0)||plantArt(lk,g,0));GL.sprite(q,X+m1+[n.s*-.4,.62,-.62][k]*T.R,Y-T.cy+[2,3,3][k],{sink:0,flat:1,sway:Math.sin(t*1.5+k+T.x)*wind*.6,z:Y+.2+k*.1})}}}
   for(const g of S.g){if(g.a||!see(g.x,g.y,6))continue;const c=C(g),nm='chL'+K+g.id;if(!Atlas.all[nm]||c.old){slot(nm,logArt(g),{sh:g.n+4});c.old=0}const s=Atlas.all[nm];GL.sprite(s,g.x+g.d*(s.w/2-Math.max(2,g.r*.55)-1),g.y+1,{sink:2,z:g.y})}
   for(const g of S.b){if(!see(g.x,g.y,2))continue;const c=C(g),nm='chB'+K+g.id,air=c.vz!==undefined;if(!Atlas.all[nm]||c.old){slot(nm,shortArt(g));c.old=0}GL.sprite(Atlas.all[nm],g.x,g.y+2,{lift:air?c.z:0,sink:!air&&this.grass(l,l.I(g.x/TS,g.y/TS))?3:1,z:g.y})}
   // chips, leaves and twigs. In grass the blades close over their lower edge
   const lite=GL.q===0;for(const c of S.c){const x=c[0],y=c[1];if(!see(x,y))continue;const a=G.day-c[5],gr=this.grass(l,l.I(x/TS,y/TS)),f=clamp(a/4),lf=c[2]===20,mul=a?lf?[1-.2*f,1-.42*f,1-.55*f]:[1-.3*f,1-.27*f,1-.18*f]:undefined,sp=bitArt(c[2],c[3],c[4],c[6]),ru=this.rust.get(x+'.'+y),big=c[3]===7||c[2]===21,yb=y+(sp.h>>1)-1;GL.sprite(sp,x,yb,{sink:gr?big?3:2:0,flat:lite||gr?1:0,mul,z:y});
    if(gr&&!lite&&!lf){const h=hash2(x,y);for(let k=0;k<(big?2:1);k++)GL.sprite(blades(l,(h*7|0)+k),x+(k?4:h*3-2),yb+k,{flat:1,sink:0,z:y+.6,sway:Math.sin(t*1.6+x*.2+y*.1)*wind*1.6+(ru?Math.exp(-(t-ru.t)*7)*ru.k*3.4:0)})}}
   if(S.hot===G.day&&l.fire){const[fx,fy]=l.fire,X=fx*TS,Y=fy*TS;for(const k of[-1,1])GL.sprite(prop('fire',((t*9|0)+k+4)%4),X+k*4,Y-1,{sink:0,glow:.6,sy:1.25,flip:k>0,z:Y-.5+k*.2,flat:1});GL.light(X,Y-14,190+Math.sin(t*13)*8,[1,.55,.22],.75,0,20);if(rnd()<.12)Juice.bit({x:fx+(rnd()-.5)*.5,y:fy-.2,z:1.2,vx:(rnd()-.5)*.6,vy:0,vz:2.2,g:-.2,c:'#ffb35a',w:1,l:1.2,e:1})}}
  for(const q of this.fly)if(see(q.x,q.y,2)){const s=bitArt(q.ty,q.s,((Math.round(q.r)%8)+8)%8,q.col);GL.sprite(s,q.x,q.y+(s.h>>1)-1,{lift:Math.max(0,q.z),sink:0,z:q.y+2,flat:q.ty===20||GL.q===0?1:0});if(q.z<3&&GL.touch&&q.ty!==20)GL.touch(q.x,q.y,5,.5,q.vx/50,q.vy/50)}
  for(const f of this.falls)if(f.l===l)this.drawFall(f);
  const u=this.gust;if(u&&u.l===l&&GL.touch){const a=t-u.t;if(a<.5)for(let k=0;k<7;k++)for(const s of[-1,1])GL.touch(u.x+u.d*u.H*(k+.6)/7,u.y+s*(5+a*44),7+a*24,(1-a*2)*.9,u.d*.35,s);else this.gust=null}
  for(const b of this.birds)GL.sprite(beast('bird',(t*14|0)%2),b.x*TS,b.y*TS,{lift:b.z*TS,flip:b.f>0,sink:0,z:b.y*TS+40});
  },
 // the top turns pixel by pixel round the last of the wood, light and all
 drawFall(f){const W=224,H=208,cx=f.dir>0?64:160,by=62,o=f.im||(f.im=img(W,H)),D=new Uint32Array(o.c.data.buffer);D.fill(0);new Uint32Array(o.n.data.buffer).fill(0);const T=f.top,sc=new Uint32Array(T.c.data.buffer),nd=T.n.data,on=o.n.data,th=f.th,co=Math.cos(th),si=Math.sin(th),dir=f.dir,down=f.n>0,k=smooth(clamp((th-.7)/.8)),PY=lerp(f.py,f.g.r,k),PX=k*5,Ht=f.H,lag=f.ph===1?clamp(f.om)*7:0,sq=f.sq,ns=si*dir;
  for(let y=0;y<H;y++){const Y=H-1-y-by-PY;for(let x=0;x<W;x++){const X=(x-cx)*dir-PX,ly=X*si+Y*co;if(ly<-14||ly>Ht)continue;let lx=(X*co-Y*si)/sq;const v=ly/Ht;if(v>0)lx+=lag*v*v;const sx=Math.floor(f.px+dir*lx),sy=T.h-1-Math.round(f.py+ly);if(sx<0||sy<0||sx>=T.w||sy>=T.h)continue;const s=sy*T.w+sx,c=sc[s];if(!(c>>>24))continue;const od=f.ord[s];if(down&&od<f.shed)continue;const q=y*W+x;D[q]=c;const nx=nd[s*4]/127.5-1,ny=nd[s*4+1]/127.5-1;on[q*4]=(nx*co-ny*ns)*127.5+127.5;on[q*4+1]=(nx*ns+ny*co)*127.5+127.5;on[q*4+2]=nd[s*4+2];on[q*4+3]=255}}
  // the last fibres, stretched between stump and trunk until they go
  if(th<.5&&!down)for(let q=0;q<6;q++){if(th>.1+q*.07)continue;const x=cx-dir*q*.2*f.b.R0,yb=H-1-by-f.py+2,len=2+si*q*f.b.R0*.35+q*.4;for(let e=0;e<=len;e++)put(o,x-dir*Math.sin(e/len*3)*th*3,yb-e,f.b.W.sap[3+(q&1)],0,0)}
  const s=slot('chF'+this.falls.indexOf(f)%2,o,{sh:th<.4?f.b.R0*2:Math.max(8,si*Ht*.9)});GL.sprite(s,f.wx-cx+W/2,f.wy+by,{sink:0,z:f.wy+1,gy:f.wy+(down?6:0)});
  if(GL.touch&&th>.75){const w=clamp((th-.75)/.6),X=f.wx+dir*si*Ht;for(let q=0;q<5;q++)GL.touch(X-dir*q*Ht*.16,f.wy+((q*37)%23)-9,16,w*.85,dir,(q%3-1)*.4)}}
};
// a cut tree or a stump is drawn here, not by the land
const shown=Flora.shown;Flora.shown=function(l,i,...a){return l&&l._cut&&l._cut.has(i)?-1:shown.call(this,l,i,...a)};
return me})();
