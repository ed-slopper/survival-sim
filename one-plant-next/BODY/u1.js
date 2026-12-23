'use strict';
// ---------- plants you can use with your body. One small machine: a verb (what happens), a trigger (when), a strength, a part, a price.
// A line of data (uses.js) or a plant's own s.use = {id,v,a,on,k,part,side,then} names them; any verb goes with any trigger, so new mixes work without new code.
// A new verb is one entry in V: V.name={p:'plain phrase', plan:[shapes], fire(c) or state:1 or take:1, rest, need, em}. c = {l,i,x,y,s,u,a,z,who,me,hold,R,K,m}.
// Only what is near the player, or asked for, costs time.
const Use=(()=>{
const fl=Math.floor,ab=Math.abs,mn=Math.min,mx=Math.max,hy=Math.hypot,rd=Math.round,D4=[[0,-1],[1,0],[-1,0],[0,1]];
const V={},ST=()=>typeof Start!=='undefined'?Start:null,v3=l=>!!l&&(l.v3||l.ver>2)&&!l.deep&&!l.kind;
const HB=l=>Habit.of(l),useOf=s=>s&&s.use&&V[s.use.v]?s.use:null;
// ---------- what is kept with the land: m = per plant {n count, d day taken, v tiles of vine or bridge, s store}, rk = stones moved
const mem=l=>{const e=l.ex||(l.ex={});return e.use||(e.use={m:{},rk:[]})},M=(l,i)=>{const m=mem(l).m;return m[i]||(m[i]={})};
// what is only true right now
let vol=new Map(),volL=null,near_=[],scT=-9,bear=new Set(),ice=new Map(),soon=[],mo=null,hold=null,tap=null,buf={},steps=[],inside=-1,last=new Map(),wetWas=new Map(),hourWas=null,busyT=0;
const W=(l,i)=>{if(volL!==l){vol=new Map();volL=l;near_=[];bear=new Set();ice=new Map();soon=[];last=new Map();wetWas=new Map()}let q=vol.get(i);if(!q)vol.set(i,q={rest:0});return q};
const size=(l,i,u)=>{const k=u.k||[.5,1];return clamp(lerp(k[0],k[1],clamp((l.age[i]-10)/46)),.15,1)},val=(c,k,d)=>{const v=c.a[k]===undefined?d:c.a[k];return typeof v==='number'?v*(.55+.45*c.z):v};
const ripe=(l,i)=>{try{return Seeds.ripe(l,i)>0}catch(e){return false}};
const P=(l,i)=>{const s=SP(l.live[i]),u=useOf(s);if(!u||l.age[i]<10||Flora.shown(l,i,s)<2)return null;return{i,s,u,x:i%l.W+.5,y:(i/l.W|0)+.85,z:size(l,i,u)}};
const scan=l=>{if(G.time-scT<.4&&G.time>=scT&&volL===l)return near_;scT=G.time;W(l,0);const X=fl(G.me.x),Y=fl(G.me.y),o=[];for(let y=mx(1,Y-15);y<mn(l.H-1,Y+16);y++)for(let x=mx(1,X-21);x<mn(l.W-1,X+22);x++){const i=y*l.W+x,id=l.live[i];if(!id||!useOf(G.species[id-1]))continue;const w=W(l,i),s=G.species[id-1];let p=w.p;if(!p||w.pa!==l.age[i]||p.s!==s||p.u!==s.use||Flora.shown(l,i,s)<2){p=w.p=P(l,i);w.pa=l.age[i]}if(p){o.push(p);if(o.length>500)break}}for(const p of near_)dying(l,p);near_=o;bears(l);return o};
const at=(l,x,y,r,f)=>{let b=null,bd=r;const X=fl(x),Y=fl(y),q=Math.ceil(r);for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){if(!l.in(X+i,Y+j))continue;const n=(Y+j)*l.W+X+i,id=l.live[n];if(!id||!useOf(G.species[id-1]))continue;const d=hy(X+i+.5-x,Y+j+.8-y);if(d>=bd)continue;const p=P(l,n);if(p&&(!f||f(p))){b=p;bd=d}}return b};
// ---------- ground: where a body can stand, and whether there is a way home from there. A slope always lets you down, so only pockets and islands are refused
const pass=(l,j)=>(!l.solid[j]||Game.low(l,j))&&!l.water[j]&&(!l.can[j]||!!l.live[j]);
const open=(l,X,Y)=>{if(!l.in(X,Y))return false;const x=fl(X),y=fl(Y);return Game.free(l,x,y)&&pass(l,l.I(x,y))};
const lev=(l,x,y)=>l.wall?l.wall[l.I(x,y)]:0;
function wayBack(l,x,y,ox,oy){const S=ST(),N=l.N,g=l.I(ox,oy),h=l.pod?l.I(l.pod[0],l.pod[1]+1.2):-1,q=[l.I(x,y)],seen=new Uint8Array(N);seen[q[0]]=1;for(let n=0;n<q.length;n++){const i=q[n];if(i===g||i===h)return true;const X=i%l.W,Y=i/l.W|0;for(const[a,b]of D4){const u=X+a,v=Y+b;if(!l.in(u,v))continue;const j=v*l.W+u;if(seen[j])continue;if(pass(l,j)){seen[j]=1;q.push(j)}else if(S&&l.face&&S.isWall(l,u,v)){const B=S.beyond(l,X,Y,a,b,1);if(B&&B.rise<0){const k=l.I(B.x,B.y);if(!seen[k]){seen[k]=1;q.push(k)}}}}}return false}
// the farthest good place in a direction; up = how much higher it may lie
function spot(l,x,y,dx,dy,far,up=0,least=1){const d=hy(dx,dy)||1,ux=dx/d,uy=dy/d,l0=lev(l,x,y);let n=0;for(let r=far+(uy<-.3?up:0);r>=least;r-=.5){const X=x+ux*r,Y=y+uy*r;for(const s of[0,.7,-.7,1.4,-1.4]){const a=X-uy*s,b=Y+ux*s;if(!open(l,a,b))continue;const q=lev(l,a,b)-l0;if(q>up+.9||uy<-.3&&r>far+mx(0,q))continue;if(n++>5)return null;if(wayBack(l,a,b,x,y))return{x:fl(a)+.5,y:fl(b)+.75,up:q,r}}}return null}
const aim=(p,fw)=>{let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+(Input.ax||0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+(Input.ay||0);if(hy(dx,dy)>.3)return[dx,dy];const m=G.me;if(fw&&mouse.wx!==undefined&&mouse.down&&hy(mouse.wx-p.x,mouse.wy-p.y)>1.2)return[mouse.wx-p.x,mouse.wy-p.y];return m.dir===2?[m.flip?-1:1,0]:m.dir===1?[0,-1]:[0,1]};
// ---------- being carried. While mo runs the legs are out of it
const moving=()=>!!mo||!!hold&&!!hold.fix;
function fly(l,o){const m=G.me;m.go=null;m.vx=m.vy=0;mo={l,t:0,x0:m.x,y0:m.y,h:1.4,d:.6,...o};Juice.sound(o.snd||'leaf');return true}
function drop(l){const m=G.me;mo=null;m.hz=0;m.vx=m.vy=0;if(!open(l,m.x,m.y)&&!holds(l,l.I(m.x,m.y))){for(let r=0;r<8;r++)for(let a=0;a<12;a++){const X=m.x+Math.cos(a/12*TAU)*r,Y=m.y+Math.sin(a/12*TAU)*r;if(open(l,X,Y)&&wayBack(l,X,Y,...(home0||[X,Y]))){m.x=fl(X)+.5;m.y=fl(Y)+.75;r=99;break}}if(!open(l,m.x,m.y)&&home0)[m.x,m.y]=home0}Juice.dust(m.x,m.y,8,l.L.dirt[3]);Juice.sound('step')}
let home0=null;
function moTick(l,dt){const m=G.me,o=mo;if(!o)return;if(o.l!==l||G.deep){mo=null;m.hz=0;return}m.sw=0;m.mv=false;m.go=null;o.t+=dt;if(o.free)return o.free(o,dt,l,m);const u=mn(1,o.t/o.d);m.x=lerp(o.x0,o.x1,o.ease?smooth(u):u);m.y=lerp(o.y0,o.y1,o.ease?smooth(u):u);m.hz=o.hid?1e5:rd(4*u*(1-u)*o.h*TS);if(ab(o.x1-o.x0)>.4){m.dir=2;m.flip=o.x1<o.x0}else m.dir=o.y1<o.y0?1:0;if(u>=1){m.x=o.x1;m.y=o.y1;m.hz=0;const e=o.end;drop(l);if(e)e()}}
// ---------- a thing happens
let tok=30;
function fire(l,p,o={}){const u=o.u||p.u,v=V[u.v],w=W(l,p.i);if(!v||!o.force&&w.rest>G.time||(o.dep||0)>4||tok<1)return false;const c={...p,l,u,a:u.a||{},who:o.who||null,me:!o.who||o.who.k==='me',hold:o.hold===undefined?1:o.hold,kind:o.kind||'use',dep:o.dep||0,fol:!!o.u,m:M(l,p.i),w,R:HB(l),K:HB(l).K};
 if(c.m.off>G.day&&!o.force){w.rest=G.time+2;return false}if(u.side==='shy'&&u.on!=='run'&&c.me&&c.kind!=='use'&&hy(G.me.vx,G.me.vy)>2.6){Odd.act(l,p.i,'lean');w.rest=G.time+1;return false}
 if(u.side==='slow'&&!o.late&&!v.take&&u.on!=='hold'){w.rest=G.time+1;Odd.act(l,p.i,'glow');soon.push({t:G.time+.9,f:()=>fire(l,p,{...o,late:1,force:1})});return true}
 tok--;let ok=false;try{ok=v.fire?v.fire(c):true}catch(e){if(!fire.bad)fire.bad=[];fire.bad.push(u.v+' '+(e.stack||e).slice(0,300));console.warn('use',u.v,e);mo=null;return false}
 if(ok===false){w.rest=mx(w.rest,G.time+.6);if(c.me&&c.kind==='use'){Odd.act(l,p.i,'lean');Juice.rustle(p.i,1);Juice.sound('leaf')}return false}
 w.rest=G.time+(v.rest===undefined?2.5:v.rest);w.on=G.time;w.till=G.time+(v.last||12);Odd.act(l,p.i,v.pose||'open');c.K.leaves&&hy(p.x-G.me.x,p.y-G.me.y)<9&&Juice.leaves(p.x,p.y-.5,4,leafRamp(p.s));note(l,p);if(!o.u)price(c);
 const em=v.em;if(em)tellAll(l,em,p.x,p.y,em==='note'?val(c,'far',7):3.4,p.i,c.dep+1);
 if(u.then&&V[u.then.v]&&!o.u)soon.push({t:G.time+(v.after||.5),f:()=>fire(l,p,{...o,force:1,u:{...u,...u.then,then:null,a:u.then.a||{}},dep:c.dep})});return true}
// the price
function price(c){const{l,i,u,w,m}=c;switch(u.side){case'thirsty':l.wet[i]*=.3;break;case'brittle':if(rnd()<.08&&i!==l.homeI&&(c.s.count||0)>4){const y=c.y;l.live[i]=0;l.age[i]=0;l.dirtyCount=1;l.dirty=true;Drops.add('seed',c.x,y-.3,{id:c.s.id});Juice.sound('snip')}break;case'once':m.off=G.day+2;break;case'sleeps':w.rest+=40;break;case'drains':l.soil[i]=mx(0,l.soil[i]-.04);break;case'short':w.till=G.time+(w.till-G.time)*.5;break;case'heavy':if(c.me)buf.pace={k:.7,t:G.time+4};break;case'ages':l.age[i]=mx(12,l.age[i]-6);break;case'stings':if(c.me&&G.day>3&&!worn('thorns'))c.K.hurt({k:'me',o:G.me},1,c.x,c.y,{a:{s:c.s}})}}
// seen once: from now on its page may say so. Nothing is announced
function note(l,p){const s=p.s;if(s&&!s.used&&hy(p.x-G.me.x,(p.y-G.me.y)*1.2)<9&&!Game.demo){s.used=1;s.usedDay=G.day;if(s.nm){if(!G.species.some(q=>q.name===s.nm))s.name=s.nm;delete s.nm}if(typeof UI!=='undefined')UI.sig=''}}
// ---------- plants hear each other
const HEARS={note:'sound',light:'light',warm:'warm',push:'stone',cold:'frost',wet:'watered'};
let mute=0;function hear(l,k,x,y,r,from,dep=0){const on=HEARS[k];if(!on||dep>4||volL!==l)return;for(const p of near_)if(p.u.on===on&&p.i!==from){const d=hy(p.x-x,p.y-y);if(d<r+.5)soon.push({t:G.time+.25+d*.06,f:()=>l.live[p.i]&&fire(l,p,{kind:on,dep})})}}
function tellAll(l,k,x,y,r,from,dep){hear(l,k,x,y,r,from,dep);if(dep>2)return;mute=1;try{HB(l).sig(k,x,y,r,{k:'p',i:from},dep)}catch(e){}mute=0}
