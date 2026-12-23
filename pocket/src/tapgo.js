'use strict';
// ---------- point at the ground and it is done there: walk round what is in the way, to where the hand can reach, then use what is held.
// For the mouse and for fingers alike (touch.js presses the same button). Loads after main.js; hooks Game by name
{const near=(o,x,y)=>Math.hypot(o[0]-x,o[1]-y),walk=Game.walk,click=Game.click;
// wet, solid or built on: go to the nearest place from which the hand reaches it. No such place: only go as near as one can
Game.walk=function(o,x,y){const m=G.me;walk.call(this,o,x,y);const g=m.go;if(!g||!g.p)return;const e=g.p.length?g.p[g.p.length-1]:[m.x,m.y],d=near(e,x,y);if(d>1.25){g.p.push(e);g.x=e[0];g.y=e[1];g.none=d>3.4;g.lim=5+g.p.length*.35;if(!g.none&&near([m.x,m.y],...e)<.3){m.go=null;this.over=o;if(!this.act(o)&&G.tool!=='blade')this.useAt(o,G.tool)}}};
// an axe, a rod or a meal in the hand and only far ground under the finger: go there first
Game.click=function(first){const o=this.over,m=G.me,l=L(),k=G.tool;if(first&&o&&m&&!l.deep&&['axe','wood','rod','meal','honey'].includes(k)&&!this.reach(o.x+.5,o.y+.7,k==='rod'?5:2.3)&&!this.thing(o)&&!(k==='axe'&&Chop.thing(o,l))&&!(typeof Wild!=='undefined'&&Wild.fish)){m.go=null;return this.walk(o,o.x+.5,o.y+.9)}return click.call(this,first)}}
