'use strict';
// ---------- rest. Stand still for a few seconds and you sit down where you are; any step or any work and you are up again.
// And the night: you lie down under the big leaning boulder, sleep there, and in the morning sit up before you stand
const Rest=(()=>{
const WAIT=5,DOWN=.5,UP=.12;let still=0,sat=0,up=0,bed=null;
const inp=()=>keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright||Input.ax||Input.ay;
const open_=l=>!!(l&&l===G.land&&!G.deep);
// is there anything else going on with you
const taken=l=>{const m=G.me;return m.mv||m.go||m.sw>0||m.sit||m.hz||mouse.down||G.sprig||G.ride||G.cup>0||Game.busy||Start.lying()||Start.climbing()||Stomp.busy()||Water.pose()||Chop.pose()||Wild.pose()||typeof Use!=='undefined'&&Use.moving()||G.time-(m.shakeT||-9)<.6||G.time-(m.hurt||-9)<2||l.water[l.I(m.x,m.y)]};
const rise=()=>{if(sat>0)up=UP;sat=still=0};
const lieAt=l=>[l.pod[0],l.pod[1]+.62];
function tick(l,dt){const m=G.me;if(!m)return;up=Math.max(0,up-dt);
 if(bed){if(bed.l!==l||G.deep){bed=null;return}bed.t+=dt;m.vx=m.vy=0;m.go=null;
  if(bed.s===0){const k=Math.min(1,bed.t/.35),[x,y]=lieAt(l);m.x=bed.x+(x-bed.x)*k;m.y=bed.y+(y+.3-bed.y)*k;if(bed.t>1.5){bed.s=1;bed.was.call(Game)}}
  else if(bed.s===1){if(!Game.busy){bed.s=2;bed.t=0}}
  else if(inp()&&bed.t>.2||bed.t>1.7)bed=null;return}
 if(!open_(l)||inp()||taken(l)){rise();return}
 if(UI.open||UI.talking)return;still+=dt;if(still>WAIT){if(!sat)Juice.sound('legup');sat+=dt}}
const pose=()=>sat>0?'rest'+(sat<DOWN*.4?0:sat<DOWN?1:2):up>0?'rest0':'';
const abed=()=>!!bed&&!(bed.s===2&&bed.t>1.5),held=()=>bed?0:1;
function draw(l){if(!bed||bed.l!==l||G.deep)return;const m=G.me,lk=Family.mine(),id=(G.self||0)+'_'+(lk.v||0)+(lk.age||'')+(lk.yr||'')+(lk.ad||''),[X,Y]=lieAt(l),u=bed.t,get=p=>Atlas.get('bed'+id+p,()=>personArt(lk,0,0,p));
 const ph=bed.s===0?(u<.35?'':u<.55?'rest0':u<.9?'rest2':'lie'):bed.s===1?'lie':u<.7?'lie':u<1.35?'rest2':'rest0';
 if(ph==='lie')GL.sprite(get('sleep'),X*TS+20,Y*TS,{rot:-Math.PI/2,sink:0,z:Y*TS,gy:Y*TS,flat:1});else GL.sprite(get(ph),m.x*TS,m.y*TS+1,{z:m.y*TS+1,sink:0})}
const sleep=Game.sleep;Game.sleep=function(){const l=G.land;if(this.busy||bed)return bed?undefined:sleep.call(this);if(this.manual&&!Rest.show||G.deep||Homes.nap||!l||!l.v3||!l.pod||G.sprig)return sleep.call(this);rise();const m=G.me;m.go=null;m.mv=0;bed={l,t:0,s:0,x:m.x,y:m.y,was:sleep}};
const click=Game.click;Game.click=function(f){if(bed)return;if(f)rise();return click.call(this,f)};
return{tick,draw,pose,abed,held,sitting:()=>sat>0,show:0}})();
