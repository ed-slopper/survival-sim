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
