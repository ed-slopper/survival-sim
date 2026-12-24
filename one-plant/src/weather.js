'use strict';
// ---------- weather you can see and hear. Season (season.js) does the sums, this file only looks at them and draws.
// Snow is a height for every pixel of ground (one small picture, H), marched through from the front so banks have a face, a lip and a back.
// Things carry their own snow: when a sprite enters the sheet, every pixel learns how much must have fallen before it turns white. That number sits in
// the spare alpha of the colour sheet, 128..255 on the thing, 1..99 in the air just above its edges, 100..127 where icicles hang. Nothing is overlaid.
const Weather=(()=>{
const me={on:true,force:null,soft:false},T=16,UP=8; // UP: how many pixels of snow can stand above the top of a sprite
const CALM={temp:12,cloud:.2,wind:[.2,0],gust:.2,rain:0,snow:0,hail:0,fog:0,storm:0,dust:0,season:1,ys:.8,dayLen:14,cap:0,cover:0,hoar:0,damp:0};
const has=()=>typeof Season!=='undefined',at=l=>{let w=CALM;if(has())try{w=Season.at(l)||CALM}catch(e){}return me.force?{...w,...me.force}:w};
const W={ys:.8,temp:12,cloud:0,rain:0,snow:0,hail:0,fog:0,storm:0,dust:0,wind:0,wx:.2,gust:0,cap:0,cover:0,hoar:0,damp:0,puddle:0,hat:0,turn:0,bare:0,dry:0,fresh:0,ice:0,flash:0,ph:0,cx:0,cy:0,drip:0};me.W=W;
const Q=()=>GL.q===undefined?2:GL.q,out=()=>G.land&&!G.deep&&!(typeof Game!=='undefined'&&Game.demo),sm=v=>v<=0?0:v>=1?1:v*v*(3-2*v),band=(y,a,b)=>sm((y-a)/(b-a));
let live=false;

// ================= 1 how snow sits on a thing
// from the drawing alone: its outline, its bumps, and its height surface when it still has one
const capMap=(c,n,w,h,z,leafy,kind=0,cut=0)=>{const o=new Uint8Array(w*(h+UP)),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&c[(y*w+x)*4+3]>127||cut&&y===-1&&x>=0&&x<w&&c[x*4+3]>127,seat=new Uint8Array(w*h),L=new Uint16Array(w*h),R=new Uint16Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!A(x,y))continue;const i=y*w+x;if(!A(x,y-1))seat[i]=1;else if(z&&z[i]-z[i-w]>2.2&&n[i*4+1]<150)seat[i]=2}
 const near=(a,x,y)=>{let v=0;for(let d=-1;d<2;d++){const Y=y+d;if(Y>=0&&Y<h&&x>=0&&x<w&&seat[Y*w+x])v=Math.max(v,a[Y*w+x])}return v};
 for(let x=0;x<w;x++)for(let y=0;y<h;y++)if(seat[y*w+x])L[y*w+x]=1+near(L,x-1,y);
 for(let x=w-1;x>=0;x--)for(let y=0;y<h;y++)if(seat[y*w+x])R[y*w+x]=1+near(R,x+1,y);
 const put=(x,y,v)=>{if(x<0||x>=w||y<-UP||y>=h)return;const i=(y+UP)*w+x;if(!o[i]||v<o[i])o[i]=v};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!A(x,y))continue;
  const up=1-n[i*4+1]/127.5,cl=(vnoise(x/2.7+w,y/2.1+h)-.5)*.34;
  if(up>.2){const v=.16+(1-Math.min(1,(up-.2)/.62))*.72+cl+(leafy?.13:0);if(v<1)put(x,y,1+Math.max(.05,v)*98)}
  if(!seat[i])continue;const run=L[i]+R[i]-1,e=Math.min(L[i],R[i]);let th=Math.min(UP-.5,.85*Math.sqrt(run)+.25)*(.72+.56*vnoise(x/4.3+h,y/3+w))*(seat[i]===2?.62:1);th=Math.min(th,e*.95+.2);if(leafy)th*=.86;
  const t0=run<3?.2:.05;for(let k=1;k<=Math.max(1,Math.round(th));k++)put(x,y-k,1+(t0+(k-.5)/Math.max(1,th)*.78)*98);
  for(let j=0;j<=th*.62;j++)if(A(x,y+j))put(x,y+j,1+(t0*.8+j/(th*.62+1)*.6)*98)}
 // icicles under long level edges
 if(!leafy&&w>20)for(let y=8;y<h-9;y++)for(let x=2;x<w-2;x++){if(!A(x,y)||A(x,y+1)||!A(x-1,y)||!A(x+1,y)||A(x,y+3))continue;let r=0;while(r<9&&A(x+r,y)&&!A(x+r,y+1))r++;let q=0;while(q<9&&A(x-q,y)&&!A(x-q,y+1))q++;if(r+q<8)continue;const k=hash2(x*7+w,y*3);if(k>.46)continue;const len=1+Math.round(k*13+(hash2(x,y)*2));for(let j=1;j<=len;j++){if(A(x,y+j))break;const i=(y+j+UP)*w+x;if(!o[i])o[i]=100+Math.min(27,Math.round(j/len*20+k*12))}}
 // and from the edge of the snow on a roof, over the wall below it. On the thing itself these are numbers 228..254
 if(kind===2&&w>40&&h>30)for(const q=(X,Y)=>{const i=(Y+UP)*w+X;return A(X,Y)&&o[i]>0&&o[i]<72&&A(X,Y+5)&&!o[i+w]&&!o[i+w*2]&&!o[i+w*3]},H=[];;){for(let y=4;y<h-12;y++)for(let x=2;x<w-2;x++)if(q(x,y)){let k=0;for(let d=-4;d<5;d++)if(x+d>0&&x+d<w&&(q(x+d,y)||q(x+d,y-1)||q(x+d,y+1)))k++;if(k>5&&hash2(x*5+w,y*3+1)<.44)H.push([x,y])}for(const[x,y]of H){const k=hash2(x*7,w),len=2+Math.round(k*k*6);for(let j=1;j<=len;j++){const i=(y+j+UP)*w+x;if(!A(x,y+j)||o[i])break;o[i]=100+Math.min(26,Math.round(j/len*17+k*9))}}break}
 // people: it settles on hat and shoulders early
 if(kind===1)for(let i=0;i<w*(UP+(h*.62|0));i++)if(o[i]&&o[i]<100)o[i]=Math.max(1,Math.round(o[i]*.55));
 return o};
me.capMap=capMap;
// the colour sheet's alpha takes the numbers; the picture itself is not changed
const SKIP=/^(i_|dot|fire|wisp|heart|marker|glint|arc|rain|sd|sg|seedgl|takes|fo_front|fo_d|fo_b\d\d$|drop\d?$|dewdrop|shot|arrow|wx_|vine|wdot|wbob|chg|hw|cha|mubud|bud|fo_cut|quilt)/;
const hookAtlas=()=>{const add=Atlas.add;if(add.wx)return;const sub0=GL.sub,cells=new Map();let cg=-1;
 // people are painted over in the same places again and again, so their snow has to be worked out again too
 GL.sub=(x,y,c,n)=>{const g=Atlas.gen;if(cg!==g){cg=g;cells.clear()}const s=cells.get(x+','+y);if(!s||!c.data||c.width!==s.w||c.height!==s.h)return sub0(x,y,c,n);try{const w=s.w,h=s.h,m=capMap(c.data,n.data,w,h,null,false,1),C=new ImageData(w,h+UP),N=new ImageData(w,h+UP),off=UP*w*4;C.data.set(c.data,off);N.data.set(n.data,off);for(let i=0;i<m.length;i++){const k=i*4,on=i>=UP*w&&c.data[k-off+3]>127,v=m[i];C.data[k+3]=on?(v&&v<127?128+v:255):v}sub0(x,y-UP,C,N)}catch(e){sub0(x,y,c,n)}};Atlas.add=function(name,b){if(this.y<UP)this.y=UP;const s=add.call(this,name,b);if(s.name==='blank')return s;this.row=Math.max(this.row,b.h+UP);
 if(!SKIP.test(name)&&b.c&&b.c.data&&s.y>=UP)try{const{w,h}=b,z=b.sc&&b.sc.w===w&&b.sc.h===h?b.sc.z:null,cd=b.c.data,nd=b.n.data,leafy=s.flex===1,m=capMap(cd,nd,w,h,z,leafy,PEOPLE.test(name)?1:/^(p\d|fo_|rt|wb~|b_|w_)/.test(name)?0:2,/^(st_[wp]\d|fo_t.*_\d$)/.test(name)),C=new ImageData(w,h+UP),N=new ImageData(w,h+UP),off=UP*w*4;C.data.set(cd,off);N.data.set(nd,off);
  for(let i=0;i<m.length;i++){const k=i*4,on=i>=UP*w&&cd[k-off+3]>127,v=m[i];C.data[k+3]=on?(v&&v<127?128+v:255):v}sub0(s.x,s.y-UP,C,N);s.wx=1;if(PEOPLE.test(name))cells.set(s.x+','+s.y,s)}catch(e){console.warn('weather',e)}return s};Atlas.add.wx=1};
hookAtlas();

// ================= 2 what each kind of thing does through the year
// autumn colours in pairs, painted cluster by cluster: 0 gold 1 orange 2 scarlet 3 russet 4 wine 5 straw 6 bronze
const TURN={birch:0,willow:0,bamboo:5,oak:3,nut:3,tree:1,plum:4,blossom:2,berrybush:4,bush:1,bigleaf:6,thornbush:2,bramble:4,vine:4,spiral:1,balloon:0,baobab:6,hand:6,fern:6,sunface:5,wheat:5,reed:5,weed:5},
 WOODY=/^(oak|nut|tree|plum|blossom|birch|willow|bush|berrybush|thornbush|bramble|vine|spiral|balloon|baobab|bigleaf|apple|pear|orange)$/,EVER=/^(pine|cactus|barrel|paddle|aloe|agave|moss|coral|chime|dish|shroom|cap|palm|rosette|lily|orb|crystal|pitcher)$/;
const PEOPLE=/^(me\d|fm|fam\d|fam_|p_|per|cast|kid)/,BEAST=/^(b_|w_)/;
// what flowers before anything else: pink or white, by its kind
const BLOOM=q=>{const f=q.look&&q.look.form;return!WOODY.test(f)||/birch|willow|vine|bigleaf|^bush$/.test(f)?0:/plum|blossom/.test(f)?7:q.id%2?7:8};
const none={cap:0,bury:0,leaf:0};
const cls=s=>{const n=s.name||'';if(/^fo_front/.test(n))return{cap:0,bury:0,leaf:4,pal:3,n,off:.5,front:1};if(SKIP.test(n)||n==='blank'||s.w<4)return none;const o={cap:s.wx?1:0,bury:1,leaf:0,pal:0,n,off:hash2(n.length*31+n.charCodeAt(1),7)};
 if(PEOPLE.test(n)||s.person)return{...o,cap:.95,man:1};if(BEAST.test(n))return{...o,cap:.4,man:1};
 let m=/^p(\d+)(?:~([a-z]+))?_(\d)/.exec(n);if(m){const q=G.species&&G.species[m[1]-1],f=m[2]||q&&q.look&&q.look.form||'weed';o.sp=q;o.leaf=EVER.test(f)?1:WOODY.test(f)?3:2;if(+m[3]===0)o.leaf=Math.min(2,o.leaf);o.pal=TURN[f]!==undefined?TURN[f]:o.leaf===2?5:(+m[1]*7)%5;o.big=s.h>44;return o}
 if(/^p1[od]/.test(n)){o.leaf=2;o.pal=(hash2(s.h,s.w)*7)|0;return o}
 m=/^fo_([lnfsgh])(\d+)?/.exec(n);if(m){const q=m[2]&&G.species&&G.species[m[2]-1];o.sp=q;o.leaf=m[1]==='n'?1:4;o.pal=q?(TURN[q.look.form]||(+m[2]*3)%4):3;o.bury=0;return o}
 if(/^fo_[tb]/.test(n)){o.bury=/^fo_t.*_0$/.test(n)?1:0;return o}
 if(/^rt\d_(\d)/.test(n)){o.leaf=3;o.pal=[3,0,1][+/^rt\d_(\d)/.exec(n)[1]];o.big=1;return o}
 if(/^fo_u\d(sapling)/.test(n)){o.leaf=3;o.pal=1;return o}if(/^fo_u\d(moss|caps|stick)/.test(n)){o.leaf=1;return o}if(/^fo_u/.test(n)){o.leaf=2;o.pal=/fern|broad/.test(n)?6:5;return o}
 if(/^(hbush|famtree)/.test(n)){o.leaf=3;o.pal=1;return o}
 if(s.flex&&s.flex<1){o.leaf=5;o.pal=4}return o};
// leaf: 1 stays green, 2 herbs that go to straw, 3 wood that drops its leaves and shows its twigs, 4 crowns of giants, 5 ivy on walls
const phase=(q,leaf,off)=>{const y=W.ys;if(leaf===1)return[0,0,0];let t,b,f=0;if(q&&has()&&Season.leaf&&!me.force){const v=Season.leaf(G.land,q);t=v.turn;b=v.bare;f=v.bud}else{const o=(off-.5)*.3;t=y>3.9?0:band(y,2.05+o,2.6+o);b=y>3.72?1-band(y,3.75,3.98):y<.3?1-band(y,0,.3):band(y,2.45+o,2.95+o);f=y<.5?1-y/.5:0}
 if(leaf===3&&!b){const B=q?BLOOM(q):7,k=B?band(y,.2,.42)*(1-band(y,.72,.95)):0;if(k>.02)return[k*.62,0,f,B]}
 if(leaf===2){const d=Math.max(t*.55,band(y,2.55,3.1)*(y>3.75?1-band(y,3.75,3.98):1));return[Math.max(d,t*.6),b*.42,f]}if(leaf===5)return[t*.8,b*.5,f];if(leaf===4)return[t,b*.8,f];return[t,b,f]};
const phases=new Map();let phT=-9;
const ph=c=>{const k=c.sp?c.sp.id*8+c.leaf:-(c.leaf*100+(c.off*50|0));let v=phases.get(k);if(!v){v=phase(c.sp,c.leaf,c.off);phases.set(k,v)}return v};
// the twigs under the leaves. Grown once per picture: from the wood that is there, out to every clump of leaves, nearest first, so limbs fork the way limbs do
const TWIG=['#2a1a2a','#4a3138','#6d4c45','#94705a','#c09c7c'];
const twigs=s=>{const{w,h}=s,c=Atlas.cx.getImageData(s.x,s.y,w,h),nd=Atlas.nx.getImageData(s.x,s.y,w,h).data,p=new Sculpt(w,h,s.w*7+s.h),cd=c.data,nodes=[],ws=[0,0,0,0];p.rig=1;let low=0,any=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;if(cd[k+3]<128)continue;low=y;if(nd[k+3]===255){any++;ws[0]+=cd[k];ws[1]+=cd[k+1];ws[2]+=cd[k+2];if((x+y)%3===0)nodes.push([x,y,1.5])}}
 if(any<12||nodes.length<5){for(let k=0;k<Math.min(9,h*.25);k++)nodes.push([w/2,low-k,1.4])}
 const base=any>20?rgb(ws[0]/any,ws[1]/any,ws[2]/any):'#6d4c45',m=[mix(base,'#1a1024',.62),mix(base,'#2a1a2a',.35),base,mix(base,'#d8b898',.3),mix(base,'#f4e2c8',.5)],pts=[],g=s.h>60?6:5,top=nodes.reduce((a,n)=>Math.min(a,n[1]),99),cx=w/2;
 for(let y=1;y<h;y+=g)for(let x=1;x<w;x+=g){const X=Math.round(x+hash2(x+w,y)*g*.9),Y=Math.round(y+hash2(y,x+h)*g*.9),k=(Y*w+X)*4;if(X<1||Y<1||X>=w-1||Y>=h-2||cd[k+3]<128||nd[k+3]===255||nd[k+3]===0)continue;let q=99;for(const n of nodes)q=Math.min(q,Math.hypot(n[0]-X,n[1]-Y));pts.push([X,Y,q])}
 pts.sort((a,b)=>a[2]-b[2]);const seg=[];for(const[X,Y]of pts){let b=null,bd=1e9;for(const n of nodes){const dx=X-n[0],dy=Y-n[1],d=Math.hypot(dx,dy*(dy>0?1.9:1))+(n[2]<.6?1.5:0);if(d<bd){bd=d;b=n}}if(!b||bd<2.2)continue;const d=Math.hypot(X-b[0],Y-b[1]),st=Math.max(2,Math.ceil(d)),out=Math.sign(X-cx)*Math.min(2.2,d*.16);let par=b;for(let i=1;i<=st;i++){const u=i/st,x=lerp(b[0],X,u)+Math.sin(u*Math.PI)*out,y=lerp(b[1],Y,u)-Math.sin(u*Math.PI)*d*.1,n=[x,y,.4,par];nodes.push(n);par=n}seg.push(par)}
 for(const e of seg){let n=e,k=0;while(n&&n[3]&&k++<400){n[2]=Math.min(2.1,n[2]+.055);n=n[3]}}
 for(const n of nodes){if(!n[3])continue;const a=n[3],r=n[2];p.stroke([[a[0]+.5,a[1]+.5],[n[0]+.5,n[1]+.5]],Math.max(.35,r-.2),Math.max(.35,r-.2),m,{z:5+r*3,t:r<.6?.35:0})}
 const o=p.bake({line:any>20?1:0});for(let i=0;i<w*h;i++){const k=i*4;if(cd[k+3]>127&&nd[k+3]===255){for(let q=0;q<3;q++){o.c.data[k+q]=cd[k+q];o.n.data[k+q]=nd[k+q]}o.c.data[k+3]=255}if(o.c.data[k+3])o.n.data[k+3]=255}o.flex=0;o.sc=null;return o};
let twigN=0;const bareOf=s=>{if(s._bare&&s._bg===Atlas.gen)return s._bare;const n='wb~'+s.name;let b=Atlas.all[n];if(!b){if(twigN<=0||Atlas.full)return null;twigN--;b=Atlas.get(n,()=>twigs(s))}s._bare=b;s._bg=Atlas.gen;return b};
// what has been knocked off lately
const shook=new Map();me.shake=(X,Y,k=1)=>{shook.set((X>>3)+'.'+(Y>>3),{t:G.time,k})};
let warm=[];
// eight numbers for every sprite: snow on it, whether the ground snow reaches it, wet, icicles / turned, bare, colours, where its twigs are
const panes=new Map();
GL.fx=(a,k,s,X,Y,o)=>{a[k]=a[k+1]=a[k+2]=a[k+3]=a[k+4]=a[k+5]=a[k+6]=a[k+7]=0;if(!live){if(s.name&&s.name[0]==='h'&&s.name[1]==='w')panes.set(X,s);return}const c=s._wx||(s._wx=cls(s));if(c===none)return;if(c.front){const p=ph(c);a[k+4]=p[0];a[k+5]=Math.min(1,p[1]*1.3);a[k+6]=c.pal;return}if(o.par||(o.z||0)>=9e5||o.em>.3)return;
 const up=(!o.flat||o.canopy||/^fo_/.test(c.n))&&!/^fo_t/.test(c.n);if(up&&c.cap){let v=c.man?W.hat*c.cap:W.cap;if(!c.man&&v>0){for(const f of warm){const d=Math.hypot((X-f[0])/T,(Y-f[1])/T*1.3);if(d<f[2])v*=clamp((d-f[2]*.35)/(f[2]*.65))}
   if(shook.size){const q=shook.get((X>>3)+'.'+(Y>>3));if(q)v*=1-q.k*clamp(1-(W.acc-(q.a===undefined?q.a=W.acc:q.a))/90)}
   if(s.h<30)v=Math.min(v,W.under*1.2+.1)}a[k]=v}
 a[k+1]=c.bury&&(W.cover>.004||W.men)&&(o.z===undefined||Math.abs(o.z-Y)<9)&&!o.lift&&!o.canopy?(o.flat?2:c.man?3:1):0;
 a[k+2]=c.man?W.damp*.4:W.wetS;a[k+3]=o.canopy||c.leaf&&c.leaf!==5?0:W.icicle;
 if(c.leaf){if(o.z===undefined&&HOME&&Math.abs(X-HOME[0])<12&&Math.abs(Y-HOME[1])<12)return;const p=ph(c);if(p[0]>.01||p[1]>.01||p[2]>.01){a[k+4]=p[0];a[k+5]=p[1];a[k+6]=(p[3]||c.pal)+(p[2]>.05?10*Math.round(p[2]*9):0);if(c.leaf===3&&p[1]>.02){const b=bareOf(s);if(b)a[k+7]=b.x+b.y*2048+1;else a[k+5]=0}}}};
let HOME=null;

// ================= 3 shader pieces added to the engine
const SNOWC=`const vec3 SC[5]=vec3[5](vec3(.33,.43,.66),vec3(.5,.63,.84),vec3(.7,.81,.92),vec3(.85,.915,.95),vec3(.97,.98,.96));vec3 snc(float l){return SC[int(clamp(l,0.,4.))];}
`;
const swap=(s,list,k)=>{for(const[a,b]of list){if(s.split(a).length!==2){console.warn('weather: '+k+' has changed, no snow there',a.slice(0,50));return null}s=s.replace(a,()=>b)}return s};
GL.patch=(k,s)=>{let o=null;
 if(k==='spv')o=swap(s,[
  ['uniform vec2 res,cam;uniform float mode;','layout(location=6)in vec4 aSn;layout(location=7)in vec4 aSe;uniform sampler2D hT;uniform vec4 wA;flat out vec4 vS,vQ;flat out float vB;\nuniform vec2 res,cam;uniform float mode;'],
  [' vec2 wh=aPos.zw;',` vS=aSn;vQ=aSe;vB=0.;if(mode<.5&&(aSn.x>0.||aSn.z>0.&&wA.x>0.)&&q.y<.5)q.y=-${UP}./aPos.w;
 if(mode<.5&&aSn.y>.5){ivec2 b=ivec2(clamp(vec2(aPos.x-cam.x,res.y-aPos.y-1.+cam.y),vec2(0),res-1.));float v=texelFetch(hT,b,0).r;if(aSn.y<2.5&&aPos.z>14.){int d=int(aPos.z*.25);v=max(v,(texelFetch(hT,clamp(b+ivec2(d,0),ivec2(0),ivec2(res)-1),0).r+texelFetch(hT,clamp(b-ivec2(d,0),ivec2(0),ivec2(res)-1),0).r)*.5);}vB=v*32.*(aSn.y>2.5?1.1:aSn.y>1.5?1.7:.92);vB=min(vB,aSn.y>2.5?13.:aSn.y>1.5?99.:aPos.w*.74);}
 vec2 wh=aPos.zw;`],
  ['vW.w*=-1.;}','vW.w*=-1.;vW.xy*=1.-.75*min(1.,aSn.x*1.6);}']],k);
 if(k==='spf')o=swap(s,[
  ['float tg(ivec2 v){return(','flat in vec4 vS,vQ;flat in float vB;uniform vec4 wA;\n'+SNOWC+`
const vec3 AU[18]=vec3[18](vec3(.95,.74,.2),vec3(.86,.55,.13),vec3(.95,.52,.15),vec3(.8,.32,.12),vec3(.88,.22,.15),vec3(.95,.5,.18),vec3(.68,.36,.17),vec3(.82,.54,.22),vec3(.56,.15,.24),vec3(.82,.28,.2),vec3(.8,.67,.38),vec3(.62,.47,.27),vec3(.6,.42,.17),vec3(.74,.6,.25),vec3(.97,.62,.74),vec3(1.,.8,.86),vec3(.98,.93,.88),vec3(1.,.86,.9));
float dropAt(float t){float lv=floor(t/64.);return fract(t*.61803)*.72+(3.-lv)*.09;}
// how much must have fallen before this pixel is white. 9 never
float cp(ivec2 v){if(v.x<int(vR.x)||v.x>=int(vR.x+vR.z)||v.y<int(vR.y)-${UP}||v.y>=int(vR.y+vR.w))return 9.;if(vQ.y>.55&&vQ.w>.5){float b=vQ.w-1.;v+=ivec2(mod(b,2048.),floor(b/2048.))-ivec2(vR.xy);}float a=floor(texelFetch(aC,v,0).a*255.+.5);if(a>127.5)a-=128.;if(a>99.5&&a<126.5)return 20.+(a-100.)/27.;return a<.5||a>126.5?9.:a/99.;}
float tg0(ivec2 v){return(`],
  ['void main(){\n','float tg(ivec2 v){float t=tg0(v);if(vQ.y>0.&&t>0.&&t<255.&&dropAt(t)<vQ.y*1.02)return 0.;return t;}\nvoid main(){\n'],
  [' if(vE.z!=0.&&vL.y<.55)u.x-=int(floor(vE.z+.5))*sg;',` if(vE.z!=0.&&vL.y<.55)u.x-=int(floor(vE.z+.5))*sg;
 ivec2 u0=u;float bh=0.,sno=0.;
 if(mode<.5){
  if(vB>.6&&vH<vB+(h21(vec2(floor(gl_FragCoord.x+cam.x),3.))-.5)*1.4)discard;
  if(vS.x>0.||wA.x>0.){float a=cp(u),S=vS.x;
   if(a<=S){
    if(vE.w>.5&&eye.w>.01){vec2 e=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)+cam-eye.xy;float r=length(e*vec2(1.,1.12))/max(1.,eye.z);if(r<1.&&bayer(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)+cam)>smoothstep(.45,1.,r)+1.-eye.w)discard;}
    if(vF.w<.98&&bayer(gl_FragCoord.xy)>vF.w)discard;
    bool lite=wA.w<0.;bool A=cp(u-ivec2(0,1))<=S,B=cp(u+ivec2(0,1))<=S,L=lite||cp(u-ivec2(sg,0))<=S,R=lite?h21(vec2(u))>.12:cp(u+ivec2(sg,0))<=S;float h=h21(vec2(u)+7.),k=2.95+((lite?h21(floor(vec2(u)/vec2(4.,2.))):vn(vec2(u)/vec2(4.,2.5)))-.5)*.9;vec4 nt=texelFetch(aN,u,0);bool ob=texelFetch(aC,u,0).a>.5;if(ob)k+=(.5-nt.r)*1.5+(.32-nt.g)*1.;if(!A)k=4.;else if(!B)k=.9+h*.5;else if(lite){}else if(cp(u-ivec2(0,2))>S)k=max(k,3.2);else if(cp(u+ivec2(0,2))>S)k=min(k,2.1);if(!R&&k<4.)k-=.9;
    vec3 c=snc(k)*mix(vec3(1.),vM.rgb,.7);float em=0.;if(wA.w>0.&&!A&&h>.93){float g=fract(h*37.+dot(cam,vec2(.013,.021)));if(g>.86)em=wA.w;}
    o0=vec4(c,1);o1=vec4(ob&&A&&B&&L&&R?mix(vec2(.5,.42),nt.rg,.75):vec2((R?0.:.4)-(L?0.:.4),A?B?-.12:.55:-.62)*.5+.5,em,vE.w>1.5?.8:.6);return;}
   if(a>19.&&vS.w>0.&&a-20.<vS.w){o0=vec4(cp(u-ivec2(1,0))>19.?vec3(.62,.78,.93):vec3(.86,.95,1.),1);o1=vec4(.35,.5,.12,.6);return;}
   // drops break on every edge that looks up
   if(wA.x>0.&&vS.z>0.&&a<.32&&h21(vec2(u)*1.7+floor(time*13.)*7.3)>1.-.045*wA.x){o0=vec4(.74,.84,.95,1.);o1=vec4(.5,.4,.12,.6);return;}
   if(vS.x>0.&&wA.w>=0.&&(cp(u-ivec2(0,1))<=S||S>.35&&cp(u-ivec2(0,2))<=S))sno=1.;}
  if(vL.y<0.)discard;
 }`],
  [' if(vE.x>0.){ // which cluster',' if(vQ.y>.97&&vQ.w>.5)bh=1.; // nothing left on it, so nothing to look for\n else if(vE.x>0.){ // which cluster'],
  ['if(mode>.5)discard;bv=u;bt=me;','if(mode>.5&&vQ.y<=0.)discard;bv=u;bt=me;'],
  ['  if(bt<0.){if(me<1.)discard;','  if(bt<0.&&vQ.w>.5)bh=1.;else if(bt<0.&&vQ.y>0.)discard;else if(bt<0.){if(me<1.)discard;'],
  [' }else if(vE.z!=0.&&tg(u)<1.)discard;',' }else if(vE.z!=0.&&tg(u)<1.&&vQ.y<=0.)discard;\n else if(vQ.y>0.&&tg0(u)>0.&&tg(u)<1.)bh=1.;\n if(bh>.5){if(vQ.w<.5)discard;float b=vQ.w-1.;u=u0-ivec2(vR.xy)+ivec2(mod(b,2048.),floor(b/2048.));leaf=0.;tn=255.;gone=0.;}'],
  [' col=mix(col,vec3(1.,.98,.9),vF.y);',` if(leaf>.5&&(vQ.x>0.||vQ.z>9.)&&c.g>max(c.r*.86,c.b*.84)){float th=dropAt(tn),lu=dot(c.rgb,vec3(.3,.6,.1)),pi=mod(vQ.z,10.);
  if(vQ.z>9.){float f=floor(vQ.z/10.)/9.;col=mix(col,vec3(.66,.86,.3)*(lu*1.5+.12)*vM.rgb,f*.55);}
  float t=clamp(vQ.x*1.75-th*.95+(1.-vL.y)*.1,0.,1.);t=floor(t*3.+.5)/3.;if(t>0.){vec3 a=mix(AU[int(pi)*2],AU[int(pi)*2+1],step(.5,fract(tn*.381)))*(.86+.28*fract(tn*.7549));float v=lu/.46;vec3 d=v<1.?mix(vec3(.2,.08,.16),a*.92,smoothstep(.1,1.,v)):mix(a*.92,a*1.12+vec3(.06,.08,.02),min(1.,v-1.));col=mix(col,d*vM.rgb,t);}}
 if(vS.z>0.){float up=.5-nz0.y;col=mix(col,col*col*1.1+col*.2,vS.z*.5);if(up>.12)col+=wA.yyy*vec3(.75,.88,1.)*vS.z*step(.62,h21(vec2(u)*.5+3.)*.5+up);}
 if(wA.z>0.&&vB<.6&&vS.y>=0.){float a=cp(u0);if(a<wA.z*.42)col=mix(col,vec3(.78,.87,.97),.62);}
 if(sno>.5)col*=vec3(.6,.64,.78);
 col=mix(col,vec3(1.,.98,.9),vF.y);`],
  [' vec4 n=texelFetch(aN,u,0);',' vec4 n=texelFetch(aN,u,0);vec2 nz0=n.rg;'],
  ],k);
 if(k==='comb')o=swap(s,[
  ['uniform vec3 sunD;','uniform vec3 sunD;uniform vec4 wC;'],
  ['fbm(p/170.+vec2(time*.012,time*.005))','fbm(p/170.+(wC.z>0.?wC.xy:vec2(time*.012,time*.005)))'],
  ['cl=floor(cl*4.+bayer(p)*.7+.15)/4.;','float sw9=step(.05,g.a)*step(g.a,.2);cl=floor(cl*4.+(sw9>.5?vn(p/2.7)*.6:bayer(p)*.7)+.15)/4.;'],
  ['ndl=floor(ndl*4.5+bayer(p)*.6+.15)/4.5;','ndl=floor(ndl*mix(4.5,6.,sw9)+(sw9>.5?vn(p/2.3)*.7:bayer(p)*.6)+.15)/mix(4.5,6.,sw9);'],
  [' vec3 am=amb,su=sunC;',' vec3 am=amb,su=sunC;if(sw9>.5){L=min(L,vec3(1.3))*.62;float s0=max(max(sh,1.-min(1.,cl+.2)),1.-ao);ao=mix(ao,1.,.45);float dy=clamp((sunC.r+sunC.g)*1.1-.25,0.,1.);am*=mix(vec3(1.22,1.1,.9),mix(vec3(.98,1.,1.04),vec3(.86,1.02,1.3),s0),dy);}']],k);
 if(k==='out')o=swap(s,[['uniform vec3 fadeC;','uniform vec3 fadeC;uniform vec2 wH;'],['p+=off;','p+=off;if(wH.x>.01){float q=floor(p.y);p.x+=floor(sin(q*.5-wH.y*6.)*sin(q*.11+wH.y*1.7)*wH.x*1.5+.5);}']],k);
 me.ok=me.ok||{};me.ok[k]=!!o;return o||s};
const patch0=GL.patch;
let hEmpty=null,hTex=null;
GL.uni=(k,gl,u,H)=>{if(k==='sp'){if(!u.hT)return;if(!hEmpty)hEmpty=H.tex(1,1,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST,new Uint8Array(4));gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,live&&hTex?hTex:hEmpty);gl.uniform1i(u.hT,9);gl.activeTexture(gl.TEXTURE0);gl.uniform4f(u.wA,live?W.rain:0,live?.34*W.sky:0,live?W.frost:0,live?Q()?W.spark:-1:0)}
 else if(k==='comb'){if(u.wC)gl.uniform4f(u.wC,W.cx,W.cy,live?1:0,0);if(live&&u.shadeK&&H.data.dD)gl.uniform1f(u.shadeK,1-.72*W.bareAll)}
 else if(u.wH)gl.uniform2f(u.wH,live?W.heat:0,(H.time%60))};

// ================= 4 ground: height of the snow, then everything that lies on the earth
const TW=1024,TH=512,BK=32;
const LN=H=>H.q?'\n#define RN 2\n':'float fb2(vec2 p){return vn(p)*.66+vn(p*2.6+7.)*.34;}\n#define fbm fb2\n#define LITE\n#define RN 1\n';
// low quality: lay the kept picture down, and give what shows between it the colour of the season
const CF=H=>H.HEAD+H.NOISE+`uniform vec2 cam,res;uniform float time,rain;uniform sampler2D cT,nT,aT,bT;uniform vec4 se;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;void main(){ivec2 f=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(aT,f,0);vec2 p=vec2(gl_FragCoord.x-.5,res.y-gl_FragCoord.y-.5)+cam;if(a.a>.1){o0=a;o1=texelFetch(bT,f,0);if(rain>0.&&o1.a>.2&&o1.a<.3){vec2 dq=floor(p/10.);float rt=time*2.+h21(dq)*7.,dt=fract(rt);if(h21(dq+floor(rt)*3.)<rain){vec2 dc=p-dq*10.-3.-floor(vec2(h21(dq+floor(rt)),h21(dq+floor(rt)+4.))*4.);if(abs(length(dc*vec2(1.,1.7))-dt*4.5)<.7)o0.rgb+=vec3(.2,.26,.32)*(1.-dt);}}return;}
 vec4 c=texelFetch(cT,f,0),n=texelFetch(nT,f,0);float gn=smoothstep(.02,.1,c.g-max(c.r,c.b*1.02)),lu=dot(c.rgb,vec3(.3,.6,.1));if(n.a>.2&&n.a<.3)gn=0.;vec3 col=c.rgb;if(gn>0.&&se.x+se.y>.02){float v=vn(p/23.)*1.2-.3+vn(p/6.)*.3;col=mix(c.rgb,mix(vec3(.7,.53,.21),vec3(.6,.49,.33),se.y)*(lu*2.05+.06),floor(clamp(max(se.x*1.7,se.y*1.8)-v,0.,1.)*3.+.5)/3.*.8*gn);}if(se.z>0.)col=mix(col,col*vec3(1.22,1.2,.72)+vec3(.02,.03,0.),se.z*gn*.8);o0=vec4(col,c.a);o1=n;}`;
const HF=H=>H.HEAD+H.NOISE+LN(H)+`uniform vec2 res,cam,size,wd;uniform sampler2D cT,nT,dN,dA,dB,kT,dK;uniform float acc,capk;out vec4 o;
float ln(vec2 p){p-=cam;return dot(texelFetch(cT,ivec2(clamp(vec2(p.x,res.y-1.-p.y),vec2(0),res-1.)),0).rgb,vec3(.3,.6,.1));}
void main(){vec2 p=vec2(gl_FragCoord.x-.5,res.y-gl_FragCoord.y-.5)+cam,t=p/16.;vec4 D=texture(dN,t/size);float d=D.r*1.25;o=vec4(0,0,D.g,D.b);if(d<.004)return;
 float kd=texelFetch(nT,ivec2(gl_FragCoord.xy),0).a;if(kd>.2&&kd<.3&&D.b<.5)return;if(texture(dB,t/size).a+(fbm(t*1.7)-.5)*.14>.46)return;
 vec2 w=vec2(dot(p,wd),dot(p,vec2(-wd.y,wd.x)));float n=fbm(p/vec2(39.,25.)),r0=fract(vn(w/vec2(110.,170.)+n*.5)*3.2),r=r0<.72?r0/.72:(1.-r0)/.28,f=vn(p/3.1)*.6+vn(p/7.+9.)*.4;
 // first it only stays in the hollows: between blades, in cracks, along edges
 float hol=clamp(.5-ln(p),-.2,.5),b=n*.62+f*.3+hol*.34,c0=pow(min(1.,d/.2),.62),th=1.-c0*1.22;
 float full=16.5*(1.-exp(-d*1.1))*(.6+.6*n+.3*(r-.5)*smoothstep(.1,.5,d)*smoothstep(.35,.6,vn(p/83.+2.)));float h=min(full,(b-th)*(6.+16.*d));
 // banks: snow the wind has laid against whatever stands in its way, in two steps with a sharp edge, and long ridges in the open
 vec4 Bk=texture(dK,t/size);if(d>.16){float e=Bk.r+(n-.5)*.6+(vn(p/9.+4.)-.5)*.14,g=smoothstep(.2,.95,d),rg=vn(w/vec2(96.,27.)+n*1.3+3.);h+=(smoothstep(.42,.47,e)*7.+smoothstep(.72,.78,e)*8.+smoothstep(.96,1.02,e)*4.)*g*step(.02,Bk.r);h+=smoothstep(.66,.72,rg)*(4.+5.*smoothstep(.72,.9,rg))*smoothstep(.4,.95,d)*(1.-Bk.g)*(1.-Bk.r);}
 h=min(h,capk);if(h<.5)return;
 // feet
 vec4 K=texelFetch(kT,ivec2(mod(p,vec2(${TW}.,${TH}.))),0);float pr=0.;if(K.r+K.g>.01){float a=mod(acc-floor(K.b*255.+.5)*256.-floor(K.a*255.+.5),65536.),fl=clamp(a/240.,0.,1.);fl=fl*fl;if(K.r>.01){pr=K.r*(1.-fl);h=max(h-(h<5.?1.+h*.16:min(h*.42,8.))*pr,min(h,.55));}else h+=K.g*(1.-fl)*min(1.3,h*.3);}
 o=vec4(clamp(h/32.,0.,1.),pr,D.g,D.b);}`;
const GF=(H,keep)=>H.HEAD+H.NOISE+LN(H)+(keep?'#define KEEP\n':'')+`uniform float time,wind;float gust(vec2 p){vec2 q=p/vec2(210.,130.)-vec2(time*.46,time*.11);float g=vn(q)*.68+vn(q*2.6+5.)*.32;return smoothstep(.41,.68,g)*(.45+wind);}
`+SNOWC+`uniform vec2 res,cam,size;uniform sampler2D cT,nT,hT,dN,dA,dB,tT;uniform int maxS,stp;uniform vec4 se,wx,li;uniform vec3 skyC;uniform vec3 lf[6];layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
// se: autumn, winter sleep, spring, frost   wx: rain, puddle, spark, ice   li: litter, powder, thaw, storm
ivec2 sc(vec2 p){p-=cam;return ivec2(clamp(vec2(p.x,res.y-1.-p.y),vec2(0),res-1.));}
float hh(vec2 p){return texelFetch(hT,sc(p),0).r*32.;}
float vor(vec2 p,out vec2 id){vec2 i=floor(p),f=p-i;float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec2 r=o+vec2(h21(i+o+61.),h21(i+o+17.))*.8+.1-f;float d=dot(r,r);if(d<a){b=a;a=d;id=i+o;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
void main(){vec2 p=vec2(gl_FragCoord.x-.5,res.y-gl_FragCoord.y-.5)+cam;ivec2 f=ivec2(gl_FragCoord.xy);vec4 c=texelFetch(cT,f,0),n=texelFetch(nT,f,0);float by=bayer(p),s=0.,h=0.;vec2 q=p;
 for(int i=maxS;i>0;i-=stp){float k=float(i);vec2 z=p+vec2(0,k);float v=hh(z);if(v>=k-.5){s=k;h=v;q=z;for(int j=stp-1;j>0;j--){vec2 y=z+vec2(0,j);v=hh(y);if(v>=k+float(j)-.5){s=k+float(j);h=v;q=y;break;}}break;}}
 if(s<.5&&maxS>0){h=hh(p);}
 if(h>.5){ // ---- snow
  vec4 Hq=texelFetch(hT,sc(q),0);float pr=Hq.g;float hl=hh(q-vec2(2,0)),hr=hh(q+vec2(2,0)),hu=hh(q-vec2(0,2)),hd=hh(q+vec2(0,2)),h1=hh(q+vec2(0,1)),hU=hh(q-vec2(0,1));
  vec2 nn=clamp(vec2(hl-hr,(hu-hd)*1.1)*.27,-.7,.7);float l=3.-nn.y*1.5-nn.x*1.1+(vn(q/vec2(3.4,2.2))-.5)*.75+(vn(q/vec2(34.,19.)+4.)-.5)*.9;
  bool face=h-s>1.25;if(s>.5&&!face&&h-h1>1.3)l=4.;else if(s>.5&&!face&&h-hd>2.)l=max(l,3.5);else if(hu-h>2.5||h>.5&&hh(q-vec2(0,4))-h>4.)l-=1.3;              // the lip catches the light
  if(face){float dn=(h-s)/h;l=2.2-min(1.,dn*1.15)*1.9+(vn(vec2(q.x/5.,p.y/1.6))-.5)*.9;nn=vec2(nn.x*.5,.62);}
  else if(pr>.25){l=1.15+(1.-pr)*1.2;if(hU-h>.9)l=.2;if(h1-h>.9)l=1.9;nn*=.6;}
  vec3 sn=snc(l);float em=0.;
  if(li.z>0.&&!face){float w=vn(q/4.)*.6+by*.2;if(w<li.z*.5){sn=mix(sn,c.rgb*.8+vec3(.1,.13,.18),.55);}}
  if(pr>.5&&li.z>.2)sn=mix(sn,c.rgb,.35);
  // stalks that are longer than the snow is deep
  vec4 A=texture(dA,q/16./size);if(A.r>.34&&!face&&pr<.2){vec2 cl=floor(p/vec2(9.,8.));for(int j=0;j<2;j++){vec2 c2=cl+vec2(0,j);float r=h21(c2+13.);if(r>1.36-A.r*.28-vn(c2/3.6+7.)*.85&&r<.95){vec2 rt=c2*vec2(9.,8.)+vec2(2.+floor(h21(c2+4.)*6.),7.);float up=rt.y-p.y,ht=3.+floor(r*14.)-10.+7.-h*.55;if(up>=0.&&up<ht){float bx=floor(((h21(c2+31.)-.5)*2.4+(vn(vec2(rt.x*.1,time*1.3))-.5)+gust(rt)*1.1)*up/ht*1.5+.5);if(p.x-rt.x==bx||(up<ht-1.&&p.x-rt.x==1.+floor(up*.5)&&r>.8)){o0=vec4(up>ht-1.5?vec3(.86,.72,.42):vec3(.52,.38,.27),1.);o1=vec4(.5,.42,0.,0.);return;}if(up<1.&&abs(p.x-rt.x)<=1.)sn=snc(1.4);}}}}

#ifndef LITE
  // cold sparks: which ones are lit depends on where you look from
  if(wx.z>0.&&!face&&l>2.6){float g=h21(p+3.);if(g>.988){float tw=fract(g*913.+dot(cam,vec2(.017,.023))+time*.05);if(tw>.8){em=wx.z;sn=vec3(1.,.98,.92);}}}
  // powder running over the surface ahead of a gust
  if(li.y>0.){float G=gust(p);if(G>.3){float ds=vn(vec2((p.x-time*120.)/38.,p.y/2.3))*vn(vec2((p.x-time*74.)/88.,p.y/15.+3.));if(ds>.44+by*.14)sn=mix(sn,vec3(1.),.75*min(1.,G)*li.y);}}
#endif
  o0=vec4(sn,1.);o1=vec4(clamp(nn,-.92,.92)*.5+.5,em,.1);return;}
 // ---- bare ground through the year
 vec2 t=p/16.;vec4 D=texture(dN,t/size),A=texture(dA,t/size);float kd=n.a;
float hit=0.;
#ifdef KEEP
 if(kd>.2&&kd<.3&&D.b<=.04){o0=o1=vec4(0);return;}
#endif
 float gn=smoothstep(.02,.1,c.g-max(c.r,c.b*1.02)),lu=dot(c.rgb,vec3(.3,.6,.1)),pt=se.x+se.y+se.z>0.?fbm(t*.42+3.):0.,wob=(fbm(t*1.7)-.5)*.7;vec3 col=c.rgb;vec2 nn=n.rg;float em=n.b,al=c.a,ka=n.a;
 bool wat=kd>.2&&kd<.3;
 
#ifndef KEEP
 if(gn>0.&&!wat&&se.x+se.y+se.z>0.){float a=clamp(se.x*1.9-pt*1.15+(vn(p/6.)-.5)*.3,0.,1.),w=clamp(se.y*1.8-pt*.8,0.,1.);a=floor(a*3.+by*.7)/3.;w=floor(w*3.+by*.7)/3.;col=mix(col,mix(vec3(.62,.5,.22),vec3(.78,.55,.2),vn(p/11.))*(lu*2.15+.05),a*gn*.8);col=mix(col,vec3(.6,.49,.33)*(lu*2.+.08),w*gn*.85);col=mix(col,col*vec3(1.22,1.2,.72)+vec3(.02,.03,.0),se.z*gn*(.45+pt));}
#endif
 if(wat){ // ice grows out from the banks
  float e=clamp((A.g+wob*.3-.5)*2.2,0.,1.),g=D.b*1.3-e*.55-(vn(p/9.)-.5)*.25;if(g>.12&&D.b>.04){vec2 id;float v=vor(p/vec2(27.,17.)+vec2(vn(p/7.),vn(p/6.+4.))*.35,id),b=vor(p/vec2(9.,6.),id);vec3 ic=mix(vec3(.3,.46,.62),vec3(.56,.72,.84),clamp(g*.9+(h21(id)-.5)*.25+(vn(p/vec2(14.,4.))-.5)*.4,0.,1.));if(g<.2)ic=vec3(.8,.9,.97);else if(v<.045)ic=mix(ic,vec3(.86,.94,1.),.75);else if(v<.085)ic*=.86;if(h21(floor(p/2.)+8.)>.987)ic=vec3(.82,.9,.97);float fr=vn(p/5.)+by*.3;if(fr>1.02)ic=mix(ic,vec3(.85,.92,.98),.6);col=mix(ic,skyC,.18);nn=vec2(.5)+(vec2(h21(id+3.),h21(id+5.))-.5)*.1;em=0.;al=.25;ka=0.;}
  
#ifdef KEEP
 else{o0=o1=vec4(0);return;}
#endif
#ifdef LITE
 if(false){}
#endif
  else if(wx.x>0.)for(int i=0;i<RN;i++){float S=13.+float(i)*6.;vec2 dq=floor((p+float(i)*7.)/S);float rt=time*(1.5+float(i)*.3)+h21(dq+float(i))*7.,dt=fract(rt);if(h21(dq+floor(rt)*3.)>wx.x*.95)continue;vec2 dc=p+float(i)*7.-dq*S-4.-floor(vec2(h21(dq+floor(rt)),h21(dq+floor(rt)+4.))*(S-8.));float dr=length(dc*vec2(1.,1.7));if(abs(dr-dt*5.5)<.7)col+=vec3(.2,.27,.3)*(1.-dt);if(dt<.12&&abs(dc.x)<1.&&dc.y<=0.&&dc.y>-3.)col=vec3(.85,.94,1.);}}
 else{
  // standing water in the hollows. It mirrors what stands beside it and what shines
  float pf=vn(p/vec2(27.,15.)+60.)*.62+fbm(t*.9+20.)*.42+wob*.06,wet=max(D.g,wx.y*.5),th=1.04-wet*.54+smoothstep(.34,.5,A.r)*.16;bool pu=wet>.05&&pf>th&&kd<.05&&texture(dB,t/size).a<.3;
  if(pu){hit=1.;float dp=pf-th;if(D.b>.3){vec2 id;float v=vor(p/vec2(13.,8.),id);col=mix(mix(vec3(.42,.56,.72),vec3(.68,.8,.9),clamp(dp*6.+by*.2,0.,1.)),skyC,.15);if(v<.05||dp<.012)col=vec3(.88,.95,1.);else if(vn(p/4.)>.72)col=vec3(.8,.89,.96);nn=vec2(.5);al=.3;}
   else{float sk=vn(p/vec2(15.,4.)+vec2(time*.06,0.));col=dp<.014?c.rgb*.42:mix(c.rgb*.34+skyC*.12,mix(vec3(dot(skyC,vec3(.33))),skyC,.62)*.56,step(.5,sk)*.5+min(.25,dp*2.));nn=vec2(.5)+vec2(vn(p/5.+time*(.5+wind))-.5,vn(p/4.-time*.7)-.5)*(.06+.1*wind);ka=dp<.014?0.:.25;al=1.;em=0.;
    
#ifndef LITE
    for(int i=0;i<RN;i++){float S=9.+float(i)*4.;vec2 dq=floor((p+float(i)*5.)/S);float rt=time*(1.9+float(i)*.4)+h21(dq+float(i))*7.,dt=fract(rt);if(wx.x<=0.||h21(dq+floor(rt)*3.)>wx.x*1.1)continue;vec2 dc=p+float(i)*5.-dq*S-3.-floor(vec2(h21(dq+floor(rt)),h21(dq+floor(rt)+4.))*(S-6.));float dr=length(dc*vec2(1.,1.7));if(abs(dr-dt*4.5)<.7)col+=vec3(.2,.26,.32)*(1.-dt);if(dt<.13&&abs(dc.x)<1.&&dc.y<=0.&&dc.y>-3.)col=vec3(.86,.93,1.);}
#endif
 }}
  else{if(wet>.05&&pf>th-.05&&kd<.05)col*=.72;if(RN>1&&wx.x>0.){vec2 dq=floor(p/8.);float rt=time*2.7+h21(dq)*9.,dt=fract(rt);if(h21(dq+floor(rt)*3.)<wx.x*.8){vec2 dc=p-dq*8.-2.-floor(vec2(h21(dq+floor(rt)),h21(dq+floor(rt)+4.))*4.);if(dt<.12&&dc==vec2(0))col=mix(col,vec3(.85,.93,1.),.8);else if(dt<.26&&dc.y==-1.&&abs(dc.x)==1.)col=mix(col,vec3(.8,.9,1.),.6);}}
   // little streams while it pours, following the lie of the land
   if(RN>1&&li.w>.3&&A.r<.4){float rv=abs(vn(p/vec2(58.,31.)+7.)+.35*vn(p/19.)-.68);if(rv<.02*li.w){float fl=vn(vec2(p.x/3.,p.y/7.-time*4.));col=mix(col*.55,skyC*.7,.35+.3*step(.62,fl));al=.5;}}}
  // fallen leaves: single ones, lying where the wind left them
  if(li.x>0.&&D.a>.01&&!pu){float G=gust(p);vec4 To=texelFetch(tT,f,0);float ps=To.b*To.a;for(int j=0;j<2;j++){vec2 S=vec2(6.,5.),o=vec2(float(j)*3.,float(j)*2.),dr=vec2(floor(G*3.*h21(floor(p/40.))+ps*(To.r-.5)*9.),floor(ps*(To.g-.5)*6.));vec2 ce=floor((p-dr+o)/S);float r=h21(ce+float(j)*31.);if(r>D.a*li.x*1.25)continue;vec2 e=p-dr+o-ce*S-vec2(1.+floor(h21(ce+1.)*4.),1.+floor(h21(ce+2.)*3.));float sg=h21(ce+4.)<.5?1.:-1.,k=h21(ce+9.);bool on=k<.35?(abs(e.x)<=1.&&e.y==0.)||(e.x==0.&&e.y*sg==1.):k<.7?(e.x==0.&&abs(e.y)<=1.)||(e.x==sg&&e.y==0.):(e.x>=0.&&e.x<=1.&&e.y>=0.&&e.y<=1.);if(on){hit=1.;int ix=int(h21(ce+floor(p/34.)*.0+21.)*5.99);col=lf[ix]*(e.y<0.?1.1:e.y>0.?.74:.94);nn=vec2(.5,.42);al=1.;}else if(D.a*li.x>.3&&e.y==2.&&abs(e.x)<=1.)col*=.8;}}
  // white frost on whatever stands up, and it glitters
  if(se.w>0.&&!pu){float lo=lu,Q;for(int i=0;i<4;i++){ivec2 q=f+(i==0?ivec2(0,-2):i==1?ivec2(0,2):i==2?ivec2(2,0):ivec2(-2,0));Q=dot(texelFetch(cT,q,0).rgb,vec3(.3,.6,.1));lo=min(lo,Q);}float g=smoothstep(.035,.12,lu-lo)*.62*(1.-gn*.35)+gn*.04+(vn(p/19.)-.5)*.5+(vn(p/2.6)-.5)*.5+(by-.5)*.1;col=mix(col,vec3(dot(col,vec3(.33)))*vec3(1.02,1.05,1.12),.16*se.w);if(g>.86-se.w*.42){hit=1.;col=mix(col,vec3(.95,.97,1.)*(.7+lu*.45),g>1.-se.w*.42?.78:.42);if(wx.z>0.&&h21(p+9.)>.982&&fract(h21(p)*71.+dot(cam,vec2(.02,.03)))>.6)em=.8*wx.z;}}
  // the foot of a bank throws a little shade
  if(maxS>0){if(s<.5&&(hh(p-vec2(0,1))>.9||hh(p-vec2(0,2))>2.5))col*=vec3(.66,.68,.8);else if(hh(p-vec2(1,1))>1.5)col*=.84;}}

#ifdef KEEP
 if(!wat&&hit<.5){o0=o1=vec4(0);return;}
#endif
 o0=vec4(col,al);o1=vec4(nn,em,ka);}`;
// stamps into the map of feet: r how deep, g the rim pushed up round it, b and a when
const KV=`layout(location=0)in vec4 a;layout(location=1)in vec4 b;out vec2 q;flat out vec4 A,B;void main(){vec2 u=vec2[6](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(-1,1),vec2(1,-1),vec2(1,1))[gl_VertexID];A=a;B=b;float R=a.z*2.6+2.;vec2 p=a.xy+u*R;q=p;gl_Position=vec4(p/vec2(${TW}.,${TH}.)*2.-1.,0,1);}`;
const KF=`in vec2 q;flat in vec4 A,B;uniform float rim;out vec4 o;void main(){vec2 d=floor(q)-floor(A.xy);vec2 f=vec2(cos(B.x),sin(B.x)),s=vec2(-f.y,f.x);d.y*=1.25;vec2 e=vec2(dot(d,f)/(A.z*(B.z>.5?1.:1.45)),dot(d,s)/A.z);float r=length(e);if(B.z>1.5&&r<1.&&r>.35&&abs(e.y)<.3)discard;if(rim>.5){if(r>1.75||r<.9)discard;o=vec4(0,r<1.4?1.:.5,floor(B.w/256.)/255.,mod(B.w,256.)/255.);}else{if(r>1.08)discard;o=vec4(A.w*(r<.75?1.:.8),0,floor(B.w/256.)/255.,mod(B.w,256.)/255.);}}`;
let P=null,F={};const PQ=[];const progs=H=>{const q=H.q?1:0;if(!PQ[q])PQ[q]={h:H.prog(H.FSV,HF(H)),g:H.prog(H.FSV,GF(H)),a:H.prog(H.FSV,AF(H)),...(q?{}:{gk:H.prog(H.FSV,GF(H,1)),c:H.prog(H.FSV,CF(H))})};return Object.assign(P,PQ[q])};const setup=(gl,H)=>{P={k:H.prog(H.HEAD+KV,H.HEAD+KF),b:H.prog(BV(H),H.HEAD+'in float k;uniform vec3 c;out vec4 o;void main(){o=vec4(c*k,1);}')};F.k=H.tex(TW,TH,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST);F.kf=H.fbo(F.k);gl.bindFramebuffer(gl.FRAMEBUFFER,F.kf);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 F.kv=gl.createVertexArray();gl.bindVertexArray(F.kv);F.kb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,F.kb);gl.bufferData(gl.ARRAY_BUFFER,KM*32,gl.DYNAMIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1)}
 F.bv=gl.createVertexArray();gl.bindVertexArray(F.bv);F.bb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,F.bb);gl.bufferData(gl.ARRAY_BUFFER,6000*12,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0)};
const KM=1200,kA=new Float32Array(KM*8);
// the map of feet wraps round. What scrolls into view is wiped and stamped again from the list, so your track is still there when you come back
const ring={n:0,a:new Float32Array(900*8),seen:0,land:null},slot=new Int32Array(TW/BK*TH/BK).fill(-1);
me.print=(x,y,ang,r=.35,k=.5,kind=0)=>{const o=ring.n++%900*8,a=ring.a;a[o]=x*T;a[o+1]=y*T;const dp=Math.max(0,W.top-.55);a[o+2]=kind===0?1.55+r*1.1+Math.min(3.4,dp*4.6):kind===1?1+dp*.6:2.6+dp*2;a[o+3]=Math.min(1,.5+k*.8);a[o+4]=ang;a[o+5]=0;a[o+6]=kind;a[o+7]=Math.floor(W.acc)%65536};
const feet=(gl,H)=>{const l=G.land;if(ring.land!==l){ring.land=l;ring.n=0;ring.a.fill(0);slot.fill(-1);ring.pn=undefined}
 const S=has()&&Season.prints;if(S&&S.land===l){if(ring.pn===undefined||S.n<ring.pn)ring.pn=Math.max(0,S.n-S.N);for(;ring.pn<S.n;ring.pn++){const o=ring.pn%S.N*7,a=S.a;me.print(a[o],a[o+1],a[o+2],a[o+3],a[o+4],a[o+6])}}
 const bx0=Math.floor((H.cam[0]-8)/BK),bx1=Math.floor((H.cam[0]+H.w+8)/BK),by0=Math.floor((H.cam[1]-8)/BK),by1=Math.floor((H.cam[1]+H.h+24)/BK),nx=TW/BK,ny=TH/BK;let any=0;gl.bindFramebuffer(gl.FRAMEBUFFER,F.kf);gl.viewport(0,0,TW,TH);
 const re=new Set();for(let y=by0;y<=by1;y++)for(let x=bx0;x<=bx1;x++){if(x<0||y<0)continue;const q=y%ny*nx+x%nx,id=y*4096+x;if(slot[q]===id)continue;slot[q]=id;gl.enable(gl.SCISSOR_TEST);gl.scissor(x%nx*BK,y%ny*BK,BK,BK);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);re.add(id);any=1}gl.disable(gl.SCISSOR_TEST);
 let n=0;const add=o=>{if(n>=KM-3)return;const a=ring.a,X=((a[o]%TW)+TW)%TW,Y=((a[o+1]%TH)+TH)%TH;for(const[u,v]of X<9||X>TW-9||Y<9||Y>TH-9?[[0,0],[X<9?TW:-TW,0],[0,Y<9?TH:-TH]]:[[0,0]]){const k=n++*8;for(let j=0;j<8;j++)kA[k+j]=a[o+j];kA[k]=X+u;kA[k+1]=Y+v}};
 const st=Math.max(0,ring.n-900);if(any)for(let i=st;i<ring.n;i++){const o=i%900*8,a=ring.a,X=Math.floor(a[o]/BK),Y=Math.floor(a[o+1]/BK);if(i>=ring.seen||re.has(Y*4096+X)||re.has(Y*4096+X+1)||re.has(Y*4096+X-1)||re.has((Y+1)*4096+X)||re.has((Y-1)*4096+X))add(o)}else for(let i=Math.max(st,ring.seen);i<ring.n;i++)add(i%900*8);ring.seen=ring.n;
 if(n){const p=P.k;gl.useProgram(p.p);gl.bindVertexArray(F.kv);gl.bindBuffer(gl.ARRAY_BUFFER,F.kb);gl.bufferSubData(gl.ARRAY_BUFFER,0,kA.subarray(0,n*8));gl.colorMask(false,true,true,true);gl.uniform1f(p.u.rim,1);gl.drawArraysInstanced(gl.TRIANGLES,0,6,n);gl.colorMask(true,true,true,true);gl.uniform1f(p.u.rim,0);gl.drawArraysInstanced(gl.TRIANGLES,0,6,n)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,H.data.g);gl.viewport(0,0,H.w,H.h)};
const LIT=[['#e6a92c','#c9641f','#b2342a','#8d5230','#d98a2a','#7a3340'],['#d8b256','#b98a3c','#a8603a','#8d6a4a','#c9a14a','#7a5a48'],['#b06a9a','#8a4a7a','#c98a5a','#6a4a6a','#a05a5a','#5a3a5a'],['#d9a85a','#b5583a','#c9c06a','#8a5a4a','#e0b03a','#9a3a3a'],['#e8b83a','#c9742a','#a83a2a','#96603a','#dfa03a','#7f3a3a']].map(a=>new Float32Array(a.flatMap(c=>hex(c).map(v=>v/255))));
const PETAL=new Float32Array(['#ffd3de','#f7a6bf','#fff2ee','#f3bccb','#ffe3e6','#e88fae'].flatMap(c=>hex(c).map(v=>v/255)));
const MS=H=>Math.min([20,24,30][H.q]||30,Math.ceil(36*(1-Math.exp(-W.top*1.1))+2)+1&~1);
const ground=(gl,H)=>{if(!live||!H.data.dN||!H.data.dA)return;if(!P)setup(gl,H);progs(H);const l=G.land,snow=W.cover>.002,any=snow||W.puddle>.02||W.rain>.01||W.damp>.3||W.frost>.02||W.turn>.01||W.dry>.01||W.fresh>.02||W.ice>.02||W.lit>.01;if(!any)return;
 const g=H.grab();if(!F.h||F.w!==H.w||F.hh!==H.h){if(F.h){gl.deleteTexture(F.h);gl.deleteFramebuffer(F.hf)}if(F.h2){gl.deleteTexture(F.h2);gl.deleteFramebuffer(F.h2f)}F.h=H.tex(H.w,H.h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST);F.hf=H.fbo(F.h);F.h2=H.tex(H.w,H.h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST);F.h2f=H.fbo(F.h2);F.hk='';F.w=H.w;F.hh=H.h}
 if(snow)feet(gl,H);
 const dy=v=>new Float32Array(v);gl.bindVertexArray(H.empty);// the heights lie still while you walk, so what was there is moved along and only the new edge, the ground round your feet and one band of the rest are worked out again
 const cx=H.cam[0],cy=H.cam[1],hk=snow+'.'+MS(H)+'.'+H.q+'.'+l.n+'.'+l.seed,R=[];if(snow||!H.q){const dx=F.hk===hk?cx-F.hx:1e9,dy=F.hk===hk?cy-F.hy:1e9;if(Math.abs(dx)>H.w*.3||Math.abs(dy)>H.h*.3||me.eager&&!me.keep)R.push([0,0,H.w,H.h]);else{
   if(dx||dy){if(snow){gl.bindFramebuffer(gl.FRAMEBUFFER,F.hf);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,F.h2);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,Math.max(0,-dx),Math.max(0,dy),Math.max(0,dx),Math.max(0,-dy),H.w-Math.abs(dx),H.h-Math.abs(dy));let q=F.h;F.h=F.h2;F.h2=q;q=F.hf;F.hf=F.h2f;F.h2f=q}if(dx)R.push(dx>0?[H.w-dx-1,0,dx+1,H.h]:[0,0,1-dx,H.h]);if(dy)R.push(dy>0?[0,0,H.w,dy+1]:[0,H.h+dy-1,H.w,1-dy])}
   const n=16,b=F.hb=((F.hb||0)+1)%n,y0=Math.floor(H.h*b/n);R.push([0,y0,H.w,Math.floor(H.h*(b+1)/n)-y0]);const mX=Math.round(G.me.x*T-cx),mY=H.h-Math.round(G.me.y*T-cy);R.push([mX-26,mY-24,52,48])}F.hx=cx;F.hy=cy}F.hk=hk;hTex=F.h;
 gl.bindFramebuffer(gl.FRAMEBUFFER,F.hf);gl.viewport(0,0,H.w,H.h);if(snow){const p=P.h,u=p.u;gl.useProgram(p.p);gl.uniform2f(u.res,H.w,H.h);gl.uniform2f(u.cam,...H.cam);gl.uniform2f(u.size,...H.size);const q=W.dir;gl.uniform2f(u.wd,Math.cos(q),Math.sin(q));gl.uniform1f(u.acc,Math.floor(W.acc)%65536);gl.uniform1f(u.capk,MS(H)-1);H.bind(u.cT,g.c,0);H.bind(u.nT,g.n,1);H.bind(u.dN,H.data.dN,2);H.bind(u.dK,H.data.dK,6);if(u.dA)H.bind(u.dA,H.data.dA,3);H.bind(u.dB,H.data.dB,4);H.bind(u.kT,F.k,5);cut(gl,H,R)}else{gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
 const keep=!H.q,K9=keep?kept(gl,H,R,cx,cy):0;gl.bindFramebuffer(gl.FRAMEBUFFER,keep?F.kd:H.data.g);if(!keep)F.kk='';const p=keep?P.gk:P.g,u=p.u;gl.useProgram(p.p);gl.uniform2f(u.res,H.w,H.h);gl.uniform2f(u.cam,...H.cam);gl.uniform2f(u.size,...H.size);gl.uniform1f(u.time,H.time);gl.uniform1f(u.wind,H.wind);H.bind(u.cT,g.c,0);H.bind(u.nT,g.n,1);H.bind(u.hT,F.h,2);H.bind(u.dN,H.data.dN,3);H.bind(u.dA,H.data.dA,4);H.bind(u.tT,H.touch,5);H.bind(u.dB,H.data.dB,6);
 gl.uniform1i(u.maxS,snow?H.q?MS(H):Math.ceil((MS(H)-1)/3)*3+1:0);gl.uniform1i(u.stp,H.q?1:3);gl.uniform4f(u.se,W.turn,W.dry,W.fresh,W.frost);gl.uniform4f(u.wx,W.rain,W.puddle,W.spark,W.ice);gl.uniform4f(u.li,W.lit,clamp((W.wind-.35)*2),W.thaw,W.storm*(W.rain>.3?1:0));gl.uniform3f(u.skyC,...W.skyC);gl.uniform3fv(u.lf,W.ys>.29&&W.ys<1.3?PETAL:LIT[l.n%5]);if(!keep){gl.drawArrays(gl.TRIANGLES,0,3);return}
 cut(gl,H,K9);const q=P.c;gl.bindFramebuffer(gl.FRAMEBUFFER,H.data.g);gl.useProgram(q.p);H.bind(q.u.cT,g.c,0);H.bind(q.u.nT,g.n,1);H.bind(q.u.aT,F.k1,2);H.bind(q.u.bT,F.k2,3);gl.uniform4f(q.u.se,W.turn,W.dry,W.fresh,W.frost);gl.uniform2f(q.u.cam,cx,cy);gl.uniform2f(q.u.res,H.w,H.h);gl.uniform1f(q.u.time,H.time%512);gl.uniform1f(q.u.rain,W.rain);gl.drawArrays(gl.TRIANGLES,0,3)};
const cut=(gl,H,R)=>{gl.enable(gl.SCISSOR_TEST);for(const[x,y,w,h]of R){const X=Math.max(0,x),Y=Math.max(0,y),W9=Math.min(H.w,x+w)-X,H9=Math.min(H.h,y+h)-Y;if(W9<=0||H9<=0)continue;gl.scissor(X,Y,W9,H9);gl.drawArrays(gl.TRIANGLES,0,3)}gl.disable(gl.SCISSOR_TEST)};
// the kept picture of the snow moves along the same way. A bank hides what lies behind it, so near the lower edge more has to be done again
const kept=(gl,H,R,cx,cy)=>{const mk=()=>{const a=H.tex(H.w,H.h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST),b=H.tex(H.w,H.h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST);return[a,b,H.fbo(a),H.fbo(b),H.fbo(a,b)]},key=H.w+'x'+H.h+F.hk;if(!F.KA||F.KA.w!==H.w||F.KA.h!==H.h){for(const q of[F.KA,F.KB])if(q){gl.deleteTexture(q[0]);gl.deleteTexture(q[1]);for(let i=2;i<5;i++)gl.deleteFramebuffer(q[i])}F.KA=mk();F.KB=mk();F.KA.w=H.w;F.KA.h=H.h;F.kk=''}
 const dx=cx-F.kx,dy=cy-F.ky,m=MS(H)+3,full=F.kk!==key||R.length===1&&R[0][3]===H.h&&R[0][2]===H.w||Math.abs(dx)>H.w*.3||Math.abs(dy)>H.h*.3;let o;if(full)o=[[0,0,H.w,H.h]];else{if(dx||dy){const w=F.KA.w,h=F.KA.h;for(let i=0;i<2;i++){gl.bindFramebuffer(gl.FRAMEBUFFER,F.KA[2+i]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,F.KB[i]);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,Math.max(0,-dx),Math.max(0,dy),Math.max(0,dx),Math.max(0,-dy),w-Math.abs(dx),h-Math.abs(dy))}const q=F.KA;F.KA=F.KB;F.KB=q;F.KA.w=w;F.KA.h=h}
  o=R.map(([x,y,w,h])=>w===H.w&&y===0&&dy>0?[x,y,w,h+m]:w===H.w?[x,y,w,h]:h===H.h?[x-3,y,w+6,h]:[x-3,y-2,w+6,h+m])}
 F.kx=cx;F.ky=cy;F.kk=key;F.k1=F.KA[0];F.k2=F.KA[1];F.kd=F.KA[4];return o};

// ================= 5 air: rain, flakes, fog, dust, light in the sky
const AF=H=>H.HEAD+H.NOISE+LN(H)+`uniform vec2 res,cam;uniform float time;uniform sampler2D lT;uniform vec4 w1,w2,w3;uniform vec3 lum,fogC;uniform vec2 dr;uniform int q;out vec4 o;
// w1 rain snow fog dust, w2 wind, dust front, aurora, rainbow, w3 storm, night, powder, white-out
void main(){vec2 s=vec2(gl_FragCoord.x-.5,res.y-gl_FragCoord.y-.5),p=s+cam;float by=bayer(p);vec4 c=vec4(0);
#ifdef LITE
 vec3 L=vec3(0),li=lum;
#else
 vec3 L=texelFetch(lT,ivec2(gl_FragCoord.xy),0).rgb,li=lum+min(L,vec3(1.4))*.75;
#endif

 if(w1.z>.01){ // two banks that roll past each other. The nearer one is brighter
  vec2 a=p/vec2(150.,54.)-vec2(time*.022*(.4+w2.x*2.),0.),b=(p+cam*.25)/vec2(88.,34.)-vec2(time*.05*(.4+w2.x*2.),time*.006);float m=fbm(a+fbm(a*1.7)*.5),k=fbm(b+9.+fbm(b*1.4+3.)*.4);float d=smoothstep(.62-w1.z*.42,.95-w1.z*.2,m*.62+k*.5)*min(1.,.35+w1.z*.75);d=floor(d*6.+by*.95)/6.;float sh=smoothstep(.35,.7,k);c=vec4(fogC*(.78+.3*floor(sh*3.+by)/3.)+L*.35,min(.86,d*(.58+w1.z*.3))*.62*smoothstep(.2,.52,length((gl_FragCoord.xy/res-.5)*vec2(1.,.85))));}
 if(w1.w>.01){ // the wall of dust: a front that rolls over the land, thick at its foot
  float x=p.x-w2.y,y=p.y;float e=vn(vec2(y/27.,time*.5))*34.+vn(vec2(y/9.,time*.9))*13.+vn(vec2(y/3.5,time*1.3))*5.;float in_=-(x)-e+30.;if(in_>0.){vec2 a=(p-vec2(time*86.,0.))/vec2(64.,26.);float m=fbm(a+fbm(a*2.+time*.2)*.8),k=vn((p-vec2(time*190.,time*8.))/vec2(26.,3.));float edge=smoothstep(0.,7.,in_),d=mix(1.15,.5+.5*smoothstep(.35,.7,m),smoothstep(30.,170.,in_));float bl=vn(vec2(p.x-w2.y,y)/vec2(17.,13.)+vec2(time*.7,time*-.4))*.7+vn(vec2(p.x-w2.y,y)/6.5+time*.6)*.3;float lit=mix(.72+.75*floor(bl*4.+by*.5)/4.,.7+.5*floor(m*4.+by*.6)/4.,smoothstep(20.,110.,in_))+(in_<4.?.22:0.);d=floor(d*edge*w1.w*7.+by*.95)/7.;vec3 dc=vec3(.72,.46,.3)*lit;if(k>.72)dc*=1.16;c=vec4(mix(c.rgb,dc*(lum*1.35+.12)+L*.3,d),max(c.a,min(.93,d)));}}
 if(w1.y>.01||w3.z>.01){ // flakes: far ones small and slow, near ones big and quick
  for(int i=0;i<(q>1?5:q>0?3:2);i++){float f=float(i)+(q>0?0.:1.),S=(q>0?9.:7.)+f*6.,z=.75+f*.16;vec2 g=floor(s+cam*z)-floor(vec2(dr.x*(.55+f*.22),dr.y*(.5+f*.25)));vec2 ce=floor(g/S);float h=h21(ce+f*17.);if(h>w1.y*(.95-f*.09))continue;float h2=h21(ce+f*7.+3.);vec2 e=g-ce*S-vec2(3.+floor(h2*(S-7.)+sin(time*(1.1+h2)+h*40.)*1.9),3.+floor(h21(ce+5.)*(S-7.)));bool on=f<1.5?e==vec2(0):f<2.5?e.y==0.&&(e.x==0.||e.x==1.&&h2>.5):f<3.5?(abs(e.x)+abs(e.y)<=1.&&e.x<1.):(abs(e.x)+abs(e.y)<=1.||(e.x==1.&&e.y==1.));if(on)c=vec4(vec3(.93,.96,1.)*(.62+f*.1)*min(vec3(1.25),li*1.25+.3),f<.5?.6:.94);}
  if(q>0&&w3.w>.01){float k=vn((p-vec2(time*230.,time*22.))/vec2(46.,3.2))*.6+vn((p-vec2(time*150.,0.))/vec2(110.,21.))*.5;float d=floor(smoothstep(.42,.85,k)*w3.w*5.+by*.9)/5.;c=vec4(mix(c.rgb,vec3(.86,.91,1.)*(lum+.08),d*.8),max(c.a,d*.55));}}
 if(w1.x>.01){for(int i=0;i<(q>1?4:2);i++){float f=float(i),wd=5.+f*4.,sl=-dr.x*.0+w2.x*(.34+.05*f),v=250.+f*95.,ln=5.+f*4.5+w1.x*4.;vec2 g=floor(s+cam*(.8+f*.14));float yy=g.y,xx=g.x-floor(sl*yy);float cl=floor(xx/wd);float ho=h21(vec2(cl,f*13.));float y=yy-time*v*(.92+.16*ho)+ho*977.;float P=ln*(5.-f*.4)+20.,rw=floor(y/P);float h=h21(vec2(cl+rw*7.,f*5.+rw));if(h>w1.x*(.92-f*.1))continue;float px=floor(h21(vec2(cl,rw+f))*wd);if(xx-cl*wd!=px)continue;float u=(y-rw*P)/ln;if(u<0.||u>1.)continue;c=vec4(mix(c.rgb,vec3(.66,.79,.95)*(li*1.05+.09+f*.03),c.a>0.?.7:1.),max(c.a,(.34+f*.15)*(.35+.65*u)));}
  
#ifndef LITE
  float hz=w3.x*.16+w1.x*.06;float sh=vn((p-vec2(time*90.,-time*260.))/vec2(60.,190.));c=c.a<.05?vec4(fogC*.8,hz*step(.45,sh*.8+by*.3)):c;
#endif
  }
 if(w2.w>.01){vec2 d=(s-vec2(res.x*.3,res.y*1.12))/vec2(1.12,1.);float r=length(d)-res.y*.98;float k=r/2.6;if(k>-3.5&&k<3.5){vec3 b=k>2.4?vec3(1.,.35,.3):k>1.3?vec3(1.,.65,.25):k>.2?vec3(1.,.95,.35):k>-.9?vec3(.4,.95,.45):k>-2.1?vec3(.35,.65,1.):vec3(.62,.4,.95);float a=floor(w2.w*(1.-s.y/res.y*.75)*4.+by)/4.;c=vec4(mix(c.rgb,b*(lum+.25),a>0.?1.:0.),max(c.a,a*.32));}}
 if(w2.z>.01){float yy=s.y/res.y,x=s.x+cam.x*.1;float wv=sin(x*.011+time*.11)*20.+sin(x*.027-time*.17)*9.+vn(vec2(x/40.,time*.12))*22.;float tp=wv+res.y*.2,d1=(tp-s.y);float ry=vn(vec2(x/3.+sin(s.y*.02)*2.,time*.35))*.6+vn(vec2(x/11.,time*.21+3.))*.5;float k=d1>0.?exp(-d1/(52.+40.*vn(vec2(x/70.,time*.09))))*smoothstep(0.,7.,d1)*(.25+ry):0.;k=floor(k*w2.z*7.+by*.9)/7.;vec3 a=mix(vec3(.18,.95,.55),vec3(.55,.3,.95),clamp(d1/110.+.25*sin(x*.013+time*.07),0.,1.));if(k>0.)c=vec4(mix(c.rgb,a,.9),max(c.a,min(.62,k*.62)));}
 if(c.a<.01)discard;o=c;}`;
const BV=H=>H.HEAD+'layout(location=0)in vec3 a;uniform vec2 res,cam;out float k;void main(){k=a.z;vec2 p=a.xy-cam+.5;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0,1);}';
// low quality: flakes and drops as single points and strokes, so nobody has to ask every pixel of the picture about them
const DV=H=>H.HEAD+H.NOISE+`uniform vec2 res,cam,dr;uniform float time,amt,sl;uniform int kind,nx;flat out float al;void main(){vec2 s;gl_PointSize=1.;
 if(kind>0){float f=float(kind),S=7.+f*6.,z=.75+f*.16;vec2 o=floor(cam*z)-floor(vec2(dr.x*(.55+f*.22),dr.y*(.5+f*.25))),ce=floor(o/S)+vec2(gl_VertexID%nx,gl_VertexID/nx);float h=h21(ce+f*17.),h2=h21(ce+f*7.+3.);if(h>amt*(.95-f*.09)){gl_Position=vec4(9,9,9,1);return;}s=ce*S+vec2(3.+floor(h2*(S-7.)+sin(time*(1.1+h2)+h*40.)*1.9),3.+floor(h21(ce+5.)*(S-7.)))-o;if(kind>1&&h2>.4)gl_PointSize=2.;al=.75;}
 else{float i=float(gl_VertexID/2),e=float(gl_VertexID%2),h=h21(vec2(i,3.)),v=270.+110.*h21(vec2(i,5.)),ln=7.+amt*4.+h*4.,H=res.y+30.,y=mod(h21(vec2(i,9.))*H+time*v-cam.y*.9,H),r=floor((h21(vec2(i,9.))*H+time*v-cam.y*.9)/H);s=vec2(mod(h21(vec2(i,r))*res.x-cam.x*.9+sl*y,res.x),y);s-=e*ln*vec2(sl,1.);al=.85-.6*e;}
 s=floor(s)+.5*gl_PointSize;gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,0,1);}`,DFR=H=>H.HEAD+'flat in float al;uniform vec3 c;out vec4 o;void main(){o=vec4(c,al);}';
const drops=(gl,H)=>{const p=P.d||(P.d=H.prog(DV(H),DFR(H))),u=p.u;gl.useProgram(p.p);gl.bindVertexArray(H.empty);gl.uniform2f(u.res,H.w,H.h);gl.uniform2f(u.cam,...H.cam);gl.uniform2f(u.dr,W.fx,W.fy);gl.uniform1f(u.time,H.time%4096);gl.uniform1f(u.sl,W.wx*.36);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);const L=W.lum;
 if(W.snow>.01){gl.uniform1f(u.amt,W.snow);gl.uniform3f(u.c,...[.93,.96,1].map((v,i)=>Math.min(1,v*.85*(L[i]*1.25+.3))));for(let f=1;f<3;f++){const S=7+f*6,nx=Math.ceil(H.w/S)+1;gl.uniform1i(u.kind,f);gl.uniform1i(u.nx,nx);gl.drawArrays(gl.POINTS,0,nx*(Math.ceil(H.h/S)+1))}}
 if(W.rain>.01){gl.uniform1i(u.kind,0);gl.uniform1i(u.nx,1);gl.uniform1f(u.amt,W.rain);gl.uniform3f(u.c,...[.66,.79,.95].map((v,i)=>v*(L[i]*1.1+.22)));gl.drawArrays(gl.LINES,0,2*Math.round(50+W.rain*430))}gl.disable(gl.BLEND)};
// a bolt: a crooked line that forks, drawn in whole pixels straight into the light
const bolt={t:-9,x:0,y:0,s:[],far:0},fork=(x,y,x1,y1,k,o,d=0)=>{const n=Math.max(3,Math.hypot(x1-x,y1-y)/9|0);let px=x,py=y;for(let i=1;i<=n;i++){const u=i/n,j=(1-Math.abs(u*2-1)*.4)*11*k,nx=i===n?x1:lerp(x,x1,u)+(rnd()-.5)*j*2,ny=lerp(y,y1,u)+(rnd()-.5)*5;o.push([px,py,nx,ny,k]);if(d<3&&rnd()<(d?.12:.24)){const a=(rnd()<.5?-1:1)*(.5+rnd()*.7),L=(1-u)*130*k+18;fork(nx,ny,nx+Math.sin(a)*L*.8,ny+Math.cos(a)*L,k*.55,o,d+1)}px=nx;py=ny}return o};
const bd=new Float32Array(18000);
me.nobolt=()=>{bolt.t=-9};me.bolt=(x,y,far=0)=>{Object.assign(bolt,{t:G.time,x:x*T,y:y*T,far,s:far?[]:fork(x*T+(rnd()-.5)*150,y*T-GL.h*1.05,x*T,y*T,1,[])})};
const air=(gl,H)=>{if(!live||!P)return;const ft=G.time-bolt.t,few=!H.q,on=!few&&(W.rain>.01||W.snow>.01||W.white>.02)||W.fog>.02||W.dust>.02||W.aur>.02||W.bow>.02;if(few&&(W.rain>.01||W.snow>.01))drops(gl,H);if(on){const p=P.a,u=p.u;gl.useProgram(p.p);gl.bindVertexArray(H.empty);gl.uniform2f(u.res,H.w,H.h);gl.uniform2f(u.cam,...H.cam);gl.uniform1f(u.time,H.time%4096);H.bind(u.lT,H.data.l,0);gl.uniform1i(u.q,H.q);gl.uniform4f(u.w1,few?0:W.rain,few?0:W.snow,W.fog,W.dust);gl.uniform4f(u.w2,W.wx,W.front,W.aur,W.bow);gl.uniform4f(u.w3,W.storm,W.night,few?0:W.white,few?0:W.white);gl.uniform3f(u.lum,...W.lum);gl.uniform3f(u.fogC,...W.fogC);gl.uniform2f(u.dr,W.fx,W.fy);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND)}
 if(ft>=0&&ft<.7&&!bolt.far&&bolt.s.length){const k=blink(ft)*(me.soft?.5:1);if(k>.08){let n=0;const L=(x0,y0,x1,y1,v)=>{if(n<bd.length-6)bd.set([x0,y0,v,x1,y1,v],n),n+=6};for(const[a,b,c,d,q]of bolt.s){L(a,b,c,d,q>.8?2.6:q>.4?1.5:.8);if(q>.8){L(a+1,b,c+1,d,2.6);L(a-1,b,c-1,d,.9);L(a+2,b,c+2,d,.9)}}const p=P.b;gl.useProgram(p.p);gl.bindVertexArray(F.bv);gl.bindBuffer(gl.ARRAY_BUFFER,F.bb);gl.bufferSubData(gl.ARRAY_BUFFER,0,bd.subarray(0,n));gl.uniform2f(p.u.res,H.w,H.h);gl.uniform2f(p.u.cam,...H.cam);gl.uniform3f(p.u.c,.78*k,.86*k,1.15*k);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.LINES,0,n/3);gl.disable(gl.BLEND)}}};
// one soft swell of light and a long fall, never a flicker. Weather.soft makes it slower and much fainter still
const blink=t=>{const a=me.soft?.3:.13,b=me.soft?1.3:.85;return t<0||t>a+b?0:t<a?sm(t/a):Math.pow(1-(t-a)/b,2)},glare=()=>(me.soft?.3:1)*(1-.4*Math.min(1,W.cover*3));

// ================= 6 the light of the day
const mulA=(a,b,k)=>a.map((v,i)=>v*lerp(1,b[i],k));
me.light=(l,sky)=>{let h=G.hour;const w=out()?W:null;if(w&&has()&&Season.clock)h=Season.clock(h);W.h=h;const S=sky(h);if(!w)return S;const wi=band(w.ys,2.75,3.1)*(1-band(w.ys,3.8,3.98))+(w.ys<.12?1-w.ys/.12:0),au=band(w.ys,2,2.35)*(1-band(w.ys,2.75,3.05)),su=band(w.ys,.9,1.3)*(1-band(w.ys,1.8,2.1));W.wi=wi;
 S.sunC=mulA(S.sunC,[1.04,.98,.98],wi);S.amb=mulA(S.amb,[.9,1,1.1],wi);S.sunC=mulA(S.sunC,[1.12,1,.8],au);S.sunC=mulA(S.sunC,[1.08,1.05,.95],su);
 const c=sm(w.cloud*1.05-.1);S.sunC=mulA(S.sunC,[.36,.41,.5],c);S.sunK*=1-.82*c;S.ray*=1-c;S.amb=mulA(S.amb,[.86,.92,1.02],c);const st=Math.max(w.storm,w.rain*.5);S.amb=mulA(S.amb,[1.02,1.06,1.2],st*.85);S.sunC=mulA(S.sunC,[.42,.47,.58],st);S.mist*=1-c*.5;
 if(w.dust>.02){S.sunC=mulA(S.sunC,[.62,.4,.24],w.dust);S.amb=mulA(S.amb,[1.02,.78,.6],w.dust)}if(w.fog>.02){S.sunC=mulA(S.sunC,[.5,.5,.52],w.fog);S.ray=Math.max(S.ray*(1+w.fog*1.2),0);S.sunK*=1-w.fog*.6}
 // white ground gives light back
 const nt=clamp(1.15-(S.sunC[0]+S.sunC[1])*1.35);if(w.cover>.03){const k=Math.min(1,w.cover*3)*(1-nt*.4);S.amb=S.amb.map((v,i)=>v*(1+k*[-.06,.0,.06][i]))}
 if(w.aur>.02)S.amb=S.amb.map((v,i)=>v+w.aur*[.02,.085,.06][i]);
 W.night=nt;W.lum=S.amb.map((v,i)=>v*.9+S.sunC[i]*.32);W.fogC=S.amb.map((v,i)=>(v*1.05+S.sunC[i]*.5)*[.96,1,1.05][i]+.03);W.skyC=S.amb.map((v,i)=>v*[.72,.86,1.12][i]+S.sunC[i]*.22);W.sky=clamp(S.amb[0]*1.5);return S};
me.sky=e=>{if(!live)return e;const w=W,l=G.land;e.wind=.22+w.wind*1.05+.16*Math.sin(G.time*.31)*w.wind;e.damp=Math.min(.19,w.damp*.2);e.refl=e.refl||w.puddle>.02||w.damp>.4;e.mist*=1-w.rain*.6;e.cloud=.62*(1-w.night)*(1-Math.abs(w.cloud*1.25-.55)*.9);
 const h=w.h,up=6+13.8*.5;let sx=h>5&&h<20?lerp(-1.25,1.35,clamp((h-6)/13.5)):.55;const lo=w.wi*.55;sx*=1+lo*.5;const hi=clamp(1-Math.abs(sx)/1.3)*(1-lo*.75);e.sunS=[sx+GL.para[0]*.012,.3+.12*Math.abs(sx)+lo*.3+GL.para[1]*.008];e.sunD=[-sx*.6,-.5,.36+.52*hi];
 const k=blink(G.time-bolt.t)*(bolt.far?clamp(1.1-bolt.far/70,.25,.8)*.5:.5)*glare();if(k>.01){ // for a few frames the bolt is the sun, and every shadow points away from it
  const cx=e.cam[0]+GL.w/2,cy=e.cam[1]+GL.h/2,dx=(cx-bolt.x)/(bolt.far?260:150),dy=(cy-bolt.y)/170;e.sunS=[clamp(dx,-1.7,1.7),bolt.far?.5:clamp(.35+dy*.7,-.2,1.1)];e.sunD=[-clamp(dx,-1,1)*.8,-.5,.42];e.sunC=e.sunC.map((v,i)=>v*(1-k)+k*[.95,1.08,1.45][i]);e.amb=e.amb.map((v,i)=>v+k*[.12,.15,.26][i]);e.sunK=Math.max(e.sunK,k);e.cloud*=1-k}
 e.sat=(e.sat||1.03)*(1-.16*w.storm-.07*w.cloud+.05*(w.turn*(1-w.bareAll)));return e};

// ================= 7 small things that move by themselves
const bits=[],MB=900;let ln=0;const bit=o=>{if(bits.length<MB)bits.push(o)};me.bits=bits;
const LEAF=[['.#.','###','.#.'],['##.','.##'],['#','#','#'],['##','##'],['###','.#.']],leafS=(f,c)=>Atlas.get('wx_l'+f+c,()=>{const g=LEAF[f],p=new Sculpt(g[0].length,g.length);g.forEach((r,y)=>[...r].forEach((q,x)=>{if(q==='#')p.px(x,y,mix(c,y?'#2a1020':'#fff0b0',y?.18:.16),0,{ny:-.2})}));return p.bake({line:0})}),
 dot=(n,c,e=0)=>Atlas.get('wx_d'+n+c+e,()=>{const p=new Sculpt(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(n<3||!((x===0||x===n-1)&&(y===0||y===n-1)))p.px(x,y,n>2&&(y===n-1||n>3&&(y===n-2&&x>0||x===n-1))?mix(c,'#4a68b0',y===n-1?.62:.34):c,0,{e});return p.bake({line:0})});
const PC=['#ffd3de','#f7a6bf','#fff2ee','#f3bccb','#ffe3e6','#f1a9c0'],LC=['#e0a52c','#cf6a22','#b8362a','#96552e','#dd9030','#803444'];
// a load of snow lets go: a few lumps, and powder that hangs in the air
me.drop=(X,Y,h,w,n=10)=>{const x=X/T,y=Y/T;for(let i=0;i<n;i++)bit({k:'c',x:x+(rnd()-.5)*w*1.5,y:y+(rnd()-.3)*.3,z:h*(.45+rnd()*.5),vx:(rnd()-.5)*.4,vy:0,vz:-rnd()*.5,g:9,l:3,s:[2,3,3,4,5][rnd()*5|0]});for(let i=0;i<n*1.4;i++)bit({k:'p',x:x+(rnd()-.5)*w*1.7,y:y+(rnd()-.4)*.3,z:h*(.1+rnd()*.85),vx:W.wx*1.6+(rnd()-.5)*.5,vy:0,vz:-.35-rnd()*.5,g:.15,l:.7+rnd()*1.1,s:1})};
const particles=(l,e,dt)=>{const t=G.time,cam=e.cam,vx0=cam[0]/T,vy0=cam[1]/T,vw=GL.w/T,vh=GL.h/T,q=[.35,.7,1][Q()];
 // leaves come down one by one, faster in a gust
 if(W.fall>.02){const n=dt*W.fall*(1.5+W.gust*16)*q;for(let i=0;i<n||rnd()<n%1&&i<n+1&&!i;i++){let s=null;for(let r=0;r<9&&!s;r++){const x=(vx0+rnd()*(vw+4)-2)|0,y=(vy0+rnd()*(vh+5))|0;if(!l.in(x,y))continue;const j=y*l.W+x;if(litOf(l)[j]>30)s=[x+rnd(),y+rnd()]}if(s)bit({k:'l',x:s[0],y:s[1],z:2+rnd()*2.6,vx:0,vy:0,vz:0,g:0,l:14,f:rnd()*5|0,c:(W.petal>0?PC:LC)[(litOf(l)[(s[1]|0)*l.W+(s[0]|0)]+(rnd()*2.4|0))%6],s:rnd()*9});if(n<1)break}}
 // spring: petals from what blossoms. Rain that has stopped still drips
 if(W.drip>.05&&W.rain<.05){const n=W.drip*dt*26*q;if(rnd()<n){const x=vx0+rnd()*vw,y=vy0+rnd()*vh;if(l.in(x,y)){const j=l.I(x,y);if(l.live[j]||l.solid[j])bit({k:'d',x,y,z:1+rnd()*1.6,vx:0,vy:0,vz:0,g:13,l:2})}}}
 if(W.thaw>.15&&W.cap>.03&&W.day>.4&&rnd()<dt*W.thaw*1.4){const o=thaws[rnd()*thaws.length|0];if(o){me.drop(o[0],o[1],o[2],o[3],8);me.shake(o[0],o[1],.75);snd('slide',o[0]/T,o[1]/T)}}
 if(W.hail>.05){const n=W.hail*dt*260*q;for(let i=0;i<n;i++)bit({k:'h',x:vx0+rnd()*vw,y:vy0+rnd()*(vh+1),z:7+rnd()*3,vx:W.wx*2,vy:0,vz:-9,g:12,l:2.6+rnd()*2.6,s:rnd()<.12?3:2,b:0})}
 // breath
 if(W.temp<4){const m=G.me,who=[[m.x,m.y,m.flip?-1:1,m.dir,0]];if(typeof Family!=='undefined'&&Family.where===l)for(const a of Family.near||[])if(!a.in&&who.length<7)who.push([a.x,a.y,a.flip?-1:1,a.dir,a.p?a.p.id:1]);for(const[x,y,f,d,id]of who){const u=(t+id*.77)%2.9;if(u<.55&&d!==1&&rnd()<dt*16)bit({k:'b',x:x+(d===2?f*.42:(rnd()-.5)*.2),y:y+.05,z:d===2?1.62:1.5,vx:(d===2?f*.55:0)+W.wx*.5+(rnd()-.5)*.2,vy:0,vz:.22+rnd()*.15,g:-.1,l:.75+rnd()*.5,s:1})}}
 const G9=me9;for(let i=bits.length;i--;){const b=bits[i];b.l-=dt;if(b.l<=0){bits.splice(i,1);continue}
  if(b.k==='l'){if(b.z>0){const gs=G9(b.x*T,b.y*T);b.z-=dt*(1.05+.35*Math.sin(t*3+b.s)-gs*.8);b.x+=dt*(Math.sin(t*2.3+b.s)*.9+W.wx*(1.2+gs*4.5));if(b.z<=0){b.z=0;b.l=Math.min(b.l,5+rnd()*5)}}else{const gs=G9(b.x*T,b.y*T),dx=b.x-G.me.x,dy=b.y-G.me.y,d=Math.hypot(dx,dy);if(d<.55&&G.me.mv){b.vx=dx/d*2.2+(G.me.vx||0)*.3;b.vy=dy/d*1.2;b.z=.25}else if(gs>.75&&rnd()<dt*3){b.z=.3+rnd()*.5}b.x+=(b.vx+gs*gs*1.6*Math.sign(W.wx||1))*dt;b.y+=b.vy*dt;b.vx*=1-3*dt;b.vy*=1-3*dt;if(l.in(b.x,b.y)&&l.solid[l.I(b.x,b.y)])b.x-=gs*1.6*Math.sign(W.wx||1)*dt*1.4}}
  else{b.vz-=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.z<=0&&b.k!=='b'&&b.k!=='p'){b.z=0;if(b.k==='h'&&b.b<2){b.b++;b.vz=(2.2+rnd()*1.6)/b.b;b.vx=(rnd()-.5)*2}else if(b.k==='h'){b.vz=b.vx=b.g=0}else if(b.k==='d'){b.l=0;if(rnd()<.5&&l.in(b.x,b.y)&&l.water[l.I(b.x,b.y)])GL.ripple(b.x*T,b.y*T,.4)}else{b.vx=b.vz=b.g=0;b.l=Math.min(b.l,.4+rnd()*1.5)}}}
  const X=b.x*T,Y=(b.y-b.z)*T,o={sink:0,flat:1,z:b.y*T+2,a:b.l<.25?b.l*4:1};
  if(b.k==='l'){const f=b.z>0?((t*5+b.s)|0)%5:b.f;GL.sprite(leafS(f,b.c),X,Y,o)}else if(b.k==='c')GL.sprite(dot(b.s,'#f2f6ff'),X,Y,o);else if(b.k==='p'){o.a*=.6;GL.sprite(dot(b.l>.9?3:b.l>.45?2:1,'#f6f9ff'),X,Y,o)}else if(b.k==='h')GL.sprite(dot(b.s,'#e6f0fb'),X,Y,o);else if(b.k==='b'){o.a=Math.min(.42,b.l*.6);o.z=b.y*T+6;GL.sprite(dot(b.l<.6?3:2,'#eef3fa'),X,Y,o)}else GL.sprite(dot(1,'#cfe4f6'),X,Y,{...o,sy:b.z>.3?2:1})}};
const me9=(X,Y)=>{const qx=X/210-G.time*.46,qy=Y/130-G.time*.11,g=vnoise(qx,qy)*.68+vnoise(qx*2.6+5,qy*2.6+5)*.32;return sm((g-.41)/.27)*(.3+W.wind)};
// where leaves lie: under what sheds them, and swept against walls. 0..255 for each tile, worked out once a day
const litOf=l=>{const k=G.day+'.'+(G.species||[]).length;if(l._lit&&l._litK===k)return l._lit;l._litK=k;const{W:w,H:h,N}=l,a=new Float32Array(N),S=G.species||[],sh=S.map(s=>{const f=s&&s.look&&s.look.form;return WOODY.test(f)?(Flora.tier&&Flora.tier(s.look)>2?1:.55):0});
 for(let y=3;y<h-3;y++)for(let x=3;x<w-3;x++){const i=y*w+x,id=l.live[i];if(!id||!sh[id-1]||l.age[i]<8)continue;const k0=sh[id-1],r=k0>.9?3:2;for(let b=-r;b<=r;b++)for(let c=-r;c<=r;c++){const d=Math.hypot(b*1.2,c);if(d<=r)a[i+b*w+c]+=k0*(1.1-d/(r+1))*.8}}
 for(const p of l.props)if(p.tree)for(let b=-3;b<=3;b++)for(let c=-4;c<=4;c++){const x=(p.x|0)+c,y=(p.y|0)+b;if(l.in(x,y))a[y*w+x]+=.4}
 if(l.flora&&l.flora.f&&l.flora.f.g)for(const g of l.flora.f.g)for(let b=-6;b<=6;b++)for(let c=-9;c<=9;c++){const x=(g.x|0)+c,y=(g.y|0)+b;if(l.in(x,y))a[y*w+x]+=.55*clamp(1.2-Math.hypot(c/9,b/6))}
 const o=l._lit=new Uint8Array(N);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;let v=a[i];if(l.solid[i+1]||l.solid[i-1]||l.solid[i-w])v=v*1.7+.05*Math.min(1,a[i]*9);if(l.water[i]||l.can[i])v=0;o[i]=clamp(v)*235}return o};
// where drifts gather: beside walls, trunks, the pod, houses and crates, more of it on the side away from the wind. Second number: ground that is kept open
const bankOf=l=>{const k=G.day+'.'+(G.homes||[]).length;if(l._bk&&l._bkK===k)return l._bk;l._bkK=k;const{W:w,H:h,N}=l,a=new Float32Array(N),o=l._bk=new Uint8Array(N*2),lee=l.seed&1?1:-1,put=(cx,cy,r,v)=>{for(let y=Math.max(1,cy-r-1|0);y<=Math.min(h-2,cy+r+1);y++)for(let x=Math.max(1,cx-r-1|0);x<=Math.min(w-2,cx+r+1);x++){const dx=(x+.5-cx)*(((x+.5-cx)*lee>0)?.74:1.12),dy=(y+.5-cy)*(y+.5>cy?.92:1.1),d=Math.hypot(dx,dy),q=v*clamp(1.18-d/r);const i=y*w+x;if(q>a[i])a[i]=q}};
 const S=G.species||[],small=new Uint8Array(N);for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const i=y*w+x,s=l.live[i]&&S[l.live[i]-1];if(l.solid[i]&&!(l.solid[i+1]&&l.solid[i-1]&&l.solid[i+w]&&l.solid[i-w]))put(x+.5,y+.6,2.3,1);if(s&&s.look){const H=Flora.height?Flora.height(s.look):1;if(H>2.4&&l.age[i]>9)put(x+.5,y+.75,1.7,.86);else if(l.age[i]>1)small[i]=1}}
 for(const p of l.props)if(p.tree||p.big)put(p.x,p.y,2.2,.95);const pd=l.pod;if(pd){for(let x=-2;x<3;x++)put(pd[0]+x,pd[1]-.4,2.4,1);if(!(typeof Homes!=='undefined'&&Homes.mine&&Homes.mine()))for(const x of[4,5])put(pd[0]+x-.4,pd[1]+.4,1.9,1)}
 for(const q of(G.homes||[]))if(q.land===l.n){for(let x=-3;x<4;x++)put(q.x+.5+x,q.y,2.3,1);for(const u of q.yard||[])put(u.x+.7,u.y+.6,1.5,.85)}
 if(l.flora&&l.flora.f&&l.flora.f.g)for(const g of l.flora.f.g)put(g.x,g.y,3.4,1);
 for(let i=0;i<N;i++){let v=a[i];const wn=l.worn[i]/255;v*=1-.8*wn;if(l.water[i]||l.can[i])v=0;if(small[i])v*=.45;if(pd&&Math.abs(i%w-pd[0])<1&&(i/w|0)-pd[1]>=0&&(i/w|0)-pd[1]<3)v*=.35;for(const q of(G.homes||[]))if(q.land===l.n&&i%w===q.x&&(i/w|0)>q.y&&(i/w|0)<q.y+3)v*=.35;o[i*2]=v*255;o[i*2+1]=small[i]?255:Math.min(255,wn*500)}return o};
let up=0,upL=null,thaws=[];const upload=l=>{const N=l.N,b=l._wn||(l._wn=new Uint8Array(N*4)),M=has()&&Season.maps&&!me.force?Season.maps(l):null,li=W.lit>.01?litOf(l):null,bk=W.cover>.03?bankOf(l):null,kb=bk||!GL.dk?GL.dk=(l._wk||(l._wk=new Uint8Array(N*4))):null;
 for(let i=0,k=0;i<N;i++,k+=4){let sn,pd,ic;if(M){sn=M.snow[i]*(1-.5*M.track[i]);pd=M.puddle[i];ic=M.ice[i]}else{const x=i%l.W,y=i/l.W|0;sn=W.cover*(1+(vnoise(x/3,y/3)-.5)*.6)*(l.solid[i-l.W]||l.solid[i-1]?1.35:1);pd=W.puddle;ic=W.ice}
  if(l.fire){const d=Math.hypot(i%l.W+.5-l.fire[0],(i/l.W|0)+.5-l.fire[1]);if(d<4.6){const k9=clamp((d-1.6)/3);sn*=k9;pd*=k9;ic*=k9}}
  b[k]=Math.min(255,sn*204);b[k+1]=Math.min(255,pd*255);b[k+2]=Math.min(255,ic*255);b[k+3]=li?li[i]:0;if(bk){let v=bk[i*2];if(M)v*=1-.85*M.track[i];if(l.fire){const d=Math.hypot(i%l.W+.5-l.fire[0],(i/l.W|0)+.5-l.fire[1]);if(d<5)v*=clamp((d-2)/3)}kb[k]=v;kb[k+1]=bk[i*2+1]}}GL.data('dN',l.W,l.H,b,true);if(kb)GL.data('dK',l.W,l.H,kb,true)};

// ================= 8 each frame
let lastT=-1,wasSnow=0;
const ease=(k,v,dt,s=.9)=>{W[k]=dt>.5||W[k]===undefined?v:W[k]+(v-W[k])*(1-Math.exp(-dt*s))};
me.snap=()=>{F.hk='';lastT=-1;up=-99;upL=null;phT=-99};
const step=(l,dt)=>{const w=at(l),big=lastT<0?9:dt;lastT=G.time;for(const k of['temp','cloud','rain','snow','hail','fog','storm','dust'])ease(k,w[k]||0,big,k==='hail'?2:.7);const wv=w.str!==undefined?w.str:Math.hypot(...w.wind);ease('wind',wv,big,.6);ease('wx',w.wind[0],big,.5);ease('gust',w.gust||wv,big,2);W.dir=w.ang!==undefined?w.ang:Math.atan2(w.wind[1],w.wind[0]);W.ys=w.ys;
 const cv=w.cover||0;if(W.c0!==undefined&&cv>W.c0)W.acc+=(cv-W.c0)*1000;W.c0=cv;W.acc=(W.acc||0)+big*(big>1?0:W.snow*.9+Math.max(0,W.wind-.55)*1.2);W.cover=cv;W.under=cv;W.top=Math.min(1.5,cv*2.3+.12);
 W.cap=clamp((w.cap!==undefined?w.cap:cv)*1.12+(cv>.01?.05:0),0,.84);W.hoar=w.hoar||0;W.frost=cv>.12?0:clamp((w.hoar||0)*1.15);W.damp=clamp(Math.max(w.damp||0,W.rain*1.2));W.wetS=clamp(W.temp<0?0:Math.max(W.rain*1.6,W.wetS===undefined?0:W.wetS-big*.012*(big>1?0:1)));ease('drip',W.rain>.08?1:0,big,W.rain>.08?1:.05);
 W.puddle=me.force&&me.force.puddle!==undefined?me.force.puddle:clamp((w.damp||0)*1.1-.35);W.ice=me.force&&me.force.ice!==undefined?me.force.ice:W.temp<0?1:0;W.day=w.day===undefined?1-(W.night||0):w.day;W.thaw=cv>.005?clamp((W.temp+.5)/5)*(.5+.5*W.day):0;W.icicle=clamp(W.cap*1.5)*clamp((5-W.temp)/6);W.white=clamp((W.snow*Math.max(0,W.wind-.45)*3)+(cv>.05?Math.max(0,W.gust-.75)*.8:0));
 W.hat=clamp((W.hat||0)+(big>1?(W.snow>.05?.6:0):W.snow*dt*.035-(W.temp>1?dt*.3:W.snow<.03?dt*.03:0)),0,.7);
 const y=W.ys;W.turn=band(y,2.05,2.7)*(1-band(y,3.75,3.98));W.dry=band(y,2.55,3.15)*(1-band(y,3.72,4))+.2*band(y,1.15,1.6)*(1-band(y,2,2.55));W.fresh=y<1.2?band(y,.02,.3)*(1-band(y,.75,1.2)):0;W.petal=y<1.1?band(y,.3,.5)*(1-band(y,.8,1.1)):0;W.bareAll=y>3.72?1-band(y,3.72,3.99):band(y,2.45,2.98);W.lit=band(y,2.15,2.75)*(y<3?1:1-.55*band(y,3,3.6))*(y>3.7?1-band(y,3.7,4)*.7:1)+(y<.3?.3*(1-y/.3):0)+W.petal*.5;W.fall=band(y,2.12,2.5)*(1-band(y,2.85,3.1))+W.petal*.4;
 W.spark=(1-(W.night||0)*.55)*clamp(1-W.cloud*1.1)*.9;W.heat=clamp((W.temp-27)/8)*(W.day||0)*(1-W.wind*.5);W.cx+=dt*(.02+W.wx*.11);W.cy+=dt*(.006+W.wind*.02);W.fx=(W.fx||0)+dt*(4+W.wx*95);W.fy=(W.fy||0)+dt*(17+Math.abs(W.wx)*22);if(W.fy>1e5)W.fx=W.fy=0;
 // the front edge of a dust storm crosses the picture
 if(W.dust>.04){if(W.front===undefined)W.front=Game.cam?Game.cam[0]-60:0;W.front+=dt*(34+W.wind*70);if(big>1)W.front=1e6}else W.front=undefined;
 // a bow only when it has just rained and the sun is low behind you; northern lights on clear nights in the depth of winter
 const h=W.h||12;W.bw0=W.rain>.08?1:Math.max(0,(W.bw0||0)-dt/70);ease('bow',me.force&&me.force.bow||(W.temp>3&&W.bw0>.05&&W.rain<.3&&W.cloud<.62&&(h<9.5||h>15.5)&&(W.night||0)<.3&&hash2(G.day,41)<.4?1:0),big,.25);ease('aur',me.force&&me.force.aur!==undefined?me.force.aur:clamp((W.night-.75)*4)*clamp(1-W.cloud*2.2)*(y>3.1&&y<3.85?1:0)*(hash2(G.day,57)<.45?1:0),big,.2);W.front=W.front===undefined?0:W.front;if(W.dust<=.04)W.front=undefined};
me.init=()=>{hookLook();coatK='';lastT=-1;bits.length=0;shook.clear();W.acc=W.acc||0;W.c0=undefined;phases.clear();if(has()&&Season.on&&!me.heard){me.heard=1;Season.on('strike',d=>{if(!out()){if(G.deep&&G.deep.hm){me.bolt(d.x,d.y,20);thunder((d.near||0)+18)}return}me.bolt(d.x,d.y);thunder(d.near)});Season.on('flash',d=>{if(!out()){if(G.deep&&G.deep.hm){me.bolt(d.x,d.y,d.near||20);thunder((d.near||0)+18)}return}me.bolt(d.x,d.y,d.near);thunder(d.near)})}
 if(!me.tied){me.tied=1;const r=Juice.rustle;Juice.rustle=function(i,d){const l=G.land;if(live&&W.cap>.04&&!G.deep&&i>=0){const x=i%l.W,y=i/l.W|0,h=hash2(x,y),X=(x+.5+(h-.5)*.4)*T,Y=(y+.88+(hash2(y,x)-.5)*.2)*T,s=l.live[i]&&SP(l.live[i]),H=s&&Flora.height?Flora.height(s.look):1.4;if(H>1){me.drop(X,Y,H,s&&Flora.wide?Flora.wide(s.look):.8,Math.round(5+W.cap*16));me.shake(X,Y,.85);snd('slide',x,y)}}return r.call(this,i,d)};
  const so=Juice.sound;Juice.sound=function(n,k,x,y){if(n==='step'&&live&&stepSnow(x,y))return;return so.call(this,n,k,x,y)}}};
me.tick=(l,dt)=>{};
me.draw=(l,e)=>{live=me.on&&out()&&l===G.land&&!(me.ok&&me.ok.spf===false);hear(l);if(G.land&&!(typeof Game!=='undefined'&&Game.demo))coatTick(G.land);if(!live){if(me.on&&l.hm&&typeof Homes!=='undefined')inside(l);return}const dt=lastT<0?0:clamp(G.time-lastT,0,.1);step(l,dt);twigN=me.eager||Game.fade>.4?40:Q()?3:1;if(G.time-phT>2||G.time<phT){phT=G.time;phases.clear();warm=[];if(l.fire)warm.push([l.fire[0]*T,l.fire[1]*T,4.4]);for(const p of l.props)if(p.t==='fire'||p.warm)warm.push([p.x*T,p.y*T,4]);
  thaws=[];for(let y=e.y0;y<e.y1;y++)for(let x=e.x0;x<e.x1;x++){const i=y*l.W+x,s=l.live[i]&&SP(l.live[i]);if(s&&l.age[i]>9){const H=Flora.height?Flora.height(s.look):1;if(H>2){const h=hash2(x,y);thaws.push([(x+.5+(h-.5)*.4)*T,(y+.88+(hash2(y,x)-.5)*.2)*T,H,Flora.wide?Flora.wide(s.look):1])}}}}
 const m=l.homeI;HOME=m>=0?[(m%l.W+.5)*T,((m/l.W|0)+.88)*T]:null;
 if(upL!==l||G.time-up>.4||G.time<up){up=G.time;upL=l;upload(l)}
 for(const k of['ground','air']){const a=GL.hook[k],f=k==='ground'?ground:air;if(a[a.length-1]!==f){const i=a.indexOf(f);if(i>=0)a.splice(i,1);a.push(f)}}
 particles(l,e,dt);extras(l,e)};
// people made of snow, and small fires after lightning
const manArt=v=>mk(22,34,p=>{const w=M.wool.map((c,i)=>['#6f86ba','#9db3da','#cbdaf0','#e9f1fb','#ffffff'][i]);p.ball(11,26,8.5,7,w,{});p.ball(11,16,6.2,5.6,w,{z:4});p.ball(11,8,4.6,4.4,w,{z:8});for(const x of[9,13])p.px(x,7,'#1d1524',0,{z:40});p.stroke([[11,9],[14+v%3,9.6]],.8,.3,['#8a4a1c','#c5702a','#e8963a','#f7b45a','#ffd28a'],{z:30});for(const y of[14,18])p.px(11,y,'#2a1c2c',0,{z:40});p.stroke([[5,16],[0,11+v%4]],.6,.4,M.wood,{z:1});p.stroke([[17,16],[21,12+v%3]],.6,.4,M.wood,{z:1});if(v%3===0){p.rect(7,3,8,2,M.dark,{z:30});p.rect(8,0,6,3,M.dark,{z:30})}else if(v%3===1)p.stroke([[5,11.5],[11,13],[17,11.5]],1.5,1.5,M.red,{z:26})});
const extras=(l,e)=>{const t=G.time;if(has()&&Season.men)for(const q of Season.men(l)||[]){if(q.x<e.x0||q.x>e.x1||q.y<e.y0||q.y>e.y1+2)continue;GL.sprite(Atlas.get('wx_man'+q.v,()=>manArt(q.v)),q.x*T,q.y*T,{solid:1,sink:1})}
 if(has()&&Season.fires)for(const f of Season.fires){if(f.l!==l||f.k<=.02)continue;GL.sprite(prop('fire',((t*9|0)+f.n)%4),f.x*T,f.y*T,{sink:0,s:.55+.45*f.k,glow:.6});GL.light(f.x*T,(f.y-.4)*T,96*f.k,[1,.52,.22],1.2*f.k,1,14);if(rnd()<.2*f.k)Juice.bit({x:f.x+(rnd()-.5)*.6,y:f.y-.1,z:.7,vx:W.wx,vy:0,vz:1.5,g:-.4,c:'#8a7a86',w:2,l:1.3})}};

// ---- what people wear when it turns cold. Nothing is kept: the saved look stays as it is, only the copy that gets drawn is dressed.
// 1 a scarf, 2 a coat, a scarf and something warm on the head. It changes over night, on another land or behind a door, never in front of your eyes
const coatOf=l=>me.force&&me.force.temp!==undefined?(me.force.temp<2?2:me.force.temp<10?1:0):has()&&Season.coat?Season.coat(l):0;
let coat=0,coatK='';const dressed=[null,new WeakMap(),new WeakMap()],WOOLS=['#b8403a','#d8982e','#3f7f8c','#8a4a7a','#5a7a46','#c8643a','#4a5f9c','#e8dcc0'],COATS=['#6a4a3a','#3f4a68','#5a5f46','#7a3a3e','#4a4350','#8a6440'];
const lay=(k,c)=>{const m=dressed[c];let o=m.get(k);if(o)return o;if(!k||k.age==='baby'||k.then==='bed')o=k;else{const S=(k.seed||0)+(k.hair||0)*7,wool=WOOLS[S%8],wo2=WOOLS[(S>>3)%8===S%8?(S+3)%8:(S>>3)%8];o={...k,v:(k.v||0)+'c'+c};
  if(k.then){const F=k.fit||{},B={...(F.bits||{})},f=o.fit={...F,bits:B};if(!B.scarf)B.scarf=wool;if(c>1){const a=F.out||[];if(!/puffer|wool|rain|hivis/.test(a[0]||''))f.out=[S%3?'puffer':'wool',a[1]||COATS[S%6]];if(!F.head&&!B.hijab)f.head=['beanie',wo2];if(F.leg&&/short|bare/.test(F.leg[0]))f.leg=['jeans','dark'];delete f.apron}}
  else{const X=new Set(k.extra||[]);X.add('scarf');if(c>1){X.delete('apron');X.add('gloves');const kid=k.age==='child'||k.age==='kid';if(kid){o.top=2;X.delete('robe')}else if(![6,8,10,13].includes(k.top||0))o.top=6;if(![2,6,9,12,14,11].includes(k.hat||0)){o.hat=[2,12,14,2][S%4];o.hatC=wo2}}o.extra=[...X]}}
 m.set(k,o);return o};
const wear=k=>coat&&me.on&&k?lay(k,coat):k;
const coatTick=l=>{const k=G.day+'.'+l.n+'.'+(G.deep?1:0);if(k===coatK&&!(typeof Game!=='undefined'&&Game.fade>.9)&&!me.eager)return;coatK=k;coat=G.deep?0:coatOf(l)};me.coat=()=>coat;
const hookLook=()=>{if(typeof Family==='undefined'||Family.look.wx)return;const a=Family.look,b=Family.mine;Family.look=function(p){return wear(a.call(this,p))};Family.look.wx=1;Family.mine=function(){const k=b.call(this);return k===G.look?wear(k):k}};

// ---- the weather seen through the windows of a room
const WG=['#7fc065','#5aa04a','#c98a3a','#8a7a5a'],WT=['#4a8a4a','#2f6a3a','#a8552a','#5a4640'];
// the land outside, small: sky, a hill, a tree or two. Wide views repeat the trees
const scene=(q,x0,y0,x1,y1)=>{const T=(a,k,g)=>mix(a,g,k),nt=q.ph==='night',du=q.ph==='dusk',grey=nt?['#0d131f','#1d2838']:du?['#5e5068','#96747a']:['#64788e','#9fb0be'];
 const sky=(nt?['#0c1734','#29477a']:du?['#7a4f88','#f0a058']:['#5fa8dc','#b4dcec']).map((a,i)=>T(T(a,q.cl/2*.95,grey[i]),q.du?.8:0,['#a0623a','#cf9058'][i])),dim=a=>nt?mix(a,'#101c38',.7):du?mix(a,'#7a4048',.42):mix(a,'#5a6a80',q.cl>1?.3:.1);
 const gr=dim(q.sn?'#dbe6f4':WG[q.se]),gd=dim(q.sn?'#9fb8dc':mix(WG[q.se],'#20402a',.35)),tr=dim(q.sn?'#473c50':WT[q.se]),hi=dim(mix(WT[q.se],'#fff0a0',.3)),snow=dim('#eef4fc'),H=y1-y0,wide=x1-x0>40,step=wide?23:99,bare=q.se===3||q.sn;
 return(x,y)=>{const u=(y-y0)/Math.max(1,H);let a=mix(sky[0],sky[1],Math.min(1,Math.floor(u*4.6+(x+y&1)*.4)/3));if(q.cl===1&&vnoise(x/5,y/2.2+5)>.6)a=mix(a,'#f2f6fa',nt?.08:.6);if(nt&&!q.cl&&hash2(x,y)>.975)a='#c8d8f0';
  const h=y1-H*(.26+.13*vnoise(x/7,q.v*7+3)),n=Math.floor((x-x0)/step),tx=x0+Math.round(wide?n*step+4+hash2(n,q.v)*14:(x1-x0)*(.22+.16*hash2(q.v,3))),top=y0+H*(.16+.2*hash2(n+3,q.v+1)),d=Math.abs(x-tx);
  if(y>top&&y<h+1){const Y=Math.round(y-top);if(d===0&&(bare||Y>3))a=tr;else if(bare){if(d<5&&(Y===d*-1+6||Y===-d+11&&d<4||Y===-d+3&&d<3))a=tr;else if(q.sn&&d<5&&d>0&&(Y===-d+5||Y===-d+10&&d<4))a=snow}else if(Math.hypot(d,(Y-4.4)*1.05)<4.3)a=x<tx+(Y>4?-2:1)?hi:tr}
  if(y>=h)a=y<h+1.2?gr:vnoise(x/3,y)>.55?gd:gr;return q.fo?mix(a,dim('#b9c4ca'),.45+.3*u):a}};
const paneArt=(b,q)=>{const{w,h}=b,c=Atlas.cx.getImageData(b.x,b.y,w,h),n=Atlas.nx.getImageData(b.x,b.y,w,h),C=c.data,N=n.data,e=q.ph==='day'?64:q.ph==='dusk'?80:30,m=new Uint8Array(w*h);let y0=h,y1=0,x0=w,x1=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;if(C[k+3]>127&&N[k+2]>18){m[y*w+x]=1;y0=Math.min(y0,y);y1=Math.max(y1,y);x0=Math.min(x0,x);x1=Math.max(x1,x)}}
 const out=scene(q,x0,y0,x1,y1),nt=q.ph==='night',sno=nt?'#5c74a0':'#e6eef9',blu=nt?'#33486f':'#86a6d6',ice=nt?'#5f7ca8':'#d6e8f6';
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!m[i]){C[i*4+3]=0;N[i*4+3]=0;continue}let c0=out(x,y);
  if(q.sn){let g=0;while(g<6&&m[(y+g+1)*w+x])g++;const bot=y+g>y0+(y1-y0)*.62,hs=bot?q.sn*.9+vnoise(x/3,9)*1.4-.7:.2;if(bot&&g<hs)c0=g<hs-1?blu:sno;if(!bot&&g===0&&q.sn>1)c0=sno}
  if(q.fr){let ed=9;for(let a=-4;a<5;a++)for(let b=-4;b<5;b++)if(!m[(y+b)*w+x+a])ed=Math.min(ed,Math.hypot(a,b));const corner=Math.abs(x-(x0+x1)/2)/(x1-x0)+Math.abs(y-(y0+y1)/2)/(y1-y0);if(ed<q.fr*1.3&&hash2(x*3+y,x-y*2)*.6+corner*.8>1.02-q.fr*.12)c0=ice}
  if((x+y)%19<2)c0=mix(c0,'#ffffff',nt?.06:.14);const p=hex(c0);C[i*4]=p[0];C[i*4+1]=p[1];C[i*4+2]=p[2];C[i*4+3]=255;N[i*4+2]=e}
 return{c,n,w,h,foot:b.foot||0,sh:0,mask:m}};
const masks=new Map(),glow=(c,e)=>Atlas.get('wx_w'+c+e,()=>{const p=new Sculpt(1,1);p.px(0,0,c,0,{e});return p.bake({line:0})});let glassK='',paneL=null;
const windows=l=>{const wins=l.wins;if(!wins||!wins.length)return;const m=/(day|dusk|night)$/.exec(Homes.slot||'');if(!m)return;const ph=m[1],w=W,land=G.land,sn=w.cover<.01?0:w.cover<.15?1:w.cover<.6?2:3,q={ph,cl:w.cloud<.3?0:w.cloud<.68?1:2,se:w.ys<.9?0:w.ys<2.15?1:w.ys<2.85?2:3,sn,fr:w.temp>-1?0:w.temp>-6?1:2,fo:w.fog>.3?1:0,du:w.dust>.3?1:0,v:(l.hm.seed||0)%5},K=Object.values(q).join('');
 const t=G.time,fl=blink(t-bolt.t)*glare(),wet=ph==='night'?'#5a7298':'#a9bccd',fc=ph==='night'?'#a8bcdc':'#ffffff',e=ph==='night'?.25:.55,V=(mask,mw,mh,ox,oy,z,id,n,sw=mw,off=0)=>{const on=(x,y)=>x>=0&&y>=0&&x<mw&&y<mh&&mask[off+(y|0)*sw+(x|0)],dot=(x,y,c,a)=>{x|=0;y|=0;if(on(x,y))GL.sprite(glow(c,e),ox+x+.5,oy+y+1,{z,sink:0,flat:1,a})};
   if(w.snow>.03)for(let i=0;i<n*w.snow+1;i++){const s=hash2(i,id+3),v=5+s*9,y=(hash2(id,i)*mh+t*v)%mh,x=((hash2(i+9,id)*mw+Math.sin(t*1.1+i)*1.5+t*w.wx*16)%mw+mw)%mw;dot(x,y,fc,1);if(s>.7)dot(x+1,y,fc,1)}
   if(w.rain>.03){for(let i=0;i<n*w.rain+1;i++){const v=90+hash2(i,id)*50,y=(hash2(id,i)*mh*3+t*v)%(mh*1.6),x=(hash2(i,id+Math.floor((hash2(id,i)*mh*3+t*v)/(mh*1.6)))*mw)|0;for(let j=0;j<3;j++)dot(x,y-j,wet,.75)}
    for(let i=0;i<n*.4;i++){const u=(t*.09*(1+hash2(i,id))+hash2(id,i+5))%1,x=hash2(i+3,id)*mw,y=(u*u*.7+.3*u+Math.sin(u*40)*.012)*mh;dot(x,y,'#c4d4e2',.8);dot(x,y-1,wet,.5)}}};
 if(paneL!==l){paneL=l;panes.clear()}
 wins.forEach(([X,L],i)=>{const s=panes.get(X);if(!s||Atlas.all[s.name]!==s||/(day|dusk|night)[01]\d+$/.test(s.name)||!s.name.includes(ph))return;const n='wx_p'+s.name+K;let p=Atlas.all[n];if(!p||!masks.has(n)){const a=paneArt(s,q);masks.set(n,a.mask);if(!p)p=Atlas.get(n,()=>a)}
   GL.sprite(p,X,L-6,{z:L-2.9,sink:0,flat:1,flash:fl*.35});V(masks.get(n),s.w,s.h,Math.round(X-s.w/2),L-6-s.h,L-2.8,i,9);if(fl>.03)GL.light(X,L+14,90,[.7,.82,1.2],fl*.8,0,20);if(w.snow+w.rain>.3||w.cover>.1)GL.light(X,L+10,46,[.6,.75,1],ph==='day'?.16:.05,0,16)});
 if(l.shell&&l.shell.view&&l.shell.view.length>200){ // walls made of glass show it themselves
  const sh=Atlas.all.hshell,S=l.shell,k=Homes.slot+K+Atlas.gen;if(!sh)return;const v=S.view,sw=S.w;if(glassK!==k){glassK=k;const m9=l.wxM=new Uint8Array(S.w*S.h);let x0=9999,y0=9999,x1=0,y1=0;for(let j=0;j<v.length;j+=2){const i=v[j],x=i%sw,y=i/sw|0;m9[i]=1;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}l.wxB=[x0,y0,x1-x0+1,y1-y0+1];const out=scene(q,x0,y0,x1,y1),D=S.c.data,N=S.n.data;for(let j=0;j<v.length;j+=2){const i=v[j],x=i%sw,y=i/sw|0;let c=out(x,y);if(q.sn){let g=0;while(g<5&&m9[i+(g+1)*sw])g++;if(g<q.sn*.8+vnoise(x/4,3)*1.8-.8)c=ph==='night'?'#5c74a0':'#e6eef9'}if(q.fr&&!m9[i-sw*2-2]&&hash2(x,y)>.45)c=ph==='night'?'#5f7ca8':'#d6e8f6';if((x+y)%19<3)c=mix(c,'#ffffff',.08);const p=hex(c);for(let a=0;a<3;a++)D[i*4+a]=p[a];N[i*4+2]=ph==='day'?64:ph==='dusk'?80:30}
    Atlas.cx.putImageData(S.c,sh.x,sh.y);GL.sub(sh.x,sh.y,S.c,S.n)}
  if(l.wxM){const[a,b,c,d]=l.wxB;V(l.wxM,c,d,a,b,-9e5,1,90,S.w,b*S.w+a)};if(fl>.03)for(const[X,L]of wins)GL.light(X,L+14,110,[.7,.82,1.2],fl*.8,0,20)}};
const inside=l=>{const t=lastT<0?0:clamp(G.time-lastT,0,.1),h0=W.hat;step(G.land,t);W.hat=Math.max(0,h0-t*.08);windows(l)};

// ================= 9 what it sounds like. Everything is made here, no recordings. Loops are noise shaped once and then turned up and down
const rs=s=>{let x=s>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296*2-1}};
const lp=(d,f,sr,n=1)=>{const a=1-Math.exp(-2*Math.PI*f/sr);for(let k=0;k<n;k++){let y=0;for(let i=0;i<d.length;i++){y+=(d[i]-y)*a;d[i]=y}}return d},hp=(d,f,sr)=>{const a=1-Math.exp(-2*Math.PI*f/sr);let y=0;for(let i=0;i<d.length;i++){y+=(d[i]-y)*a;d[i]-=y}return d},norm=(d,p)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<d.length;i++)d[i]*=p/m;return d};
// make a loop whose end runs into its start without a seam
const seam=(d,n)=>{const L=d.length-n,o=new Float32Array(L);o.set(d.subarray(0,L));for(let i=0;i<n;i++){const u=i/n;o[i]=d[i]*Math.sqrt(u)+d[L+i]*Math.sqrt(1-u)}return o};
me.synth=(name,sr=44100,v=0)=>{const r=rs(name.length*7919+v*104729+17),N=s=>Math.floor(sr*s),noise=s=>{const d=new Float32Array(N(s));for(let i=0;i<d.length;i++)d[i]=r();return d},cos=(u)=>.5-.5*Math.cos(Math.PI*2*u);
 if(name==='wind'){const L=9,d=lp(noise(L+1),520,sr,2),h=hp(lp(noise(L+1),1500,sr,2),500,sr);for(let i=0;i<d.length;i++){const t=i/sr;const s=.62+.38*Math.sin(t*2*Math.PI/4.5+1)*Math.sin(t*2*Math.PI/9);d[i]=d[i]*s+h[i]*.35*s*s}return norm(seam(hp(d,45,sr),N(1)),.6)}
 if(name==='whistle'){const L=8,d=new Float32Array(N(L+1));let y1=0,y2=0;for(let i=0;i<d.length;i++){const t=i/sr,f=430+130*Math.sin(t*2*Math.PI/8)+60*Math.sin(t*2*Math.PI/2.7),R=.9965,c=2*R*Math.cos(2*Math.PI*f/sr),y=r()*.02+c*y1-R*R*y2;y2=y1;y1=y;d[i]=y*(.5+.5*Math.sin(t*2*Math.PI/4))}return norm(seam(lp(d,1400,sr),N(1)),.5)}
 // rain is a great many small drops, not a hiss: each a tick with its own pitch, over a low soft bed
 if(name==='rain'||name==='leaves'||name==='roof'){const L=6,d=lp(noise(L+1),name==='rain'?3600:2100,sr);hp(d,name==='rain'?700:350,sr);for(let i=0;i<d.length;i++)d[i]*=name==='rain'?.2:.07;const n=(name==='rain'?620:name==='leaves'?260:190)*(L+1);for(let k=0;k<n;k++){const a=(r()*.5+.5)*(d.length-3000)|0,q=Math.pow(r()*.5+.5,3),f=name==='rain'?1400+Math.abs(r())*3800:name==='leaves'?700+Math.abs(r())*1500:260+Math.abs(r())*700,l=name==='roof'?N(.02):N(.004+.005*Math.abs(r()));for(let i=0;i<l*3;i++)d[a+i]+=Math.sin(i*2*Math.PI*f/sr)*Math.exp(-i/l)*Math.min(1,i/14)*q*(name==='rain'?.34:.6)}return norm(seam(lp(d,name==='rain'?6200:3600,sr),N(1)),.55)}
 if(name==='hush'){const d=lp(noise(7),900,sr,2);for(let i=0;i<d.length;i++)d[i]*=.8+.2*Math.sin(i/sr*2*Math.PI/6);return norm(seam(hp(d,140,sr),N(1)),.4)}
 // thunder: near, a tear and then the body of it; far, only the body, rolling round the hills
 if(name==='near'||name==='far'){const near=name==='near',L=near?5.5:8,d=new Float32Array(N(L)),b=lp(noise(L),near?140:85,sr,2),m=lp(noise(L),near?420:190,sr,2);const hits=[];for(let k=0;k<(near?7:9);k++)hits.push([near?k*k*.075+Math.abs(r())*.12:.3+k*.5+Math.abs(r())*.5,(near?1:.75)*Math.pow(.76,k)*(.7+Math.abs(r())*.5),near?.35+k*.16:.8+Math.abs(r())*.7]);for(let i=0;i<d.length;i++){const t=i/sr;let e=0;for(const[a,g,w]of hits)if(t>a)e+=g*Math.min(1,(t-a)/(near?.012:.22))*Math.exp(-(t-a)/w);const f=Math.min(1,(L-t)/1.2);d[i]=(b[i]*11+m[i]*(near?4*Math.exp(-t*.8):2.2))*e*f}norm(d,.8);
  if(near){const c=hp(lp(noise(.7),3400,sr,1),350,sr);for(let i=0;i<c.length;i++){const t=i/sr,g=(Math.exp(-t*9)+.6*Math.exp(-Math.pow((t-.11)/.035,2))+.4*Math.exp(-Math.pow((t-.24)/.05,2)))*Math.min(1,t/.004);d[i]+=c[i]*g*.75}}for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*1.15);return norm(d,.82)}
 if(name==='step'){ // snow gives in small steps: a cluster of tiny breaks, then a dull press
  const L=.24,d=new Float32Array(N(L)),b=hp(lp(noise(L),300,sr,2),110,sr);for(let k=0;k<34;k++){const u=Math.pow(Math.abs(r()),1.3),a=N(.012+u*.13),l=N(.0016+.002*Math.abs(r())),g=(1-u*.7)*(.4+Math.abs(r())*.6);for(let i=0;i<l*4&&a+i<d.length;i++)d[a+i]+=r()*Math.exp(-i/l)*g}lp(hp(d,650,sr),3600,sr);for(let i=0;i<d.length;i++){const t=i/sr;d[i]=d[i]+b[i]*1.8*Math.exp(-Math.pow((t-.06)/.045,2))}return norm(d,.5)}
 if(name==='drip'){const L=.16,d=new Float32Array(N(L)),f0=900+v*170;let p=0;for(let i=0;i<d.length;i++){const t=i/sr;p+=2*Math.PI*f0*(1+t*3.2)/sr;d[i]=Math.sin(p)*Math.exp(-t*42)*Math.min(1,t/.002)}return norm(d,.35)}
 if(name==='slide'){const L=.75,d=lp(noise(L),1500,sr,2);hp(d,160,sr);for(let i=0;i<d.length;i++){const t=i/sr;d[i]*=Math.pow(Math.sin(Math.min(1,t/.42)*Math.PI)*.35+Math.exp(-Math.pow((t-.42)/.06,2)),1)}const b=lp(noise(L),170,sr,2);for(let i=0;i<d.length;i++){const t=i/sr;d[i]+=b[i]*3*(t>.4?Math.exp(-(t-.4)*16)*Math.min(1,(t-.4)/.006):0);d[i]*=Math.min(1,(L-t)/.05)}return norm(d,.5)}
 if(name==='hail'){const L=4,d=new Float32Array(N(L+1));for(let k=0;k<150*(L+1);k++){const a=(r()*.5+.5)*(d.length-4000)|0,f=1100+Math.abs(r())*2300,l=N(.006),g=Math.pow(Math.abs(r()),2);for(let i=0;i<l*4;i++)d[a+i]+=(Math.sin(i*2*Math.PI*f/sr)*.7+r()*.3)*Math.exp(-i/l)*Math.min(1,i/20)*g}return norm(seam(lp(d,4200,sr),N(1)),.5)}
 return new Float32Array(8)};
const B={},LO={},LV={wind:.34,whistle:.07,rain:.36,leaves:.3,roof:.2,hush:.12,hail:.3};let made=0;
// making them takes a second or two of sums, so that happens beside the game, in a worker. Until a sound is there it is simply not heard
let wk;const store=(k,d)=>{const a=Juice.ac,b=a.createBuffer(1,d.length,a.sampleRate);b.getChannelData(0).set(d);B[k]=b},ask=(n,v)=>{const k=n+v,sr=Juice.ac.sampleRate;if(B[k]!==undefined)return;B[k]=null;
 if(wk===undefined)try{wk=new Worker(URL.createObjectURL(new Blob(['const rs='+rs+',lp='+lp+',hp='+hp+',norm='+norm+',seam='+seam+',synth='+me.synth+';onmessage=e=>{const[n,s,v]=e.data;postMessage([n+v,synth(n,s,v)])}'],{type:'text/javascript'})));wk.onmessage=e=>store(...e.data);wk.onerror=e=>{console.warn('weather sounds',e.message);wk=null}}catch(e){wk=null}
 if(wk)wk.postMessage([n,sr,v]);else setTimeout(()=>store(k,me.synth(n,sr,v)),50)};
const buf=(n,v=0)=>{ask(n,v);return B[n+v]};
const bus=()=>typeof Sound!=='undefined'&&Sound.fx||Juice.out;
const loop=(n,v)=>{const a=Juice.ac;let q=LO[n];if(!q){if(v<.004||made||!buf(n))return;made=1;const s=a.createBufferSource(),g=a.createGain();s.buffer=buf(n);s.loop=true;g.gain.value=0;s.connect(g);g.connect(bus());s.start(0,Math.random()*s.buffer.duration);q=LO[n]={g,s}}if(q.v===undefined||Math.abs(q.v-v)>.004){q.v=v;q.g.gain.setTargetAtTime(v,a.currentTime,.7)}};
const snd=(n,x,y,o={})=>{const a=Juice.ac;if(!a||typeof G==='undefined'||!G.me)return;const dx=x===undefined?0:x-G.me.x,d=x===undefined?0:Math.hypot(dx,y-G.me.y);const v=(o.v===undefined?.4:o.v)/(1+d*d/50);if(v<.01||!buf(n,o.i||0))return;const t=a.currentTime+(o.at||0),s=a.createBufferSource(),g=a.createGain();s.buffer=buf(n,o.i||0);s.playbackRate.value=(o.rate||1)*(.93+Math.random()*.14);g.gain.value=v;s.connect(g);let e=g;if(o.lp){const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;e.connect(f);e=f}if(a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=clamp(dx/14,-.8,.8);e.connect(p);e=p}e.connect(bus());s.onended=()=>{s.disconnect();e.disconnect()};s.start(t)};
// three tiles or so to the hundred metres: far lightning is seen well before it is heard
const thunder=near=>{const d=near||0;if(d<16)snd('near',undefined,0,{v:.8/(1+d*.035),at:.05+d*.05,lp:9000/(1+d*.22)});else snd('far',undefined,0,{v:.62/(1+d*.012),at:.6+d*.075,rate:1-Math.min(.18,d*.003),lp:900})};
const stepSnow=(x,y)=>{const l=G.land,m=G.me;if(!Juice.ac||W.cover<.01||x!==undefined&&x!==null)return false;const d=has()?Season.depth(l,m.x,m.y):W.cover;if(d<.03)return false;snd('step',undefined,0,{v:.24+.2*Math.min(1,d*2),rate:1.08-.25*Math.min(1,d)});return d>.08&&!!B.step0};
let hT=-9;const hear=l=>{const a=Juice.ac;if(!a||a.state!=='running')return;const t=a.currentTime;if(t-hT<.18&&t>hT)return;hT=t;made=0;if(!me.warmed&&live){me.warmed=1;for(const n of['wind','step','near','far','slide','rain','leaves'])ask(n,0);for(let i=0;i<5;i++)ask('drip',i)}const o=live?1:out()?0:G.deep&&G.deep.kind==='home'?.32:0,ro=G.deep&&G.deep.kind==='home'?1:0;if(!o&&!Object.keys(LO).length)return;const lush=G.land?clamp((G.land.part||0)*2):0,gs=W.gust,real_=typeof Sound!=='undefined'&&Sound.buf&&G.land&&G.land.rain?.55:1;
 loop('wind',LV.wind*o*clamp(W.wind*.85+gs*.35-.08,0,1.2));loop('whistle',LV.whistle*o*clamp((gs-.55)*2)*(W.temp<4||W.dust>.2?1:.4));loop('rain',LV.rain*o*W.rain*real_*(ro?.3:1));loop('leaves',LV.leaves*o*W.rain*lush);loop('roof',LV.roof*W.rain*(ro?1.6*o:nearRoof(l)*o));loop('hush',LV.hush*o*W.snow*(1-W.wind*.6));loop('hail',LV.hail*o*W.hail);
 if(o&&W.drip>.1&&W.rain<.05&&Math.random()<W.drip*.22)snd('drip',G.me.x+(Math.random()-.5)*12,G.me.y+(Math.random()-.5)*8,{v:.16,i:Math.random()*5|0});if(o&&W.thaw>.25&&W.cap>.05&&Math.random()<.14)snd('drip',G.me.x+(Math.random()-.5)*9,G.me.y,{v:.13,i:Math.random()*5|0})};
const nearRoof=l=>{let d=99;const m=G.me;if(!G.land)return 0;if(G.land.pod)d=Math.hypot(m.x-G.land.pod[0],m.y-G.land.pod[1]);for(const h of G.homes||[])if(h.land===G.land.n)d=Math.min(d,Math.hypot(m.x-h.x,m.y-h.y));return clamp(1.3-d/6)};
me.loops=()=>Object.keys(B).filter(k=>B[k]).length+" made, playing "+Object.keys(LO).map(k=>k+" "+LO[k].v.toFixed(2));me.phase=phase;me.cls=cls;me.litOf=litOf;me.dbg=()=>({F,ring,P,W,hTex});me.capMap=capMap;me.twigs=twigs;return me})();
