'use strict';
// ---------- caring for a plant makes its ground. Water a plant you can see and the earth beside it breaks open, once a day from each: one more place to plant.
// That is how the first little plot grows, and nothing has to be explained: the water goes in, the leaves lift, the ground gives way.
// Also here: the small sounds of the place (birds, bees, crickets, wind, leaves you brush past)
const Care=(()=>{
const RING=[];for(let b=-3;b<4;b++)for(let a=-3;a<4;a++){const d=Math.hypot(a,b*1.1);if(d>.5&&d<3.5)RING.push([a,b,d])}
const on=l=>!!(l&&l.v3&&!l.deep&&!l.kind),clampd=v=>Math.max(0,Math.min(1,v));let wait=[],hi=0;
const book=l=>{const e=l.ex=l.ex||{};return e.care&&e.care.d===G.day?e.care:e.care={d:G.day,s:[]}},done=(l,i)=>book(l).s.includes(i);
const free=(l,j)=>!l.solid[j]&&!l.water[j]&&!l.can[j]&&!l.keep[j]&&!l.busy[j]&&!l.live[j]&&!l.plots.has(j);
// the next piece of ground to open: the closest hard one that touches the plant or ground that is soft already
const next=(l,i)=>{const x=i%l.W,y=i/l.W|0;let b=-1,bd=99;for(const[a,c,d]of RING){if(!l.in(x+a,y+c))continue;const j=l.I(x+a,y+c);if(!free(l,j)||l.soil[j]>=Soil.CRUMB)continue;const k=d+hash2(j,5)*.5;if(k<bd&&[1,-1,l.W,-l.W].some(q=>j+q===i||l.soil[j+q]>=Soil.CRUMB)){bd=k;b=j}}return b};
function thanks(l,i){if(done(l,i))return;book(l).s.push(i);wait.push({l,i,j:next(l,i),t:0})}
// with nothing but your hands, a tap on empty ground does nothing except where something shows
const still=(l,o)=>!!(on(l)&&G.tools&&!G.tools.scrap&&!G.tools.shovel&&!l.finds.some(f=>f.trail&&f.x===o.x&&f.y===o.y));
const few=l=>l.pop<4&&!!l.live[l.homeI];
// which plant asks for water: the first one, every day, as long as there are only a few
const asks=l=>on(l)&&!G.sprig&&!l.rain&&few(l)&&G.day<10&&!done(l,l.homeI);
let bt=2,ct=1,gt=12,zt=3,nt=4,lx=0,ly=0,li=-1;
const near=(l,k,r)=>{const o=l.beasts.filter(b=>k.includes(b.kind)&&Math.hypot(b.x-G.me.x,b.y-G.me.y)<r);return o.length?o[rnd()*o.length|0]:null};
function tick(l,dt){if(l!==G.land||!on(l)||!G.me)return;const m=G.me;keep(l,dt);
 for(const w of wait){const t0=w.t;w.t+=dt;const x=w.i%l.W+.5,y=(w.i/l.W|0)+.8;if(w.l!==l){w.t=9;continue}
  if(t0<.28&&w.t>=.28&&l.live[w.i]){Juice.rustle(w.i,2);Juice.sound('perk',0,x,y);for(let k=0;k<7;k++)Juice.bit({x:x+(rnd()-.5)*.8,y,z:.3+rnd()*.7,vx:(rnd()-.5)*.3,vy:0,vz:.5+rnd()*.5,g:-.2,c:rnd()<.5?'#d8f58a':'#fff2b0',w:1,l:.9,e:1})}
  if(t0<.95&&w.t>=.95&&w.j>=0&&free(l,w.j)){const X=w.j%l.W+.5,Y=(w.j/l.W|0)+.6;l.floor[w.j]=0;l.soil[w.j]=Math.max(l.soil[w.j],.72);if(soft)soft.add(w.j);if(typeof Water!=='undefined'&&Water.lay)Water.lay(l,w.j);l.ok=0;l.dirty=true;Juice.sound('open',0,X,Y);Juice.shake(.6);Juice.dust(X,Y,12,l.L.dirt[1]);for(let k=0;k<9;k++)Juice.bit({x:X+(rnd()-.5)*.7,y:Y,z:.05,vx:(rnd()-.5)*1.6,vy:(rnd()-.5)*.5,vz:1+rnd()*1.7,g:9,c:l.L.dirt[rnd()*3|0],w:rnd()<.4?2:1,l:.7})}}
 wait=wait.filter(w=>w.t<1);
 // the first plant knows you: it leans over the first time you come by on a day
 if(hi!==G.day&&few(l)&&!G.sprig){const x=l.homeI%l.W+.5,y=(l.homeI/l.W|0)+.8;if(Math.hypot(x-m.x,y-m.y)<1.7){hi=G.day;Juice.rustle(l.homeI,x>m.x?-2:2);Juice.sound('leaf',0,x,y)}}
 const mvd=Math.hypot(m.x-lx,m.y-ly);if(mvd>.02&&mvd<2){const i=l.I(m.x,m.y);if(i!==li){li=i;if(l.live[i]&&l.age[i]>9&&!Seeds.ripe(l,i))Juice.sound('leaf')}}lx=m.x;ly=m.y;
 if(Game.busy||UI.open||G.sprig&&Start.lying())return;const day=G.hour>5.5&&G.hour<19.5;
 if(day&&(bt-=dt)<0){bt=2.5+rnd()*7;const b=near(l,['bird'],15);if(b)Juice.sound('chirp',0,b.x,b.y)}
 if((zt-=dt)<0){zt=1.6+rnd()*3;const b=near(l,['bee'],5);if(b)Juice.sound('buzz',0,b.x,b.y)}
 if((nt-=dt)<0){nt=3+rnd()*5;const b=near(l,['rabbit','deer','hare','boar'],7);if(b&&!b.mv)Juice.sound('nibble',0,b.x,b.y)}
 if(!day&&!l.rain&&(ct-=dt)<0){ct=.9+rnd()*2.6;const g=l.green?l.green[l.I(m.x,m.y)]:0;if(rnd()<clampd(g*1.4))Juice.sound('cricket',0,m.x+(rnd()-.5)*16,m.y+3)}
 if((gt-=dt)<0){gt=16+rnd()*34;Juice.sound('gust',0,m.x+(rnd()-.5)*14,m.y+2)}}
const pour=Water.pour;Water.pour=function(x,y,n){const r=pour.call(this,x,y,n),l=L();if(r&&on(l)&&l===G.land){const i=l.I(Math.floor(x),Math.floor(y));if(l.live[i]||l.plots.has(i)){const h=G.lands[0];(h.ex=h.ex||{}).wat=1}if(l.live[i])thanks(l,i)}return r};
// while there are only a few plants the ground does not open by itself in the night: it waits for the water
let soft=null,sl=null,st=0;const keep=(l,dt)=>{if(l.n!==0||!few(l)||G.sprig){soft=null;return}if((st-=dt)>0&&soft&&sl===l)return;st=.5;const X=l.homeI%l.W,Y=l.homeI/l.W|0,first=!soft||sl!==l;if(first){soft=new Set();sl=l}
 for(let b=-9;b<10;b++)for(let a=-9;a<10;a++){if(!l.in(X+a,Y+b))continue;const i=l.I(X+a,Y+b);if(l.soil[i]<Soil.CRUMB)continue;if(first||l.live[i]||l.plots.has(i)||l.ex.heap&&l.ex.heap[0]===i)soft.add(i);else if(!soft.has(i))l.soil[i]=Soil.CRUMB-.01}};
// the first few plants are the ones you put down yourself: nothing sows itself until there are four
const holds=Soil.holds,gust=Soil.gust;Soil.holds=function(l,i){return l.n===0&&on(l)&&few(l)?0:holds.call(this,l,i)};Soil.gust=function(l,b){if(!(l.n===0&&on(l)&&few(l)))return gust.call(this,l,b)};
const drop=Seeds.drop;if(drop)Seeds.drop=function(l,i,...a){Juice.sound('seedfall',0,i%l.W+.5,(i/l.W|0)+1);return drop.call(this,l,i,...a)};
const menu=UI.menu;if(menu)UI.menu=function(...a){const was=this.open,r=menu.apply(this,a);if(!!was!==!!this.open)Juice.sound('bag');return r};
// the hands over the spring are only there until the first plant has had its water, then never again
const knows=()=>{const h=G.lands&&G.lands[0];return!!(h&&(h.ex&&h.ex.wat||h.pop>1||G.day>5))};
return{knows,tick,asks,still,done,next,thanks,few}})();
