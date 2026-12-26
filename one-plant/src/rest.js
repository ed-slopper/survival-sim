'use strict';
// ---------- rest. Stand still for a few seconds and you sit down where you are; any step or any work and you are up again.
// And the night: you lie down under the big leaning boulder, sleep there, and in the morning sit up before you stand
const Rest=(()=>{
const WAIT=5,DOWN=.5,UP=.12;let still=0,sat=0,up=0,bed=null;
const inp=()=>keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright||Input.ax||Input.ay;
const open_=l=>!!(l&&l===G.land&&!G.deep);
// you sit down out in the open, and under the ground too, as long as nothing there is after you
const seat=l=>open_(l)||!!(l&&l===G.deep&&l.kind!=='home'&&!Space.to&&!(Foes.list||[]).some(f=>!f.dead));
// is there anything else going on with you
const taken=l=>{const m=G.me;return m.mv||Jump.air||m.go||m.sw>0||m.sit||m.hz||mouse.down||G.sprig||G.ride||G.cup>0||Game.busy||Start.lying()||Start.climbing()||Stomp.busy()||Water.pose()||Chop.pose()||Wild.pose()||typeof Use!=='undefined'&&Use.moving()||G.time-(m.shakeT||-9)<1||G.time-(m.hurt||-9)<2||l.water[l.I(m.x,m.y)]};
// is something open in front of you, and are you reading, pointing or choosing? Then you do not sit down. The belt has to have faded, the mouse to lie still
const opened=()=>UI.open||typeof Pouch!=='undefined'&&Pouch.on||typeof Belt!=='undefined'&&Belt.bag();
const doing=()=>opened()||UI.talking||performance.now()-mouse.moved<1000||!!document.querySelector('#near.show,#card.show,#tray.show,#bar:hover');
const rise=()=>{if(sat>0)up=UP;sat=still=0};
// ---- the bed. q: how far down you are, 0 standing to 1 flat. The feet stand still until you sit, then they slide out to the left; the head comes to lie on the right
const DOWNT=1.55,UPT=1.35,ease=x=>x*x*(3-2*x),lieAt=l=>[l.pod[0],l.pod[1]+.62],look=()=>{const k=Family.mine();return[k,(G.self||0)+'_'+(k.v||0)+(k.age||'')+(k.yr||'')+(k.ad||'')]};
// where you stand before you go down: so far to the left that the whole body ends up in the middle
const footAt=l=>{const[x,y]=lieAt(l),q=StyleAD.laid(Family.mine(),0);return[x-way(l)*(q.seat+7)/TS,y]};
// you stop in front of the opening, on its open side, duck in under the rock while you sit down, and only then the legs slide under the block. 0 standing outside to 1 lying
const spot=(l,q)=>{const[x,y]=footAt(l);return[x+way(l)*1.6*(1-ease(clamp((q-.36)/.6))),y+.8*(1-ease(clamp(q/.44)))]},mouth=l=>spot(l,0);
// the feet go under the great block that leans, the head to the open side
const way=l=>l.side<0?-1:1;
// one tile at the side of the boulder gets richer with every night. Nobody says why
const heap=l=>{const e=l.ex=l.ex||{};if(!e.heap){let at=-1;for(const[a,b]of[[3,1],[-3,1],[4,1],[-4,1],[3,2],[-3,2]]){const i=l.I(l.pod[0]+a,l.pod[1]+b);if(!l.solid[i]&&!l.water[i]&&!l.can[i]&&!l.live[i]&&!l.plots.has(i)){at=i;break}}if(at<0)return;e.heap=[at,0]}
 const h=e.heap;h[1]=Math.min(4,h[1]+1);if(typeof Water!=='undefined'&&Water.heap)Water.heap(l,h[0],.2+.18*h[1])};
// draws you going down (or up) from the standing place x,y in tiles
function body(x,y,q,shut,d=1,low=0){const[k,id]=look(),N=StyleAD.LAYN,n=Math.round(clamp(q)*N),g=StyleAD.laid(k,n),flat=n===N,br=flat&&shut?Math.sin(G.time*1.7)>0?1:0:0,s=Atlas.get('lay'+id+n+(shut?'z':''),()=>personArt(k,2,0,'lay'+n,{shut:shut?1:0}));
 const fx=x*TS,fy=y*TS,hx=fx+d*Math.min(g.d,g.seat),hy=fy-g.h,c=Math.cos(g.phi),w=Math.sin(g.phi),up=g.leg+(s.foot||0);
 GL.sprite(s,hx-d*w*up,hy+c*up-(s.foot||0),{flip:d>0?1:0,rot:d*g.phi,sink:0,z:low||fy+2,gy:fy+1,flat:g.phi>.5?1:0,sx:1+br*.03});
 // where the hands are, for what they hold
 const a=w*13-8;return[hx+d*(w*a-c*4),hy-c*a-w*3]}
// walk in under the boulder and you lie down by yourself; nothing to press. Only when you came from outside, and not when you only brush past
let came=0,under=0;const UNDER=.35,inUnder=(l,m)=>!!l.pod&&Math.abs(m.x-l.pod[0])<1.9&&m.y>l.pod[1]-.6&&m.y<l.pod[1]+.75;
const goesIn=(l,m,dt)=>{if(!open_(l)||!l.v3||!l.pod||m.sit||Game.demo)return;if(out(l,m)){came=1;under=0;return}
 if(!came||G.slept||Game.busy||UI.open||UI.talking||Homes.nap||G.sprig||G.ride||m.sw>0||mouse.down&&!m.go||!inUnder(l,m)){under=0;return}
 if((under+=dt)>UNDER){under=came=0;Game.sleep()}};
function tick(l,dt){const m=G.me;if(!m)return;up=Math.max(0,up-dt);if(!bed)goesIn(l,m,dt);
 if(bed){if(bed.l!==l||G.deep){bed=null;return}bed.t+=dt;m.vx=m.vy=0;m.go=null;
  if(bed.s===0){const[x,y]=mouth(l),k=Math.min(1,bed.t/bed.w);m.x=bed.x+(x-bed.x)*k;m.y=bed.y+(y-bed.y)*k;m.dir=2;m.flip=k<1?x<bed.x:way(l)>0;if(bed.t>bed.w+DOWNT+.35){bed.s=1;G.slept=1;bed.was.call(Game)}}
  else if(bed.s===1){if(!Game.busy){bed.s=2;bed.t=0;[m.x,m.y]=mouth(l);heap(l)}}
  else{if(inp())bed.t+=dt*1.4;if(bed.t>UPT+.5){const k=Math.min(1,(bed.t-UPT-.5)/.3);;[m.x,m.y]=mouth(l);m.dir=0;m.flip=false;if(k>=1)bed=null}}return}
 if(G.slept&&out(l,m))G.slept=0;
 if(!seat(l)||inp()||taken(l)){rise();return}
 if(opened()){rise();return}if(!sat&&doing()){still=0;return}if(UI.talking)return;still+=dt;if(still>WAIT&&(sat||typeof Quiet==='undefined'||Quiet.hidden)){if(!sat)Juice.sound('legup');sat+=dt}}
const pose=()=>sat>0?'rest'+(sat<DOWN*.4?0:sat<DOWN?1:2):up>0?'rest0':'';
// out from under the boulder: a few steps are enough
const out=(l,m)=>!l.pod||Math.hypot(m.x-l.pod[0],(m.y-l.pod[1]-.6)*1.2)>4;
const abed=()=>!!bed&&!(bed.s===2&&bed.t>UPT+.5),held=()=>bed?0:1;
function draw(l){if(!bed||bed.l!==l||G.deep||!abed())return;const m=G.me,t=bed.t,Q=bed.s===0?ease(clamp((t-bed.w)/DOWNT)):bed.s===1?1:1-ease(clamp((t-.5)/UPT)),[X,Y]=spot(l,Q);
 if(bed.s===0&&t<bed.w){const[k,id]=look(),f=1+(Math.floor(t*8)&3);return GL.sprite(Atlas.get('me2_'+f+'bed'+id,()=>personArt(k,2,f,'')),m.x*TS,m.y*TS+1,{flip:m.flip,z:m.y*TS+1,sink:0})}
 body(X,Y,Q,bed.s===1||bed.s===0&&t>bed.w+DOWNT||bed.s===2&&t<.3,way(l),flat(l)&&flat(l)-.5)}
// is somebody down on the ground under the boulder? How far in front the stones have to be drawn then, or 0
const flat=l=>{if(!bed||bed.l!==l||G.deep||!abed())return 0;const t=bed.t,q=bed.s===0?t<bed.w?0:ease(clamp((t-bed.w)/DOWNT)):bed.s===1?1:1-ease(clamp((t-.5)/UPT));return q>.45?l.pod[1]*TS+4.3:0};/* the rubble against the block lies at 4.8 and stays in front */
const sleep=Game.sleep;Game.sleep=function(){const l=G.land;if(this.busy||bed)return bed?undefined:sleep.call(this);if(this.manual&&!Rest.show||G.deep||Homes.nap||!l||!l.v3||!l.pod||G.sprig)return sleep.call(this);const m=G.me;if(G.slept&&!out(l,m))return;rise();m.go=null;m.mv=0;const[fx,fy]=mouth(l);bed={l,t:0,s:0,x:m.x,y:m.y,w:clamp(Math.hypot(m.x-fx,m.y-fy)/3.4,.12,1.1),was:sleep}};
const click=Game.click;Game.click=function(f){if(bed)return;if(f)rise();return click.call(this,f)};
return{flat,heapT:heap,tick,draw,body,pose,abed,held,sitting:()=>sat>0,show:0}})();
