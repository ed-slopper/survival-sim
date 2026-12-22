'use strict';
// ---------- floors that answer your feet. Carpets are made of single fibres that part, lie down and stand up again; hard floors keep dust, dip, ripple.
// 1 which pixel is what (a mask, painted by the same code that paints the floor), 2 stamps that remember when and which way a foot went, 3 the drawing
const Carpet=(()=>{
const TW=2048,TH_=1024,CK=256,GX=TW/CK,GY=TH_/CK; // both maps wrap round, so one card texture serves any size of place
const K={cosmos:1,carpet:1,neon:1,plush:2,tile:8,slab:8,mosaic:8,pave:8,check:8,panel:8,iron:13,parquet:10,boards:10,terrazzo:11};
// 1 deep pile, 2 plush, 3 rug, 4 fur, 5 plaited, 6 mat, 7 fringe, 8 dusty, 9 wet, 10 boards, 11 loose grit, 12 light pad, 13 clean, 15 other floor
const flat=c=>[c,c,c,c,c],GRN=flat('#00ff00'),BLU=flat('#0000ff'),RED=flat('#ff0000');
const idOf=(a,b)=>1+(hash2(a,b)*250|0);
const ID={parquet(x,y){const a=Math.floor((x+y)/11),b=Math.floor((x-y)/11),d=(a+b)&1,u=d?x+y:x-y,w=d?x-y:x+y;return idOf(Math.floor(u/33)*2+d,Math.floor(w/11))},
 boards(x,y){const r=Math.floor(y/7);return idOf(Math.floor((x+hash2(r,4)*60)/62),r)}};
const S={cur:null,sh:null,rugs:[],slot:[],sig:'',home:null,clear:true,ev:[],feet:[],walk:new WeakMap(),stamps:[],last:0,on:true};
// ---- 1 the mask. A second, cheap run of the place's own painter: the floor only writes down its kind, mud and walls write that they are not carpet
function shadow(s){const pp=s.pp;if(!pp)return null;const wet=/^(baths|pool)$/.test(s.v&&s.v.th),sh=Object.create(s);sh.ch=[];sh.job=null;sh.rock=null;sh.T={...s.T,mud:RED,w:[BLU,BLU,BLU]};
 sh.pp={...pp,RS:pp.RS.map(R=>{const n=R.fl&&R.fl.name,k=n==='tile'&&wet?9:K[n]||13,id=ID[n];return{...R,wl:(x,y,o)=>{o.m=BLU;o.l=2},fl:id?(x,y,o)=>{o.m=GRN;o.l=2;o.e=k/255;o.nx=id(x,y)/127.5-1}:(x,y,o)=>{o.m=GRN;o.l=2;o.e=k/255;o.nx=-1}}})};
 sh.of=pp;sh.mask=[];return sh}
function convert(s,sh,id){const g=sh.ch[id],c=g.c.data,n=g.n.data,o=new Uint8Array(CK*CK*2);const cw=sh.pp.cw,X=id%cw*CK,Y=(id/cw|0)*CK,MS=sh.pp.RS.map(R=>R.mos).filter(q=>q&&q[0]+q[2]>=X&&q[0]-q[2]<X+CK&&q[1]+q[2]>=Y&&q[1]-q[2]<Y+CK);let any=0;for(let i=0,j=0;i<CK*CK*4;i+=4,j+=2){if(!c[i+3])continue;const r=c[i],gr=c[i+1],b=c[i+2];let k=0;if(gr&&!r&&!b){k=n[i+2];o[j+1]=n[i]}else if(r&&!gr&&!b)k=15;else if(r||gr){if(n[i+2])k=n[i+2]<3&&r<b*1.6?2:15;else if(MS.length){const x=X+(j>>1)%CK,y=Y+((j>>1)/CK|0);if(MS.some(q=>Math.hypot(x-q[0],(y-q[1])*1.18)<=q[2]))k=8}}if(k){o[j]=k;any=1}}
 for(const R of s.rooms)if(R.dance){const[a,b,w,h]=R.dance;for(let y=Math.max(Y,b*TS);y<Math.min(Y+CK,(b+h)*TS);y++)for(let x=Math.max(X,a*TS);x<Math.min(X+CK,(a+w)*TS);x++){const j=((y-Y)*CK+x-X)*2;o[j]=12;o[j+1]=1+((x>>4)%6)+((y>>4)%6)*8;any=1}}
 delete g.c;delete g.n;return any?o:0}
function maskVault(s,e){if(!s.pp||typeof Vaults==='undefined')return;if(!S.sh||S.sh.of!==s.pp)S.sh=shadow(s);const sh=S.sh,P=sh.pp,a0=Math.max(0,e.cam[0]>>8),a1=Math.min(P.cw-1,(e.cam[0]+e.w)>>8),b0=Math.max(0,e.cam[1]>>8),b1=Math.min(P.ch-1,(e.cam[1]+e.h)>>8);
 let miss=0;for(let y=b0;y<=b1;y++)for(let x=a0;x<=a1;x++)if(!sh.ch[y*P.cw+x])miss=1;
 const m=G.me;Vaults._.paint(sh,miss?(S.fresh?1e3:14):2.4,clamp(m.x,e.cam[0]/TS,(e.cam[0]+e.w)/TS),clamp(m.y,e.cam[1]/TS,(e.cam[1]+e.h)/TS),(e.w/TS)/2+8,(e.h/TS)/2+6);
 for(const id in sh.ch)if(sh.mask[id]===undefined)sh.mask[id]=sh.ch[id]===sh.rock||!sh.ch[id].c?0:convert(s,sh,+id);
 S.fresh=0;let any=0;for(let y=b0;y<=b1;y++)for(let x=a0;x<=a1;x++){const id=y*P.cw+x,q=(y%GY)*GX+x%GX,mk=sh.mask[id],key=mk?id:-1;if(mk)any=1;if(S.slot[q]===key)continue;S.slot[q]=key;up(x%GX*CK,y%GY*CK,CK,CK,mk||ZERO)}return any}
const ZERO=new Uint8Array(CK*CK*2);
const PLK={gourd:[1,1,0,0],shroom:[2,3,2,0],spire:[0,0,1,0],boat:[1,1,1,1],bus:[0,1,0,2],stone:[0,1,3,2],tree:[2,2,2,2],wizard:[3,0,1,0]};
function maskHome(s){const list=S.rugs.sort((a,b)=>a[3]-b[3]),sig=(s.hm.id||0)+'|'+s.hm.seed+'|'+list.map(q=>q[0].name+','+q[1]+','+q[2]).join(';');if(S.sig===sig&&S.home)return 1;S.sig=sig;
 const W=s.W*TS,H=s.H*TS,o=new Uint8Array(W*H*2),pk=(PLK[s.hm.kind]||[])[s.vi]||0,sd=s.hm.seed%50,ins=s.pl.ins;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(ins(x+.5,y+.5)){const j=(y*W+x)*2;o[j]=pk?10:13;if(pk===1){const r=Math.floor(y/6),n=(x+(hash2(r,sd)*40|0))/40|0;o[j+1]=idOf(n,r)}else if(pk===2){const r=Math.floor(x/6),n=(y+(hash2(r,sd)*40|0))/40|0;o[j+1]=idOf(r,n)}else if(pk===3){const u=(((x+y)/4|0)%2);o[j+1]=idOf(u?Math.floor((x-y+400)/8):Math.floor((x+y)/8),u+((x>>4)+(y>>4)*3)*2)}}
 for(const[q,X,Y]of list){const n=q.name||'';if(/papers/.test(n))continue;const k=/hide/.test(n)?4:/round/.test(n)?5:/mat/.test(n)?6:3,d=Atlas.cx.getImageData(q.x,q.y,q.w,q.h).data,x0=Math.floor(X-q.w/2),y0=Y+(q.foot||0)-q.h,fr=/^hfrug/.test(n);
  const put=(x,y,a,b)=>{x+=x0;y+=y0;if(x<0||y<0||x>=W||y>=H)return;const j=(y*W+x)*2;if(!o[j])return;o[j]=a;o[j+1]=b};
  for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++)if(d[(y*q.w+x)*4+3]>120&&!(fr&&(x<2||x>=q.w-2)))put(x,y,k,1);
  if(fr)for(let y=2;y<q.h-2;y++)for(let i=0;i<5;i++){put(1-i,y,7,1+i);put(q.w-2+i,y,7,9+i)}}
 S.home={o,W,H};S.slot.length=0;up(0,0,W,H,o);return 1}
const kindAt=(x,y)=>{x|=0;y|=0;if(S.home){const h=S.home;if(x<0||y<0||x>=h.W||y>=h.H)return[0,0];const j=(y*h.W+x)*2;return[h.o[j],h.o[j+1]]}const sh=S.sh;if(!sh||x<0||y<0)return[0,0];const mk=sh.mask[(y>>8)*sh.pp.cw+(x>>8)];if(!mk)return[0,0];const j=((y&255)*CK+(x&255))*2;return[mk[j],mk[j+1]]};
// ---- 2 stamps
const clock=t=>Math.floor(t*30)%65536;
// everybody who walks
function walkers(l){const o=[[G.me,1]];if(l.fol&&l.fol.x!==undefined)o.push([l.fol,1]);if(typeof Family!=='undefined'&&Family.where===l)for(const a of Family.near||[])if(!a.in&&a.pose!=='bed')o.push([a,1]);if(typeof Foes!=='undefined')for(const f of Foes.list)if(!f.dead&&!(f.z>.2))o.push([f,.9]);return o}
function step(l,t,dt){const fresh=S.stamps;for(const[a,k]of walkers(l)){const X=a.x*TS,Y=a.y*TS-1;let w=S.walk.get(a);if(!w||Math.hypot(w.x-X,w.y-Y)>40){w={x:X,y:Y,d:0,side:1,dx:0,dy:1,still:9};S.walk.set(a,w)}const vx=X-w.x,vy=Y-w.y,ds=Math.hypot(vx,vy);
  if(ds>.12){const q=Math.min(1,dt*14);w.dx+=(vx/ds-w.dx)*q;w.dy+=(vy/ds-w.dy)*q;w.still=0;w.d+=ds;w.x=X;w.y=Y;fresh.push([0,X,Y,7.5*k,w.dx,w.dy,.95]);
   if(w.d>(a===G.me?13:14)){w.d=0;w.side=-w.side;foot(X,Y,w,w.side,k,t,a)}}
  else{w.still+=dt;if(w.still>.09&&w.still<9){w.still=9;w.d=9;for(const q of[-1,1])foot(X,Y,w,q,k,t,a,1)}
   if(!w.kt||t-w.kt>.8||t<w.kt){w.kt=t;fresh.push([0,X,Y,5.4*k,0,0,.7])}}
  // the board or pad you stand on stays down
  for(const f of S.feet)if(f.a===a&&Math.hypot(f.x-X,f.y-Y)<7)f.t=t}
 S.feet=S.feet.filter(f=>t-f.t<.8&&t>=f.t).slice(-8);S.ev=S.ev.filter(q=>t-q[2]<2.2&&t>=q[2]).slice(-12)}
function foot(X,Y,w,q,k,t,a,quiet){const n=Math.hypot(w.dx,w.dy)||1,dx=w.dx/n,dy=w.dy/n,x=Math.round(X-dy*2.6*q*k+dx*1.5),y=Math.round(Y+dx*1.9*q*k+dy);S.stamps.push([1,x,y,3.3*k,dx,dy,1]);const[kd,id]=kindAt(x,y);S.feet.push({x,y,id,k:kd,t,a});
 if(kd===9)S.ev.push([x,y,t,quiet?.5:1]);if(quiet||GL.q===0)return;
 if(kd===8||kd===11||kd===10&&!S.home){const c=['#b8ab98','#9d9284','#cfc4b0'];for(let i=0;i<(kd===8?4:2);i++)Juice.bit({x:x/TS+(rnd()-.5)*.35,y:y/TS+(rnd()-.5)*.15,z:.04,vx:-dx*(.2+rnd()*.5)+(rnd()-.5)*.8,vy:-dy*.3+(rnd()-.5)*.3,vz:.35+rnd()*.5,g:.9,c:c[i%3],w:1,l:.6+rnd()*.7})}
 else if((kd===1||kd===2||kd===4)&&rnd()<.6)Juice.bit({x:x/TS+(rnd()-.5)*.4,y:y/TS,z:.1,vx:(rnd()-.5)*.5,vy:0,vz:.5+rnd()*.4,g:.5,c:'#d8cbb8',w:1,l:1+rnd()*.8})}
// ---- 3 the card
let gl=null;const P={},T={},F={};
const up=(x,y,w,h,d)=>{gl.bindTexture(gl.TEXTURE_2D,T.k);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,h,gl.RG,gl.UNSIGNED_BYTE,d)};
const mkT=(int,fmt)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,int,TW,TH_,0,fmt,gl.UNSIGNED_BYTE,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.REPEAT);return t};
const mkF=t=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f};
const STV=`uniform vec4 box;void main(){vec2 q=vec2[6](vec2(0,0),vec2(1,0),vec2(0,1),vec2(0,1),vec2(1,0),vec2(1,1))[gl_VertexID];vec2 p=mix(box.xy,box.zw,q);gl_Position=vec4(p/vec2(${TW}.,${TH_}.)*2.-1.,0,1);}`;
// a stamp keeps: which way (r), how hard (g), when (b,a). Nothing has to be faded: age is worked out when it is read
const STF=`uniform vec2 C,D;uniform float R,k,mode,now;out vec4 o;
void main(){vec2 q=floor(gl_FragCoord.xy)-C;q.y*=1.3;float g=0.;vec2 a=vec2(0);
 if(mode<.5){float l=length(q)/R;if(l>1.-.4*h21(floor(gl_FragCoord.xy)+3.))discard;vec2 ou=q/max(.6,length(q));float m=length(D);if(m>.3){vec2 f=D/m,s=vec2(-f.y,f.x);a=f*1.15+s*dot(ou,s)*1.1;}else a=ou;g=k*(l<.72?1.:.72);}
 else{vec2 f=normalize(D*vec2(1.,1.3)),s=vec2(-f.y,f.x);float u=dot(q,f),v=dot(q,s);float w=u>0.?1.75:u<-1.6?1.45:1.15;vec2 e=vec2(u/R,v/(w*R/3.3));float l=max(abs(e.x)*.94,length(e*vec2(.86,1.)));
  if(l<=1.02){g=1.;a=f;}else if(l<1.62){g=.45;a=normalize(q);}else discard;}
 float an=atan(a.y,a.x)/6.2831853;o=vec4(fract(an+1.),g,floor(now/256.)/255.,mod(now,256.)/255.);}`;
const MAIN=`precision highp sampler2D;
uniform sampler2D cT,nT,kT,bT,fT;uniform vec2 cam;uniform ivec2 res;uniform float time,now;uniform int q;uniform vec4 me,ev[12],ft[8];uniform vec2 ftk[8];
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
const ivec2 WR=ivec2(${TW-1},${TH_-1});
ivec2 cm;
vec2 kd(ivec2 p){return floor(texelFetch(kT,p&WR,0).rg*255.+.5);}
ivec2 sc(ivec2 p){ivec2 u=clamp(p-cm,ivec2(0),res-1);return ivec2(u.x,res.y-1-u.y);}
vec4 col(ivec2 p){return texelFetch(cT,sc(p),0);}
vec4 nrm(ivec2 p){return texelFetch(nT,sc(p),0);}
bool pile(float k){return k>.5&&k<6.5;}
// what a stamp still says: direction, strength, age in seconds
vec4 rd(sampler2D t,ivec2 p){vec4 s=texelFetch(t,p&WR,0);if(s.g<.01)return vec4(0,0,0,999);float a=mod(now-floor(s.b*255.+.5)*256.-floor(s.a*255.+.5),65536.)/30.;float g=s.r*6.2831853;return vec4(cos(g),sin(g),s.g,a);}
// how the pile lies here. xy = lean, z = pressed by a sole
vec3 lie(ivec2 p,float h){vec2 w=vec2(p);vec2 L=vec2(vn(w/43.)-.5,vn(w/37.+20.)-.5)*.75;
 vec4 b=rd(bT,p);if(b.w<12.){float a=b.w/(3.6+5.*h);float k=b.z*(1.-smoothstep(.12,1.,a));k+=b.z*sin(b.w*15.+h*2.)*exp(-b.w*3.2)*.3;L=mix(L,b.xy*.95,clamp(k,-.4,1.));}
 float pr=0.;vec4 f=rd(fT,p);if(f.w<16.){float a=f.w/(6.+8.*h);float k=1.-smoothstep(.25,1.,a);if(f.z>.7){pr=k;L=mix(L,f.xy,k);}else L=mix(L,f.xy*.95,k*.8);}
 // fibres shiver a little round the shoe while it moves
 vec2 d=(w-me.xy)*vec2(1.,1.3);float r=length(d);if(r<22.&&me.z>.01)L+=d/max(r,1.)*sin(r*.9-time*17.)*(1.-r/22.)*.45*me.z;
 return vec3(L,pr);}
void main(){
 cm=ivec2(cam);ivec2 p=ivec2(int(gl_FragCoord.x),res.y-1-int(gl_FragCoord.y))+cm;vec2 w=vec2(p);
 vec2 K=kd(p);float k=K.x;if(k<.5)discard;
 bool by=false;float ka=k;if(!pile(k)){for(int i=1;i<5;i++){float z=kd(p+ivec2(0,i)).x;if(pile(z)){by=true;ka=z;break;}}}
 vec4 c=col(p),n=nrm(p);
 if(pile(k)||by){
  float H=ka<1.5?4.2:ka<2.5?3.6:ka<3.5?3.2:ka<4.5?5.4:2.2,dens=.44;
  float th=h21(floor(w/vec2(2.,3.))+9.);vec3 L=lie(p,th);float lean=min(.98,length(L.xy)),tall=H*mix(1.,.5,L.z);
  L.x+=(h21(w+5.)-.5)*.2*(1.-L.z);
  // velvet: the pile looks pale when it lies away from you, deep when it lies toward you
  float lay=smoothstep(.3,.9,lean),dc=1.-smoothstep(.12,.36,max(c.r,max(c.g,c.b))),nap=1.+lay*mix(.3,.62,dc)-(L.y*.34+L.x*.09)*smoothstep(.04,.5,lean);
  if(q<1){if(!pile(k)){o0=c;o1=n;return;}float a=h21(w);c.rgb*=nap*(a>.6?1.1:a<.25?.84:.98)*(1.-L.z*.35);c.rgb+=mix(c.rgb*.9,vec3(.5,.4,.7),dc)*max(0.,nap-1.)*(1.-L.z)*(.6+.6*a);o0=vec4(c.rgb,1);o1=vec4(n.xy+L.xy*.1,n.b,0);return;}
  vec2 v=vec2(L.x*tall*1.05,L.y*tall*.8-tall*sqrt(max(.05,1.-lean*lean))*.92);
  float hit=-1.;ivec2 r=p;float hh=0.;
  for(int i=0;i<6;i++){float s=1.-float(i)*.18;ivec2 z=p-ivec2(round(v*s));if(z==p&&i<5)continue;float h=h21(vec2(z)+31.);if(h>dens)continue;float len=.5+h/dens*.5;if(s>len+.06)continue;if(!pile(kd(z).x))continue;hit=min(1.,s/len);r=h21(vec2(z)+71.)<.13?z:p-ivec2(round(v*clamp(s,.5,.7)));if(!pile(kd(r).x))r=z;hh=h/dens;break;}
  if(hit>=0.||pile(k)){
   if(hit<0.){r=p-ivec2(round(v*.6));if(!pile(kd(r).x))r=p;}vec4 a=col(r),na=nrm(r);float sh;
   if(hit<0.)sh=.76+.12*h21(w+77.);else{sh=mix(.72,1.1,hit)+(hh-.5)*.12;if(hit>.8&&h21(vec2(r)+3.)>.7)sh+=.17;}
   sh*=nap;
   // the sole's edge: shade under the far lip, a pale roll of pile at the near one
   vec4 f=rd(fT,p-ivec2(0,1));
   if(L.z>.3){sh*=.7;if(f.z<.7)sh*=.7;}else if(f.z>.7&&f.w<7.)sh*=1.16;
   float dk=1.-smoothstep(.12,.36,max(a.r,max(a.g,a.b))),sheen=max(0.,nap-1.)*(.45+.55*max(hit,0.))*(L.z>.3?.08:1.);vec3 cc=a.rgb*sh+mix(a.rgb*1.05+.03,vec3(.62,.5,.86),dk)*sheen*(.75+.5*hh)+vec3(.075,.06,.13)*dk*max(0.,hit-.45)*nap*nap*(L.z>.3?.3:1.);cc=mix(cc,cc*vec3(.93,.92,1.06),clamp(.9-sh,0.,.4));
   o0=vec4(cc,1);o1=vec4(clamp(na.xy+vec2(L.x*.2+(hh-.5)*.16*step(0.,hit),L.y*.2-(hit>.75?.12:0.)),.02,.98),na.b*mix(.55,1.05,max(hit,0.)),0);return;}
 }
 // the cut edge of a rug: its thickness, then its shadow on the floor
 float s1=kd(p-ivec2(0,1)).x,s2=kd(p-ivec2(0,2)).x;
 if(k>7.5||k<6.5){if(pile(s1)&&s1>2.5){o0=vec4(col(p-ivec2(0,1)).rgb*(mod(w.x,2.)<1.?.5:.42),1);o1=vec4(.5,.75,0,0);return;}
  if(pile(s2)&&s2>2.5)c.rgb*=.62;else if(pile(kd(p-ivec2(1,1)).x))c.rgb*=.74;}
 if(k>6.5&&k<7.5){ // fringe: loose threads that a foot sweeps about
  bool rt=K.y>8.5;float d=rt?K.y-8.:K.y;int away=rt?1:-1;vec3 L=lie(p,h21(vec2(3.,w.y)));float off=(L.y*1.2+(h21(vec2(floor(w.y/2.),1.))-.5)*1.1)*d*.55;float y=w.y-round(off);float len=3.+floor(h21(vec2(floor(y/2.),7.))*2.6)+L.x*float(away);
  vec3 fl=col(p+ivec2(away*5,0)).rgb;if(mod(y,2.)<1.&&d<=len){o0=vec4(vec3(.89,.81,.65)*(d>=len-1.?1.04:.86)*mix(.75,1.,step(1.5,d)),1);o1=vec4(.5,.4,0,0);}else{bool sh=mod(y-1.,2.)<1.&&d<=len;o0=vec4(fl*(sh?.7:.9),1);o1=vec4(n.xy,0,0);}return;}
 if(k>12.5){o0=c;o1=n;return;}
 vec4 f=rd(fT,p),b=rd(bT,p);
 if(k<8.5||k>10.5&&k<11.5){ // dust. A shoe takes it away and pushes up a small rim
  float g=h21(w+13.),lf=60.+60.*g,du=smoothstep(.26,.66,fbm(w/41.+3.))*.26+.13;du*=.72+.5*vn(w/2.3);if(k>9.)du*=.6;bool pr=false;
  if(f.z>.01&&f.w<lf){if(f.z>.7){pr=true;du=0.;}else du=min(.6,du+.24*step(.35,g));}else if(b.z>.01&&b.w<lf*.5)du*=.5+.3*g;
  c.rgb=mix(c.rgb,vec3(.74,.68,.60)*(.45+.62*dot(c.rgb,vec3(.4))),du);if(pr){c.rgb*=.8;if(rd(fT,p-ivec2(0,1)).z<.7)c.rgb*=.86;}}
 else if(k<9.5){ // thin water lying on the tiles
  float pu=fbm(w/vec2(47.,33.)+11.)+(vn(w/5.)-.5)*.03;float lv=pu-.468;
  if(lv>0.){vec2 sl=vec2(0);for(int i=0;i<12;i++){float a=time-ev[i].z;if(ev[i].w<.01||a<0.||a>2.2)continue;vec2 d=(w-ev[i].xy)*vec2(1.,1.4);float r=length(d),R=a*24.+1.;float x=r-R;if(abs(x)<9.)sl+=d/max(r,1.)*cos(x*.95)*exp(-abs(x)*.28)*exp(-a*1.25)*1.35*ev[i].w*min(1.,(R+6.)/14.);}
   sl+=(vec2(vn(w/7.+time*.35),vn(w/6.-time*.3))-.5)*.22;
   vec4 u=col(p+ivec2(round(sl*2.6)));c.rgb=u.rgb*mix(.72,.5,smoothstep(0.,.09,lv))*vec3(.86,1.,1.1);
   float hi=-sl.y*.9-sl.x*.35;if(hi>.22)c.rgb+=vec3(.2,.28,.3)*(hi>.42?1.5:.7);if(hi<-.24)c.rgb*=.7;
   if(lv<.008)c.rgb=u.rgb*1.16;
   n.xy=clamp(.5+sl*.55,.05,.95);o0=vec4(c.rgb,1);o1=vec4(n.xy,n.b,.25);return;}
  if(f.z>.7&&f.w<14.+10.*h21(w+13.))c.rgb*=vec3(.74,.8,.84);}
 else if(k<10.5||k>11.5){ // a board goes down one pixel under a foot, a light pad too
  bool pad=k>11.5;vec2 u=kd(p-ivec2(0,1));
  for(int i=0;i<8;i++){if(ftk[i].y<.5||ftk[i].x!=k)continue;float a=ft[i].w;vec2 d=w-ft[i].xy;if(abs(d.x)>44.||abs(d.y)>(pad?44.:30.))continue;
   if(ft[i].z==K.y&&(!pad||max(abs(d.x),abs(d.y))<17.)){if(a<.26||a>.34&&a<.4){if(u==K){c=col(p-ivec2(0,1));n=nrm(p-ivec2(0,1));c.rgb*=pad?.9:.93;if(pad)n.b*=.8;}else{c.rgb*=.4;n.b*=.2;}break;}}
   else if(pad&&a<.8){float x=length(d*vec2(1.,1.2))-a*70.-8.;if(abs(x)<7.){c.rgb*=1.+.22*(1.-a);n.b=min(1.,n.b+.1*(1.-a));}}
   else if(!pad&&a<.26&&u.y==ft[i].z&&u.x==k)c.rgb*=1.2;}}
 if(k>10.5&&k<11.5){ // grit that rolls out from under a shoe
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 ce=floor(w/7.)+vec2(i,j);float h=h21(ce+57.);if(h<.62)continue;vec2 g=ce*7.+floor(vec2(h21(ce+1.),h21(ce+2.))*7.);vec4 z=rd(bT,ivec2(g));if(z.z>.01&&z.w<90.){g+=round(z.xy*(3.+4.*h21(ce+8.))*min(1.,z.w*7.));if(z.w<.22)g.y-=round(sin(z.w/.22*3.14)*2.);}
   if(w==g){c.rgb=h>.8?vec3(.86,.8,.7):vec3(.36,.29,.3);n.xy=vec2(.45,.3);}else if(w==g+vec2(1.,1.)||w==g+vec2(0,1.))c.rgb*=.74;}}
 o0=vec4(c.rgb,1);o1=vec4(n.xyz,0);}`;
function init(g,e){gl=g;P.st=e.prog(e.HEAD+STV,e.HEAD+e.NOISE+STF);P.main=e.prog(e.FSV,e.HEAD+e.NOISE+MAIN);T.k=mkT(gl.RG8,gl.RG);T.b=mkT(gl.RGBA8,gl.RGBA);T.f=mkT(gl.RGBA8,gl.RGBA);F.b=mkF(T.b);F.f=mkF(T.f)}
function stampAll(e,t){const p=P.st;gl.useProgram(p.p);gl.bindVertexArray(e.empty);gl.viewport(0,0,TW,TH_);gl.disable(gl.BLEND);if(S.clear){S.clear=false;gl.clearColor(0,0,0,0);for(const f of[F.b,F.f]){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.clear(gl.COLOR_BUFFER_BIT)}}
 gl.uniform1f(p.u.now,clock(t));for(const[m,X,Y,R,dx,dy,k]of S.stamps.slice(-48)){gl.bindFramebuffer(gl.FRAMEBUFFER,m?F.f:F.b);const q=Math.ceil(m?R*1.7+2:R+1),x=((Math.round(X)%TW)+TW)%TW,y=((Math.round(Y)%TH_)+TH_)%TH_;gl.uniform1f(p.u.mode,m);gl.uniform1f(p.u.R,R);gl.uniform1f(p.u.k,k);gl.uniform2f(p.u.D,dx,m&&!dx&&!dy?1:dy);
  const xs=x<q?[0,TW]:x>TW-q-1?[0,-TW]:[0],ys=y<q?[0,TH_]:y>TH_-q-1?[0,-TH_]:[0];for(const ox of xs)for(const oy of ys){gl.uniform2f(p.u.C,x+ox,y+oy);gl.uniform4f(p.u.box,x+ox-q,y+oy-q,x+ox+q+1,y+oy+q+1);gl.drawArrays(gl.TRIANGLES,0,6)}}
 S.stamps.length=0}
function draw(g,e){const l=L(),t=e.time;if(!S.on||!l||!(l.kind==='vault'||l.hm)){S.rugs.length=0;S.stamps.length=0;S.cur=null;return}const back=g.getParameter(g.FRAMEBUFFER_BINDING);if(gl!==g)init(g,e);
 if(S.cur!==l){S.cur=l;S.fresh=1;S.clear=true;S.sh=null;S.home=null;S.sig='';S.slot.length=0;S.ev=[];S.feet=[];S.stamps.length=0;S.wipe=t}if(t<S.last||t-S.wipe>1800){S.clear=true;S.wipe=t}
 const dt=clamp(t-S.last,0,.1);S.last=t;const any=l.hm?maskHome(l):maskVault(l,e);S.rugs.length=0;if(any){
 step(l,t,dt);if(l.kind==='vault'&&/^(baths|pool)$/.test(l.v.th)&&rnd()<dt*1.5)S.ev.push([Math.round(e.cam[0]+rnd()*e.w),Math.round(e.cam[1]+rnd()*e.h),t,.6]);
 stampAll(e,t)}else S.stamps.length=0;
 gl.bindFramebuffer(gl.FRAMEBUFFER,back);gl.viewport(0,0,e.w,e.h);if(!any)return;const cp=e.grab();gl.bindFramebuffer(gl.FRAMEBUFFER,back);
 const p=P.main,u=p.u;gl.useProgram(p.p);gl.bindVertexArray(e.empty);e.bind(u.cT,cp.c,0);e.bind(u.nT,cp.n,1);e.bind(u.kT,T.k,2);e.bind(u.bT,T.b,3);e.bind(u.fT,T.f,4);gl.uniform2f(u.cam,e.cam[0],e.cam[1]);gl.uniform2i(u.res,e.w,e.h);gl.uniform1f(u.time,t);gl.uniform1f(u.now,clock(t));gl.uniform1i(u.q,e.q===undefined?2:e.q);
 const m=G.me,w=S.walk.get(m);S.mv=(S.mv||0)+((m.mv?1:0)-(S.mv||0))*Math.min(1,dt*8);gl.uniform4f(u.me,m.x*TS+(w?w.dx*3:0),m.y*TS-1,S.mv,0);
 const E=new Float32Array(48),A=new Float32Array(32),B=new Float32Array(16);S.ev.slice(-12).forEach((q,i)=>E.set(q,i*4));S.feet.slice(-8).forEach((f,i)=>{A.set([f.x,f.y,f.id,t-f.t],i*4);B.set([f.k,1],i*2)});gl.uniform4fv(u.ev,E);gl.uniform4fv(u.ft,A);gl.uniform2fv(u.ftk,B);
 gl.drawArrays(gl.TRIANGLES,0,3)}
// ---- joining in without touching anybody's file: rugs are seen as they go by, other people's touches become stamps
{const sp=GL.sprite;GL.sprite=function(s,X,Y,o){if(o&&o.z>-9.1e4&&o.z<-8.8e4&&s&&s.name&&S.rugs.length<40)S.rugs.push([s,Math.round(X),Math.round(Y),o.z]);return sp.call(this,s,X,Y,o)};
 const to=GL.touch;if(to)GL.touch=function(X,Y,r=5,k=1,dx=0,dy=0){if(S.cur&&S.stamps.length<60&&!(G.me&&Math.hypot(G.me.x*TS-X,G.me.y*TS-Y)<6))S.stamps.push([0,X,Y,Math.min(24,r),dx,dy,k*.9]);return to.apply(this,arguments)};
 if(GL.hook)GL.hook.ground.push(draw)}
return{draw,kindAt,S,K,
 // press a print into the floor by hand: world pixels, size in px, direction
 print:(X,Y,r=3.3,dx=0,dy=1)=>S.stamps.push([1,X,Y,r,dx,dy,1]),ripple:(X,Y,k=1)=>S.ev.push([X,Y,G.time,k])}})();
