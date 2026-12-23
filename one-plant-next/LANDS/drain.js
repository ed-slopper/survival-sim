'use strict';
// ---------- every land you hold drinks from your plant. Hold more than you can look after and everything droops.
// It is one plant: rooted in a new land, it hangs together with all the others under the ground. From that evening on the new land draws on them.
// A land where somebody has their home draws nothing. Two that nobody lives in are borne easily, three are heavy, four too many.
// Pull up what is rooted there, or stay away: then its edge dies back, and after some days it lets go by itself. Nothing built, nobody living there and no kind of plant is ever lost by it.
// Never said anywhere. Kept in G.dr={d: how heavy, 0 to 1, h: a heart is missing, a:{land:last day there}}; a land that is not rooted has ex.st.free
const Drain=(()=>{
const mn=Math.min,mx=Math.max,fl=Math.floor;
const LV=[0,0,0,.5,.8,1],AWAY=4,GONE=8,KNOW=10; // KNOW: so many days until somebody who came to live there knows a land well enough to look after it
const g=()=>{const d=G.dr=G.dr&&typeof G.dr==='object'?G.dr:{};if(!(d.d>=0))d.d=0;d.a=d.a||{};d.s=d.s||{};return d};
const on=()=>typeof Ways!=='undefined'&&Ways.on(),st=l=>Start.stOf(l),free=l=>!!(l.v3&&st(l).free);
const held=()=>on()?G.lands.filter(l=>!free(l)||st(l).pend).map(l=>l.n):[];
// ---------- who lives in land n. The village knows best
const livesIn=n=>{if(typeof Village!=='undefined'&&Village.livesIn)return Village.livesIn(n);return(G.people||[]).filter(p=>p.land===n&&p.id!==G.self&&!p.dead&&p.home&&(G.homes||[]).some(h=>h.id===p.home&&h.land===n)&&Family.age(p)>=20).map(p=>p.id)};
const settled=n=>{const f=g().s[n];return f!==undefined&&G.day-f>=KNOW},wants=()=>held().filter(n=>!settled(n));
const level=n=>LV[mn(n,LV.length-1)],target=()=>level(wants().length);
const homeN=()=>{const h=typeof Homes!=='undefined'&&Homes.mine&&Homes.mine();return h&&h.land!==undefined?h.land:G.lands[0].n};
// ---------- it comes in one evening and goes in two or three nights
const ease=(d,t,rise)=>t>d?(rise?t:d):d-t<.13?t:+(t+(d-t)*.45).toFixed(3);
function weigh(rise){if(!on())return;const q=g();q.d=ease(q.d,target(),rise);heart()}
function heart(){const q=g(),h=q.d>=.4?1:0;if(h===(q.h||0))return;q.h=h;G.maxHp=mx(1,G.maxHp+(h?-1:1));G.hp=mn(G.hp,G.maxHp);UI.hearts()}
// ---------- roots. The first thing planted in a free land is what holds it
function planted(l,i){if(on()&&free(l)&&!st(l).pend)st(l).pend=i}
function rooted(l){if(!l.v3)return;const x=st(l);if(!x.free||!x.pend)return;let i=x.pend;if(!l.live[i]&&!l.plots.has(i)){i=0;for(const k of l.plots.keys()){i=k;break}if(!i&&l.pop)for(let k=0;k<l.N;k++)if(l.live[k]){i=k;break}x.pend=i}if(i&&l.live[i]){l.homeI=i;l.plantAt=[i%l.W,i/l.W|0];x.home=i;x.pend=0;x.free=0;l.root[i]=255;l.dirty=true}}
// what holds a later land may be pulled up. Something else that grows there takes its place; if nothing does, the land is let go
function hold(l){if(!on()||!l.n)return false;if(free(l)||l.live[l.homeI])return true;let b=0,bd=1e9;const hx=l.homeI%l.W,hy=l.homeI/l.W|0;for(let i=0;i<l.N;i++)if(l.live[i]){const d=(i%l.W-hx)**2+((i/l.W|0)-hy)**2;if(d<bd){bd=d;b=i}}if(b){l.homeI=b;st(l).home=b;l.plantAt=[b%l.W,b/l.W|0]}else release(l);return true}
function release(l){const x=st(l);x.free=1;x.pend=0;x.home=0;l.homeI=0;l.dirty=true}
// the edge dies back: the outermost first, nothing near a house, and never the last few of a kind
function wither(l,part){const W=l.W,keep=new Map(),o=[],hs=(G.homes||[]).filter(h=>h.land===l.n);for(let i=W;i<l.N-W;i++){const id=l.live[i];if(!id||i===l.homeI)continue;keep.set(id,(keep.get(id)||0)+1);const x=i%W,y=i/W|0;let n=0;for(const d of[1,-1,W,-W,W+1,W-1,1-W,-1-W])if(l.live[i+d])n++;const hd=Math.hypot(x-l.homeI%W,y-(l.homeI/W|0));if(hd<5||hs.some(h=>Math.hypot(h.x-x,h.y-y)<8))continue;o.push([hd*.12-n+rnd()*2,i,id])}o.sort((a,b)=>b[0]-a[0]);let c=fl(o.length*part);for(const[,i,id]of o){if(c<=0)break;if(keep.get(id)<=3)continue;keep.set(id,keep.get(id)-1);l.live[i]=0;l.age[i]=0;c--}l.count()}
function morning(l){if(!on())return;const q=g();q.a[l.n]=G.day;for(const x of G.lands){rooted(x);if(livesIn(x.n).length){if(q.s[x.n]===undefined)q.s[x.n]=G.day}else delete q.s[x.n];if(q.a[x.n]===undefined)q.a[x.n]=G.day}
 // only when it is too much, and then the one that has been left the longest. Never the one you live in
 if(wants().length>2){const h=homeN(),c=wants().filter(n=>n!==h&&n!==l.n).sort((a,b)=>q.a[a]-q.a[b])[0];if(c!==undefined){const x=G.lands.find(q=>q.n===c),d=G.day-q.a[c];if(d>=GONE)release(x);else if(d>=AWAY)wither(x,.3)}}
 weigh(false)}
let eve=0,seen=-1,last=null,cur=0;
function tick(l0,dt){if(!on())return;const l=G.land,q=g();if(G.hour>=18&&eve!==G.day){eve=G.day;for(const x of G.lands)rooted(x);weigh(true)}
 // the eye gets it slowly: leaves sink while one looks
 cur+=clamp(q.d-cur,-dt*.16,dt*.16);const k=Math.round(cur*24);if(k!==seen||l!==last){seen=k;last=l;hue(l)}}
const STRAW=['#4a4038','#6f6146','#978458','#bda56c','#dcc890'];
function hue(l){if(l.pal)l.pal.grass=P5(l.L.grass.map((c,i)=>mix(c,STRAW[i],cur*.42)))}
// how much is left of growing, of fruit, of water, of step
const k=n=>on()?1-g().d*n:1,grow=()=>k(.6),fruit=()=>k(.6),spring=()=>k(.5),step=()=>k(.08);
if(typeof GL!=='undefined'){const fx=GL.fx;GL.fx=(a,k,s,X,Y,o)=>{if(fx)fx(a,k,s,X,Y,o);if(cur<.02||s.flex!==1||o.flat||G.deep)return;a[k-11]*=1-.13*cur;a[k-8]*=1-.05*cur;a[k-7]*=1-.2*cur;a[k-6]*=1-.14*cur}}
let tied=0;function init(){seen=-1;cur=on()?g().d:0;eve=G.hour>=18?G.day:0;if(tied)return;tied=1;const wrap=(o,k,f)=>{const was=o[k];o[k]=function(...a){return f.call(this,was.bind(this),...a)}};
 wrap(Plant,'put',function(was,i,kind,id){const l=L(),r=was(i,kind,id);if(r&&l===G.land&&(l.plots.has(i)||l.live[i]))planted(l,i);return r});
 wrap(Seeds,'rate',function(was,l,i,s){return was(l,i,s)*fruit()*(free(l)&&on()?.35:1)});
 const P=Land.prototype,bg=P.baseG;P.baseG=function(b=1){return bg.call(this,b*grow())}}
return{LV,AWAY,GONE,KNOW,level,ease,on,held,wants,settled,livesIn,open:n=>(G.lands||[]).some(l=>l.n===n),free,target,weigh,morning,tick,init,hold,release,wither,planted,rooted,grow,fruit,spring,step,now:()=>g().d}})();
