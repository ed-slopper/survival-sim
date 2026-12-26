'use strict';
// ---------- tending. A plant only grows, seeds and fruits for a day on which it was watered. One you skip stands still until you water it, it does not die.
// Water comes from you, from people who live here, from open water within four steps, from rain, or from a plant right beside it that holds a lot of water.
// Nothing sows itself: what stands here was planted. l.ex.wt: tile -> the last day it was watered
const Tend=(()=>{
const FULL=[10,10,13,19,30],STEP=2;
const on=l=>!!(l&&l.v3&&!l.deep&&!l.kind);
const book=l=>{const e=l.ex=l.ex||{};return e.wt=e.wt||{}};
// how old a plant has to be to be grown: a weed takes two watered days once it is out of its bed, a great tree twelve
const full=(l,i)=>{if(!on(l)||i===l.homeI)return 10;const s=SP(l.live[i]);return s?FULL[clamp(Flora.tier(s.look)|0,0,4)]:10};
const mark=(l,i)=>{if(on(l)&&(l.live[i]||l.plots.has(i)))book(l)[i]=G.day};
// a neighbour that holds a lot of water, grown itself, gives some to the eight around it, but only on a day it was watered itself
const wells=new WeakMap(),well=(l,i)=>{const s=l.live[i]&&SP(l.live[i]);if(!s||l.age[i]<full(l,i))return false;let w=wells.get(s);if(w===undefined)wells.set(s,w=hasGene(s,'water')||!!(s.dr&&typeof Drift!=='undefined'&&Drift.sums&&((Drift.sums(s)||{}).dew||0)>=1));return w};
// whatever stands within four steps of open water, the spring, a pond or a hole that has filled, never has to be watered
const REACH=4,shores=new WeakMap(),shore=(l,i)=>{if(!on(l)||!l.water)return false;let q=shores.get(l);if(!q||q.d!==G.day||ab_(G.time-q.t)>.5){const{W,H,N,water:A}=l,a=q&&q.a.length===N?q.a.fill(0):new Uint8Array(N);for(let j=0;j<N;j++){if(!A[j])continue;const x=j%W,y=j/W|0;if(x>0&&y>0&&x<W-1&&y<H-1&&A[j-1]&&A[j+1]&&A[j-W]&&A[j+W])continue;for(let b=Math.max(0,y-REACH);b<=Math.min(H-1,y+REACH);b++)a.fill(1,b*W+Math.max(0,x-REACH),b*W+Math.min(W-1,x+REACH)+1)}shores.set(l,q={a,d:G.day,t:G.time})}return!!q.a[i]},ab_=Math.abs;
const near=(l,i,night)=>{if(shore(l,i))return true;const W=l.W,e=book(l),since=G.day-(night?1:0);for(const d of[1,-1,W,-W,W+1,W-1,1-W,-1-W]){const j=i+d;if(j>=0&&j<l.N&&(e[j]>=since||e.rd>=since)&&well(l,j))return true}for(const p of l.parts.values())if(p.t==='dewcap'&&Math.abs(p.i%W-i%W)<4&&Math.abs((p.i/W|0)-(i/W|0))<4)return true;return false};
const today=(l,i)=>!on(l)||!!l.rain||book(l)[i]===G.day||near(l,i);
// was it watered on the day that counts. night: the day before counts too, the date has already changed
const fed=(l,i,night)=>{if(!on(l))return true;if(l!==G.land)return peopled(l);const e=book(l);return!!l.rain||e.rd>=G.day-(night?1:0)||e[i]>=G.day-(night?1:0)||near(l,i,night)};
const peopled=l=>(G.homes||[]).some(h=>h.land===l.n);
function morning(l){if(!on(l))return;const e=book(l);if(l.rain)e.rd=G.day;for(let i=0;i<l.N;i++)if(l.live[i]&&l.age[i]<250&&fed(l,i,true))l.age[i]=Math.min(250,l.age[i]+STEP);
 for(const x of G.lands)if(x!==l&&on(x)&&peopled(x))for(let i=0;i<x.N;i++)if(x.live[i]&&x.age[i]<250)x.age[i]++;
 for(const k in e)if(k!=='rd'&&e[k]<G.day-3)delete e[k]}
const pour=Water.pour;Water.pour=function(x,y,n=0){const r=pour.apply(this,arguments),l=L();if(r&&on(l)){x=Math.floor(x);y=Math.floor(y);mark(l,l.I(x,y));if(n>2)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(l.in(x+a,y+b))mark(l,l.I(x+a,y+b))}return r};
const wat=Plant.water;Plant.water=function(tx,ty){const l=L(),g=G.water,r=wat.apply(this,arguments);if(on(l)&&G.water<g){const q=G.canR||1;for(let b=-q;b<=q;b++)for(let a=-q;a<=q;a++)if(l.in(tx+a,ty+b)){const i=l.I(tx+a,ty+b);mark(l,i);if(l.live[i]&&typeof Care!=='undefined')Care.thanks(l,i)}}return r};
let rt=0;const frame=Game.frame;Game.frame=function(dt){pose1();const r=frame.apply(this,arguments);if((rt-=dt||0)<0){rt=.5;const l=G.land;if(l&&on(l)){if(l.rain)book(l).rd=G.day;for(const p of l.plots.values())if(!p.wet&&shore(l,p.i))p.wet=1}}return r};
// no seed takes by itself
const holds=Soil.holds;Soil.holds=function(l,i){return on(l)?0:holds.call(this,l,i)};
const gust=Soil.gust;Soil.gust=function(l,b){if(!on(l))return gust.call(this,l,b)};
// a bed or a plant that still wants water today
const thirsty=(l,i)=>{const p=l.plots.get(i);return p?!p.wet&&!p.ready:!!l.live[i]&&!today(l,i)};
// how it looks. Not watered yet today: it hangs a little. Skipped the day before too: it hangs a lot and goes pale. Water puts it up again before your eyes
// and a plant that is looked after gets visibly bigger from day to day, young ones and grown ones
const low=new Map();let lowL=null;
const hang=(l,i)=>{if(lowL!==l){low.clear();lowL=l}const e=book(l),to=today(l,i)?0:fed(l,i,true)?.55:1;let q=low.get(i);if(!q)low.set(i,q=[to,G.time]);const dt=clamp(G.time-q[1],0,.2);q[1]=G.time;q[0]+=clamp(to-q[0],-dt*.9,dt*.25);return q[0]};
const size=(l,i)=>{const a=l.age[i],f=full(l,i);return a<f?.82+.18*clamp((a-4)/Math.max(1,f-4)):.88+.12*clamp((a-f)/14)};
function look(l,i,h){if(!on(l)||!l.live[i]||l.can[i])return h;const w=hang(l,i),z=size(l,i);if(w<.02&&z>.995)return h;const o={...(h&&h.o)},m=o.mul||[1,1,1];o.sx=(o.sx||1)*z*(1+.09*w);o.sy=(o.sy||1)*z*(1-.24*w);if(w>.02)o.mul=[m[0]*(1+.3*w),m[1]*(1-.2*w),m[2]*(1-.35*w)];return{dx:0,dy:0,hide:false,...h,o}}
let posed=0;const pose1=()=>{if(posed||typeof Habit==='undefined')return;posed=1;const p=Habit.pose;Habit.pose=(l,i)=>look(l,i,p?p(l,i):null)};
// how long a watered plant takes over its seeds. The first one keeps its slow start
const SEED=6,slow=(l,i)=>i===l.homeI?14:SEED;
return{shore,on,hang,size,slow,thirsty,full,mark,near,today,fed,morning}})();
