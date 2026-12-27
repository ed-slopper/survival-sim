'use strict';
// ---------- Ctrl and the left button: not now, but next. Every such click waits its turn, with what was in the hand when it was made, and is then done exactly like an ordinary click.
// A small pale corner mark lies on each square that still waits. As long as Ctrl is held the picture stands still (main.js, draw), so that no click lands beside its square; the body goes on with its work. An ordinary click or walking by hand forgets them all. main.js asks take() at every press of the mouse, before anything else hears of it
const Queue=(()=>{
const MAX=60,LONG=30;let q=[],now=null,held=false,num=0;
// is Ctrl down? Every key and mouse event tells, so it never sticks when the letting go went to another window
for(const t of['keydown','keyup','mousemove','mousedown'])addEventListener(t,e=>{if(e.isTrusted)held=e.key==='Control'?t==='keydown':!!e.ctrlKey},true);
addEventListener('blur',()=>{held=false});document.addEventListener('visibilitychange',()=>{held=false});
const WALK=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'];
// Ctrl and the wheel would make the whole page bigger or smaller
addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();e.stopImmediatePropagation()}},{passive:false,capture:true});
const clear=()=>{q=[];now=null};
const ok=()=>!UI.open&&!UI.talking&&!Game.busy&&!Game.paused&&!G.sprig&&!G.ride&&G.tool!=='blade'&&!Belt.bag()&&!(typeof Wild!=='undefined'&&Wild.fish);
const add=o=>{if(q.length>=MAX)return;if(!now&&!q.length)num=0;q.push({n:++num,o:{...o},l:L(),tool:G.tool,sel:G.seedSel});Juice.sound('ui',Math.min(9,q.length))};
// is the body still at the last thing?
const doing=()=>{const m=G.me;return!!(m.go||m.sw>0||Plant.sh||Chop.sw||Chop.want||Stomp.busy()||Boulder.go||Jump.air||G.time-(m.shakeT||-9)<.62)};
const take=e=>{if(e.button===0&&e.ctrlKey&&Game.over&&ok()){add(Game.over);return true}clear();return false};
const byHand=()=>WALK.some(k=>keys[k])||Input.ax||Input.ay;
function step(dt){if(!now&&!q.length)return;if(byHand()||Game.busy||(now||q[0]).l!==L()){clear();return}if(UI.talking)return;
 if(now){now.t+=dt;if(now.t<.15||doing()&&now.t<LONG){now.r=0;return}/* a breath between two things, so that what was done is done */if((now.r+=dt)<.08)return;now=null}
 if(doing()||!q.length)return;now=q.shift();now.t=now.r=0;now.go=1}
// for the time of one tick the hands hold what that click was made with. What is chosen on the belt meanwhile stays chosen for the next ones
const play=Game.play;Game.play=function(dt){step(dt);const j=now;if(!j)return play.apply(this,arguments);const t=G.tool,s=G.seedSel;G.tool=j.tool;if(j.tool==='seed')G.seedSel=j.sel;
 try{if(j.go){j.go=0;const o=this.over;this.over=j.o;try{this.lastT=-1;this.click(true)}finally{this.over=o}}return play.apply(this,arguments)}
 finally{if(t!==j.tool)G.tool=t;if(s!==j.sel&&j.tool==='seed')G.seedSel=s}};
// each click has its number in the corner of its square, and keeps it: 1 is gone when it is done, the others stay what they are. A square clicked twice shows both
const ROWS=[[7,5,5,5,7],[2,6,2,2,7],[7,1,7,4,7],[7,1,7,1,7],[5,5,7,1,1],[7,4,7,1,7],[7,4,7,5,7],[7,1,1,2,2],[7,5,7,5,7],[7,5,7,1,7]];
const digit=d=>Atlas.get('markerd'+d,()=>mk(5,7,p=>{const on=(x,y)=>x>=0&&x<3&&y>=0&&y<5&&ROWS[d][y]>>(2-x)&1;for(let y=0;y<7;y++)for(let x=0;x<5;x++){if(on(x-1,y-1))p.px(x,y,'#fff6d6',0,{e:.7,z:3});else{let k=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)k|=on(x-1+u,y-1+v);if(k)p.px(x,y,'#1a1020',0,{z:1})}}},1,{line:0}));
function draw(l){const at=new Map();for(const j of now&&G.me.go?[now,...q]:q)if(j.l===l){const a=at.get(j.o.i);a?a.push(j):at.set(j.o.i,[j])}
 for(const a of at.values()){const X=a[0].o.x*TS,Y=a[0].o.y*TS;GL.sprite(prop('marker',0),X+TS/2,Y+TS+1,{sink:0,flat:1,z:1e6,glow:.45,a:.8});let x=1,y=1;
  for(const j of a){const t=String(j.n),w=t.length*4+1;if(x>1&&x+w>TS){x=1;y+=6}/* three rows fill the square */if(y>13)break;for(const c of t){GL.sprite(digit(+c),X+x+2.5,Y+y+7,{sink:0,flat:1,z:1e6+1+y,glow:.5});x+=4}x+=3}}}
return{take,draw,get held(){return held&&!Game.shot&&!!Game.cam},clear,get on(){return!!(now||q.length)},get n(){return q.length+(now?1:0)}}})();
