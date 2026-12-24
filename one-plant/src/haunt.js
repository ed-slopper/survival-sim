'use strict';
// ---------- what haunts the buried places. A dust so fine that it takes any shape, and somewhere near, small and solid, the bead that holds it together.
// Five rules, for every kind: the dust streams out of its bead; the bead takes the warmth out of the air; it only repeats what it once recorded, also the room as it was;
// light goes through it wrongly; it cannot stand near living plants. Nothing on the screen ever says so. The whole of it is written down in HAUNT.md.
// In the save: G.haunt={k} how many kinds have been met; place.haunt={k,broke:{},bits:[[x,y,n]],turn:[x,y],n}
const Haunt=(()=>{
const T=()=>G.time,hy=Math.hypot,V=()=>Vaults._.V,R_=(a,b)=>a+rnd()*(b-a),is=l=>!!(l&&l.kind==='vault'&&l.v&&l.v.ver>3),SM=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
const LK={};// every picture is made by one small function in here, so a new look can replace them one by one: Haunt.look.shape=..., and Haunt.KIND[n].draw=... The rules never ask how a thing is drawn
let W=null,beads=[],dimK=1; // W: what is awake in the place you are in
// ---------- sound. Every sound has a side. Nothing is loud, nothing comes without a smaller one before it
const at=(x,y)=>typeof Sound!=='undefined'&&Sound.spot?Sound.spot(x,y):{g:1,pan:0,lp:0};
const fx=(n,x,y,v=1,rate=1)=>{if(typeof Sound!=='undefined'&&Sound.on&&Sound.f(n,at(x,y),{v,rate,exact:1}))return;const a=Juice.ac;if(a)Juice.sound(n[0]==='s'&&/step/.test(n)?'step':n)};
function bus(x,y,v,sec){const a=Juice.ac;if(!a)return null;const p=at(x,y),g=a.createGain();g.gain.value=v*p.g;let e=g;if(a.createStereoPanner){const q=a.createStereoPanner();q.pan.value=p.pan;g.connect(q);e=q}e.connect(typeof Sound!=='undefined'&&Sound.fx||Juice.out);setTimeout(()=>{try{e.disconnect();g.disconnect()}catch(z){}},sec*1000+400);return g}
const tone=(x,y,f,o)=>{const b=bus(x,y,1,(o.at||0)+(o.d||.3));if(b)Juice.tone(f,{...o,bus:b})};
// air that swells and goes: a breath, cloth, dust running
function air(x,y,o){const a=Juice.ac;if(!a||!Juice.nb)return;const d=o.d||.8,b=bus(x,y,1,d+(o.at||0));if(!b)return;const t=a.currentTime+(o.at||0),s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=Juice.nb;s.loop=true;f.type=o.ty||'bandpass';f.Q.value=o.q||.8;f.frequency.setValueAtTime(o.f||500,t);if(o.to)f.frequency.linearRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.08,t+d*(o.up||.45));g.gain.linearRampToValueAtTime(0,t+d);s.connect(f);f.connect(g);g.connect(b);s.start(t,.13);s.stop(t+d+.03)}
const breath=(x,y,v=.07)=>{air(x,y,{f:900,to:1300,d:.95,v:v*.7,up:.7});air(x,y,{f:700,to:420,d:1.25,v,up:.25,at:1.25})};
// one recording of one cough. It is always this one
const cough=(x,y,v=1)=>{for(const[t,d,f,k]of[[0,.07,1150,.5],[.05,.13,620,.8],[.34,.06,1000,.4],[.39,.17,540,.7],[.95,.3,380,.13]])air(x,y,{at:t,d,f,to:f*.6,v:.3*k*v,q:.9,up:.12})};
// one recording of one sentence, played by nobody. The melody never changes
const LINE=[[0,2,1,.9],[.17,3,4,1],[.31,1,2,.8],[.62,0,5,1],[.78,-1.5,3,.9],[1.02,-3,1,.8]];
const call=(x,y,v=1)=>{if(typeof Sound!=='undefined'&&Sound.on&&Sound.say&&Sound.say({f:138,br:.25,sp:1,v:1,st:1},6,at(x,y),{plan:LINE,v:v*.9}))return;for(const[t,s,,l]of LINE)tone(x,y,138*Math.pow(2,s/12),{at:t,d:.16,v:.06*l*v,t:'triangle',a:.03})};
const seatThump=(x,y,v=.6)=>{fx('creak',x,y,v*.55,.8);fx('place',x,y,v*.8,.62)};
// the hum of the nearest bead, on its own side. Lower than a voice, and two notes that do not quite agree
let H=null;function hum(){const a=Juice.ac;if(!a)return;let b=null,bd=99;const m=G.me;for(const q of beads){const d=hy(q.x-m.x,q.y-m.y);if(!q.dead&&d<bd){b=q;bd=d}}
 if(!H){if(!b||!a.createStereoPanner)return;const g=a.createGain(),p=a.createStereoPanner();g.gain.value=0;H={a,g,p,o:[118,119.3,237,1486].map((f,i)=>{const o=a.createOscillator(),k=a.createGain();o.type=i<2?'triangle':'sine';o.frequency.value=f;k.gain.value=[.5,.5,.16,.035][i];o.connect(k);k.connect(g);o.start();return o})};g.connect(p);p.connect(typeof Sound!=='undefined'&&Sound.fx||Juice.out)}
 const v=b&&bd<9?.085*Math.pow(1-bd/9,1.6):0;H.g.gain.setTargetAtTime(v,a.currentTime,.25);if(b)H.p.pan.setTargetAtTime(clamp((b.x-m.x)/5,-.9,.9),a.currentTime,.1)}
const quiet=()=>{if(H)H.g.gain.setTargetAtTime(0,H.a.currentTime,.2)};
// ---------- pictures: any drawing turned to dust
const INK=['#0b0c12','#151722','#212534','#323849'],PALE=['#5d7180','#8ba1ae','#b9c9d0'];
function dusty(b,ph,o={}){const{w,h}=b,s=b.c.data,c=new ImageData(w,h),n=new ImageData(w,h);n.data.set(b.n.data);const on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&s[(y*w+x)*4+3]>120;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!on(x,y)){n.data[i+3]=0;continue}const low=clamp((y-h*.76)/(h*.24)),r=hash2(x*3+ph*17,y*5+ph),g=vnoise(x/3.3+ph*3.1,y/4+ph*1.7);if(!o.solid&&(g<.14||r<.035||r<low*low*.7)){n.data[i+3]=0;continue}
  const l=(s[i]+s[i+1]+s[i+2])/765,k=hex(INK[clamp(Math.floor(l*4+(g-.5)*1.4),0,3)]);c.data[i]=k[0];c.data[i+1]=k[1];c.data[i+2]=k[2];c.data[i+3]=255;n.data[i+2]=0;n.data[i+3]=255}
 return{w,h,c,n,flex:0}}
// the lit edge. sd -1 left, 1 right: the game puts it on the side the light does not come from
function rim(b,sd,ph){const{w,h}=b,s=b.c.data,c=new ImageData(w,h),n=new ImageData(w,h),on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&s[(y*w+x)*4+3]>120;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!on(x,y))continue;const e=!on(x+sd,y)?2:!on(x+sd*2,y)||!on(x+sd,y-1)?1:0;if(!e||hash2(x*7+ph,y*3)<.1+.5*clamp((y/h-.55)*1.6))continue;const i=(y*w+x)*4,k=hex(PALE[e]);c.data[i]=k[0];c.data[i+1]=k[1];c.data[i+2]=k[2];c.data[i+3]=255;n.data[i]=128+sd*90;n.data[i+1]=110;n.data[i+2]=e>1?110:50;n.data[i+3]=255}
 return{w,h,c,n,flex:0}}
const ART={},base=(k,f)=>ART[k]||(ART[k]=f()),grains=k=>{const b=ART[k];if(b.gr)return b.gr;const o=[],r=new Rng(b.w*31+b.h);for(let q=0;q<4000&&o.length<190;q++){const x=r.int(b.w),y=r.int(b.h);if(b.c.data[(y*b.w+x)*4+3]>120)o.push([x-b.w/2,y-b.h,r.next(),r.next()*TAU])}return b.gr=o};
const get=(k,ph,w)=>Atlas.get('hn_'+k+'_'+w+ph,()=>w==='b'?dusty(ART[k],ph):rim(ART[k],w==='l'?-1:1,ph));
const grain=(c,e)=>Atlas.get('hn_g'+c+e,()=>{const p=new Sculpt(2,2);p.rect(0,0,2,2,c,{flat:1,e});return p.bake({line:0})});
// people as they were recorded: a coat, no face to speak of
const LOOK=[{skin:1,hair:1,hairC:'#4a4440',top:4,topC:'#6a6660',pantC:'#4a4a50',hat:0,body:2,me:'he',eyeC:'#101010'},{skin:2,hair:4,hairC:'#4a4440',top:4,topC:'#77706a',pantC:'#50484a',hat:0,body:1,me:'she',eyeC:'#101010'},{skin:0,hair:0,hairC:'#5a5450',top:1,topC:'#5a5a60',pantC:'#40404a',hat:3,hatC:'#5a5450',body:0,me:'he',eyeC:'#101010'}];
const man=(n,dir,f=0,pose='')=>{const k='m'+n+dir+f+pose;base(k,()=>{const b=personArt(LOOK[n%3],dir,f,pose);return{w:b.w,h:b.h,c:b.c,n:b.n}});return k};
const mine=(dir,f,pose)=>{const lk=Family.mine(),k='y'+(G.self||0)+(lk.v||0)+dir+f+pose;base(k,()=>{const b=personArt(lk,dir,f,pose||'');return{w:b.w,h:b.h,c:b.c,n:b.n}});return k};
const GREY=['#1a1a22','#2c2c36','#44444e','#62626a','#86868a'],CLOTH=['#38343a','#565058','#7c7576','#a39a94','#c4bab0'];
const tall=()=>base('tall',()=>mk(58,150,p=>{const g=new Rng(9);for(let y=26;y<150;y++){const u=(y-26)/124,w=5+u*u*15+Math.sin(y*.11)*1.2+(y>44&&y<60?3.4:0);for(let x=-w;x<=w;x++)p.set(29+x+Math.sin(y*.045)*2.4,y,8-Math.abs(x)*.3,x/w*.9,0,GREY,(Math.sin(x*1.1+y*.03)>.4?-.8:.3))}
 p.ball(30,17,6.4,8.6,GREY,{z:12});p.ball(31,20,4,5,GREY,{z:18,t:-2});for(const s of[-1,1]){p.stroke(p.curve(29+s*8,50,1.57+s*-.05,66,s*-.12,14),2.6,1.1,GREY,{z:16});for(let i=-1;i<2;i++)p.stroke([[29+s*8+s*3+i*2,114],[29+s*8+s*4+i*3,126]],.8,.4,GREY,{z:16})}for(let i=0;i<9;i++)p.stroke(p.curve(12+i*4,146-hash2(i,3)*18,1.57+(i-4)*.2,10,0),1.4,.3,GREY,{z:3})}));
// something long under a sheet, on an iron bed. v: how far it has breathed in
const bedArt=v=>{const p=new Sculpt(62,40,4);for(const x of[4,57]){p.rect(x,14,2,24,M.iron,{z:1});p.rect(x,10,2,6,M.iron,{z:2,t:.6})}p.rect(4,24,55,3,M.iron,{z:2,t:.2});for(let i=0;i<5;i++)p.rect(4,11+i*3,1,2,M.iron,{z:2});for(let x=6;x<57;x++){const q=(x-6)/51,body=q<.16?Math.sin(q/.16*Math.PI)*4.5+1:q<.2?2:q<.5?6+Math.sin((q-.2)/.3*Math.PI)*(2.5+v*1.4):q<.93?6-(q-.5)*6+Math.sin(q*22)*.4:3.4+Math.sin((q-.93)/.07*Math.PI)*3.4,top=23-body;for(let y=Math.floor(top);y<33+Math.sin(x*.5)*1.6;y++){const u=(y-top)/12;p.set(x,y,12-u*4,Math.cos(x*.42)*.35,u*.5-.35,CLOTH,(y<top+1.4?.9:0)-u*1.2+(Math.sin(x*.6+y*.2)>.75?-.8:0))}}return p.bake()};
const sheet=()=>base('sheet',()=>mk(66,66,p=>{const at=(P,y)=>{for(let i=1;i<P.length;i++)if(y<=P[i][0]){const a=P[i-1],b=P[i];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])}return P[P.length-1][1]};
 // somebody broad, the head to one side; one arm holds the cloth up, and one corner of it drags
 const L=[[17,24],[19,15],[22,11],[34,14],[46,13],[60,8],[65,6]],R=[[17,33],[19,42],[22,45],[34,41],[46,43],[60,50],[65,62]],H=[17,22,29,37,45,53];
 for(let y=17;y<66;y++){const l=at(L,y),r=at(R,y);for(let x=Math.ceil(l);x<=r;x++){const u=(x-l)/(r-l),k=u*5.999,f=Math.floor(k),q=k-f,hem=65-((x*7+3)%11<4?3:0)-(x%13<5?1.5:0)+(x>50?4:0);if(y>hem)continue;p.set(x,y,10-Math.abs(u-.45)*6,(f%2?-.55:.6),-.1,CLOTH,(f%2?-.75:.45)+(q<.16&&y>24?-1:0)-(y>58?.4:0))}}
 for(let y=19;y<44;y++){const a=(y-19)/25,x0=44-a*3,x1=62-a*a*17-(y%5<2?1:0);for(let x=Math.ceil(x0);x<=x1;x++){const g=Math.floor((x-x0)/4.2)%2;p.set(x,y,7,g?-.6:.5,-.2,CLOTH,(g?-1:.1)-a*.5)}}
 p.stroke([[42,21],[53,20],[61,15]],3,2,CLOTH,{z:14,t:.5});p.rect(59,12,4,4,CLOTH,{z:15,t:.7});
 for(let y=1;y<18;y++){const c=25+(y-9)*.32,w=y<3?3.4:y<6?5.6:y<12?6.2:y<14?5.6:5.2+(y-14)*.9;for(let x=Math.ceil(c-w);x<=c+w;x++){const u=(x-c)/w;p.set(x,y,18-Math.abs(u)*3,u*.8,y<5?-.6:0,CLOTH,(u>.15?-.5:.5)+(y>13&&y<16?-.9:0))}}
 for(let y=6;y<12;y++)for(let x=20;x<28;x++)if(hy((x-23.5)/4,(y-8.6)/2.6)<1)p.set(x,y,22,.2,.2,CLOTH,y<9?-1.1:-.6);
 for(const[a,b,c,d]of[[24,17,16,40],[30,18,28,62],[34,18,40,60],[42,22,47,62]])p.stroke([[a,b],[(a+c)/2+1,(b+d)/2],[c,d]],.7,.4,CLOTH,{z:16,t:-1.5})}));
const shadowMan=n=>Atlas.get('hn_sh'+n,()=>{const b=ART[man(0,1,n?1:0)],k=2,w=b.w*k,h=b.h*k,c=new ImageData(w,h),q=new ImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(b.c.data[(((y/k)|0)*b.w+((x/k)|0))*4+3]>120&&!(y>h*.8&&hash2(x,y)<(y/h-.8)*4)){c.data[i]=16;c.data[i+1]=14;c.data[i+2]=20;c.data[i+3]=255;q.data[i]=q.data[i+1]=128;q.data[i+3]=255}}return{w,h,c,n:q,flex:0}});
const print=f=>Atlas.get('hn_p'+f,()=>{const p=new Sculpt(8,7),o=f?2:0;p.rect(o,0,4,4,'#07080c',{flat:1});p.rect(o+1,5,3,2,'#07080c',{flat:1});for(const[x,y]of[[0,0],[1,0],[2,0],[3,1],[1,5],[2,5],[0,2]])p.px(o+x,y,y?PALE[1]:PALE[2],0,{e:.5,z:60});return p.bake({line:0})});
const bead=()=>Atlas.get('hn_bead',()=>{const p=new Sculpt(5,5,3);p.ball(2.5,2.5,2.3,2.4,['#05060a','#0c0f18','#1b2231','#3a4a60','#a9c4d6'],{z:4,t:-.4});p.px(1,1,'#e8f6ff',0,{e:.55});p.px(3,3,'#40566c',0,{e:.2});return p.bake()});
const pinch=()=>Atlas.get('hn_pinch',()=>{const p=new Sculpt(20,9,5),g=new Rng(4);for(let i=0;i<70;i++){const a=g.next()*TAU,r=g.next();p.px(10+Math.cos(a)*r*9.5,5+Math.sin(a)*r*3.6,INK[1+g.int(3)],0,{})}return p.bake({line:0})});
const cloud=n=>Atlas.get('hn_c'+n,()=>{const p=new Sculpt(26,16,3),g=new Rng(n+2),q=[];for(let i=0;i<3+n;i++)q.push([13+(g.next()-.5)*n*4.5,8+(g.next()-.5)*n*2.2,2+n*.8+g.next()]);for(let y=1;y<15;y++)for(let x=1;x<25;x++){let d=0;for(const c of q)d=Math.max(d,1-Math.hypot((x-c[0])/c[2],(y-c[1])*1.5/c[2]));if(d>0&&hash2(x*3+n,y*5)<d*(1.15-n*.16))p.px(x,y,d>.55?PALE[1]:PALE[2],0,{e:.22})}return p.bake({line:0})});
const star=()=>Atlas.get('hn_star',()=>{const p=new Sculpt(9,9);for(let i=0;i<9;i++){p.px(i,4,i>2&&i<6?'#ffffff':'#ffd9a0',0,{e:i>2&&i<6?1:.6});p.px(4,i,i>2&&i<6?'#ffffff':'#ffd9a0',0,{e:i>2&&i<6?1:.6})}return p.bake({line:0})});
const shoot=v=>Atlas.get('hn_shoot'+v,()=>mk(16,10,p=>{for(let i=0;i<4;i++)p.stroke(p.curve(3+i*3.3,9,-1.57+(i-1.5)*.25,3+v*2.4,.4),.9,.2,GREY,{z:3+i})}));
// ---------- drawing a shape. u: 0 all in the bead, 1 standing. from: the bead the grains come out of. fall: seconds since the bead broke
const far=(x,y)=>{let bx=G.me.x,by=G.me.y,b=0;for(const p of wards)if(hy(p.x-x,p.y-y)<6){bx=p.x;by=p.y;b=1}return b||1?(bx<x?1:-1):1};
function shape(k,x,y,u,o={}){if(u<=.01&&!o.fall)return;const t=T(),b=ART[k],ph=Math.floor(t*2.4+x*3)%3,f=o.flip?-1:1,X=x*TS,Y=y*TS+1,z=o.z===undefined?Y:o.z,sy=o.sy||1,sx=o.sx||1,a=o.fall?clamp(1-o.fall*3.2):clamp((u-.5)/.42)*(o.a||1);
 if(a>.03&&!o.cut){const sd=far(x,y)*f,r=get(k,ph,sd<0?'l':'r'),q={flip:o.flip,z,gy:o.gy||Y,sink:0,sx,sy,flat:o.solid?0:1};GL.sprite(get(k,ph,'b'),X,Y,{...q,a,glow:0,em:o.dim?.16:0,mul:o.dim?[1.35,1.4,1.5]:null});GL.sprite(r,X,Y,{...q,flat:1,z:z+.01,a:a*(o.rim===undefined?.8:o.rim),glow:.55+(o.hot||0)})}
 // cut off where a wall was when it learned the room: only what is on this side of it is there
 if(a>.03&&o.cut){const L_=(o.cut-x)*TS,s=get(k,ph,'b'),r=get(k,ph,far(x,y)*f<0?'l':'r');for(const[q,g]of[[s,0],[r,.6]]){const n=clamp(Math.round(q.w/2+L_*o.side),0,q.w);if(n<1)continue;const keepL=o.side>0?!o.flip:!!o.flip,q2={...q,x:keepL?q.x:q.x+q.w-n,w:n};GL.sprite(q2,X-o.side*(q.w-n)/2,Y,{flip:o.flip,z:z+(g?.01:0),gy:Y,sink:0,flat:1,a:a*(g?.85:1),glow:g})}}
 const G_=grains(k),low=GL.q<1,N=o.fall||u<.98?(low?70:150):o.dim?0:(low?14:30),from=o.from||[x,y];
 for(let i=0;i<N&&i<G_.length;i++){const[gx,gy,h,p]=G_[i];let px,py,al=1;const tx=X+gx*f*sx,ty=Y+gy*sy;if(o.cut&&(tx/TS-o.cut)*o.side>0)continue;
  if(o.fall){const q=Math.max(0,o.fall-h*.35);px=tx+Math.sin(p)*q*7;py=Math.min(Y+Math.sin(p*3)*3,ty+q*q*150);al=clamp(2.6-o.fall)}
  else if(u<.98){const v=SM(clamp(u*1.55-h*.55)),w=1-v;px=lerp(from[0]*TS+Math.cos(p+t*1.3)*9*w,tx,v)+Math.sin(t*1.7+p)*12*w*v;py=lerp(from[1]*TS-3,ty,v)-Math.sin(v*Math.PI)*9+Math.cos(t*1.4+p)*7*w*v;al=v<.03?0:.95}
  else{const q=(t*.35+h*7)%1;px=tx+Math.sin(t*.9+p)*2.5+q*far(x,y)*5;py=ty+q*9;al=(1-q)*.9}
  if(al<=.02)continue;const pale=i%4===0;GL.sprite(grain(pale?PALE[1]:INK[2],pale?.5:0),px,py,{s:i%5?.5:1,sink:0,flat:1,z:z+1,a:al})}}
const cold=(x,y,k=.3)=>GL.light(x*TS,(y-1)*TS,44,[.36,.47,.62],k,0,18);
// a line or a ring of lifted dust on the floor: where the next blow lands
function mark(x,y,u,r=1){const n=14;for(let i=0;i<n;i++){const a=i/n*TAU+i,q=r*(1.25-.35*u),h=(T()*1.3+hash2(i,7))%1;GL.sprite(grain(i&1?PALE[2]:PALE[0],.75),(x+Math.cos(a)*q)*TS,(y+Math.sin(a)*q*.62-h*.35*u)*TS,{s:.5+.5*(i&1),sink:0,flat:1,z:y*TS+2,a:clamp(u*2.5)*(1-h*.6)})}GL.light(x*TS,y*TS,r*24+14,[.5,.66,.85],.35+.45*u,0,8)}
function lane(x0,y0,x1,y1,u){const d=hy(x1-x0,y1-y0),n=Math.round(d*6);for(let i=0;i<n;i++){const q=i/n;if(q>u)break;const h=(T()*1.1+hash2(i,3))%1;GL.sprite(grain(i%3?PALE[0]:PALE[2],.75),(lerp(x0,x1,q)+(hash2(i,5)-.5)*.3)*TS,(lerp(y0,y1,q)+(hash2(i,9)-.5)*.5-h*.55)*TS,{s:i%3?.5:1,sink:0,flat:1,z:lerp(y0,y1,q)*TS-2,a:1-h*.5})}for(let q=1;q<d*u;q+=2.2)GL.light(lerp(x0,x1,q/d)*TS,lerp(y0,y1,q/d)*TS,32,[.5,.66,.85],.55,0,8)}
// ---------- the floor, light, and living things
const open=(s,x,y)=>s.in(x,y)&&!s.solid[s.I(x,y)]&&!s.can[s.I(x,y)]&&!s.water[s.I(x,y)];
const near=(s,x,y)=>s.v.pow||!s.dark?1:typeof Cave!=='undefined'&&Cave.near?Cave.near(s,x,y):1;
const torch=()=>!!G.torch,carry=()=>!!(G.torch||G.glow&&G.glow.n>0);
const hid=()=>{try{return typeof Use!=='undefined'&&!!Use.safe&&!!Use.safe(G.me.x,G.me.y)}catch(e){return false}};// hidden, or wearing or standing by something it cannot bear
const may=s=>s.v.pow||!s.dark||carry()||near(s,G.me.x,G.me.y)>.15; // it never touches anybody who stands in the dark
let wards=[];function plantsIn(s){const o=[];if(typeof Cave!=='undefined'&&Cave.plants)for(const p of Cave.plants(s)||[]){const q=SP(p.s);if(!q||!(p.n>=3))continue;const n=g=>{const e=(q.genes||[]).find(z=>z.g===g);return e?e.n:0};o.push({x:p.x,y:p.y,r:2.7+.45*Math.min(3,n('glow')+n('moon')+n('ember')),st:n('sticky')})}return o}
const ward=(x,y)=>wards.find(p=>hy(p.x-x,(p.y-y)*1.2)<p.r);
const free=(s,x,y,R)=>{for(let r=0;r<7;r+=.5)for(let a=0;a<10;a++){const X=x+Math.cos(a*.63)*r,Y=y+Math.sin(a*.63)*r;if((!R||X>R.x+.6&&X<R.x+R.w-.6&&Y>R.y+1&&Y<R.y+R.h-.3)&&open(s,X,Y)&&open(s,X,Y+.8))return[X,Y]}return[x,y]};
// quiet corners of a room, or its middle
const spots=(s,R,n)=>{const o=[],c=(s.quiet||[]).filter(q=>s.by[q[2]]===R).map(q=>[q[0],q[1]]),r=new Rng(s.v.seed+R.id*7+3);for(const q of c)if(o.length<n)o.push(free(s,q[0],q[1],R));for(let k=0;k<160&&o.length<n;k++){const x=R.x+1.5+r.next()*(R.w-3),y=R.y+2+r.next()*(R.h-3);if(open(s,x,y)&&open(s,x,y+.8)&&!R.mouth.some(m=>hy(m[0]+.5-x,m[1]+.5-y)<2.6)&&!o.some(q=>hy(q[0]-x,q[1]-y)<Math.min(5,R.w/4)-k*.02))o.push([x,y])}while(o.length<n)o.push(free(s,R.cx+R_(-2,2),R.cy+R_(-2,2),R));return o};
const inRoom=(R,x,y)=>[clamp(x,R.x+.7,R.x+R.w-.7),clamp(y,R.y+1.1,R.y+R.h-.3)];
// ---------- blows, in both directions
const touch=(e,x,y)=>{const m=G.me;if(e.mild||hid()||!may(W.s)||T()-(m.hurt||-9)<1.7||T()-W.t0<2)return false;Foes.ouch(1,x,y);air(x,y,{f:300,to:900,d:.5,v:.12,up:.2});e.fed=T();return true};
const power=()=>G.sword&&G.tool==='blade'?3:G.tool==='axe'&&G.gear&&G.gear.axe?2.5:G.tools&&!G.tools.shovel&&!G.tools.scrap&&!G.sword?1.5:2;
const B=(e,x,y,o={})=>{const q={x,y,hp:6,e,on:0,...o};e.src.push(q);beads.push(q);return q};
function strike(q,own){const e=q.e;if(q.dead)return;q.hit=T();Juice.shake(.8);if(q.shell>0&&!own){tone(q.x,q.y,1486,{d:.5,v:.05,t:'triangle',r:1});tone(q.x,q.y,2210,{d:.3,v:.02});LK.mark(q.x,q.y,.5,.7);return}
 if(q.shell>0){q.shell--;q.crack=(q.crack||0)+1;fx('hit',q.x,q.y,.9,.8);air(q.x,q.y,{f:1400,to:300,d:.6,v:.15,up:.1});Juice.dust(q.x,q.y-.4,16,'#3a4050');Juice.stop(.05);return}
 q.hp-=own?6:power();fx('hit',q.x,q.y,.9,1.15);tone(q.x,q.y,q.hp>0?1180:890,{d:.35,v:.06,t:'triangle',r:1});Juice.stop(.03);Juice.sparks(q.x,q.y-.3,6,'#bcd2de');Juice.dust(q.x,q.y-.2,5,'#2a2d3a');if(q.hp<=0)shatter(q);else if(e.K.struck)e.K.struck(e,q)}
function shatter(q){const e=q.e,s=W.s;q.dead=1;q.on=0;beads=beads.filter(b=>b!==q);Juice.stop(.07);fx('crumble',q.x,q.y,.7,1.3);tone(q.x,q.y,1486,{d:1.6,v:.07,to:.25,r:1});air(q.x,q.y,{f:1800,to:200,d:1.6,v:.12,up:.08});const h=s.v.haunt;(h.bits=h.bits||[]).push([+q.x.toFixed(2),+q.y.toFixed(2)]);if(h.bits.length>40)h.bits.shift();
 if(e.src.every(b=>b.dead)){e.end=T();h.broke[e.key]=1;if(!Game.manual&&Game.save)setTimeout(()=>Game.save(),900)}else if(e.K.less)e.K.less(e)}
// a blow that lands on a shape and not on its bead: it runs apart, and comes back
const scatter=(e,p,x,y)=>{air(x,y,{f:1100,to:260,d:.7,v:.12,up:.1});p.u=Math.min(p.u,.45);p.gone=T()};
// ---------- the kinds. e:{k,K,R,src,st,t} t: seconds in this state. hard: met before, a little quicker
const KIND=[];const set=(e,st)=>{e.st=st;e.t=0;e.did=0},you=()=>G.me,dist=(x,y)=>hy(G.me.x-x,G.me.y-y);
// 1. somebody crosses the room. The same steps, the same stoop, the same missing half at the end
KIND[1]={make(e,s,R){let best=null;for(let y=R.y+3;y<R.y+R.h-1;y++)for(let x=Math.floor(R.cx-R.w*.2);x<=R.cx+R.w*.2;x++){if(!open(s,x+.5,y+.5)||!open(s,x+.5,y+1.5)&&!open(s,x+.5,y-.5))continue;let n=0;for(let a=-6;a<7;a++)n+=open(s,x+a+.5,y+.5)?1:0;const c=n-Math.abs(y-R.cy)*.7-Math.abs(x-R.cx)*.2-(R.mouth.some(m=>Math.abs(m[1]-y)<2)?4:0);if(!best||c>best[0])best=[c,x+.5,y+.6]}
  const y=best?best[2]:R.cy,x=best?best[1]:R.cx,d=(s.v.seed+R.id)%2?1:-1;e.d=d;e.y=y;e.x0=d>0?R.x+.8:R.x+R.w-.8;e.x1=d>0?R.x+R.w-3.2:R.x+3.2;e.sx=x;B(e,x,y+.1);e.x=e.x0;e.n=0;e.u=0;set(e,'rest')},
 tick(e,dt,s){const q=e.src[0],run=!e.mild&&e.n>=(e.hard?1:2),v=run?e.hard?7.4:6.2:2.4,m=you();if(run)q.laid=1;q.on=q.laid&&!q.shut?1:0;
  if(e.st==='rest'){e.u=Math.max(0,e.u-dt*1.6);const wait=run?3.3:2.4;if(e.t>wait-1.15&&!e.did){e.did=1;fx('step0',e.x0,e.y,1.5,.7);air(e.x0,e.y,{f:500,to:900,d:1.1,v:.09,up:.8})}if(e.t>wait){if(e.mild&&e.n>1){e.end=T();return}set(e,'go');e.x=e.x0;e.step=0}}
  else{e.u=Math.min(1,e.u+dt*2.6);const st=(e.sx-e.x)*e.d;if(!e.stoop&&st<=0){e.stoop=.001;q.laid=1;q.shut=0;fx('place',e.x,e.y,.5,.7)}if(e.stoop&&e.stoop<(run?.45:1.25)){e.stoop+=dt;return}
   e.x+=e.d*v*dt;e.step+=v*dt*1.9;const k=Math.floor(e.step);if(k!==e.k0){e.k0=k;fx('step0',e.x,e.y,k&1?1.5:1.2,.82);if(run)Juice.dust(e.x,e.y,2,'#343845')}
   const w=ward(e.x+e.d*.4,e.y);if(w||(e.x1-e.x)*e.d<-1.1){if(w)scatter(e,e,e.x,e.y);e.n++;q.shut=0;e.stoop=0;set(e,'rest');return}
   if(run&&e.u>.6&&Math.abs(m.x-e.x)<.72&&Math.abs(m.y-e.y)<.62)touch(e,e.x,e.y)}},
 draw(e){const c=(e.x1-e.x)*e.d<1.1?e.x1:0,sit=e.stoop&&e.st==='go'&&Math.abs(e.x-e.sx)<.35,run=!e.mild&&e.n>=(e.hard?1:2);if(e.st==='rest'&&run&&e.t>2.15)LK.lane(e.x0,e.y,e.x1,e.y,(e.t-2.15)/.9);if(e.u>.02&&e.st==='go'){LK.shape(man(0,2,sit?0:1+(Math.floor(e.step||0)%4),sit?'dig2':''),e.x,e.y,e.u,{flip:e.d<0,from:[e.src[0].x,e.src[0].y],cut:c,side:e.d});LK.cold(e.x,e.y)}else if(e.u>.02)LK.shape(man(0,2,0),e.x,e.y,e.u,{flip:e.d<0,from:[e.src[0].x,e.src[0].y],cut:c,side:e.d})},
 // a blow closes it until the next time it has run over it
 struck(e,q){q.shut=1;e.n=Math.max(e.n,2);e.stoop=0;if(e.st!=='go'){set(e,'rest');e.t=1.7}},
 fall:e=>[[man(0,2,1),e.x,e.y,e.d<0]]};
// 2. people who stand with their backs to you, and come on when you turn away
const watched=(x,y)=>{const m=you(),a=m.dir===2?(m.flip?Math.PI:0):m.dir===1?-Math.PI/2:Math.PI/2,b=Math.atan2(y-m.y,x-m.x);let d=Math.abs(((b-a+Math.PI*3)%TAU)-Math.PI);return d<1.15&&hy(x-m.x,y-m.y)<13};
KIND[2]={make(e,s,R){const n=e.mild?3:5,p=spots(s,R,n);e.p=p.map(([x,y],i)=>({x,y,hx:x,hy:y,u:1,n:i,rs:0}));const q=e.p[(s.v.seed+R.id)%n];q.real=1;B(e,q.x,q.y,{in:q})},
 tick(e,dt,s){const m=you(),q=e.src[0],r=e.p.find(p=>p.real);q.x=r.x;q.y=r.y+.05;q.on=r.u>.8;for(const p of e.p){p.u=Math.min(1,p.u+dt*(T()-(p.gone||-9)<1.6?0:.8));const d=dist(p.x,p.y),see=watched(p.x,p.y)&&(near(s,p.x,p.y)>.05),w=ward(p.x,p.y);
   if(p.gone&&T()-p.gone>1.5&&p.u<.5&&!p.real){const a=m.dir===2?(m.flip?0:Math.PI):m.dir===1?Math.PI/2:-Math.PI/2,z=inRoom(e.R,m.x+Math.cos(a+R_(-.6,.6))*4.6,m.y+Math.sin(a+R_(-.6,.6))*3.4);p.x=z[0];p.y=z[1];p.gone=0}
   if(w){p.u=Math.min(p.u,.4);const a=Math.atan2(p.y-w.y,p.x-w.x),z=inRoom(e.R,p.x+Math.cos(a)*dt*2,p.y+Math.sin(a)*dt*2);p.x=z[0];p.y=z[1];continue}
   if(p.back>0){p.back-=dt;continue}
   if(p.u<.9)continue;if(see){p.rs=Math.max(0,p.rs-dt*1.5);p.seen=1;continue}
   if(d<1.5&&!e.mild){if(!p.rs){air(p.x,p.y,{f:300,to:1000,d:1,v:.13,up:.85});fx('creak',p.x,p.y,.7,.7)}p.rs+=dt*(e.hard?1.15:1);if(p.rs>1.05){p.rs=0;p.back=2.6;touch(e,p.x,p.y);scatter(e,p,p.x,p.y);p.x=p.hx;p.y=p.hy}}
   else{p.rs=0;const lim=e.mild?3.4:1.2;if(d>lim&&d<16&&p.seen){const slow=G.glow&&!G.torch&&d<4?.55:1,v=(e.hard?2:1.55)*slow,z=inRoom(e.R,p.x+(m.x-p.x)/d*v*dt,p.y+(m.y-p.y)/d*v*dt);const o=e.p.find(o=>o!==p&&hy(o.x-z[0],o.y-z[1])<.8);if(!o){p.x=z[0];p.y=z[1]}p.w=(p.w||0)+v*dt;if(p.w>.85){p.w=0;fx('step0',p.x,p.y,1.1,.7)}}}}
  if(e.mild&&e.t>16){e.end=T()}},
 draw(e){const m=you();for(const p of e.p){const d=dist(p.x,p.y),dr=d>5?1:Math.abs(m.x-p.x)>Math.abs(m.y-p.y)?2:m.y>p.y?0:1,k=man(p.n,p.seen&&d<5?dr:1,0,p.rs>.15?'swing0':'');LK.shape(k,p.x,p.y,p.u,{flip:dr===2&&m.x<p.x,from:[e.src[0].x,e.src[0].y],solid:p.real,hot:p.rs*.6});if(p.real&&p.u>.6){for(let i=0;i<9;i++)GL.sprite(grain('#050508',0),(p.x+(i-4)*.13)*TS,p.y*TS+1,{sx:2,s:1,flat:1,sink:0,z:-5e8,a:.9});const a=Math.atan2(p.y-m.y,p.x-m.x);for(let i=1;i<16;i++)for(let j=-1;j<2;j++)GL.sprite(grain('#050508',0),(p.x+Math.cos(a)*i*.12-Math.sin(a)*j*.13)*TS,(p.y+Math.sin(a)*i*.09+Math.cos(a)*j*.1)*TS,{s:1,flat:1,sink:0,z:-5e8,a:.95-i*.05})}if(p.rs>.05)LK.mark(p.x+(m.x-p.x)*.5,p.y+(m.y-p.y)*.5,p.rs,.9);LK.cold(p.x,p.y,.22)}},
 // struck: they all go out, and stand somewhere else, and it is in another of them
 struck(e){const m=you(),s=W.s,o=[],n=e.p.length,was=e.p.findIndex(p=>p.real);e.p[was].real=0;e.p[(was+1+Math.floor(rnd()*(n-1)))%n].real=1;for(const p of e.p){let b=null;for(let k=0;k<60;k++){const x=e.R.x+1.2+rnd()*(e.R.w-2.4),y=e.R.y+2+rnd()*(e.R.h-3);if(!open(s,x,y)||!open(s,x,y+.7))continue;const d=Math.min(hy(x-m.x,y-m.y)-1.2,...o.map(q=>hy(q.x-x,q.y-y)));if(!b||d>b[0])b=[d,x,y];if(d>3)break}if(b){p.x=p.hx=b[1];p.y=p.hy=b[2]}p.u=0;p.rs=0;p.back=0;p.seen=0;p.gone=T();o.push(p)}air(m.x,m.y,{f:900,to:200,d:1,v:.14,up:.1})},
 hits(e,f){for(const p of e.p)if(p.u>.7&&f(p.x,p.y-.5)){if(p.real)strike(e.src[0]);else{scatter(e,p,p.x,p.y);p.rs=0}return 1}},fall:e=>e.p.filter(p=>p.u>.4).map(p=>[man(p.n,1,0),p.x,p.y])};
// 3. something long under a sheet
KIND[3]={make(e,s,R){let p=null;const ob=s.ob.filter(o=>o.rm===R.id&&!o.flat&&!o.wl&&o.gone!==1);for(let y=R.y+3.6;y<R.y+R.h-2;y++)for(let x=R.x+3.5;x<R.x+R.w-3;x++){let n=0;for(let a=-3;a<4;a++)for(let b=-1;b<3;b++)n+=open(s,x+a,y+b)?1:-.6;for(const o of ob){const d=hy(o.x-x,(o.y-y)*1.3);if(d<4)n-=(4-d)*2.4}for(const m of R.mouth)if(hy(m[0]-x,m[1]-y)<4)n-=9;if(!p||n>p[2])p=[x,y,n]}if(!p)p=[R.cx,R.cy];e.x=p[0];e.y=p[1];B(e,e.x,e.y+.2);e.up=0;e.n=0;e.L=[];set(e,'lie')},
 struck(e){if(e.st==='spent'){set(e,'rise');e.up=.35;fx('creak',e.x,e.y,.8,.8)}},
 tick(e,dt,s){const m=you(),d=dist(e.x,e.y),q=e.src[0],w=ward(e.x,e.y);q.on=/reach|spent/.test(e.st)||!!w;e.up=clamp(e.up+dt*(/rise|aim|reach|spent/.test(e.st)?1.5:-1.2));
  if(w){if(e.st!=='lie')set(e,'lie');return}
  if(e.st==='lie'){const c=e.t%4;if(c<e.bc)breath(e.x,e.y,.1);e.bc=c;if(d<(e.mild?2.6:3.4)&&e.t>1.5)set(e,'hush')}
  else if(e.st==='hush'){if(e.t>1.5){if(e.mild){e.n++;if(d<2.6&&!e.sat){e.sat=1;fx('creak',e.x,e.y,.8,.6);set(e,'rise')}else set(e,'lie')}else if(d>5.5)set(e,'lie');else{set(e,'rise');fx('creak',e.x,e.y,.8,.6);air(e.x,e.y,{f:400,to:1500,d:1,v:.13,up:.7})}}}
  else if(e.st==='rise'){if(e.t>1.1){if(e.mild){e.end=T()+.01;return}e.L=[];set(e,'aim')}}
  else if(e.st==='aim'){if(!e.did){e.did=1;e.n++;const k=e.hard?3:Math.min(3,1+(e.n>>1)),a=Math.atan2(m.y-e.y,m.x-e.x);e.L=[];for(let i=0;i<k;i++)e.L.push(a+(i-(k-1)/2)*.75);e.rg=Math.min(6.5,Math.max(3.4,d+1.2));air(e.x,e.y,{f:300,to:1200,d:1.1,v:.15,up:.9})}if(e.t>1.15){set(e,'reach');fx('fall',e.x,e.y,.5,.7)}}
  else if(e.st==='reach'){const u=clamp(e.t/.22);if(e.t<.34)for(const a of e.L){const c=Math.cos(a),n=Math.sin(a),dx=m.x-e.x,dy=m.y-e.y,al=dx*c+dy*n,of=Math.abs(-dx*n+dy*c);if(al>.2&&al<e.rg*u&&of<.55||d<.7)if(touch(e,e.x+c*(al-.5),e.y+n*(al-.5)))break}if(e.t>.45)set(e,'spent')}
  else if(e.st==='spent'){if(e.t>(e.hard?2.1:2.8))set(e,d>6?'lie':'rise')}},
 draw(e){const br=e.st==='lie'?SM(Math.abs(((e.t%4)/2)-1)):e.st==='hush'?.2:0,v=Math.round(br*2),X=e.x*TS,Y=e.y*TS+9,sp=Atlas.get('hn_bed'+v,()=>LK.bedArt(v/2));GL.sprite(sp,X,Y,{solid:1,sink:1,z:Y-2});if(e.up>.03){const lean=e.st==='spent'?.72:1;sheet();const b=ART.sheet,sy=Math.max(.2,SM(e.up))*lean,X2=e.x*TS+Math.sin(T()*1.1)*1.2;GL.sprite(Atlas.get('hn_sheet',()=>({w:b.w,h:b.h,c:b.c,n:b.n,flex:0})),X2,e.y*TS+1,{sy,sx:e.st==='spent'?1.2:1,sink:0,flat:1,z:Y-1.5,flip:G.me.x<e.x});GL.sprite(get('sheet',0,far(e.x,e.y)<0?'l':'r'),X2,e.y*TS+1,{sy,sx:e.st==='spent'?1.2:1,sink:0,flat:1,z:Y-1.4,glow:.4,a:.7});LK.cold(e.x,e.y-.6,.4)}
  if(e.st==='aim'||e.st==='reach')for(const a of e.L)if(e.st==='aim')LK.lane(e.x+Math.cos(a)*.6,e.y+Math.sin(a)*.6,e.x+Math.cos(a)*e.rg,e.y+Math.sin(a)*e.rg,clamp(e.t/.75));else{const u=clamp(e.t/.18)*clamp((.45-e.t)*8);for(let i=0;i<e.rg*7*u;i++){const q=i/7;for(let j=-2;j<3;j++)GL.sprite(grain(j===2||j===-2?PALE[1]:INK[1],j===2||j===-2?.25:0),(e.x+Math.cos(a)*q-Math.sin(a)*j*.12)*TS+Math.sin(i+T()*9)*1.4,(e.y-.5*(1-q/e.rg)+Math.sin(a)*q+Math.cos(a)*j*.1)*TS,{s:1.6-q/e.rg*.6,sink:0,flat:1,z:(e.y+Math.sin(a)*q)*TS+4})}}},
 fall:e=>{sheet();return e.up>.3?[['sheet',e.x,e.y]]:[]},still(e){GL.sprite(Atlas.get('hn_bed0',()=>LK.bedArt(0)),e.x*TS,e.y*TS+9,{solid:1,sink:1,z:e.y*TS+7})}};
// 4. nobody. A sentence, and wet footprints that come
KIND[4]={make(e,s,R){const p=spots(s,R,2);[e.x,e.y]=p[0];e.pr=[];e.u=0;e.n=0;B(e,e.x,e.y,{hide:1});set(e,'call')},
 tick(e,dt,s){const m=you(),q=e.src[0],d=dist(e.x,e.y);q.x=e.x;q.y=e.y+.25;q.on=e.st==='stand';e.pr=e.pr.filter(p=>T()-p.t<9);e.u=clamp(e.u+dt*(e.st==='stand'||e.st==='leap'?5:-2.2));
  if(e.st==='call'){if(!e.did){e.did=1;call(e.x,e.y,1.2)}if(e.t>(e.n?2:3)){set(e,'come');e.w=0}}
  else if(e.st==='come'){const wd=ward(m.x,m.y),lim=wd?wd.r+.6:1.9,go=e.mild?.6:1;if(d>lim){const v=(e.hard?3:2.35)*go*(G.glow&&!G.torch&&d<4?.7:1);let a=Math.atan2(m.y-e.y,m.x-e.x);const w=ward(e.x+Math.cos(a)*.6,e.y+Math.sin(a)*.6);if(w)a+=1.7;const z=inRoom(e.R,e.x+Math.cos(a)*v*dt,e.y+Math.sin(a)*v*dt);e.x=z[0];e.y=z[1];e.w+=v*dt;if(e.w>.62){e.w=0;e.f=!e.f;e.pr.push({x:e.x+Math.cos(a+1.57)*(e.f?.16:-.16),y:e.y+Math.sin(a+1.57)*(e.f?.12:-.12),f:e.f,t:T()});fx('step0',e.x,e.y,1.8,.74);fx('splash',e.x,e.y,.14,1.5)}if(e.t>(e.mild?9:14)){if(e.mild)e.end=T();else away(e,s)}}
   else if(wd){if(e.t>7)away(e,s)}else{set(e,'hush');e.ax=m.x;e.ay=m.y;if(e.mild)breath(e.x,e.y,.13)}}
  else if(e.st==='hush'){if(e.mild){if(e.t>2.4)e.end=T();return}if(e.t<.35){e.ax=m.x;e.ay=m.y}else if(!e.did){e.did=1;air(e.x,e.y,{f:260,to:1300,d:.75,v:.17,up:.92})}if(e.t>1.15){set(e,'leap');e.fx=e.x;e.fy=e.y}}
  else if(e.st==='leap'){const u=clamp(e.t/.2);e.x=lerp(e.fx,e.ax,u);e.y=lerp(e.fy,e.ay,u);if(u>=1&&!e.did){e.did=1;fx('fall',e.x,e.y,.45,.8);Juice.dust(e.x,e.y,12,'#343845');if(dist(e.x,e.y)<.95)touch(e,e.fx,e.fy)}if(e.t>.3){e.n++;set(e,'stand')}}
  else if(e.st==='stand'){if(e.t>(e.hard?1.8:2.4))away(e,s)}},
 draw(e){for(const p of e.pr){const a=T()-p.t;GL.sprite(LK.print(p.f?1:0),p.x*TS,p.y*TS+2,{flat:1,sink:0,z:-5e8,a:clamp((9-a)/4),glow:1});if(a<.4)GL.light(p.x*TS,p.y*TS,22,[.5,.66,.85],.7*(1-a/.4),0,6)}if(e.st==='hush'&&!e.mild){if(e.t>.35)LK.mark(e.ax,e.ay,clamp((e.t-.35)/.8),1);const k=man(1,0,0,'');LK.shape(k,e.x,e.y,clamp(e.t*.55),{from:[e.x,e.y]})}if(e.u>.02&&e.st!=='hush'){const m=you();LK.shape(man(1,e.st==='leap'?2:0,0,e.st==='leap'?'swing1':''),e.x,e.y,clamp(.3+e.u),{flip:m.x<e.x,from:[e.src[0].x,e.src[0].y],hot:.2});LK.cold(e.x,e.y,.4)}},
 struck(e){away(e,W.s)},
 fall:e=>[[man(1,0,0),e.x,e.y]]};
function away(e,s){const m=you(),a=(m.dir===2?(m.flip?0:Math.PI):m.dir===1?Math.PI/2:-Math.PI/2)+R_(-.7,.7),z=inRoom(e.R,m.x+Math.cos(a)*6.5,m.y+Math.sin(a)*6);e.u=0;e.x=z[0];e.y=z[1];if(dist(e.x,e.y)<3){const c=[[e.R.x+1,e.R.y+2],[e.R.x+e.R.w-1,e.R.y+2],[e.R.x+1,e.R.y+e.R.h-1],[e.R.x+e.R.w-1,e.R.y+e.R.h-1]].sort((p,q)=>dist(...q)-dist(...p))[0];e.x=c[0];e.y=c[1]}set(e,'call')}
// 5. the tall one, and round it the plant you grew most, black
const most=()=>{let b=null;for(const s of G.species||[])if(s&&(!b||Math.max(s.best||0,s.count||0)>Math.max(b.best||0,b.count||0)))b=s;return b},dead=(x,y,u,v=0,big=1)=>{const s=most();if(!s)return;const p=plantSprite(s,2,v%3);GL.sprite(p,x*TS,y*TS+2,{sy:Math.max(.12,u)*big,sx:big,mul:[.13,.13,.17],glow:0,sink:1,flat:1,z:y*TS+2,flip:v%2});GL.sprite(p,x*TS+far(x,y),y*TS+2,{sy:Math.max(.12,u)*big,sx:big,mul:[.5,.62,.72],glow:0,sink:1,flat:1,z:y*TS+1.9,flip:v%2,em:.06})};
KIND[5]={make(e,s,R){const p=spots(s,R,9),c=free(s,R.cx,R.y+R.h*.4,R);e.x=c[0];e.y=c[1];const f=p.filter(q=>hy(q[0]-e.x,q[1]-e.y)>2.4).sort((a,b)=>hy(b[0]-e.x,b[1]-e.y)-hy(a[0]-e.x,a[1]-e.y)),o=[];for(const q of f.concat(p))if(o.length<3&&!o.some(z=>hy(z[0]-q[0],z[1]-q[1])<3))o.push(q);while(o.length<3)o.push(free(s,R.x+3+o.length*(R.w-6)/2,R.y+R.h-3,R));o.forEach((q,i)=>B(e,q[0],q[1]+.15,{pl:i}));e.g=[];e.u=0;e.n=0;set(e,'wake')},
 less(e){e.shrink=(e.shrink||0)+1;air(e.x,e.y,{f:200,to:90,d:2.2,v:.25,up:.2,ty:'lowpass'});set(e,'wake')},
 tick(e,dt,s){const m=you(),d=dist(e.x,e.y);e.u=clamp(e.u+dt*(e.st==='wake'?.45:1));dimK=Math.min(dimK,lerp(.62,1,clamp((d-3)/9)));for(const q of e.src){q.on=!q.dead;if(ward(q.x,q.y)&&q.hp>1)q.hp=1}
  if(e.mild){if(e.t>8||d<3)e.end=T();return}
  for(const g of e.g){g.t+=dt;if(g.t>1.25&&!g.up){g.up=1;fx('shake',g.x,g.y,.5,.7);Juice.dust(g.x,g.y,5,'#343845')}if(g.t>1.25&&g.t<1.6&&Math.abs(m.x-g.x)<.72&&Math.abs(m.y-g.y)<.6)touch(e,g.x,g.y)}e.g=e.g.filter(g=>g.t<3.4);
  const gap=[5.2,4.5,3.8][e.shrink||0];if(e.t>gap){set(e,'send');e.n++;tone(e.x,e.y,74,{d:1.6,v:.2,t:'triangle',a:.5});air(e.x,e.y,{f:200,to:700,d:1.2,v:.14,up:.8});const k=e.n%2;for(let i=0;i<(k?7:8);i++){let x,y;if(k){const a=Math.atan2(m.y-e.y,m.x-e.x);x=e.x+Math.cos(a)*(1.1+i*1.15);y=e.y+Math.sin(a)*(1.1+i*1.15)}else{const a=i/8*TAU;x=m.x+Math.cos(a)*(i?1.5:0);y=m.y+Math.sin(a)*(i?1.25:0)}if(x<e.R.x+.4||x>e.R.x+e.R.w-.4||y<e.R.y+.8||y>e.R.y+e.R.h||ward(x,y))continue;e.g.push({x,y,t:k?-i*.09:0,v:i})}}
  if(d<1.1&&e.u>.8)touch(e,e.x,e.y)},
 draw(e){const m=you();tall();LK.shape('tall',e.x,e.y,e.u,{sy:1-(e.shrink||0)*.16,from:[e.src.find(q=>!q.dead)?.x||e.x,e.src.find(q=>!q.dead)?.y||e.y],flip:m.x<e.x,rim:.9});LK.cold(e.x,e.y-2,.5);LK.cold(e.x,e.y,.3);for(const q of e.src)if(!q.dead)LK.dead(q.x,q.y-.2,1,q.pl,1.15);for(const g of e.g){if(g.t<0)continue;if(g.t<1.25){GL.sprite(LK.shoot(Math.min(2,Math.floor(g.t*2.4))),g.x*TS,g.y*TS+2,{sink:0,flat:1,z:g.y*TS});LK.mark(g.x,g.y,g.t/1.25,.62)}else LK.dead(g.x,g.y,SM((g.t-1.25)/.12)*clamp((3.4-g.t)*2),g.v,.85)}},
 fall:e=>{tall();return[['tall',e.x,e.y]]}};
// 6. you, four seconds late
const LATE=4;KIND[6]={make(e,s,R){const p=free(s,R.cx,R.cy,R);B(e,p[0],p[1],{shell:3});e.rec=[];e.u=0;e.off=0},
 tick(e,dt,s){const m=you(),q=e.src[0],t=e.t;q.on=1;if(ward(q.x,q.y)&&q.shell){q.shell=0;q.crack=3;fx('crumble',q.x,q.y,.4)}if(e.mild&&t>13){e.end=T();return}
  e.rec.push({t,x:m.x,y:m.y,dir:m.dir,f:m.mv?1+(m.step|0)%4:0,flip:m.flip,sw:m.sw,aim:m.aim,st:Math.floor(m.step||0),hit:e.hitNow||0,inn:s.rm[s.I(m.x,m.y)]-1===e.R.id});e.hitNow=0;while(e.rec.length>1&&e.rec[1].t<t-LATE){const a=e.rec.shift();if(a.hit)e.play=1}
  const c=e.rec[0];if(t<LATE)return;const was=e.c;e.c=c;const w=ward(c.x,c.y);e.u=clamp(e.u+dt*(w||e.off>0||!c.inn?-3:1.4));e.off-=dt;if(!was)breath(c.x,c.y,.12);
  if(was&&c.st!==was.st&&c.f&&!(c.st%2))fx('step0',c.x,c.y,1.5,.78);const sw=c.sw>0&&!(was&&was.sw>0)||e.play;e.play=0;if(sw){e.sw=T();fx('swing',c.x,c.y,.8,.8);if(e.u>.4&&!e.mild&&hy(c.x-q.x,c.y-q.y)<2.3)strike(q,1);const d=dist(c.x,c.y),a=Math.atan2(m.y-c.y,m.x-c.x),da=Math.abs(((a-c.aim+Math.PI*3)%TAU)-Math.PI);if(e.u>.6&&d<1.7&&da<1.1&&touch(e,c.x,c.y))e.off=2}
  if(e.u>.7&&!e.mild&&dist(c.x,c.y)<.62&&touch(e,c.x,c.y))e.off=2},
 draw(e){const c=e.c;if(c&&e.u>.02){const sw=T()-(e.sw||-9),k=mine(c.dir,sw<.3?0:c.f,sw<.3?'swing'+clamp(Math.floor(sw*10),0,2):'');LK.shape(k,c.x,c.y,e.u,{flip:c.flip&&c.dir===2,from:[e.src[0].x,e.src[0].y],hot:.1});LK.cold(c.x,c.y,.35);if(!e.mild)LK.mark(c.x,c.y,.35,.62)}},
 fall:e=>e.c?[[mine(e.c.dir,0,''),e.c.x,e.c.y]]:[]};
// ---------- the picture house, and any first place: nothing to fight, only signs
const row=q=>[q.x,q.y];
function signs(s){const v=s.v,cin=v.th==='cinema',S=s.by.S,g={cin,heads:[],t:0,cough:0,coughAt:R_(55,80),steps:0,br:0,brN:0,still:0,full:[],pr:[]},r=new Rng(v.seed+91);
 if(cin){const st=s.ob.filter(q=>q.t==='r4_seats'&&q.rm===S.id&&(q.silt||0)<2&&(q.v||0)%6!==5);g.st=st;const at_=(q,i)=>({x:q.x-2+i,y:q.y,z:q.y*TS-1.5,n:r.int(3),u:0,f:0});const pool=st.slice();for(let k=0;k<6&&pool.length;k++){const q=pool.splice(r.int(pool.length),1)[0],i=r.int(4);g.heads.push(at_(q,i));if(k===1||k===3)g.heads.push(at_(q,i+1))}if(g.heads[2])g.heads[2].look=1;for(const q of st)for(let i=0;i<5;i++)if(r.chance(.6))g.full.push(at_(q,i));const c=st[r.int(st.length)]||{x:S.cx,y:S.cy};g.c=[c.x+1,c.y]}else{const q=(s.quiet||[])[1]||[S.cx,S.cy];g.c=[q[0],q[1]]}return g}
function signTick(g,s,dt){const m=you(),S=s.by.S,inS=V().room===S.id,film=s.film?T()-s.film.t:-1;g.t+=dt;g.still=m.mv?0:g.still+dt;
 for(const h of g.heads){if(h.f){h.f+=dt;continue}const b=s.v.pow?0:near(s,h.x,h.y-1),d=dist(h.x,h.y);if(d<5.4||b>.42||s.v.pow&&h.u>.1){if(h.u<.25){if(d<5.4)h.f=9;continue}if(h.look&&!h.lk){h.lk=T();fx('creak',h.x,h.y,.35,.7)}if(h.look&&T()-h.lk<.7)continue;h.f=.01;seatThump(h.x,h.y,.4);air(h.x,h.y,{f:1500,to:300,d:1.1,v:.08,up:.15})}else h.u=clamp(h.u+dt*(b>.05&&inS&&d<15?.55:-.8))}
 if(film>=0&&film<9&&!g.fd){if(film<4.4)g.fu=clamp((g.fu||0)+dt*1.4);else{g.fd=T();air(S.cx,S.y+12,{f:1200,to:200,d:2,v:.1,up:.2})}}
 if(s.eye||s.cine)return;
 // a seat goes up, somebody walks along the row and does not stop at the wall
 if(!g.steps&&inS&&g.t>22&&!s.v.haunt.steps){let q=null;if(g.cin){for(const o of g.st){const d=dist(o.x,o.y);if(d>4.5&&d<10&&(!q||d<q[2]))q=[o.x,o.y,d]}}else{const o=(s.quiet||[]).find(o=>s.by[o[2]]===S&&dist(o[0],o[1])>4&&dist(o[0],o[1])<12);if(o)q=o}if(q){g.steps=1;s.v.haunt.steps=1;g.dir=q[0]>m.x?1:-1;if(g.dir>0?S.x+S.w-q[0]<4:q[0]-S.x<4)g.dir*=-1;g.sx=q[0];g.sy=q[1]+(g.cin?.75:.3);g.w=0;g.sT=T();if(g.cin)seatThump(q[0],q[1],.9);else fx('creak',q[0],q[1],.6,.8);g.end=g.dir>0?S.x+S.w-.15:S.x+.15}}
 if(g.steps===1&&T()-g.sT>1.1){g.w-=dt;if(g.w<=0){g.w=.46;g.sx+=g.dir*.72;g.k=!g.k;const out=(g.end-g.sx)*g.dir<=.1;g.pr.push({x:out?g.end:g.sx,y:g.sy+(g.k?.13:-.13),f:g.k,cut:out,t:T()});if(!out){fx('step0',g.sx,g.sy,1.7,.78);GL.ripple&&s.water[s.I(g.sx,g.sy)]&&GL.ripple(g.sx*TS,g.sy*TS,.4)}else{g.steps=2;fx('step0',g.sx,g.sy,.8,.6);const b=s.v.haunt.bits=s.v.haunt.bits||[];if(!b.length)b.push([+(g.end-g.dir*.75).toFixed(2),+g.sy.toFixed(2)])}}}
 if(g.cough<3&&inS&&g.t>g.coughAt&&hy(g.c[0]-m.x,g.c[1]-m.y)>5){g.cough++;g.coughAt=g.t+R_(80,130);cough(...g.c)}
 // your breath, and one more
 if(!inS&&g.brN<2&&g.t>g.br&&g.still>2.6){if(!g.bt||T()-g.bt>2.5){g.bt=T();g.bn=(g.bn||0)+1;const f=m.dir===2&&!m.flip?1:-1;puff(m.x,m.y-1.35,m.dir===2?(m.flip?-1:1):0,0);if(g.bn>1){puff(m.x+f*-.95,m.y-1.42,f*.5,0);breath(m.x-f*.95,m.y,.05)}if(g.bn>5){g.bn=0;g.brN++;g.br=g.t+60}}}else if(m.mv&&g.bn){if(g.bn>1){g.brN++;g.br=g.t+45}g.bn=0}
 // two shadows on the screen
 if(g.cin){const R=S,on=inS&&m.y-R.y<9.5&&Math.abs(m.x-R.cx)<14&&(s.v.pow||near(s,clamp(m.x,R.cx-11,R.cx+11),R.y+.6)>.07);g.sc=clamp((g.sc||0)+dt*(on?1:-2));if(on&&!g.sh)g.sh={x:m.x+(m.x>R.cx?-3.4:3.4),u:0,w:0};const h=g.sh;if(h&&!h.done){h.u=clamp(h.u+dt*(on?.5:-1));if(on&&g.still>1.8&&h.u>.9)h.go=h.go||(m.x>h.x?-1:1);if(h.go){h.x+=h.go*dt*1.5;h.w+=dt*1.5*1.9;const k=Math.floor(h.w);if(k!==h.k){h.k=k;fx('step0',h.x,R.y+1,.9,.75)}if(Math.abs(h.x-R.cx)>11.8)h.done=1}}}}
function signDraw(g,s,w){const t=T();for(const h of g.heads){if(h.u<.02||h.f>2.8)continue;const k=man(h.n,h.lk&&!h.f?0:1);LK.shape(k,h.x,h.y-.95,h.u,{z:h.z,rim:.9,dim:1,fall:h.f||0,from:[h.x,h.y+.2]})}
 if(g.fu&&(!g.fd||t-g.fd<2.8))for(const h of g.full){if(h.x<w.x0-1||h.x>w.x1+1||h.y<w.y0-1||h.y>w.y1+3)continue;const f=g.fd?t-g.fd+.001:0;if(!f){GL.sprite(get(man(h.n,1),0,'b'),h.x*TS,(h.y-.95)*TS,{z:h.z,flat:1,sink:0,glow:0,a:g.fu});continue}if(f<2.4){const b=ART[man(h.n,1)],G_=grains(man(h.n,1));for(let i=0;i<26;i++){const[x,y,q,p]=G_[i*5%G_.length],e=Math.max(0,f-q*.4);GL.sprite(grain(INK[2],0),h.x*TS+x+Math.sin(p)*e*5,(h.y-.95)*TS+Math.min(8,y+e*e*140),{s:.5+.5*(i&1),flat:1,sink:0,z:h.z,a:clamp(2.2-f)})}void b}}
 for(const p of g.pr){const a=t-p.t;if(a>90)continue;const q=LK.print(p.f?1:0);GL.sprite(p.cut?{...q,x:g.dir>0?q.x:q.x+3,w:3}:q,p.x*TS,p.y*TS+2,{flat:1,sink:0,z:-5e8,a:clamp((90-a)/30)});if(a<.5&&near(s,p.x,p.y)>.02)GL.light(p.x*TS,p.y*TS,20,[.5,.62,.75],.4*(1-a*2),0,6)}
 if(g.sc>.02&&g.cin){const R=s.by.S,m=you(),z=R.y*TS+.6,d=clamp((m.y-R.y)/9),put=(x,k,a,f)=>GL.sprite(LK.shadowMan(k),x*TS,R.y*TS-26+d*10,{sx:1+d*.25,sy:1+d*.25,flat:1,sink:0,z,a:a*.72,flip:f});GL.light(m.x*TS,(R.y+1)*TS,190,[1,.72,.42],.55*g.sc,0,40);put(m.x+(m.x-R.cx)*.06,m.mv?Math.floor(m.step)%2:0,g.sc,m.flip);const h=g.sh;if(h&&!h.done&&h.u>.02)put(h.x,h.go?Math.floor(h.w)%2:0,g.sc*h.u,h.go<0)}}
let puffs=[];function puff(x,y,dx,dy){puffs.push({x:x+dx*.35,y,dx,dy,t:T()})}
function puffDraw(){const t=T();puffs=puffs.filter(p=>t-p.t<1.9&&t>=p.t);for(const p of puffs){const a=(t-p.t)/1.9,k=1-Math.pow(1-a,2);GL.sprite(LK.cloud(Math.min(3,Math.floor(a*5))),(p.x+p.dx*k*.75)*TS,(p.y+p.dy*k*.55-k*.16)*TS+7,{flat:1,sink:0,z:(p.y+1.4)*TS+5,flip:p.dx<0,a:Math.min(1,a*8)*(1-a)*1.1})}}
// ---------- what is where. One new kind in a place, shown once beforehand, and never more than two old ones
function setup(s){const v=s.v,h=v.haunt=v.haunt||{broke:{},bits:[]};h.broke=h.broke||{};h.bits=h.bits||[];G.haunt=G.haunt||{k:0};beads=[];W={s,L:[],t0:T(),far:0,sg:null,beds:[]};
 if(v.th==='cinema'||!v.ord&&!h.k&&!G.haunt.k){W.sg=signs(s);return}
 if(!h.k){G.haunt.k=Math.min(6,(G.haunt.k||0)+1);h.k=G.haunt.k}const k=h.k,o=i=>1+Math.floor(hash2(v.seed+i*7,k)*(k-1)),L_=[['M',k,1,0],['B',k,0,0]];if(k===1)L_.push(['G',1,0,1]);else{L_.push(['G',o(1),0,1]);if(k>2){let a=o(2);if(a===o(1))a=1+a%(k-1);L_.push(['O',a,0,1])}}
 for(const[c,n,mild,hard]of L_){const R=s.by[c];if(!R)continue;const key=c+n;if(h.broke[key]){if(h.broke[key].x)W.beds.push(h.broke[key]);continue}W.L.push({k:n,K:KIND[n],R,key,mild,hard,src:[],asleep:1,out:0})}
 if(h.turn&&W.L.length)W.tb={x:h.turn[0],y:h.turn[1],u:0,t:0}}
function wakeUp(e,s){const n=e.n,sh=e.shrink;beads=beads.filter(b=>b.e!==e);Object.assign(e,{src:[],asleep:0,out:0,u:0,st:'',t:0,stoop:0,c:null});e.K.make(e,s,e.R);if(n&&!e.mild&&e.k===1)e.n=n;if(sh){e.shrink=sh;for(let i=0;i<sh;i++)e.src[i].dead=1;beads=beads.filter(b=>!b.dead)}air(e.R.cx,e.R.cy,{f:300,to:150,d:2,v:.09,ty:'lowpass'})}
Object.assign(LK,{shape,mark,lane,cold,dead,signDraw,puffDraw,bead,pinch,star,print,cloud,shoot,bedArt,shadowMan});
const S={KIND,look:LK,pic:k=>{({sheet,tall}[k]||(()=>{}))();return ART[k]},sounds:{cough,call,breath},get W(){return W},dim:()=>dimK,puff,strike,setup,
 tick(l,dt){if(!is(l)){if(W){W=null;beads=[];quiet();dimK=1}return}if(!W||W.s!==l)setup(l);const s=l,m=you(),rm=V().room;wards=plantsIn(s);if(hid())wards.push({x:G.me.x,y:G.me.y,r:2.2});dimK=lerp(dimK,1,clamp(dt*3));hum();if(W.sg){signTick(W.sg,s,dt);return}if(s.eye||s.cine||Space.to||Game.busy){W.t0=Math.max(W.t0,T()-1.2);return}
  {const S0=s.by.S,d=rm===S0.id?0:hy(m.x-s.stair[0],m.y-s.stair[1]);if(d>W.far){W.far=d;s.v.haunt.turn=[+m.x.toFixed(1),+m.y.toFixed(1)]}}
  for(const e of W.L){if(e.end){if(!e.fell){e.fell=1;e.dr=e.K.fall(e)||[];beads=beads.filter(b=>b.e!==e);if(e.k===3&&!e.mild)s.v.haunt.broke[e.key]={x:e.x,y:e.y};if(e.k===3)W.beds.push({x:e.x,y:e.y});air(e.src[0].x,e.src[0].y,{f:900,to:140,d:2.2,v:.16,up:.08})}continue}
   const inn=rm===e.R.id;if(e.asleep){if(inn&&T()-W.t0>1.2){e.wt=(e.wt||0)+dt;if(e.wt>.6)wakeUp(e,s)}continue}if(!inn){e.out+=dt;if(e.out>.9){e.asleep=1;e.wt=0;e.fd=T();e.dr=e.K.fall(e)||[];beads=beads.filter(b=>b.e!==e)}continue}e.out=0;e.t+=dt;e.K.tick(e,dt,s)}
  W.L=W.L.filter(e=>!(e.end&&T()-e.end>3));
  let b=null,bd=5;for(const q of beads){const d=dist(q.x,q.y);if(d<bd){b=q;bd=d}}if(b&&T()-(W.br||0)>2.3){W.br=T();const a=Math.atan2(b.y-m.y,b.x-m.x);puff(m.x,m.y-1.35,Math.cos(a),Math.sin(a))}
  const q=W.tb;if(q&&!q.done){const d=dist(q.x,q.y);if(!q.on){if(d<8&&d>2&&s.rm[s.I(q.x,q.y)]-1===rm&&near(s,q.x,q.y)>.02)q.on=1}else{q.t+=dt;q.u=clamp(q.u+dt*(q.t>5.4||d<1.5?-1.2:1));if(q.t>2.2&&q.u>.3){const a=Math.atan2(s.stair[1]-q.y,s.stair[0]-q.x);q.a=a;q.x+=Math.cos(a)*dt*2.2;q.y+=Math.sin(a)*dt*2.2;q.w=(q.w||0)+dt*4;const k=Math.floor(q.w);if(k!==q.k){q.k=k;fx('step0',q.x,q.y,1,.8)}}if(q.t>1&&q.u<=0)q.done=1}}},
 draw(l,w){if(!W||W.s!==l||!is(l))return;LK.puffDraw();const s=l,t=T(),m=you();for(const b of s.v.haunt.bits){if(b[0]<w.x0-1||b[0]>w.x1+1)continue;const d=dist(b[0],b[1]);GL.sprite(LK.pinch(),b[0]*TS,b[1]*TS+4,{flat:1,sink:0,z:-4.9e8});GL.sprite(LK.bead(),b[0]*TS+2,b[1]*TS+1,{sink:0,flat:1,s:.6,glow:near(s,b[0],b[1])>.03?1:0});if(d<6&&carry()&&(t*.4+b[0])%1<.16)GL.sprite(LK.star(),b[0]*TS+1,b[1]*TS,{s:.6,flat:1,sink:0,z:b[1]*TS+3,a:Math.sin((t*.4+b[0])%1/.16*Math.PI)*.8})}
  if(W.sg){LK.signDraw(W.sg,s,w);return}for(const b of W.beds)KIND[3].still(b);
  const q=W.tb;if(q&&q.on&&!q.done){const dx=q.t>2.2?Math.cos(q.a||0):0,dy=q.t>2.2?Math.sin(q.a||0):-1,dir=Math.abs(dx)>Math.abs(dy)?2:dy>0?0:1;LK.shape(mine(dir,q.t>2.2?1+Math.floor(q.w||0)%4:0,''),q.x,q.y,q.u,{flip:dir===2&&dx<0});LK.cold(q.x,q.y)}
  for(const e of W.L){if(e.dr&&(e.end||e.asleep)){const f=t-(e.end||e.fd);if(f<2.6&&f>=0)for(const[k,x,y,fl]of e.dr)LK.shape(k,x,y,1,{fall:f+.001,flip:fl});if(e.end&&e.k===5&&!e.mild&&f<1)void 0;continue}if(e.asleep||e.end)continue;e.K.draw(e);
   if(!e.mild)for(const b of e.src){if(b.dead||e.k!==5&&!b.on)continue;const y=b.in?b.y-.55:b.y,z=b.in?b.y*TS+3:e.k===3?b.y*TS+12:b.y*TS+2,d=dist(b.x,b.y),h=t-(b.hit||-9),lit=near(s,b.x,b.y)>.04||s.v.pow;if(b.shell>0){for(let i=0;i<34;i++){const a=i*2.4+t*.5,r=.32+.2*hash2(i,3),z_=hash2(i,8);if(i%4<(b.crack||0))continue;GL.sprite(grain(i%3?INK[2]:PALE[0],i%3?0:.5),(b.x+Math.cos(a)*r*(1-z_*.5))*TS,(b.y-z_*.75+Math.sin(a)*r*.5)*TS,{s:i%2?1:1.5,flat:1,sink:0,z:b.y*TS+Math.sin(a)*4+2})}}
    const jx=h<.18?Math.sin(h*60)*1.5:0;GL.sprite(LK.bead(),b.x*TS+jx,y*TS,{flat:1,sink:0,z,s:h<.1?1.3:1,glow:lit?1:.35,em:h<.12?.35:0});GL.light(b.x*TS,y*TS-2,22,[.45,.62,.9],lit?.18:.14,0,8);
    const far_=torch()?11:3.4;if((torch()||carry()||s.v.pow)&&d<far_){const c=(t*.62+b.x*.37)%1;if(c<.3){const k=Math.sin(c/.3*Math.PI);GL.sprite(LK.star(),b.x*TS,y*TS-1,{flat:1,sink:0,z:z+2,a:k*clamp((far_-d)/3,.35,1)});if(torch())GL.light(b.x*TS,y*TS-3,26,[1,.8,.5],k*.45,0,10)}}}}},
 thing(o,l){if(!W||W.s!==l||!is(l)||W.sg||l.eye)return null;for(const e of W.L){if(e.asleep||e.end||e.mild)continue;for(const q of e.src)if(q.on&&!q.dead&&Math.abs(o.wx-q.x)<.95&&o.wy<q.y+.7&&o.wy>q.y-1.7)return{t:'hnt',own:S,q,x:q.x,y:q.y,name:'',sub:''};if(e.K.hits)for(const p of e.p)if(p.u>.7&&Math.abs(o.wx-p.x)<.6&&o.wy<p.y+.4&&o.wy>p.y-2)return{t:'hnt',own:S,p,e,x:p.x,y:p.y,name:'',sub:''}}return null},
 do(T_){const m=you();if(m.sw>.05)return;m.sw=.3;m.swT=T();Juice.sound('swing');if(T_.q)strike(T_.q);else T_.e.K.hits(T_.e,(x,y)=>Math.abs(x-T_.p.x)<.1&&Math.abs(y+.5-T_.p.y)<.1)}};
// a blade in the hand hits whatever stands in its arc
let tied=0;S.init=()=>{if(tied)return;tied=1;const was=Foes.swing;Foes.swing=function(...a){const m=you(),b=m.sw>0,r=was.apply(this,a);if(!W||W.sg||b||!(m.sw>0)||!is(L()))return r;const f=(x,y)=>{const dx=x-m.x,dy=y-m.y+.1,d=hy(dx,dy),da=Math.abs(((Math.atan2(dy,dx)-m.aim+Math.PI*3)%TAU)-Math.PI);return d<2.1&&(da<1.25||d<.6)};for(const e of W.L.slice()){if(e.asleep||e.end||e.mild)continue;if(e.K.hits)e.K.hits(e,f);else for(const q of e.src.slice())if(q.on&&!q.dead&&f(q.x,q.y))strike(q)}return r}};
return S})();
