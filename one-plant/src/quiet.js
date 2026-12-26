'use strict';
// ---------- quiet. As little on the picture as possible.
// The belt fades away after six seconds without use and is back at once when you use it, or when the mouse goes to where it is.
// The little key over a thing and the name of a tool are only shown the first few times. Water in the hands turns the crosshair blue over a plant that wants it
const Quiet=(()=>{
const AFTER=6,TIMES=2,BLUE=[.26,.6,1.3];let idle=0,sig='',hid=0;
const seen=()=>{const h=G.lands&&G.lands[0];if(!h)return{};const e=h.ex=h.ex||{};return e.seen=e.seen||{}};
const kind=T=>'k:'+(T.t||'')+(T.t==='own'||!T.t?T.name||'':'');
// a key sign is shown until you have used that kind of thing twice
const fresh=T=>(seen()[kind(T)]||0)<TIMES;
const did=T=>{if(T&&T.t&&T.t!=='pod'){const s=seen(),k=kind(T);if((s[k]||0)<TIMES)s[k]=(s[k]||0)+1}};
const holds=()=>G.cup>0||G.tool==='can'&&G.water>=1;
const thirsty=(l,i)=>{if(!l||l.deep||l.rain||!holds())return false;const p=l.plots.get(i);if(p)return!p.wet&&!p.ready&&!Tend.near(l,i);if(!l.live[i])return false;
 // every plant likes water from you once a day; where that is not counted, dry ground decides
 return Tend.on(l)?!Tend.today(l,i):!(l.wet[i]>.3)};
// a hole somebody dug: one can throw the water in there, whether it needs any or not
const hole=(l,i)=>!!l&&!l.deep&&l===G.land&&G.cup>0&&!l.solid[i]&&Water.depth(l,i)>0;
// the hands give to every tile the water reaches, each one as if it had been poured on by itself
const pour=Water.pour;Water.pour=function(x,y,n=0){if(n>0||!(G.cup>0))return pour.apply(this,arguments);const T=Water.spread(x,y),r=pour.apply(this,arguments);if(r)for(const[a,b]of T.slice(1))pour.call(this,a,b,1);return r};
const wake=()=>{idle=0;if(hid){hid=0;document.body.classList.remove('nobelt')}};
function tick(dt){const s=G.tool+'|'+UI.slots.map(x=>x.k).join()+'|'+(typeof Belt!=='undefined'&&Belt.bag())+'|'+(G.water|0);
 if(s!==sig){sig=s;wake()}
 if(UI.open||mouse.down&&(G.tool||'')!==''||G.me&&G.me.sw>0&&G.tool||$('#tray.show')||$('#bar:hover')||typeof Belt!=='undefined'&&Belt.bag())wake();else idle+=dt;
 if(idle>AFTER&&!hid){hid=1;document.body.classList.add('nobelt')}}
document.head.append(Object.assign(document.createElement('style'),{textContent:'#ui>#bar,#ui>#bar.side{transition:opacity .25s}#ui:has(#menu.show)>#bar.side{opacity:0!important;pointer-events:none}.nobelt #ui>#bar,.nobelt #ui>#bar.side{opacity:0;transition:opacity 1s}'}));
const doIt=Game.do;Game.do=function(T){did(T);return doIt.apply(this,arguments)};
const name=UI.name;UI.name=function(t){const s=seen(),k='n:'+t;if((s[k]||0)>=TIMES)return;s[k]=(s[k]||0)+1;return name.apply(this,arguments)};
{const f=UI.pick;UI.pick=function(){wake();return f.apply(this,arguments)}}
if(typeof Belt!=='undefined')for(const k of['roll','hand']){const f=Belt[k];Belt[k]=function(){wake();return f.apply(this,arguments)}}
addEventListener('mousemove',e=>{if(e.target&&e.target.closest&&e.target.closest('#bar'))wake()});
addEventListener('keydown',e=>{if(/^[0-9]$/.test(e.key))wake()});
const f=Game.frame;Game.frame=function(dt){const r=f.apply(this,arguments);if(G.land&&G.me&&!this.demo)tick(Math.min(.1,dt||0));return r};
return{fresh,thirsty,hole,wake,BLUE,get hidden(){return!!hid},get idle(){return idle}}})();
