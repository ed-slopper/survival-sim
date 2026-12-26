'use strict';
// ---------- small boulders. Too heavy to lift, not too heavy to shove: lean on one and it grinds along, slowly, one tile after the other.
// They come to rest on whole tiles, so a row of them closes. What walks at night has to go round. A hole swallows one and is flat again
const Boulder=(()=>{
const N=16,LEAN=.4,SPEED=.78,R=.93;let at=null,go=null,lean=0,axis='',puff=0,rest=0,last=-9,up=0,toil=0,sweat=0;const RISE=.2;
const out=l=>!!l&&l===G.land&&!G.deep&&!l.kind;
const list=l=>l&&l.ex&&l.ex.bld||[];
// the loose rocks every land came with are the same thing: same look, same weight
const mine=l=>!!l&&!l.deep&&!l.kind;
const old=(l,p)=>p._b||(p._b={p,v:(p.v||0)%4,r:((p.v||0)*3+((p.v||0)>>2))%4,get i(){return l.I(p.x,p.y-.01)},set i(j){Use.rockMove(l,p,j)}});
const all=l=>mine(l)?list(l).concat(l.props.filter(p=>p.rock).map(p=>old(l,p))):list(l);
const has=(l,i)=>{const n=l.props.length*1000+list(l).length;if(!l._bs||l._bsN!==n){l._bs=new Set(all(l).map(b=>b.i));l._bsN=n}return l._bs.has(i)};
const find=(l,i)=>has(l,i)?all(l).find(b=>b.i===i):undefined;
// the tall ones of the yard: nobody hops onto those
const tall=(l,i)=>{const b=find(l,i);return!!(b&&b.q)};
let firm=0;const hold=l=>{l._bs=null;for(const b of all(l))l.solid[b.i]=1};
// nothing on this tile and nothing that has to stay open
const bare=(l,i)=>!l.solid[i]&&!l.water[i]&&!l.can[i]&&!l.live[i]&&!l.busy[i]&&!l.keep[i]&&!l.floor[i]&&!l.plots.has(i)&&!l.parts.has(i)&&i!==l.homeI;
// where they lie on the first day: scattered, never in the way, never beside water or the bed
function scatter(l){const r=new Rng(l.seed*31+l.n*7+5),W=l.W,o=[],p=l.pod||[W/2,l.H/2],s=Water.of(l);
 for(let k=0;k<900&&o.length<N;k++){const near=o.length<5,a=r.next()*TAU,d=near?r.range(8,16):r.range(14,44),x=Math.round(p[0]+Math.cos(a)*d),y=Math.round(p[1]+Math.sin(a)*d*.8);if(x<4||y<4||x>W-5||y>l.H-5)continue;let ok=true;
  for(let b=-2;b<3&&ok;b++)for(let c=-2;c<3;c++){const i=(y+b)*W+x+c;if(!bare(l,i)||s&&(s._dug.has(i)||s._up.has(i))){ok=false;break}}
  if(!ok||s&&s.sp.some(q=>Math.hypot(q.x-x,q.y-y)<4)||o.some(q=>Math.hypot(q.i%W-x,(q.i/W|0)-y)<3)||l.props.some(q=>Math.hypot(q.x-x-.5,q.y-y-.8)<1.8)||l===G.land&&Math.hypot(G.me.x-x-.5,G.me.y-y-.8)<3)continue;
  o.push({i:y*W+x,v:r.int(4),r:r.int(4)})}
 return o}
function come(l){at=l;go=null;lean=0;l.ex=l.ex||{};if(!l.ex.bld)l.ex.bld=scatter(l);hold(l);firm=0;l.ok=0}
// may a boulder come to lie here? 1 yes, 2 it goes down into a hole
function room(l,j,X,Y){if(!l.in(X,Y)||l.solid[j]||l.live[j]||l.plots.has(j)||l.parts.has(j)||l.keep[j]||l.busy[j]||l.floor[j]||l.can[j]||j===l.homeI)return 0;
 const x=X+.5,y=Y+.6,on=q=>Math.hypot(q.x-x,q.y-y)<.85;if(Foes.list.some(on)||l.beasts.some(on)||typeof Herd!=='undefined'&&Herd.land(l).a.some(on))return 0;
 const s=Water.of(l);if(s&&s._up.has(j))return 0;if(s&&s._dug.has(j))return 2;return l.water[j]?0:1}
function start(l,b,dx,dy){const X=b.i%l.W+dx,Y=(b.i/l.W|0)+dy,j=Y*l.W+X,k=room(l,j,X,Y);if(!k)return false;go={b,dx,dy,from:b.i,to:j,u:0,hole:k===2};l.solid[b.i]=0;l.solid[j]=1;l.ok=0;b.i=j;b.f=go.from;l._bs=null;Juice.sound('boulder');return true}
function done(l){const q=go,b=q.b;typeof Deeds!=='undefined'&&Deeds.add('shoved');go=null;delete b.f;last=G.time;const x=q.to%l.W+.5,y=(q.to/l.W|0)+.9;
 if(q.hole){const s=Water.of(l),g=s._dug.get(q.to),wet=g&&g.f>.1,deep=g?g.d:1;l.solid[q.to]=0;for(let k=0;k<6&&s._dug.has(q.to);k++)Water.piled(l,q.to%l.W,q.to/l.W|0);if(deep>1){typeof Deeds!=='undefined'&&Deeds.add('plugged');if(b.p)Use.rockGone(l,b.p);else l.ex.bld.splice(l.ex.bld.indexOf(b),1);l._bs=null;Juice.shake(1.6);Juice.sound('crumble');Juice.dust(x,y,14,l.L.dirt[1]);if(wet){Juice.sound('splash');for(let k=0;k<9;k++)Juice.drop(x+rnd()-.5,y-.3)}}else l.solid[q.to]=1}
 l.ok=0;l.dirty=true}
const spot=(l,b)=>{const x=b.i%l.W+.5,y=(b.i/l.W|0)+.95;if(!go||go.b!==b)return[x,y];const k=1-go.u;return[x-go.dx*k,y-go.dy*k]};
// what the player leans on, back first: only square on, so that one can always slip past
function touch(l,w){const m=G.me,h=Math.abs(w[0])>=Math.abs(w[1]),dx=h?Math.sign(w[0]):0,dy=h?0:Math.sign(w[1]);if(Math.abs(h?w[0]:w[1])<.8)return null;const x=m.x+dx*.5,y=m.y-.11+dy*.34,b=find(l,l.I(x,y));if(!b)return null;const off=h?m.y-.11-((b.i/l.W|0)+.5):m.x-(b.i%l.W+.5);return Math.abs(off)<.42?{b,dx,dy}:null}
const can=()=>{const m=G.me;return m&&Jump.free()&&!Jump.up&&!m.go&&!(m.sw>0)&&!(G.cup>0)};
const want=()=>{let x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+(Input.ax||0),y=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+(Input.ay||0);const d=Math.hypot(x,y);return d>.3?[x/d,y/d]:null};
// the back goes against it, so one looks the other way
const turn=(m,dx,dy)=>{m.dir=dx?2:dy>0?1:0;if(dx)m.flip=dx>0};
// letting go: a moment to get up, on the spot. Nobody walks about bent over
const rise=(m,dt)=>{if(up<=0)return false;up=Jump.up?0:up-dt;m.vx=m.vy=0;m.mv=0;if(up<=0){up=0;lean=0;return false}return true};
// true: the player is busy with a boulder and does not walk by themselves
function tick(l,dt){if(!out(l)){go=null;lean=up=0;return false}if(at!==l)come(l);if((firm-=dt)<0){firm=1;hold(l)}const m=G.me,w=can()?want():null;
 if(go){const q=go,[bx,by]=spot(l,q.b),near=rest===0||Math.abs(m.x-bx)<(q.dx?1.15:.5)&&Math.abs(m.y-by)<(q.dx?.5:1.15),on=w&&w[0]*q.dx+w[1]*q.dy>.6&&near;if(on){rest=0;up=0}else{if(rest===0)up=RISE;rest+=dt}
  // let go and it scrapes on to where it lies still. Weight, not a wheel
  const v=on?SPEED*(.75+.25*Math.sin(q.u*Math.PI)):SPEED*1.15;q.u=Math.min(1,q.u+v*dt);
  if((puff-=dt)<0){puff=.16;const[x,y]=spot(l,q.b);Juice.dust(x+q.dx*.3,y,2,l.L.dirt[2])}
  if(on){const[x,y]=spot(l,q.b);const e=Math.min(1,dt*7);if(q.dx){m.x+=(x-q.dx*R-m.x)*Math.min(1,dt*14);m.y+=(y-.03-m.y)*e}else{m.y+=(y-q.dy*(q.dy>0?.98:.6)-m.y)*Math.min(1,dt*14);m.x+=(x-m.x)*e}turn(m,q.dx,q.dy);m.vx=m.vy=0;m.mv=1;m.step=(m.step||0)+dt*3.4;lean=1;
   // hard work shows after a moment: now and then a single drop
   toil+=dt;if(toil>1.2&&(sweat-=dt)<0){sweat=.6+Math.random()*.7;Juice.bit({x:m.x-(q.dx?q.dx*.05:.3*(Math.random()<.5?-1:1)),y:m.y+.05,z:1.15,vx:q.dx?-q.dx*(.5+Math.random()*.5):(Math.random()-.5),vy:0,vz:1.1,g:8,c:'#c8eef8',w:1,l:.7,d:1})}}else toil=0
  if(q.u>=1){const d=[q.dx,q.dy];done(l);if(on){const b=find(l,q.to);if(b)start(l,b,d[0],d[1])}}
  return !!on||rise(m,dt)}
 if(rise(m,dt))return true;
 const t=w&&touch(l,w);if(!t){lean=0;axis='';return false}
 const a=t.dx+','+t.dy+','+t.b.i;if(a!==axis){axis=a;lean=0}lean+=dt;if(lean>.06)turn(m,t.dx,t.dy);if(lean>=LEAN&&!start(l,t.b,t.dx,t.dy))lean=LEAN;m.vx=m.vy=0;m.mv=0;return true}
const pose=()=>go&&rest===0?'push'+(1+Math.floor(go.u*4)%4):up>0||lean>.06&&!go?'push0':'';
// ---- how they look: a lump with flat sides that never turns
const M4=[['#4a3a3c','#6d5650','#93776a','#b89a86','#d9bfa6'],['#37303a','#514953','#6f6569','#8d8180','#b0a297'],['#4e352e','#74503f','#9c7055','#c19474','#e0ba96'],['#40393a','#605550','#857669','#ab9a87','#cfbfa8']];
// k: which of a few shapes. The top is a rough hump, never the same on both sides; the foot is broad and flat and goes a little way into the ground: no edge below it, or it would seem to float
// e: how far it has scraped, 0 to 7 on every tile, and to: which way. The earth at the foot stays with the ground and heaps up in front
const art=(v,k,l,q,e_=0,to=0)=>Atlas.get('bld'+(q?'T':'')+v+'_'+k+'_'+l.n%LANDS.length+(to?'m'+e_+'_'+to:''),()=>{const W=24,H=q?29:22,U=q?1.42:1,p=new Sculpt(W,H,v+31+k*7),g=new Rng(v*53+k*17+9),cx=12,foot=H+1.5,f=k%2?1:-1,o=()=>g.range(-1,1);
 const P=[[-9.8+o()*.4,foot],[-11+o()*.5,foot-5.5+o()],[-7.6+o(),foot-14.4+o()],[-1.5+o()*1.6,foot-18.4+o()*.9],[5.4+o(),foot-16+o()],[10+o()*.6,foot-8.6+o()*1.4],[10+o()*.3,foot]].map(q=>[q[0]*f,foot-(foot-q[1])*U]);if(f<0)P.reverse();
 const n=P.length,c=[1.5*f+o(),foot-9.5+o()],tone=P.map(()=>g.range(-.45,.45)),cr=(a,b,q)=>(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const q=[x+.5-cx,y+.5];let d=99;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];d=Math.min(d,cr(a,b,q)/Math.hypot(b[0]-a[0],b[1]-a[1]))}if(d<0)continue;
  // the flat side this belongs to: the wedge between two corners and a ridge point off the middle. The lowest one is the front
  let w=n-1;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];if(cr(c,a,q)>=0&&cr(b,c,q)>=0){w=i;break}}
  const a=P[w],b=P[(w+1)%n],e=[(a[0]+b[0])/2-c[0],(a[1]+b[1])/2-c[1]],h=Math.hypot(e[0],e[1])||1,front=w===n-1;
  p.set(x,y,(front?6:Math.min(d,5))+3,front?.05*f:e[0]/h*.6,front?.18:e[1]/h*.6,M4[v],tone[w]*.6-(front?.9:.6)-(H-q[1]<4?(4-H+q[1])*.22:0)+(vnoise(x/2.6+40+k,y/2.6+v*9)-.5)*1.1+(vnoise(x/.9+9,y/5+v+k)>.82?-.7:0))}
 // loose earth lies up against the foot, a little higher at the ends
 const D=l.L.dirt;for(let x=1;x<W-1;x++){const e=Math.abs(x+.5-cx),t=(to?vnoise((x+e_*(to===2?-2:to===1?2:0))/2.2+k*9,v*5+3+e_*(to>2?1.7:.35))*2.3+(to===1&&x>14?(x-14)*.28:to===2&&x<10?(10-x)*.28:to===3?.9:0):vnoise(x/2.2+k*9,v*5+3)*1.9)+(e>8?1.1:0)-.35;for(let y=0;y<t;y++)if(p.has(x,H-1-y)||e>8&&e<11.6&&y<1)p.px(x,H-1-y,D,y+1>=t?3+(hash2(x+(to?e_*(to===2?-2:2):0),v+k*5+(to>2?e_:0))<.3?1:0):2,{z:60,flat:1})}
 return p.bake()});
function draw(l){if(!mine(l))return;for(const b of all(l)){const[x,y]=spot(l,b),g=go&&go.b===b?go:null;if(Math.abs(x-G.me.x)>40||Math.abs(y-G.me.y)>26)continue;const dy=g&&g.hole&&g.u>.6?-(g.u-.6)*14:0,s=g?art(b.v,b.r%4,l,b.q,Math.min(7,g.u*8|0),g.dx>0?1:g.dx<0?2:g.dy>0?3:4):art(b.v,b.r%4,l,b.q);GL.sprite(s,Math.round(x*TS),Math.round(y*TS-dy)+2,{z:y*TS-2,gy:y*TS,sink:1,solid:true})}}
return{tall,tick,pose,draw,list,all,has,mine,art,find,scatter,come,room,get go(){return go}}})();
