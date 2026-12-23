// ---------- drawing a shape. u: 0 all in the bead, 1 standing. from: the bead the grains come out of. fall: seconds since the bead broke
const far=(x,y)=>{let bx=G.me.x,by=G.me.y,b=0;for(const p of wards)if(hy(p.x-x,p.y-y)<6){bx=p.x;by=p.y;b=1}return b||1?(bx<x?1:-1):1};
function shape(k,x,y,u,o={}){if(u<=.01&&!o.fall)return;const t=T(),b=ART[k],ph=Math.floor(t*2.4+x*3)%3,f=o.flip?-1:1,X=x*TS,Y=y*TS+1,z=o.z===undefined?Y:o.z,sy=o.sy||1,sx=o.sx||1,a=o.fall?clamp(1-o.fall*3.2):clamp((u-.5)/.42)*(o.a||1);
 if(a>.03&&!o.cut){const sd=far(x,y)*f,r=get(k,ph,sd<0?'l':'r'),q={flip:o.flip,z,gy:o.gy||Y,sink:0,sx,sy,flat:o.solid?0:1};GL.sprite(get(k,ph,'b'),X,Y,{...q,a,glow:0,em:o.dim?.16:0,mul:o.dim?[1.35,1.4,1.5]:null});GL.sprite(r,X,Y,{...q,flat:1,z:z+.01,a:a*(o.rim===undefined?.8:o.rim),glow:.55+(o.hot||0)})}
 // cut off where a wall was when it learned the room: only what is on this side of it is there
 if(a>.03&&o.cut){const L_=(o.cut-x)*TS,s=get(k,ph,'b'),r=get(k,ph,far(x,y)*f<0?'l':'r');for(const[q,g]of[[s,0],[r,.6]]){const n=clamp(Math.round(q.w/2+L_*o.side),0,q.w);if(n<1)continue;const keepL=o.side>0?!o.flip:!!o.flip,q2={...q,x:keepL?q.x:q.x+q.w-n,w:n};GL.sprite(q2,X-o.side*(q.w-n)/2,Y,{flip:o.flip,z:z+(g?.01:0),gy:Y,sink:0,flat:1,a:a*(g?.85:1),glow:g})}}
 const G_=grains(k),low=GL.q<1,N=o.fall||u<.98?(low?70:150):o.dim?0:(low?14:30),from=o.from||[x,y];
 for(let i=0;i<N&&i<G_.length;i++){const[gx,gy,h,p]=G_[i];let px,py,al=1;const tx=X+gx*f*sx,ty=Y+gy*sy;if(o.cut&&(tx/TS-o.cut)*o.side>0)continue;
  if(o.fall){const q=Math.max(0,o.fall-h*.35);px=tx+Math.sin(p)*q*7;py=Math.min(Y+Math.sin(p*3)*3,ty+q*q*150);al=clamp(2.6-o.fall)}
  else if(u<.98){const v=SM(clamp(u*1.55-h*.55)),w=1-v;px=lerp(from[0]*TS+Math.cos(p+t*1.3)*9*w,tx,v)+Math.sin(t*1.7+p)*12*w*v;py=lerp(from[1]*TS-3,ty,v)-Math.sin(v*Math.PI)*9+Math.cos(t*1.4+p)*7*w*v;al=v<.03?0:.95}
  else{const q=(t*.35+h*7)%1;px=tx+Math.sin(t*.9+p)*2.5+q*far(x,y)*5;py=ty+q*9;al=(1-q)*.9}
  if(al<=.02)continue;const pale=i%4===0;GL.sprite(grain(pale?PALE[1]:INK[2],pale?.5:0),px,py,{s:i%5?.5:1,sink:0,flat:1,z:z+1,a:al})}}
const cold=(x,y,k=.3)=>GL.light(x*TS,(y-1)*TS,44,[.36,.47,.62],k,0,18);
// a line or a ring of lifted dust on the floor: where the next blow lands
function mark(x,y,u,r=1){const n=14;for(let i=0;i<n;i++){const a=i/n*TAU+i,q=r*(1.25-.35*u),h=(T()*1.3+hash2(i,7))%1;GL.sprite(grain(i&1?PALE[2]:PALE[0],.75),(x+Math.cos(a)*q)*TS,(y+Math.sin(a)*q*.62-h*.35*u)*TS,{s:.5+.5*(i&1),sink:0,flat:1,z:y*TS+2,a:clamp(u*2.5)*(1-h*.6)})}GL.light(x*TS,y*TS,r*24+14,[.5,.66,.85],.35+.45*u,0,8)}
function lane(x0,y0,x1,y1,u){const d=hy(x1-x0,y1-y0),n=Math.round(d*6);for(let i=0;i<n;i++){const q=i/n;if(q>u)break;const h=(T()*1.1+hash2(i,3))%1;GL.sprite(grain(i%3?PALE[0]:PALE[2],.75),(lerp(x0,x1,q)+(hash2(i,5)-.5)*.3)*TS,(lerp(y0,y1,q)+(hash2(i,9)-.5)*.5-h*.55)*TS,{s:i%3?.5:1,sink:0,flat:1,z:lerp(y0,y1,q)*TS-2,a:1-h*.5})}for(let q=1;q<d*u;q+=2.2)GL.light(lerp(x0,x1,q/d)*TS,lerp(y0,y1,q/d)*TS,32,[.5,.66,.85],.55,0,8)}
// ---------- the floor, light, and living things
const open=(s,x,y)=>s.in(x,y)&&!s.solid[s.I(x,y)]&&!s.can[s.I(x,y)]&&!s.water[s.I(x,y)];
const near=(s,x,y)=>s.v.pow||!s.dark?1:typeof Cave!=='undefined'&&Cave.near?Cave.near(s,x,y):1;
const torch=()=>!!G.torch,carry=()=>!!(G.torch||G.glow&&G.glow.n>0);
const hid=()=>{try{return typeof Use!=='undefined'&&!!Use.safe&&!!Use.safe(G.me.x,G.me.y)}catch(e){return false}};// hidden, or wearing or standing by something it cannot bear
const may=s=>s.v.pow||!s.dark||carry()||near(s,G.me.x,G.me.y)>.15; // it never touches anybody who stands in the dark
let wards=[];function plantsIn(s){const o=[];if(typeof Cave!=='undefined'&&Cave.plants)for(const p of Cave.plants(s)||[]){const q=SP(p.s);if(!q||!(p.n>=3))continue;const n=g=>{const e=(q.genes||[]).find(z=>z.g===g);return e?e.n:0};o.push({x:p.x,y:p.y,r:2.7+.45*Math.min(3,n('glow')+n('moon')+n('ember')),st:n('sticky')})}return o}
const ward=(x,y)=>wards.find(p=>hy(p.x-x,(p.y-y)*1.2)<p.r);
const free=(s,x,y,R)=>{for(let r=0;r<7;r+=.5)for(let a=0;a<10;a++){const X=x+Math.cos(a*.63)*r,Y=y+Math.sin(a*.63)*r;if((!R||X>R.x+.6&&X<R.x+R.w-.6&&Y>R.y+1&&Y<R.y+R.h-.3)&&open(s,X,Y)&&open(s,X,Y+.8))return[X,Y]}return[x,y]};
// quiet corners of a room, or its middle
const spots=(s,R,n)=>{const o=[],c=(s.quiet||[]).filter(q=>s.by[q[2]]===R).map(q=>[q[0],q[1]]),r=new Rng(s.v.seed+R.id*7+3);for(const q of c)if(o.length<n)o.push(free(s,q[0],q[1],R));for(let k=0;k<160&&o.length<n;k++){const x=R.x+1.5+r.next()*(R.w-3),y=R.y+2+r.next()*(R.h-3);if(open(s,x,y)&&open(s,x,y+.8)&&!R.mouth.some(m=>hy(m[0]+.5-x,m[1]+.5-y)<2.6)&&!o.some(q=>hy(q[0]-x,q[1]-y)<Math.min(5,R.w/4)-k*.02))o.push([x,y])}while(o.length<n)o.push(free(s,R.cx+R_(-2,2),R.cy+R_(-2,2),R));return o};
const inRoom=(R,x,y)=>[clamp(x,R.x+.7,R.x+R.w-.7),clamp(y,R.y+1.1,R.y+R.h-.3)];
// ---------- blows, in both directions
const touch=(e,x,y)=>{const m=G.me;if(e.mild||hid()||!may(W.s)||T()-(m.hurt||-9)<1.7||T()-W.t0<2)return false;Foes.ouch(1,x,y);air(x,y,{f:300,to:900,d:.5,v:.12,up:.2});e.fed=T();return true};
const power=()=>G.sword&&G.tool==='blade'?3:G.tools&&!G.tools.shovel&&!G.tools.scrap&&!G.sword?1.5:2;
const B=(e,x,y,o={})=>{const q={x,y,hp:6,e,on:0,...o};e.src.push(q);beads.push(q);return q};
function strike(q,own){const e=q.e;if(q.dead)return;q.hit=T();Juice.shake(.8);if(q.shell>0&&!own){tone(q.x,q.y,1486,{d:.5,v:.05,t:'triangle',r:1});tone(q.x,q.y,2210,{d:.3,v:.02});LK.mark(q.x,q.y,.5,.7);return}
 if(q.shell>0){q.shell--;q.crack=(q.crack||0)+1;fx('hit',q.x,q.y,.9,.8);air(q.x,q.y,{f:1400,to:300,d:.6,v:.15,up:.1});Juice.dust(q.x,q.y-.4,16,'#3a4050');Juice.stop(.05);return}
 q.hp-=own?6:power();fx('hit',q.x,q.y,.9,1.15);tone(q.x,q.y,q.hp>0?1180:890,{d:.35,v:.06,t:'triangle',r:1});Juice.stop(.03);Juice.sparks(q.x,q.y-.3,6,'#bcd2de');Juice.dust(q.x,q.y-.2,5,'#2a2d3a');if(q.hp<=0)shatter(q);else if(e.K.struck)e.K.struck(e,q)}
function shatter(q){const e=q.e,s=W.s;q.dead=1;q.on=0;beads=beads.filter(b=>b!==q);Juice.stop(.07);fx('crumble',q.x,q.y,.7,1.3);tone(q.x,q.y,1486,{d:1.6,v:.07,to:.25,r:1});air(q.x,q.y,{f:1800,to:200,d:1.6,v:.12,up:.08});const h=s.v.haunt;(h.bits=h.bits||[]).push([+q.x.toFixed(2),+q.y.toFixed(2)]);if(h.bits.length>40)h.bits.shift();
 if(e.src.every(b=>b.dead)){e.end=T();h.broke[e.key]=1;if(!Game.manual&&Game.save)setTimeout(()=>Game.save(),900)}else if(e.K.less)e.K.less(e)}
// a blow that lands on a shape and not on its bead: it runs apart, and comes back
const scatter=(e,p,x,y)=>{air(x,y,{f:1100,to:260,d:.7,v:.12,up:.1});p.u=Math.min(p.u,.45);p.gone=T()};
