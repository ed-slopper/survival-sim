'use strict';
// ---------- steer. A second way to walk, chosen in the settings: you go where the mouse points, faster the further away it is, and stand when it is close to you.
// A click still sends you to a place or does the work there; after it you stay until the mouse moves on. The keys always win. It speaks through the same door as a controller's stick
const Steer=(()=>{
const KEY='oneplant.walk',FROM=2.1,TO=1.6,FULL=4.2,LET=22;let on=0,going=0,out=1,ui=0,held=null,px=0,py=0;try{on=localStorage.getItem(KEY)==='mouse'?1:0}catch(e){}
const stand=()=>{held=[px,py];going=0};
addEventListener('mousemove',e=>{px=e.clientX;py=e.clientY;out=0;ui=e.target&&e.target.closest&&e.target.closest('#bar,#tray,#pouch,#menu.show,#card.show,#talk,button,input')?1:0;if(held&&Math.hypot(px-held[0],py-held[1])>LET)held=null},true);
addEventListener('mousedown',e=>{if(e.isTrusted)stand()},true);
document.addEventListener('mouseleave',()=>out=1);addEventListener('blur',()=>out=1);
const inKeys=()=>['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].some(k=>keys[k]);
function way(){const m=typeof G!=='undefined'&&G.me;if(!on||out||ui||held||typeof Queue!=='undefined'&&Queue.on||Input.pad||!m||!Game.ready||!Game.cam||Game.demo||Game.paused||Game.busy||UI.open||UI.talking||mouse.down||m.go||inKeys()||typeof Pouch!=='undefined'&&Pouch.on||document.querySelector('.maker,.story:not(.out)')){going=0;return[0,0]}
 // from the middle of the body, in tiles
 const x=(GL.ux(px)+Game.cam[0])/TS-m.x,y=(GL.uy(py)+Game.cam[1])/TS-m.y+.7,d=Math.hypot(x,y);going=d>(going?TO:FROM)?1:0;if(!going)return[0,0];const v=clamp(.45+.55*(d-TO)/(FULL-TO),.45,1);return[x/d*v,y/d*v]}
const poll=Input.poll;Input.poll=function(){const r=poll.apply(this,arguments);if(on&&!Input.ax&&!Input.ay)[Input.ax,Input.ay]=way();return r};
const set=v=>{on=v?1:0;stand();try{localStorage.setItem(KEY,on?'mouse':'keys')}catch(e){}};
const NAME=()=>on?'Walking: follow the mouse':'Walking: with the keys';
for(const t of['tabSettings'])if(UI[t]){const was=UI[t];UI[t]=function(p){was.call(this,p);const w=p.querySelector('.settings');if(!w)return;const b=el('button','',NAME());b.onclick=()=>{set(!on);b.textContent=NAME();Juice.sound('ui',2)};const f=t==='tabSettings'&&[...w.querySelectorAll('button')].find(q=>/^Keys/.test(q.textContent));if(f)f.parentNode.insertBefore(b,f);else w.prepend(b)}}
return{way,set,get on(){return!!on},get going(){return!!going}}})();
