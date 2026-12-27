'use strict';
// ---------- stamping a plant out. Empty hands, press on a plant and keep pressing: the leg comes up, waits, comes down hard and the foot turns on it.
// Other things take it their own way (knock.js). A short press is what it always was. Letting go before the foot falls puts the leg down again and nothing has happened
const Stomp=(()=>{
const HOLD=2,TAP=.28,TWIST=1.15;
let h=null,s=null,flat=[],again=0,still=0;
const mx=Math.max,mn=Math.min;
const empty=()=>!(G.cup>0)&&!G.sprig&&(G.tool===''||G.tool==='hand'||G.tool==='seed'&&!curSeed()&&!G.inv.trims.length);
// a failed sprout can be stamped out too
const dead=(l,i)=>!l.deep&&!l.live[i]&&!l.plots.has(i)&&typeof Mutate!=='undefined'&&Mutate.dudAt(l,i)||null;
// always the very square that was pressed, never the one below it, however tall the plant there is: a flower that hangs over a free square is no reason to lose the plant.
// which plant is under the hand: a grown one, a young one, a bed or a dead one. A trunk is work for an axe
const hang=T=>(T.t==='pluck'||T.t==='fruit')&&T.i!==undefined;
const find=(o,l)=>{if(!o||!l||l.deep||l!==G.land)return-1;const T=Game.thing(o);let i=-1;if(T&&!hang(T))return-1;if(l.live[o.i]||l.plots.has(o.i)||dead(l,o.i))i=o.i;
 if(i<0||l.can[i]||l.solid[i])return-1;if(l.live[i]){const q=Chop.find({x:i%l.W,y:i/l.W|0,i,wx:i%l.W+.5,wy:(i/l.W|0)+.6},l);if(q&&(q.i===i||q.T&&q.T.i===i))return-1}return i};
// anything else a foot can come down on: everywhere, whatever is there. A tap digs, takes or opens as always; holding on stamps. Never on anybody: people and animals are left alone
const BODY=['person','beast','herd','hnt','wild'],MADE={scrap:'metal',hearth:'stone',climb:'stone',pass:'stone',back:'stone',cave:'stone',cmouth:'stone',vault:'stone',hole:'earth',sink:'earth',cup:'earth'};
const other=(o,l,far)=>{if(!o||!l||l!==L())return null;const wx=o.wx===undefined?o.x+.5:o.wx,wy=o.wy===undefined?o.y+.6:o.wy,T0=Game.thing(o),T=T0&&hang(T0)?null:T0;if(T&&BODY.includes(T.t))return null;if(l.deep){if(!l.in(wx,wy)||!Game.reach(wx,wy,1.9))return null;return{k:l.water[o.i]?'water':'stone',x:wx,y:wy,flat:1,i:o.i,w:.6,tap:T?1:0}}
 let q=Knock.at(o,l);if(!q&&T0&&!T)q={k:l.floor[o.i]?'stone':'earth',flat:1,i:o.i,w:.6};if(!q){q={k:T&&MADE[T.t]||'wood',x:wx,y:wy+(T?.2:0),flat:T?0:1,i:o.i,w:.6}}if(q.flat&&!T){q.x=o.x+.5;q.y=o.y+.6}if(!far&&(q.flat||q.wall||q.k==='water')&&!Game.reach(wx,wy,1.9))return null;
 // let go before the foot falls, and it was an ordinary press after all
 if(T0||q.p||q.k==='water'||q.k==='earth'&&!Care.still(l,o))q.tap=1;return q};
// the first plant gone: the nearest one is home now. If it was the last of all, its root lives on and a sprout comes out when the ground has settled
const home=l=>{if(l.n&&typeof Drain!=='undefined'&&Drain.hold(l))return 0;const W=l.W,h=l.homeI;let b=-1,bd=1e9;for(let i=0;i<l.N;i++)if(l.live[i]&&i!==h){const d=(i%W-h%W)**2+((i/W|0)-(h/W|0))**2;if(d<bd){bd=d;b=i}}if(b>=0){l.homeI=b;l.plantAt=[b%W,b/W|0];Start.stOf(l).home=b;l.root[b]=255;return 0}l.live[h]=G.species[0].id;l.age[h]=0;l.root[h]=255;return 1};
const under=(l,i)=>{for(const q of flat)if(q.last===i+1&&q.l===l&&G.time-q.t<13&&G.time>=q.t)return true;return false};
const spot=(l,i)=>l.live[i]?Seeds.foot(i,l):{x:i%l.W+.5,y:(i/l.W|0)+.86};
const busy=()=>!!s,pace=()=>s?0:1;
const pose=()=>{if(!s)return'';const t=s.t;if(s.hit===undefined)return'stomp'+(t<.3?0:t<.75?1:t<1.2?2:(t*9|0)%2?3:2);const u=t-s.hit;return'stomp'+(s.end?u<.12?4:7:u<.3?4:u<TWIST?5+((u-.3)/.2|0)%2:7)};
const drop=()=>{h=null;if(s&&s.hit===undefined)s=null};
function start(l,i,q){const m=G.me,f=q||spot(l,i),r=q&&!q.flat?q.w+.1:.58,sd=m.x<f.x?-1:1;if(!l.deep)for(const d of[sd,-sd]){const x=f.x+d*r,y=f.y+.02;if(!Game.free(l,Math.floor(x),Math.floor(y-.1)))continue;s={l,i,q,t:0,x,y,f:-d,fx:f.x,fy:f.y};m.go=null;m.vx=m.vy=0;m.dir=2;m.flip=d>0;m.aim=d>0?Math.PI:0;Juice.sound('legup');return}
 // no room beside it: from where one stands
 if(!q){h=null;return}s={l,i,q,t:0,x:m.x,y:m.y,f:-sd,fx:f.x,fy:f.y};m.go=null;m.vx=m.vy=0;m.dir=2;m.flip=sd>0;m.aim=sd>0?Math.PI:0;Juice.sound('legup')}
function land(){if(s.q){s.hit=s.t;h=null;Knock.hit(s.q,s.l,'foot');s.end=s.q.k==='earth'||s.q.k==='pebble'?0:.42;return}const{l,i,fx,fy}=s,id=l.live[i],p=l.plots.get(i),dd=dead(l,i),sp=SP(id||p&&p.sp||dd&&dd.sp)||dd&&G.species[0];s.hit=s.t;h=null;if(!sp||!id&&!p&&!dd)return;
 const big=id&&Plant.grown(i);flat.push({l,x:fx,y:fy,sp,st:big?2:id?1:0,art:dd?Mutate.dudArt(dd,i%3):null,t:G.time,f:s.f});if(dd)/* it is out of sight, but the ground still gets the good of it */dd.gone=1;if(p)l.plots.delete(i);l.live[i]=0;l.age[i]=0;l.root[i]=0;if(l.sd)l.sd[i]=0;if(i===l.homeI){typeof Deeds!=='undefined'&&Deeds.add('snuff');if(home(l))flat[flat.length-1].last=i+1}l.count();l.dirty=true;
 const rp=dd?['#2e201a','#4e3828','#70543a','#927450','#b2946a']:leafRamp(sp);Juice.stop(.07);Juice.shake(3.6);Juice.dust(fx,fy,18,l.L.dirt[1]);Juice.shed(fx,fy,.5,.7,big?16:7,rp);for(let k=0;k<(big?16:8);k++){const a=k/8*Math.PI+rnd()*.4;Juice.bit({x:fx,y:fy,z:.15,vx:Math.cos(a)*(1.5+rnd()*2.4),vy:Math.sin(a)*(.6+rnd()),vz:.8+rnd()*1.8,g:9,c:rp[1+R.int(4)],w:rnd()<.5?2:1,l:.8})}
 Juice.sound('stamp');Juice.sound('squish');if(!Game.manual)setTimeout(()=>Game.save(),60)}
function tick(l,dt){const m=G.me;flat=flat.filter(q=>q.l===l&&G.time-q.t<14&&G.time>=q.t);
 if(s)still=1;else if(!mouse.down||keys.w||keys.a||keys.s||keys.d||Input.ax||Input.ay)still=0;
 if(s&&s.l!==l||UI.open||UI.talking||Game.busy){h=s=null;again=still=0;return}
 // pressed again while the last one was still ending: that one counts
 if(again&&!s){const o=again;again=0;if(mouse.down){Game.over=o;Game.click(true)}}
 if(h){h.t+=dt;const mvd=keys.w||keys.a||keys.s||keys.d||Input.ax||Input.ay;
  if(!mouse.down){const q=h;drop();if(!q.far&&(q.t<TAP||q.q&&q.q.tap)&&!s){Game.over=q.o;q.was.call(Game,true)}}
  else if(mvd||!empty()||!h.q&&!(l.live[h.i]||l.plots.has(h.i)||dead(l,h.i)))drop();
  else if(!s&&h.t>=TAP){if(h.far&&m.go)m.go.none=1;const f=h.q||spot(l,h.i);if(!m.go&&Math.hypot(m.x-f.x,m.y-f.y)<(h.go?2.7:1.75))start(l,h.i,h.q);else if(!h.go){h.go=1;Game.walk(h.o,f.x+(m.x<f.x?-.7:.7),f.y+.02);if(m.go)m.go.none=1}else if(!m.go)drop()}}
 if(!s)return;const t0=s.t;s.t+=dt;m.vx=m.vy=0;m.go=null;
 if(s.hit===undefined){const k=1-Math.exp(-dt*14);m.x+=(s.x-m.x)*k;m.y+=(s.y-m.y)*k;if(s.t>=HOLD)land();else if(s.t>1.2&&rnd()<dt*5)Juice.rustle&&Juice.rustle(s.i,.4);return}
 if(s.end){if(s.t-s.hit>s.end)s=null;return}
 const u=s.t-s.hit,n=(u-.3)/.2|0,n0=(t0-s.hit-.3)/.2|0;if(u>.3&&u<TWIST&&(n!==n0||t0-s.hit<=.3)){const q=n%2?1:-1;Juice.sound('grind');Juice.dust(s.fx+q*.2,s.fy,4,l.L.dirt[2]);Juice.shake(.5)}
 if(u>TWIST+.18)s=null}
// what is left of it lies flat and fades into the ground
function draw(l,e){for(const q of flat){const a=G.time-q.t,tw=a>.3&&a<TWIST?((a-.3)/.2|0)%2?1.5:-1.5:0;GL.sprite(q.art||plantSprite(q.sp,q.st,0),q.x*TS+tw,q.y*TS+1,{sx:1.25,sy:.2,mul:q.art?[.86,.8,.74]:[.72,.62,.5],a:a<9?1:mx(0,1-(a-9)/5),flat:1,sink:0,z:q.y*TS-5})}}
// a press on water: letting go takes it into the hands, holding on stamps in it
const take=(o,f)=>{if(s){again=o;return true}if(!empty()||UI.open)return false;const q=other(o,L());if(!q)return false;q.tap=1;h={i:-1,q,o,t:0,was:f};G.me.go=null;return true};
const click=Game.click;Game.click=function(first){if(s){if(first&&this.over)again=this.over;return}if(h&&!first)return;if(first){h=null;const l=L(),o=this.over;if(empty()&&!UI.open){const i=find(o,l);const q=i<0?other(o,l):null;if(i>=0||q){h={i,q,o,t:0,was:click};G.me.go=null;return}
 // too far off for a foot: one walks there as ever, and whoever is still pressing on arrival stamps on that same square
 const w=o&&!l.deep?other(o,l,1):null;if(w&&w.flat){const r=click.call(this,first);if(G.me.go)h={i:-1,q:w,o,t:0,was:click,go:1,far:1};return r}}}return click.call(this,first)};
return{/* from the press until the foot is done and the button is let go the picture stands still */get held(){return!!(h||s||still)&&!Game.shot&&!!Game.cam},under,other,take,tick,draw,pose,pace,busy,find,empty,HOLD}})();
