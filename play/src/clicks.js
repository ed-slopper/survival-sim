'use strict';
// ---------- one button, one thing. Left on a plant always picks its seeds, whatever is in the hand (water still waters, a weapon still strikes).
// Right on a plant takes a cutting with something that cuts, the axe or the shears. With anything else it opens the plants page at that very plant. Everything that is not a plant stays as it was
const Clicks=(()=>{
const PICKS=['','hand','seed','trim','charm','axe','snips','shovel','dirt','gseed','hay'];let want=null;
const grown=(l,i)=>i>=0&&i<l.N&&l.live[i]&&!l.can[i]&&Plant.grown(i);
// with a seed or a cutting in the hand, a free square where it would grow is ground, even if the top of the plant in front of it reaches over it
const sow=(o,l)=>{const k=G.tool;if(k!=='seed'&&k!=='trim'||!o||!l||l.deep||l!==G.land||busy()||l.live[o.i])return false;if(!(G.inv.trims.length||k==='seed'&&curSeed()))return false;return Plant.canPlot(o.i)};
const thing=Game.thing;Game.thing=function(o){const T=thing.apply(this,arguments);return T&&/^(pluck|fruit|use|chop)$/.test(T.t)&&(T.t!=='fruit'||T.own===Flora)&&sow(o,L())?null:T};
// the grown plant under the mouse, or -1. A tree somebody already cut into is wood, not a plant to pick from
const plant=(o,l)=>{if(!o||!l||l.deep||l!==G.land||sow(o,l))return-1;const T=Game.thing(o);if(T){if(T.t==='pluck'||T.t==='fruit'&&T.own===Flora)return T.i;if(T.t!=='chop')return-1}
 const q=Chop.find(o,l);if(q){const i=q.i!==undefined?q.i:q.T&&q.T.k==='live'&&!q.T.n.length?q.T.i:-1;return grown(l,i)?i:-1}if(T)return-1;for(const j of[o.i,o.i+l.W])if(grown(l,j)&&!l.solid[j])return j;return-1};
// the grown plant whose drawing the mouse is on, high up or low down; the one in front if there are several. -1 none
const over=(o,l)=>{for(let y=Math.min(l.H-1,Math.floor(o.wy)+8);y>=Math.floor(o.wy)-1;y--){let b=-1,bd=9;for(let x=Math.max(0,Math.floor(o.wx)-4);x<=o.wx+4&&x<l.W;x++){const i=y*l.W+x;if(y<0||!grown(l,i))continue;const s0=SP(l.live[i]);if(!s0||Flora.shown(l,i,s0)<1)continue;const s=Flora.as?Flora.as(l,i,s0)||s0:s0,p=plantSprite(s,2,hash2(x,y)*3|0),k=typeof Forest!=='undefined'&&Forest.bigger?Forest.bigger(s):1,dx=Math.abs(o.wx-x-.5-(hash2(x,y)-.5)*.4),up=y+.95-o.wy;if(up<-.1||up>p.h/TS*k||dx>p.w/TS*k*.5)continue;if(dx<bd){bd=dx;b=i}}if(b>=0)return b}return-1};
// a plant under the mouse that a click would get seeds from right now, or -1: the cross turns the colour of a ripe seed
const RIPE=[.86,.36,.1],ready=(o,l)=>{if(!PICKS.includes(G.tool||'')||G.cup>0)return-1;const i=plant(o,l);return i>=0&&(Seeds.ripe(l,i)>0||!!(Flora.ripe&&Flora.ripe(l,i,SP(l.live[i]))))?i:-1};
// a plant under the mouse that the axe would take a cutting from right now, or -1: the cross turns green
const BROWN=[.36,.16,.06],GREEN=[.3,1.25,.35],cut=(o,l)=>o&&l&&G.tool==='axe'&&!l.deep&&l===G.land&&!busy()&&!Chop.foe()?Chop.clip(o,l):-1;
const busy=()=>G.cup>0||G.sprig||G.ride||UI.open||Game.busy||!G.me;
const click=Game.click;Game.click=function(first){const o=this.over,l=L();if(G.tool==='axe'&&!busy()&&!l.deep&&Chop.foe()){Chop.strike();return}
 // the bare hand has its own way: a tap picks, holding on stamps
 if(!busy()&&o&&G.tool!==''&&PICKS.includes(G.tool)){const i=plant(o,l);if(i>=0&&!(Chop.busy&&Chop.busy())){if(first){G.me.go=null;want=null;this.shakeAt(i)}return}
  if(G.tool==='snips'&&!l.deep&&!this.thing(o)){if(first&&l.water[o.i])return click.call(this,first);return}}
 return click.call(this,first)};
Game.right=function(o){if(!o||!G.me)return;const l=L(),i=busy()?-1:plant(o,l),k=G.tool;
 if(k==='axe'&&!l.deep&&!busy()&&(i>=0||(T=>T&&T.t==='chop')(this.thing(o)))){G.me.go=null;Chop.use('axe',o,true);return}
 if(k==='snips'&&!l.deep&&!busy()){const j=i>=0?i:l.gk&&l.gk[o.i]&&!this.thing(o)?o.i:-1;if(j>=0){snip(l,j);return}}
 const T=this.thing(o),j=!l.deep&&l===G.land&&!busy()&&(!T||/^(chop|pluck|fruit|use)$/.test(T.t))?over(o,l):-1;
 if(j>=0||i>=0){const i_=j>=0?j:i,s=SP(l.live[i_]);if(s&&s.nk)Pouch.read(l,i_,s);Pouch.inTree(s);return}
 // one that is still growing shows what it came from
 if(!busy()&&!l.deep&&l===G.land&&!this.thing(o)){const p=l.plots.get(o.i),s=SP(p?p.sp:l.live[o.i]);if(s&&!l.can[o.i]){Pouch.inTree(s);return}}
 this.act(o,true)};
const snip=(l,i)=>{const x=i%l.W,y=i/l.W|0,o={x,y,i,wx:x+.5,wy:y+.6};G.me.go=null;if(Game.reach(x+.5,y+.7)){Game.useAt(o,'snips',true);return}Game.walk(o,x+.5,y+.9);if(G.me.go){G.me.go.none=1;want={i,l,go:G.me.go}}};
// the axe held on a plant for two seconds takes a cutting too, as the right button does at once. One for each press
let hold={i:-1,t:0};const press=dt=>{if(!mouse.down||G.tool!=='axe'){hold={i:-1,t:0};return}const o=Game.over,i=cut(o,L());if(hold.done||i<0&&G.me&&(G.me.sw>0||Plant.sh))return;if(i<0||i!==hold.i){hold={i,t:0};return}hold.t+=dt||0;if(hold.t>=2&&!(G.me.sw>0)&&!Chop.sw&&!Plant.sh){hold.done=1;G.me.go=null;Chop.use('axe',o,true)}};
const frame=Game.frame;Game.frame=function(dt){const r=frame.apply(this,arguments);if(G.me&&G.land&&!this.demo&&!this.paused)press(dt);if(want&&G.me&&G.me.go!==want.go){const w=want;want=null;if(!G.me.go&&G.tool==='snips'&&w.l===G.land&&Game.reach(w.i%w.l.W+.5,(w.i/w.l.W|0)+.7,2.6))snip(w.l,w.i)}return r};
return{sow,ready,RIPE,plant,over,cut,GREEN,BROWN}})();
