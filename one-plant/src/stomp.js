'use strict';
// ---------- stamping a plant out. Empty hands, press on a plant and keep pressing: the leg comes up, waits, comes down hard and the foot turns on it.
// A short press is what it always was. Letting go before the foot falls puts the leg down again and nothing has happened
const Stomp=(()=>{
const HOLD=2,TAP=.28,TWIST=1.15;
let h=null,s=null,flat=[];
const mx=Math.max,mn=Math.min;
const empty=()=>!(G.cup>0)&&!G.sprig&&(G.tool===''||G.tool==='hand'||G.tool==='seed'&&!curSeed()&&!G.inv.trims.length);
// which plant is under the hand: a grown one, a young one or a bed. The first plant is never one, and a trunk is work for an axe
const find=(o,l)=>{if(!o||!l||l.deep||l!==G.land)return-1;const T=Game.thing(o);let i=-1;if(T){if((T.t==='pluck'||T.t==='fruit')&&T.i!==undefined)i=T.i;else return-1}else for(const j of[o.i,o.i+l.W])if(i<0&&j<l.N&&(l.live[j]||l.plots.has(j)))i=j;
 if(i<0||i===l.homeI||l.can[i]||l.solid[i])return-1;if(l.live[i]){const q=Chop.find({x:i%l.W,y:i/l.W|0,i,wx:i%l.W+.5,wy:(i/l.W|0)+.6},l);if(q&&(q.i===i||q.T&&q.T.i===i))return-1}return i};
const spot=(l,i)=>l.live[i]?Seeds.foot(i,l):{x:i%l.W+.5,y:(i/l.W|0)+.86};
const busy=()=>!!s,pace=()=>s?0:1;
const pose=()=>{if(!s)return'';const t=s.t;if(s.hit===undefined)return'stomp'+(t<.3?0:t<.75?1:t<1.2?2:(t*9|0)%2?3:2);const u=t-s.hit;return'stomp'+(u<.3?4:u<TWIST?5+((u-.3)/.2|0)%2:7)};
const drop=()=>{h=null;if(s&&s.hit===undefined)s=null};
function start(l,i){const m=G.me,f=spot(l,i),sd=m.x<f.x?-1:1;for(const d of[sd,-sd]){const x=f.x+d*.58,y=f.y+.02;if(!Game.free(l,Math.floor(x),Math.floor(y-.1)))continue;s={l,i,t:0,x,y,f:-d,fx:f.x,fy:f.y};m.go=null;m.vx=m.vy=0;m.dir=2;m.flip=d>0;m.aim=d>0?Math.PI:0;return}h=null}
function land(){const{l,i,fx,fy}=s,id=l.live[i],p=l.plots.get(i),sp=SP(id||p&&p.sp);s.hit=s.t;h=null;if(!sp||!id&&!p)return;
 const big=id&&Plant.grown(i);flat.push({l,x:fx,y:fy,sp,st:big?2:id?1:0,t:G.time,f:s.f});if(p)l.plots.delete(i);l.live[i]=0;l.age[i]=0;l.root[i]=0;if(l.sd)l.sd[i]=0;l.count();l.dirty=true;
 const rp=leafRamp(sp);Juice.stop(.07);Juice.shake(3.6);Juice.dust(fx,fy,18,l.L.dirt[1]);Juice.shed(fx,fy,.5,.7,big?16:7,rp);for(let k=0;k<(big?16:8);k++){const a=k/8*Math.PI+rnd()*.4;Juice.bit({x:fx,y:fy,z:.15,vx:Math.cos(a)*(1.5+rnd()*2.4),vy:Math.sin(a)*(.6+rnd()),vz:.8+rnd()*1.8,g:9,c:rp[1+R.int(4)],w:rnd()<.5?2:1,l:.8})}
 Juice.sound('squish');Juice.noise({f:150,d:.2,v:.22,ty:'lowpass'});Juice.tone(62,{v:.16,d:.22,from:2.2});if(!Game.manual)setTimeout(()=>Game.save(),60)}
function tick(l,dt){const m=G.me;flat=flat.filter(q=>q.l===l&&G.time-q.t<14&&G.time>=q.t);
 if(s&&s.l!==l||l.deep||UI.open||UI.talking||Game.busy){h=s=null;return}
 if(h){h.t+=dt;const mvd=keys.w||keys.a||keys.s||keys.d||Input.ax||Input.ay;
  if(!mouse.down){const q=h;drop();if(q.t<TAP&&!s){Game.over=q.o;q.was.call(Game,true)}}
  else if(mvd||!empty()||!(l.live[h.i]||l.plots.has(h.i)))drop();
  else if(!s&&h.t>=TAP){const f=spot(l,h.i);if(!m.go&&Math.hypot(m.x-f.x,m.y-f.y)<(h.go?2.7:1.75))start(l,h.i);else if(!h.go){h.go=1;Game.walk(h.o,f.x+(m.x<f.x?-.7:.7),f.y+.02);if(m.go)m.go.none=1}else if(!m.go)drop()}}
 if(!s)return;const t0=s.t;s.t+=dt;m.vx=m.vy=0;m.go=null;
 if(s.hit===undefined){const k=1-Math.exp(-dt*14);m.x+=(s.x-m.x)*k;m.y+=(s.y-m.y)*k;if(s.t>=HOLD)land();else if(s.t>1.2&&rnd()<dt*5)Juice.rustle&&Juice.rustle(s.i,.4);return}
 const u=s.t-s.hit,n=(u-.3)/.2|0,n0=(t0-s.hit-.3)/.2|0;if(u>.3&&u<TWIST&&(n!==n0||t0-s.hit<=.3)){const q=n%2?1:-1;Juice.noise({f:520+n*60,d:.11,v:.07,q:.8});Juice.dust(s.fx+q*.2,s.fy,4,l.L.dirt[2]);Juice.shake(.5)}
 if(u>TWIST+.18)s=null}
// what is left of it lies flat and fades into the ground
function draw(l,e){for(const q of flat){const a=G.time-q.t,tw=a>.3&&a<TWIST?((a-.3)/.2|0)%2?1.5:-1.5:0;GL.sprite(plantSprite(q.sp,q.st,0),q.x*TS+tw,q.y*TS+1,{sx:1.25,sy:.2,mul:[.72,.62,.5],a:a<9?1:mx(0,1-(a-9)/5),flat:1,sink:0,z:q.y*TS-5})}}
const click=Game.click;Game.click=function(first){if(s)return;if(h&&!first)return;if(first){h=null;const l=G.land,o=this.over;if(empty()&&!UI.open){const i=find(o,l);if(i>=0){h={i,o,t:0,was:click};G.me.go=null;return}}}return click.call(this,first)};
return{tick,draw,pose,pace,busy,find,empty,HOLD}})();
