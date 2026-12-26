'use strict';
const CARRY_DIRT=false; // digging puts no dirt in the bag, and none is shown or put down. true brings it all back
// ---------- shared helpers. Plain scripts, no build step: every file adds to the same global scope.
const TS=16,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const smooth=t=>t*t*(3-2*t);
class Rng{constructor(s){this.s=s>>>0||1}next(){let t=this.s+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
 int(n){return this.next()*n|0}range(a,b){return a+this.next()*(b-a)}pick(a){return a[this.next()*a.length|0]}chance(p){return this.next()<p}}
const R=new Rng(Date.now()&0xffffff);const rnd=()=>R.next();
const hash2=(x,y)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vnoise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);return(hash2(i,j)*(1-u)+hash2(i+1,j)*u)*(1-v)+(hash2(i,j+1)*(1-u)+hash2(i+1,j+1)*u)*v};
const fbm=(x,y)=>vnoise(x,y)*.55+vnoise(x*2.1+7,y*2.1)*.3+vnoise(x*4.3,y*4.3+9)*.15;
// colour helpers
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const rgb=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return rgb(lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t))};
const hsl=(h,s,l)=>{h=((h%360)+360)%360/360;const f=n=>{const k=(n+h*12)%12;return l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1))};return rgb(f(0)*255,f(8)*255,f(4)*255)};
// five-step colour ramp. Shadows lean to violet, lights lean to yellow: that is what makes pixel art feel warm.
const ramp=(h,s,l)=>{const to=(a,b,t)=>{let d=((b-a+540)%360)-180;return a+d*t};return[hsl(to(h,265,.34),s*.85,l*.38),hsl(to(h,265,.2),s*.95,l*.6),hsl(h,s,l*.84),hsl(to(h,58,.14),s,Math.min(.9,l*1.12)),hsl(to(h,55,.3),Math.min(1,s*1.05),Math.min(.95,l*1.42))]};
// input
const keys={},mouse={x:0,y:0,wx:0,wy:0,down:false,right:false,moved:0};
const G={}; // the running game's state lives here
