'use strict';
// ---------- pace. Watches how fast the game runs on this computer and keeps it near the speed you asked for.
// What costs most and is noticed least goes first, in small steps; it comes back only when there is clear room, and what fitted is remembered.
// Pace.v holds plain numbers for the others to read: 0 off, 1 lighter, 2 full. A box you unchecked stays off, a box you checked by hand stays on.
const Pace=(()=>{
const KEY='oneplant.pace',now=()=>performance.now(),mn=Math.min,mx=Math.max;
// in the order of the page. Third: is there a lighter way of doing it
const LIST=[['colour','Colour mood'],['eyes','Eyes adjusting'],['beams','Light beams',1],['bounce','Bounced colour'],['water','Real water',1],['wet','Wet surfaces'],['leaves','Glowing leaves',1],['tiny','Tiny shadows',1],['air','Living air',1],['moon','Moonlight'],['haze','Distance haze',1],['fire','Dancing firelight'],['cliff','Cliff shadows',1],['plant','Plant shadows'],['glow','Glow'],['refl','Reflections',1],['mist','Mist'],['wind','Wind in plants']].map(([id,name,light])=>({id,name,light:!!light}));
const FX={};for(const q of LIST)FX[q.id]=q;
// what is lowered when the graphics card is the slow one: [dial, down to, share of a full picture's cost]. Hidden dials first, the picture's own scale last.
// The shares are worked out from pixels and looks per pixel at 1080p; they only decide how big the first step is, measuring does the rest
const G_=[['map',1,3],['soft',1,2],['light',1,5],['tiny',1,3],['beams',1,3],['water',1,1.5],['map',0,1.5],['air',1,2],['light',0,2],['leaves',1,.5],['refl',1,2],['q',1,9],['soft',0,4],['tiny',0,3],['bounce',0,3],['view',1,15],['beams',0,3],['air',0,2],['haze',1,1.5],['q',0,9],['glow',0,3],['water',0,1.5],['refl',0,2],['leaves',0,.5],['wet',0,1],['mist',0,2],['haze',0,1.5],['plant',0,3],['cliff',1,3],['view',0,8],['cliff',0,5]];
// and when the processor is the slow one
const C_=[['parts',.6,6],['far',1,6],['parts',.3,6],['far',0,8],['parts',.12,4]];
const PRE={everything:{},balanced:{tiny:1,beams:1,air:1,water:1,refl:1},fast:{tiny:0,beams:0,bounce:0,air:0,refl:0,wet:0,glow:0,leaves:1,water:1,haze:1,cliff:1}};
const v={},me={v,list:LIST,aim:60,self:true,meter:false,fps:0,ms:0,js:0,gpu:0,low:false};
let late=false,box={},hand={},g=0,c=0,div=1,store={},name='',test=null,gl=null,ext=null;
// a phone or tablet: fingers, no mouse. It starts in the middle and climbs, and rather goes to an even 30 than give up the look
const phone=(()=>{try{return matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches&&(navigator.maxTouchPoints||0)>0||/iPhone|iPad|Android/.test(navigator.userAgent)}catch(e){return false}})();me.phone=phone;
const at=(d,to)=>G_.findIndex(q=>q[0]===d&&q[1]===to)+1,floor=()=>phone?at('view',1):G_.length;
// which dials this build of the game answers to
let HAS=null;const has=d=>!HAS||!!HAS[d];
const base=id=>box[id]===undefined?2:box[id];
// what each dial stands at now
function set(){for(const q of LIST)v[q.id]=base(q.id);v.map=v.soft=v.light=v.q=v.view=v.far=2;v.parts=1;
 if(test===null&&me.self||typeof test==='object'&&test){const a=test?test.g:g,b=test?test.c:c;for(let i=0;i<a;i++){const[d,to]=G_[i];if(!hand[d]&&(to!==1||!FX[d]||FX[d].light))v[d]=mn(v[d],to)}for(let i=0;i<b;i++)v[C_[i][0]]=mn(v[C_[i][0]],C_[i][1])}
 const o=typeof GL==='undefined'?null:GL;if(o){if(late)o.opt=v.q;else{const f=o.qForce!==undefined?o.qForce:typeof G!=='undefined'&&typeof G.opt==='number'?G.opt:o.opt;o.q=f!==undefined&&f!==null?clamp(f|0,0,2):v.q}if(o.reView)o.reView(v.view)}}
// does this rung change anything for this player? Empty ones are walked over
const real=(A,i)=>{const[d,to]=A[i];if(!has(d))return false;if(A===C_)return true;if(hand[d]||to===1&&FX[d]&&!FX[d].light||FX[d]&&base(d)<=to)return false;return true};
const next=(A,n)=>{let i=n;while(i<A.length&&!real(A,i))i++;return mn(A.length,i+1)},prev=(A,n)=>{let i=n-1;while(i>0&&!real(A,i))i--;return mx(0,i)};
const share=(a,b)=>{let s=0;for(let i=a;i<b;i++)if(real(G_,i))s+=G_[i][2];return s};
// ---------- keeping
const spot=()=>name+'|'+me.aim+'|'+(typeof innerHeight==='number'?Math.round(innerHeight/200):0);
function keep(){try{const k=spot();delete store[k];store[k]=[g,c,div];const a=Object.keys(store);while(a.length>12)delete store[a.shift()];localStorage.setItem(KEY,JSON.stringify({v:1,box,hand,aim:me.aim,self:me.self,meter:me.meter,fit:store}))}catch(e){}}
function recall(){const q=store[spot()];if(Array.isArray(q)&&q.every(Number.isFinite)){g=clamp(q[0]|0,0,G_.length);c=clamp(q[1]|0,0,C_.length);div=q[2]===2?2:1}else{c=0;div=1;g=me.soft?G_.length:phone?at('leaves',1):0}fresh()}
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&typeof o==='object'){for(const k in o.box||{})if(FX[k]&&[0,1,2].includes(o.box[k]))box[k]=o.box[k];for(const k in o.hand||{})if(FX[k])hand[k]=1;if(Number.isFinite(o.aim)&&o.aim>=0)me.aim=o.aim;me.self=o.self!==false;me.meter=!!o.meter;if(o.fit&&typeof o.fit==='object')store=o.fit}}catch(e){}
try{me.low=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=2}catch(e){}
// ---------- the clock. beat: called by the browser, gives the seconds to play, or -1 to sit this one out
let long=0,lastB=0,lastD=0,tick=16.7,ticks=[],t0=0,born=0,away=0,skipT=0;
function beat(n){const d=n-lastB;lastB=n;if(!born)born=n;
 if(d>1&&d<40){ticks.push(d);if(ticks.length>=50){const a=ticks.sort((x,y)=>x-y)[10];/* what the screen can do is the shortest time seen again and again, not the usual one */tick=a<tick?a:mn(a,tick*1.02);tick=clamp(tick,3.5,17.2);ticks=[]}}
 // another window in front: half the work is enough. In a hidden tab the browser stops calling by itself
 const back=typeof document!=='undefined'&&document.hasFocus&&!document.hasFocus();if(back&&!away)away=n;else if(!back&&away){away=0;fresh()}
 const calm=away&&n-away>4000;let k=mx(div,me.aim?mx(1,Math.floor(1000/me.aim/tick+.12)):1);if(calm)k=mx(k,Math.round(33/tick));
 if(!lastD)lastD=n-tick;const e=n-lastD;if(e<(k-.5)*tick)return-1;lastD=n;t0=now();
 if(e>400&&(e>3000||++long<3)){fresh();return e>3000?0:.25}if(e<=400)long=0;                       // the tab slept, or something held everything up. Nobody plays through that
 if(!calm)look(e);start();return mn(.25,e/1000)}
const goal=()=>mx(me.aim?1000/me.aim:tick,tick*div)*1;
// a long step is played in short ones, so that nothing runs slow or walks through a wall
const cut=dt=>mx(1,mn(6,Math.ceil(dt/.0501)));me.cut=cut;
// ---------- how long the card takes, where the browser tells
let qs=[],on=false,qk=0;
function start(){if(!ext||on||qs.length>3||++qk%3)return;const q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q);qs.push(q);on=true}
function done(){const t=now()-t0;js.push(t);if(on){gl.endQuery(ext.TIME_ELAPSED_EXT);on=false}
 while(qs.length&&!(on&&qs.length===1)&&gl.getQueryParameter(qs[0],gl.QUERY_RESULT_AVAILABLE)){const q=qs.shift(),bad=gl.getParameter(ext.GPU_DISJOINT_EXT);if(!bad)gp.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);gl.deleteQuery(q)}
 if(me.meter)show()}
// ---------- looking at the last stretch of pictures and deciding
let ms=[],js=[],gp=[],sum=0,wait=0,upAt=0,upGap=9000,tried=0,was=null,good=0,saved=0,museT=0,odd=0;
function fresh(){ms=[];js=[];gp=[];sum=0;wait=6}
// the middle of a list, and its mean without the worst tenth: one hitch while something loads is not a slow computer
const mid=a=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[s.length>>1]},most=a=>{const s=a.slice().sort((x,y)=>x-y),n=mx(1,Math.floor(s.length*.9));let t=0;for(let i=0;i<n;i++)t+=s[i];return t/n};
function look(e){if(wait>0){wait--;js.length=0;gp.length=0;return}ms.push(e);sum+=e;const T=now(),young=T-born<20000;if(sum<(young?600:1500)||ms.length<(young?10:24)&&sum<2500)return;
 const m=most(ms),j=mid(js),q=gp.length>2?mid(gp):0;me.ms=m;me.js=j;me.gpu=q;me.fps=1000/m;fresh();wait=0;if(!me.self||typeof test==='number')return;judge(m,j,q,T)}
function judge(m,j,q,T){const G0=goal(),slow=m>G0*(was?1.03:1.07),F=floor();
 // the browser or the battery holds the pictures back, not the work: nothing to win by lowering
 if(slow&&q&&mx(q,j)<G0*.6){odd++;return}
 // the language model is thinking on the same computer: it waits, the picture stays
 if(slow&&typeof Muse!=='undefined'&&Muse.busy){museT=T+60000;return}
 // the last step up did not fit: back at once, and longer until the next try
 if(was&&T-upAt<9000&&slow){[g,c,div]=was;was=null;upGap=mn(600000,upGap*2.5);good=0;apply(T);return}
 if(slow){good=0;if(T<hold)return;const cpu=j>m*.55&&j>q*1.1||!!q&&q<G0*.8&&j>G0*.8;
  // much was lowered and nothing got quicker: then it is not the pictures (a battery saver gives 30 and no more). Put them back and leave it
  if(from&&!cpu&&!q&&share(from[0],g)>30&&m>from[2]*.93&&m<40){g=from[0];c=from[1];from=null;hold=T+240000;odd+=9;if(m<37&&div===1)div=2;apply(T);return}
  if(!from||m<from[2]*.8&&from[3]!==g)from=[g,c,m,g];
  const g0=g,c0=c;
  if(cpu&&next(C_,c)<=C_.length&&c<C_.length)c=m>G0*1.6?next(C_,next(C_,c)):next(C_,c);
  else if(g<F){const want=(1-G0*.92/(q&&q>j?mx(q,G0*.93):m))*100;let n=next(G_,g);if(m>G0*1.3)while(n<F&&share(g,n)<want*(q?1:.8))n=next(G_,n);g=mn(n,F)}
  // everything is lowered and it still falls short: an even half is calmer to look at than an uneven most
  else if(div===1&&G0<25){div=2;from=null;if(phone&&m<34&&!me.soft)g=mn(g,at('leaves',1));if(phone)hold=0}
  else if(g<G_.length&&!cpu)g=next(G_,g);
  if(g!==g0||c!==c0||div===2&&g0>=F)apply(T);return}
 from=null;good++;if(was&&T-upAt>9000){was=null;upGap=mx(first,upGap*.8)}
 if(good>5&&T-saved>20000){saved=T;keep()}
 if(!(g||c||div>1)||good<(T-born<30000?2:3)||T-upAt<upGap)return;const i=prev(G_,g),cost=i<g?share(i,g):0,left=100-share(0,g);
 if(c&&(!q||j<G0*.55)&&j<G0*.6){step(T,()=>c=prev(C_,c))}
 else if(g&&j<G0*.75&&(!q||q*(1+cost/mx(12,left))*1.12<G0*.86)){step(T,()=>{g=i})}
 else if(!g&&!c&&div>1&&j<tick*.75&&(!q||q<tick*.8))step(T,()=>div=1)}   // all is back and there is room: the full rate is tried again
const first=phone?3500:9000;let from=null;upGap=first;
let hold=0;const step=(T,f)=>{was=[g,c,div];f();upAt=T;good=0;apply(T)};
function apply(T){set();fresh();wait=8;saved=T;setTimeout(keep,3000)}
// ---------- the small reading in the corner
let box_=null,sT=0;function show(){const t=now();if(t-sT<500)return;sT=t;if(!box_){box_=document.createElement('div');box_.id='pacem';box_.style.cssText='position:fixed;left:8px;bottom:8px;z-index:60;pointer-events:none;font:20px/1 "Jersey 10",monospace;color:#ffe9b8;text-shadow:0 0 2px #2a1638,0 2px 0 #2a1638;opacity:.85';document.body.append(box_)}box_.textContent=me.fps?Math.round(me.fps)+' a second':'';}
const tell=()=>{set();fresh();keep()};
Object.assign(me,{beat,done,set,goal,
 // called once by gl.js when the picture is set up
 gl(x,n,soft){gl=x;name=String(n||'?').replace(/[^\w ]/g,'').slice(0,60);me.soft=!!soft;ext=x.getExtension('EXT_disjoint_timer_query_webgl2');recall();set()},
 want:id=>base(id)>0,
 choose(id,on){if(!FX[id])return;box[id]=on?2:0;if(on)hand[id]=1;else delete hand[id];tell()},
 preset(k){box={...PRE[k]};hand={};tell()},
 setAim(n){me.aim=mx(0,+n||0);div=1;upGap=first;hold=0;from=null;was=null;born=now();recall();tell()},
 setSelf(b){me.self=!!b;if(b){born=now();recall()}else div=1;tell()},
 setMeter(b){me.meter=!!b;if(!b&&box_){box_.remove();box_=null}keep()},
 resting(){const o=[];for(const q of LIST){const b=base(q.id);if(b&&v[q.id]<b)o.push({id:q.id,name:q.name,how:v[q.id]?'lighter':'resting'})}return o},
 // is there room for the language model now? Always while you read or sleep; otherwise only when the game runs well
 room(){const t=now();if(typeof Game!=='undefined'&&(Game.manual||Game.paused||Game.busy)||typeof UI!=='undefined'&&(UI.open||UI.talking))return true;return t>museT&&!(me.ms>goal()*1.3)},
 // for tests: a number keeps everything at the player's own setting, {g,c} sets the rungs, null lets it run
 test(x){test=x===undefined?null:x;set()},G_,C_,judge,recall});Object.defineProperty(me,'rungs',{get:()=>({g,c,div,all:G_.length,tick,goal:goal(),gap:upGap,odd})});
set();
// ---------- loaded after a game that knows nothing of it: join by name. What this build cannot switch is walked over
if(typeof Game!=='undefined'&&typeof GL!=='undefined'&&!GL.paced){late=true;const D=GL.dials||{};HAS={q:1,parts:1,view:GL.reView?1:0,soft:D.soft,light:D.light,glow:D.glow};
 const new_=typeof Light!=='undefined';if(new_)for(const k of(Object.keys(Light.READY||{})))HAS[k]=1;else Object.assign(HAS,{refl:1,mist:1,beams:1,plant:1});if(new_&&typeof Shade!=='undefined')HAS.map=1;
 const e0=GL.end,f0=Game.frame,p0=Game.play,b0=Juice.bit;
 if(!new_)GL.end=function(e){if(!v.refl)e.refl=0;if(!v.mist)e.mist=0;if(!v.beams)e.ray=0;if(!v.plant)e.sunK=0;return e0.apply(this,arguments)};
 // the game's own loop calls frame at every beat of the screen; whether and how much is played is decided here
 Game.frame=function(dt){if(this.manual)return f0.call(this,dt);const d=beat(now());if(d<0)return;try{f0.call(this,d)}finally{done()}};
 Game.play=function(dt){const n=cut(dt);if(n<2)return p0.call(this,dt);G.time-=dt;for(let k=0;k<n;k++){G.time+=dt/n;if(!k||!this.paused&&!UI.open&&!this.busy)p0.call(this,dt/n)}};
 Juice.bit=function(o){if(v.parts<1&&Math.random()>v.parts)return;return b0.call(this,o)};
 const x=GL.cv&&GL.cv.getContext('webgl2');if(x){const q=x.getExtension('WEBGL_debug_renderer_info');me.gl(x,x.getParameter(q?q.UNMASKED_RENDERER_WEBGL:x.RENDERER),GL.soft);
  // a phone takes the picture's memory away when it needs it, mostly while you are elsewhere. The garden is kept, and the page opened afresh where you were
  let lost=0;const again=()=>{if(!lost||document.hidden)return;let n=0;try{n=+sessionStorage.getItem('oneplant.again')||0;if(n>4)return;sessionStorage.setItem('oneplant.again',n+1)}catch(e){}setTimeout(()=>location.reload(),60)};
  GL.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=1;try{if(!Game.demo)Game.save()}catch(q){}Game.manual=true;Game.frame=()=>{};again()});document.addEventListener('visibilitychange',again);setTimeout(()=>{try{sessionStorage.removeItem('oneplant.again')}catch(e){}},60000)}}
return me})();
