'use strict';
// ---------- point at the ground and it is done there: walk round what is in the way, to where the hand can reach, then use what is held.
// For the mouse and for fingers alike (touch.js presses the same button). Loads after main.js; hooks Game by name
{const near=(o,x,y)=>Math.hypot(o[0]-x,o[1]-y),walk=Game.walk,click=Game.click;
// wet, solid or built on: go to the nearest place from which the hand reaches it. No such place: only go as near as one can
Game.walk=function(o,x,y){const m=G.me;walk.call(this,o,x,y);const g=m.go;if(!g||!g.p)return;const e=g.p.length?g.p[g.p.length-1]:[m.x,m.y],d=near(e,x,y);if(d>1.25){g.p.push(e);g.x=e[0];g.y=e[1];g.none=d>3.4;g.lim=5+g.p.length*.35;if(!g.none&&near([m.x,m.y],...e)<.3){m.go=null;this.over=o;if(!this.act(o)&&G.tool!=='blade')this.useAt(o,G.tool)}}};
// the very tile you point at: if one can stand there and get there, that is where the feet go, however near it is. False if not
Game.stand=function(o){const m=G.me,l=L();if(!o||!m||!this.free(l,o.x,o.y))return false;if(Math.floor(m.x)===o.x&&Math.floor(m.y)===o.y)return true;const X=o.x+.5,Y=o.y+.72,p=this.path(l,m.x,m.y,X,Y,.1),e=p[p.length-1];if(!e||Math.floor(e[0])!==o.x||Math.floor(e[1])!==o.y)return false;m.go={o,x:X,y:Y,t:0,p,at:1,none:1,lim:4+p.length*.35};return true};
// an axe, a rod or a meal in the hand and only far ground under the finger: go there first
Game.click=function(first){const o=this.over,m=G.me,l=L(),k=G.tool;if(first&&o&&m&&!l.deep&&['axe','wood','rod','meal','honey'].includes(k)&&!this.reach(o.x+.5,o.y+.7,k==='rod'?5:2.3)&&!this.thing(o)&&!(k==='axe'&&(Chop.thing(o,l)||Chop.clip(o,l)>=0))&&!(typeof Wild!=='undefined'&&Wild.fish)){m.go=null;return this.walk(o,o.x+.5,o.y+.9)}return click.call(this,first)}}
// tap what you hold once more and the hands are empty: they open, pick, stroke and talk, and use nothing up
{const bar=UI.bar,pick=UI.pick,click=Game.click,use=Game.useAt,none=()=>G.tool==='';
UI.bar=function(){if(!none())return bar.call(this);const o=this.tools();G.tool=o.length?o[0].k:'seed';try{bar.call(this)}finally{G.tool=''}this.sig='';for(const s of $('#bar').children)s.classList.remove('on')};
UI.pick=function(k){if(typeof Belt==='undefined'&&k===G.tool&&('ontouchstart'in window||k!=='seed'&&k!=='grow')){this.tray(false);G.tool='';Juice.sound('ui',0);this.sig='';this.bar();return}return pick.call(this,k)};
if(use)Game.useAt=function(o,k,...r){return none()?undefined:use.call(this,o,k,...r)};
// the belt shows an empty hand as well when what was held is used up. Over a plant that hand still picks
const bare=o=>none()||!!UI.slots&&!UI.slots.some(q=>q.k===G.tool)&&!(G.cup>0)&&!G.sprig&&!(o&&(L().live[o.i]||L().plots.has(o.i)));
Game.click=function(f){if(!bare(this.over))return click.call(this,f);const o=this.over,m=G.me;if(!f||!o||!m||UI.open)return;m.go=null;const u=Clicks.plant(o,L());if(u>=0&&SP(L().live[u]).nk)return void this.shakeAt(u);if(this.act(o))return;if(this.reach(o.x+.5,o.y+.7,2.3)&&G.tools&&!G.deep&&G.land.v3&&G.land.finds.some(f=>f.trail&&f.x===o.x&&f.y===o.y))return void Start.dig(o,5);if(!this.stand(o)&&!this.reach(o.x+.5,o.y+.7,2.3))this.walk(o,o.x+.5,o.y+.9)}}
