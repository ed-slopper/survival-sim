'use strict';
// ---------- thoughts. Sit still for a while and somebody starts thinking aloud: short recordings from audio/thoughts, one, and then none for ten to twenty minutes, however often you sit down. It is a reason to sit and look at what you have made.
// Nothing on the screen. Get up and the voice fades away. Every thought is heard once before any comes again. With no recordings nothing happens at all.
// tools/WINDOWS/thoughts.mjs makes the recordings ready and writes audio/thoughts/list.js
const Thoughts=(()=>{
const FIRST=[20,60],GAP=[600,1200],KEY='oneplant.thoughts.heard',KEYR='oneplant.thoughts.rest';
// rest: seconds of play until the next one may come. Kept, so that opening the game again does not bring it sooner
let rest=0,kept=0;const keepRest=()=>{kept=20;try{localStorage.setItem(KEYR,Math.max(0,Math.round(rest)))}catch(e){}};let list=null,wait=null,el=null,on=0,cur='',old=[];
// what your life is like just now. One mood at a time, and the thoughts change with it; one tied to nothing fits everywhere
// start: alone with a few plants, looking back. garden: BIG plants or more at home. family: somebody shares your life, or you have children. cave: under the ground, whatever waits above
// beside the mood there may be: night (after dark, not in a cave), lands (past the ravine). "start+night" needs both, "start night" one of them
const BIG=20;
const kin=()=>{try{const me=Family.get(G.self);return!!(me&&(me.mate||G.people.some(p=>p.mum===me.id||p.dad===me.id)))}catch(e){return false}};
const below=()=>!!(G.deep&&G.deep.kind!=='home');
const part=()=>{if(below())return['cave'];const q=[kin()?'family':G.lands[0].pop>=BIG||G.lands.length>1?'garden':'start'];if(G.lands.length>1||G.land.n>0)q.push('lands');if(G.hour<5.5||G.hour>20)q.push('night');return q};
let fit={};const fits=n=>{const w=fit[n];if(!w||!w.length)return true;const q=part();return w.some(x=>x.split('+').every(y=>q.includes(y)))};
const rnd2=([a,b])=>a+Math.random()*(b-a);
const load=()=>{if(list)return;list=[];try{rest=clamp(+localStorage.getItem(KEYR)||0,0,GAP[1])}catch(e){}const s=document.createElement('script');s.src='audio/thoughts/list.js';s.onload=()=>{list=[];for(const t of Array.isArray(window.THOUGHTS)?window.THOUGHTS:[])if(Array.isArray(t)){list.push(t[0]);fit[t[0]]=String(t[1]||'').split(' ').filter(Boolean)}else list.push(t)};s.onerror=()=>{};document.head.append(s);try{old=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){old=[]}};
// heard: what was played already. Of those that fit the moment the unheard come first, and of them the ones made for this very moment. When all that fit were heard they start over. In the order they were spoken, so one can answer the one before
const next=()=>{const can=list.filter(fits);if(!can.length)return;let c=can.filter(n=>!old.includes(n));if(!c.length){old=old.filter(n=>!can.includes(n));c=can.length>1?can.filter(n=>n!==cur):can}
 const own=c.filter(n=>fit[n]&&fit[n].length);if(own.length)c=own;return c[0]};
const heard=()=>{if(!old.includes(cur))old.push(cur);try{localStorage.setItem(KEY,JSON.stringify(old))}catch(e){}};
const level=()=>clamp(Juice.vol===undefined?1:Juice.vol*1.25);
function say(){const n=next();if(!n)return;cur=n;on=1;rest=rnd2(GAP);keepRest();const a=el=new Audio('audio/thoughts/'+n);a.volume=level();a.onended=()=>{if(el!==a)return;heard();typeof Deeds!=='undefined'&&Deeds.add('thought');stop()};a.onerror=()=>{if(el!==a)return;heard();stop()};const p=a.play();p&&p.catch(()=>{if(el===a)stop()})}
const stop=()=>{el=null;on=0;wait=null};
// calm: you are sitting and nothing else is going on
function tick(dt){load();if(!list.length)return;if(rest>0&&!Game.paused&&!Game.demo&&!document.hidden){rest-=dt;if((kept-=dt)<0)keepRest()}const calm=typeof Rest!=='undefined'&&Rest.sitting()&&!UI.open&&!UI.talking&&!Game.busy&&!Game.demo&&!document.hidden;
 if(el){if(calm){on=Math.min(1,on+dt*2);if(typeof Sound!=='undefined'&&Sound.duck)Sound.duck(.45,1)}else on-=dt/1.1;
  if(on<=0){const a=el;if(a.duration&&a.currentTime>a.duration*.7)heard();a.pause();stop();wait=null}else el.volume=clamp(level()*on)}
 else if(!calm||rest>0)wait=null;else{if(wait===null)wait=rnd2(FIRST);if((wait-=dt)<=0)say()}}
return{tick,part,next,test(n){cur=n;heard()},get now(){return el?cur:''},get wait(){return wait},get rest(){return rest},set rest(v){rest=v},get list(){return list}}})();
{const f=Game.frame;Game.frame=function(dt){const r=f.apply(this,arguments);if(typeof G!=='undefined'&&G.land)Thoughts.tick(Math.min(.1,dt||0));return r}}
