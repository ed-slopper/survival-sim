'use strict';
// ---------- jumping, and going down into what you dug. A hole is as deep as the spade went; you step in, with or without water in it, and only the part of you above the edge is seen.
// A shallow one you walk out of. A deep one you jump out of: you jump exactly as high as the deepest hole you can dig
const Jump=(()=>{
const HIGH=Water.DEEP,AIR=.62,PX=4.6,LOW=1.5,STEP=1.05,PEAK=HIGH+.35,g=8*PEAK/(AIR*AIR),V=g*AIR/2;
let z=0,v=0,air=0,crouch=0,land=0,buf=0,push=0,rip=0,where=null;
const out=l=>!!l&&l===G.land&&!G.deep&&!l.kind;
// a boulder is ground too, only higher: you can come down on it, and in the air you pass over it
const TOP=2,rock=(l,i)=>out(l)&&Boulder.has(l,i)&&!!l.solid[i]&&!Boulder.tall(l,i);let hop=-1,stay=0;
const floor=(l,x,y)=>{if(!out(l)||!l.in(x,y))return 0;const i=l.I(x,y);return rock(l,i)?TOP:-Water.depth(l,i)},here=l=>floor(l,G.me.x,G.me.y-.1);
// water you can stand in: only where somebody dug
const wet=(l,i)=>out(l)&&Water.depth(l,i)>0;
// an edge too high to step up
const steep=(l,x,y)=>out(l)&&floor(l,x,y-.1)>z+STEP;
// may this corner of you be where a boulder is? High enough: yes. On the way down past its side: only away from it
const over=(l,i,x,y)=>{if(!rock(l,i))return false;if(z+STEP>=TOP)return true;const m=G.me,X=i%l.W+.5,Y=(i/l.W|0)+.5,d=(a,b)=>Math.max(Math.abs(a-X)/.77,Math.abs(b-.1-Y)/.62),h=d(m.x,m.y);return l.I(m.x,m.y-.1)!==i&&h<1&&d(x,y)>=h-1e-6};
// the boulder you stand on, or are just above
const on=l=>{const i=l&&out(l)&&l.in(G.me.x,G.me.y-.1)?l.I(G.me.x,G.me.y-.1):-1;return i>=0&&z>1&&rock(l,i)?i:-1};
const free=()=>{const m=G.me;return m&&!m.sit&&!m.hz&&!G.ride&&!G.sprig&&!Game.busy&&!UI.open&&!Game.demo&&!Game.paused&&!Space.to&&!Start.lying()&&!Start.climbing()&&!Rest.abed()&&!Stomp.busy()&&!(typeof Use!=='undefined'&&Use.moving())};
const go=()=>{buf=.14};
const want=()=>{const m=G.me;let x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+(Input.ax||0),y=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+(Input.ay||0);const hand=!!(x||y)&&!Input.ax&&!Input.ay;if(!x&&!y&&m.go){const q=m.go.p&&m.go.p[0]||[m.go.x,m.go.y];x=q[0]-m.x;y=q[1]-m.y}const d=Math.hypot(x,y);return d>.05?[x/d,y/d,hand]:null};
function splash(l,n){const m=G.me;Juice.sound('splash');GL.ripple&&GL.ripple(m.x*TS,m.y*TS,1.2+n*.2);for(let k=0;k<8+n*5;k++){const a=rnd()*TAU;Juice.bit({x:m.x+Math.cos(a)*.25,y:m.y+Math.sin(a)*.15,z:.1,vx:Math.cos(a)*(.6+rnd()*1.3),vy:Math.sin(a)*.6,vz:1.4+rnd()*(1+n*.5),g:9,c:rnd()<.5?'#93d3dd':'#dff6f8',w:rnd()<.4?2:1,l:.7})}}
function tick(l,dt){const m=G.me;if(!m)return;if(!out(l)){z=v=air=crouch=land=buf=push=0;where=null;return}
 const f=here(l),W=l.water[l.I(m.x,m.y-.1)]&&f<0;if(where!==l||Math.hypot(m.x-tick.x,m.y-tick.y)>2){z=f;v=air=crouch=0}where=l;tick.x=m.x;tick.y=m.y;
 land=Math.max(0,land-dt);stay=want()?Math.max(0,stay-dt):0;buf=Math.max(0,buf-dt);
 if(buf&&!air&&!crouch&&free()){buf=0;crouch=.07}
 if(crouch&&!air){if(!free())crouch=0;else if((crouch-=dt)<=0){crouch=0;air=1;v=V;/* right up against a boulder the jump goes onto it, with a run-up it goes over */{const w=want();hop=-1;if(w&&Math.hypot(m.vx||0,m.vy||0)<2.2){const X=m.x+w[0]*.8,Y=m.y-.1+w[1]*.8;if(l.in(X,Y)&&rock(l,l.I(X,Y)))hop=l.I(X,Y)}}if(W)splash(l,1);else{Juice.sound('legup');Juice.dust(m.x,m.y,4,l.L.dirt[2])}}}
 if(air||z>f+STEP){if(!air){air=2;v=0}v-=g*dt;z+=v*dt;if(z<=f&&v<=0){const fell=-v;z=f;v=0;air=0;land=.13;if(f===TOP){stay=.45;hop=-1}if(W)splash(l,Math.min(3,-f));else{Juice.sound('step');Juice.dust(m.x,m.y,fell>V*.6?9:4,l.L.dirt[2]);if(fell>V*1.15)Juice.shake(1.2)}}}
 else{if(W&&z>f+.5)splash(l,0);z+=(f-z)*(1-Math.exp(-dt*16));if(Math.abs(f-z)<.02)z=f}
 // standing on a boulder: the feet find the middle of it
 if(!air&&f===TOP&&!want()&&!m.go){const i=l.I(m.x,m.y-.1),e=1-Math.exp(-dt*9);m.x+=(i%l.W+.5-m.x)*e;m.y+=((i/l.W|0)+.8-m.y)*e}
 // whoever keeps pushing against the edge gets up by themselves, at once where there is no key to press
 const w=!air&&f<-1&&free()?want():null;if(w&&(steep(l,m.x+w[0]*.45,m.y+w[1]*.45)||steep(l,m.x+w[0]*.8,m.y+w[1]*.8))){if((push+=dt)>(w[2]?1.3:.12)){push=0;buf=.14}}else push=0;
 if(W&&!air&&(rip-=dt)<0){rip=m.mv?.3:1.3;GL.ripple&&GL.ripple(m.x*TS,m.y*TS,m.mv?.9:.4)}}
// slower in a hole, slower still in water; in the air you keep going
const pace=()=>{const l=L(),m=G.me;if(!out(l))return 1;if(air){if(hop<0||l.I(m.x,m.y-.1)!==hop)return 1;return Math.hypot(m.x-hop%l.W-.5,m.y-.1-(hop/l.W|0)-.5)<.3?.04:.6}const f=here(l);if(f===TOP)return stay>0?0:.8;return f<0?l.water[l.I(m.x,m.y-.1)]?.66-.05*-f:.82:1};
const pose=()=>G.cup>0?'':crouch?'jump0':air===1?v>V*.45?'jump1':v>-V*.35?'jump2':'jump3':air===2?'jump3':land&&!G.me.mv?'jump4':'';
// how far off the ground the picture of you is, and how much of it the hole hides
const off=()=>z>0?z*PX:z*LOW;
const cut=s=>{const c=z<0?Math.round(-z*PX):0;return c?{...s,h:Math.max(8,s.h-(s.foot||0)-c),foot:0}:s};
// down in a deep hole the whole of you stays inside its walls: shoulders off the sides, and the feet back from the near edge, or you would seem to stand in the ground
function inside(l,dt){const m=G.me;if(!m||!out(l)||air||crouch||z>-1.5)return;const y=m.y-.1,wall=(a,b)=>floor(l,a,b)>z+STEP,e=dt*7,W=.46,Y=Math.min(.6,(1-z*LOW)/TS+.2),x0=Math.floor(m.x),y0=Math.floor(y);let X=m.x,V_=m.y;const L_=wall(x0-.5,y),R_=wall(x0+1.5,y);if(L_&&X<x0+W)X=x0+W;if(R_&&X>x0+1-W)X=x0+1-W;if(wall(m.x,y0+1.5)&&y>y0+1-Y)V_=y0+1-Y+.1;m.x+=Math.max(-e,Math.min(e,X-m.x));m.y+=Math.max(-e,Math.min(e,V_-m.y))}
return{HIGH,TOP,wet,steep,over,on,go,tick,inside,pace,pose,off,cut,free,get z(){return z},get air(){return !!air},get up(){return z>.05}}})();
{const f=Game.play;Game.play=function(dt){Jump.tick(L(),dt);const r=f.apply(this,arguments);Jump.inside(L(),dt);return r}}
