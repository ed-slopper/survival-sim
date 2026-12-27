'use strict';
// ---------- the workbench. Only for building the game: the key left of 1 (~) opens it, and only when the game runs on this computer
// Fast forward lets the whole world live through more moments between two pictures: the clock, plants, seeds, weather, animals and people. You yourself walk at your own pace
const Dev=(()=>{
const HERE=location.protocol==='file:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname),SP_=[1,2,5,10,25,50,100,200,2000],MAX=8,STEP=.05;
let box=null,sign=null,k=0,owe=0,goal=null,days=0,wet=false,safe=false,quick=false,real=1,seen=[],last=0,kept=false;
const ok=()=>HERE&&Game.ready&&!Game.demo&&!!G.land&&!!G.me&&!document.querySelector('.maker');
const live=()=>ok()&&!Game.paused&&!Game.busy&&!UI.open;
// ---- one more moment for everybody but you
const HUSH=['sound','dust','sparks','bit','drop','flash','rustle','pop','heart','tone','noise','shake','stop','wob'],no=()=>{};
function more(ms,done){const t0=performance.now(),m=G.me,was={x:m.x,y:m.y,vx:m.vx,vy:m.vy,go:m.go,mv:m.mv,sw:m.sw,step:m.step,dir:m.dir,flip:m.flip},held={...keys},dn=mouse.down,ax=Input.ax,ay=Input.ay,sv=Game.svT,rest=Rest.tick,land=G.land,deep=G.deep,J={};let n=0;
 for(const q of HUSH)if(typeof Juice[q]==='function'){J[q]=Object.prototype.hasOwnProperty.call(Juice,q)?Juice[q]:null;Juice[q]=no}
 for(const q in keys)keys[q]=0;mouse.down=false;Input.ax=Input.ay=0;Rest.tick=no;m.go=null;m.vx=m.vy=0;
 try{while(live()&&!done(n)&&performance.now()-t0<ms){Game.svT=60;G.time+=STEP;if(wet)water();Game.play(STEP);n++;if(Start.working())Start.flush()}}
 finally{for(const q in J)if(J[q])Juice[q]=J[q];else delete Juice[q];Object.assign(keys,held);mouse.down=dn;Input.ax=ax;Input.ay=ay;Rest.tick=rest;Game.svT=sv;if(G.me===m&&G.land===land&&G.deep===deep&&!G.ride&&!Game.busy)Object.assign(m,was)}
 return n}
let wd=-9;const water=(all)=>{const l=G.land;if(!all&&G.time-wd<2&&G.time>=wd)return;wd=G.time;for(let i=0;i<l.N;i++)if(l.live[i]){Tend.mark(l,i);l.wet[i]=Math.max(l.wet[i],.6)}for(const p of l.plots.values()){p.wet=1;Tend.mark(l,p.i)}if(all)l.dirty=true};
const frame=Game.frame;Game.frame=function(dt){const r=frame.apply(this,arguments);if(!HERE||!G.land||this.demo)return r;
 if(safe&&G.hp<G.maxHp){G.hp=G.maxHp;UI.hearts()}
 if(days&&ok()&&!this.busy&&!this.paused){day();if(!--days){this.save();paint()}return r}
 if(!live()){owe=0;last=0;return r}if(wet)water();dt=Math.min(.05,dt||0);let n=0;
 if(goal!==null){let h=G.hour;more(26,()=>{const a=h,b=G.hour;h=b;const hit=(goal-a+24)%24<=(b-a+24)%24&&b!==a;if(hit)goal=null;return hit});if(goal===null)tell()}
 else if(k){owe=Math.min(owe+dt*(SP_[k]-1),dt*SP_[k]+1);const want=Math.floor(owe/STEP);n=want?more(k===MAX?32:SP_[k]>25?22:14,i=>i>=want):0;owe-=n*STEP}
 const now=performance.now();seen.push([Math.min(1,(now-(last||now-dt*1000))/1000),dt+n*STEP]);last=now;if(seen.length>30){real=seen.reduce((a,q)=>a+q[1],0)/Math.max(.001,seen.reduce((a,q)=>a+q[0],0));seen=[];tell()}return r};
// like a night slept through, without lying down
function day(){const l=G.land;Start.flush();if(wet)water(1);for(let q=Math.max(0,STEPS-(l.st||0));q>0;q--)for(const _ of Start.stepG(l));Game.newDay();G.hour=6.6;if(wet)water(1);l.dirty=true}
const walk=Jump.pace;Jump.pace=function(){return walk.apply(this,arguments)*(quick?3:1)};
// ---- looking from far off. far: how many times more is seen than usual, to each side. Up to what the card can draw in one go (LIVE) it is simply a larger picture.
// Beyond that the land is put together from many pictures (map), a few new ones every moment and the one with you in it each time
let far=1,whole=false,map=null,cv2=null,turn=0,fit='';const LIVE=2.6e6,PART=[1600,900],EDGE=24,NEAR=1.25;
const base=()=>{const d=GL.dpr||1,h=innerHeight*d,s=Math.max(1,Math.round(h/((typeof GL.viewH==='function'?GL.viewH(innerWidth,innerHeight):GL.viewH)||310)));return[innerWidth*d/s,h/s]};
const most=()=>{const l=L(),b=base();return Math.max(l.W*TS/b[0],l.H*TS/b[1])*4},big=()=>{const b=base();return b[0]*b[1]*far*far>LIVE};
function cast(){const on=far>1&&ok(),b=base(),c=!on?null:big()?PART:[Math.round(b[0]*far),Math.round(b[1]*far)],k=c?c.join():'';if(k!==fit){fit=k;GL.cast=c;GL.cv.style.imageRendering=c?'auto':'';GL.resize();Game.cam=null}if(!(on&&big())){map=null;if(cv2){cv2.remove();cv2=null}}return on&&big()}
function look(f){far=clamp(f,1,most());if(far<1.02)far=1;whole=false}
function pieces(g,o,dt){const l=L(),b=base(),d=GL.dpr||1,q=innerHeight*d/(b[1]*far),lw=l.W*TS,lh=l.H*TS,mw=Math.ceil(lw*q),mh=Math.ceil(lh*q);
 if(!cv2){cv2=el('canvas','');cv2.id='farview';cv2.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:auto';GL.cv.after(cv2)}
 const W=Math.round(innerWidth*d),H=Math.round(innerHeight*d);if(cv2.width!==W||cv2.height!==H){cv2.width=W;cv2.height=H}
 if(!map||map.l!==l||map.c.width!==mw||map.c.height!==mh){const c=document.createElement('canvas');c.width=mw;c.height=mh;const x=c.getContext('2d',{alpha:false});x.imageSmoothingQuality='high';x.fillStyle='#15101a';x.fillRect(0,0,mw,mh);if(map&&map.l===l)x.drawImage(map.c,0,0,mw,mh);map={l,c,x,done:map&&map.l===l?map.done:new Set(),seen:map&&map.l===l?map.seen:new Set(),at:null}}
 const vw=W/q,vh=H/q,m=G.me,ox=(whole?lw/2:m.x*TS)-vw/2,oy=(whole?lh/2:(m.y-.8)*TS)-vh/2,sw=PART[0]-EDGE*2,sh=PART[1]-EDGE*2;
 // a piece is put on the map once its rocks are all there (the first time as far as they are)
 const one=(x,y,t,ms,k)=>{GL.part=ms;g.shot=[(x-EDGE+GL.w/2)/TS,(y-EDGE+GL.h/2)/TS];g.cam=null;o(t);const ok_=!Start.building();if(ok_||!map.done.has(k))map.x.drawImage(GL.cv,EDGE,EDGE,sw,sh,x*q,y*q,sw*q,sh*q);if(ok_)map.done.add(k);return ok_},was=g.shot;
 const nx=Math.ceil(lw/sw),ny=Math.ceil(lh/sh),T=[];for(let a=0;a<ny;a++)for(let e=0;e<nx;e++)if((e+1)*sw>ox&&e*sw<ox+vw&&(a+1)*sh>oy&&a*sh<oy+vh)T.push([e*sw,a*sh,e+'.'+a]);const cx=ox+vw/2-sw/2,cy=oy+vh/2-sh/2,fresh_=T.filter(t=>!map.done.has(t[2])).sort((a,b)=>Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy));
 map.n=T.length;GL.scale=innerHeight/PART[1];try{const t0=performance.now();const mine=one(Math.round(clamp(m.x*TS-sw/2,0,lw-sw)),Math.round(clamp(m.y*TS-sh/2,0,lh-sh)),dt,map.at?0:30,'me');/* first all of it without the cliffs, then piece by piece with them */const raw=T.filter(t=>!map.seen.has(t[2]));if(raw.length)for(const w of raw){one(w[0],w[1],0,0,w[2]);map.seen.add(w[2]);if(performance.now()-t0>40)break}else if(mine||map.at)for(let n=0;n<T.length&&(!n||performance.now()-t0<12);n++){const w=map.at&&T.find(t=>t[2]===map.at)||fresh_[0]||T[turn++%T.length],f=!map.done.has(w[2]);map.at=one(w[0],w[1],0,f?45:14,w[2])?null:w[2];if(f)break}}finally{delete GL.part;g.shot=was;/* so that the mouse still points at the right spot */GL.scale=q/d;g.cam=[ox,oy]}
 const x=cv2.getContext('2d',{alpha:false});x.imageSmoothingQuality='high';x.fillStyle='#15101a';x.fillRect(0,0,W,H);x.drawImage(map.c,Math.round(-ox*q),Math.round(-oy*q))}
if(HERE){const draw=Game.draw;Game.draw=function(dt){if(far===1&&!fit||this.shot)return draw.apply(this,arguments);if(!cast())return draw.apply(this,arguments);pieces(this,t=>draw.call(this,t),dt)};
 const end=GL.end;GL.end=function(e){if(!cv2)return end.apply(this,arguments);const c=GL.crt;GL.crt=0;try{return end.call(this,{...e,vig:0,lean:0})}finally{GL.crt=c}};
 const near=Water.closer;Water.closer=function(){return fit?1:near.apply(this,arguments)};
 // the wheel goes on outward while the box is open, and back in at any time
 addEventListener('wheel',e=>{if(!ok()||UI.open||Game.paused||e.target.closest&&e.target.closest('#dev,#saves'))return;const out=e.deltaY>0;if(far===1&&!(box&&out&&GL.zoom<1.01))return;e.preventDefault();e.stopImmediatePropagation();look(far*(out?1.12:1/1.12));tell()},{capture:true,passive:false})}
// ---- what the buttons do. Before the first one the game is kept as it was, to go back to
const keep=()=>{if(kept)return;kept=true;if(typeof Saves!=='undefined'&&Saves.on){Game.save();Saves.keep(1)}};
const speed=n=>{k=clamp(n,0,SP_.length-1);owe=0;goal=null;seen=[];real=k===MAX?Math.max(real,200):SP_[k];if(k)keep();paint()};
const out=()=>{if(G.deep)Game.toTop()},put=(x,y)=>{out();G.me.go=null;Start.resume({x,y});Game.cam=null};
const each_=f=>{const l=G.land;for(let i=0;i<l.N;i++)if(l.live[i]&&!l.can[i])f(l,i)},fresh=()=>{G.land.count();G.land.dirty=true;UI.sig='';UI.bar()};
const mine=()=>(G.species.find(s=>s.count>0)||G.species[0]).id,kids=()=>G.people.filter(p=>p.mum===G.self||p.dad===G.self);
const front=(kind,s,d)=>{const q=Season.state(G.land),T=Season.now();q.f=q.f.filter(f=>f.t+f.d+f.o<T);if(kind)q.f.push({k:kind,t:T-1.2,p:.4,d,o:1.5,s,q:0,a:0,n:7,w1:1,...(kind==='snow'?{c:1}:{})})};
const ACT={
 'Zoom':[['Zoom out',()=>look(far*NEAR)],['Zoom in',()=>look(far/NEAR)],['Whole land',()=>{const l=L(),b=base();look(Math.max(l.W*TS/b[0],l.H*TS/b[1])*1.03);whole=true}],['Normal zoom',()=>look(1),()=>far===1]],
 'Time':[['Go on to morning',()=>{goal=7}],['Noon',()=>{goal=12}],['Evening',()=>{goal=18.5}],['Night',()=>{goal=22}],['Skip 1 day',()=>{days=1}],['Skip 7 days',()=>{days=7}]],
 'Garden':[['Water everything',()=>water(1)],['Keep it all watered',()=>{wet=!wet},()=>wet],['Grow everything up',()=>{each_((l,i)=>{l.age[i]=Math.max(l.age[i],60)});fresh()}],['Make seeds ripe',()=>{each_((l,i)=>{const s=Seeds.bears(l,i);if(s)for(let q=0;q<Seeds.cap(l,i,s);q++)l.sd[i]|=3<<q*3});fresh()}],
  // every ripe seed within 10 squares flies into the bag, the ones lying in the grass too
  ['Collect all seeds',()=>{if(G.deep)return'Only up in the garden';const l=G.land,m=G.me,R=10,sd=Seeds.of(l);let n=0;for(let y=Math.floor(m.y-R);y<=m.y+R;y++)for(let x=Math.floor(m.x-R);x<=m.x+R;x++){if(!l.in(x,y)||Math.hypot(x+.5-m.x,y+.5-m.y)>R)continue;const i=l.I(x,y);if(!l.live[i])continue;const f=Seeds.foot(i,l);let id;while(id=Seeds.take(l,i)){Drops.add('seed',f.x,f.y,{id,z:.6,vx:0,vy:0,vz:0,fly:1,sp:3,wait:Math.min(1,n*.03)});n++}}
   for(const d of Drops.list)if(d.k==='seed'&&!d.fly&&Math.hypot(d.x-m.x,d.y-m.y)<=R){d.fly=1;d.sp=3;d.wait=0;n++}l.dirty=true;return n?n+(n>1?' seeds':' seed'):'No ripe seeds near you'}],
  ['20 more plants',()=>{const l=G.land,W=l.W,id=mine(),cx=l.homeI%W,cy=l.homeI/W|0;let n=0;for(let r=2;r<30&&n<20;r+=2)for(let b=-r;b<=r&&n<20;b+=2)for(let a=-r;a<=r&&n<20;a+=2){if(Math.max(Math.abs(a),Math.abs(b))!==r||!l.in(cx+a,cy+b))continue;const i=l.I(cx+a,cy+b);if(l.live[i]||l.solid[i]||l.can[i]||l.water[i]||l.plots.has(i)||l.floor&&l.floor[i]||l.busy[i]||!Game.free(l,cx+a,cy+b)||Math.hypot(cx+a-G.me.x,cy+b-G.me.y)<1.4)continue;l.live[i]=id;l.age[i]=40;l.soil[i]=Math.max(l.soil[i],.6);l.wet[i]=.6;Tend.mark(l,i);n++}fresh();return n+' plants'}]],
 'Things':[['10 seeds',()=>{const s=G.inv.seeds,id=mine();s[id]=(s[id]||0)+10}],['Cuttings',()=>{while(G.inv.trims.length<G.pocket)G.inv.trims.push(mine())}],['All tools',()=>{const t=G.tool;for(const q of['scrap','shovel','snips'])Start.gotTool(q);G.gear=G.gear||{};G.gear.axe=1;G.tool=t}],['Wood, clay, food',()=>{G.inv.wood=(G.inv.wood||0)+10;G.inv.clay=(G.inv.clay||0)+30;G.food=G.food||{};G.food.berry=(G.food.berry||0)+20}]],
 'Go to':[['The boulder',()=>put(G.land.pod[0],G.land.pod[1]+2)],['My first plant',()=>put(G.land.homeI%G.land.W+.5,(G.land.homeI/G.land.W|0)+2)],['The cave',()=>{const m=G.land.mouth;if(!m)return'No cave in this land';put(m[0]+.5,m[1]+3.4)}],['My house',()=>{const h=G.homes.find(h=>h.id===Family.me().home&&h.land===G.land.n);if(!h)return'You have no house yet';put(h.x+.5,h.y+2.4)}],
  ['Movie theater',()=>{const l=G.land,v=(l.vaults||[]).find(v=>v.th==='cinema');if(!v)return'It is not in this land';out();const t=Ruins.drop(l,v);v.dig=3;v.roped=1;let id=mine();for(let q=0;q<4&&!Cave.isLit(SP(id));q++)id=Cave.wick(id);G.glow={s:id,n:3};G.tool='glow';G.me.go=null;Cave.go(t,t.drop[0],t.drop[1],()=>{t.landed&&t.landed()})}]],
 'People':[['Somebody who likes me',()=>{const s=Family.me();if(s.mate)return'You already share a home';const q=Family.newcomer(G.land.n,{age0:Math.max(20,Math.round(Family.age(s))),me:s.look.seek==='he'?'he':s.look.seek==='she'?'she':s.look.seek==='they'?'they':undefined});if(!Family.likes(q,s))q.look.seek='any';q.met=1;q.love=8.5;q.prob=null;q.seenDay=G.day;out();Family.where=null;setTimeout(()=>{const a=Family.act.get(q.id),m=G.me;if(a){a.x=a.tx=m.x+1.6;a.y=a.ty=m.y+.2;a.in=0;a.wait=25;a.go=null}},350);return q.name+' is here. Talk to them'}],['A baby tomorrow',()=>{const s=Family.me();if(!s.mate)return'You need a partner first';G.baby={d:G.day-3,a:G.self,b:s.mate}}],['Children 5 years older',()=>{const c=kids();if(!c.length)return'You have no children yet';for(const p of c)p.born-=5;Family.where=null}]],
 'Stars':[['Game start',()=>Sky.start()],['Main menu',()=>Sky.menu()],...Title.STEPS.map(([n],k)=>[n,()=>Sky.rise(k)])],
 'Weather':[['Clear sky',()=>front()],['Rain',()=>front('shower',.7,5)],['Thunderstorm',()=>front('storm',.95,4)],['Snow',()=>front('snow',.8,8)]],
 'Me':[['Walk fast',()=>{quick=!quick},()=>quick],['Nothing hurts me',()=>{safe=!safe},()=>safe],['A thought soon',()=>{Thoughts.rest=0;return'Sit still for a minute'}]]};
// ---- the box itself. The game goes on while it is open
let say_='';const tell=()=>{const t=goal!==null||days?'...':k===MAX?Math.round(real)+'x':real<SP_[k]*.85?Math.max(1,Math.round(real))+'x (as fast as it can)':SP_[k]+'x';if(box){box.querySelector('.dvnow').textContent=t;box.querySelector('.dvsay').textContent=say_}
 const on=HERE&&!box&&(k>0||goal!==null)&&ok();if(on&&!sign){sign=el('div','');sign.id='devsign';document.body.append(sign)}if(sign){sign.textContent='>> '+t;sign.style.display=on?'':'none'}};
function paint(){if(!box)return tell();box.innerHTML='';const b=(t,f,c)=>{const x=el('button',c||'',t);x.onclick=()=>{x.blur();f()};return x},top=el('div','dvtop');top.append(el('b','','Speed of time'),b('x',toggle,'dvx'));const s=el('div','dvspeed');s.append(b('Slower',()=>speed(k-1)),el('span','dvnow',''),b('Faster',()=>speed(k+1),'dvgo'),b('Max',()=>speed(MAX),k===MAX?'on':''),b('Normal',()=>speed(0)));box.append(top,s,el('div','dvsay',''));
 for(const g in ACT){const d=el('div','dvrow');box.append(el('i','',g));for(const[t,f,on]of ACT[g])d.append(b(t,()=>{if(!ok()||Game.busy||days)return;keep();let r;try{r=f()}catch(e){console.warn(e);r='That did not work here'}say_=typeof r==='string'?r:'';UI.sig='';UI.bar();paint()},on&&on()?'on':''));box.append(d)}
 box.append(el('p','','~ opens and closes this. + and - change the speed too. With this open, the mouse wheel zooms out as far as you like'));tell()}
function toggle(){if(box){box.remove();box=null;say_='';return tell()}if(!ok())return;box=el('div','');box.id='dev';for(const t of['mousedown','mouseup','click','wheel','pointerdown','mousemove','contextmenu'])box.addEventListener(t,e=>e.stopPropagation());document.body.append(box);paint()}
if(HERE)addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target&&e.target.tagName)||document.querySelector('#saves'))return;
 if(e.code==='Backquote'||e.key==='~'||e.key==='`'){e.preventDefault();e.stopImmediatePropagation();toggle()}else if((box||k)&&ok()&&(e.key==='+'||e.key==='='||e.key==='-')){e.preventDefault();speed(k+(e.key==='-'?-1:1))}},true);
return{toggle,speed,ACT,look,get far(){return far},pieces:()=>map&&[map.done.size-(map.done.has('me')?1:0),map.n],get at(){return SP_[k]},get real(){return real},get going(){return goal!==null||days>0}}})();
