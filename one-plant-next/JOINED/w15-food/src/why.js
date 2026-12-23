'use strict';
// ---------- why you. There is a small lid in the headboard of every sleeper's bed. Until one of them has been opened this file only puts some old metal about in the mud.
// After that the metal can be searched: forty heaps, forty dishes, forty last pages. The game never says what any of it is.
// The words live in data/lore/why-talk.js. 1 drawing  2 where they stand  3 reading and marking  4 the records  5 being asked  6 the lid  7 Clock City  8 joining on
const Why=(()=>{
const D=()=>typeof WHY!=='undefined'?WHY:{},COUNT=[5,8,8,9,10],st=()=>G.why;
// ---- 1 drawing
// ---- the metal. Whatever opens falls to pieces, and these are the pieces: a pale panel gone dusty, a brown rim, two struts, and one dull green plate with a hinge.
// The same colours everywhere, near the fire where you began, in five lands, and on the floor beside a bed you have broken up. Nobody ever remarks on it
const PAN=['#4c4552','#736c72','#9b9490','#c2baab','#e0d8c4'],RIM=['#3e2c30','#6a4a38','#94693f','#bb8c50','#dbb678'],LID=ramp(178,.24,.36),DUST=['#4a3a3e','#6d5650','#927868','#b69c84','#d2bca0'],HOLE='#1b1424',INK='#3b2a2c';
// a curved piece of shell lying in the mud: an arc of it, w wide, h high, turned by a
const shard=(p,x,y,w,h,a,m,z=6)=>{const c=Math.cos(a),s=Math.sin(a);for(let v=-h;v<h;v+=.6)for(let u=-w;u<w;u+=.6){const e=vnoise((u+w)/3+z,(v+h)/2+x)*3.4;if(Math.abs(u)>w-e||Math.abs(v)>h-e*.5)continue;const b=(1-(u/w)**2)*h*.9;p.set(x+u*c-v*s,y+(u*s+v*c)*.72-b,z+b*.4,u/w*.8,v/h*.6-.25,m,(hash2((u*2)|0,(v*2)|0)>.9?-.6:0)+(v<-h+1.8?.7:0))}},
 rimBit=(p,x,y,r,a0,a1,m,z=9)=>{const P=[];for(let i=0;i<=9;i++){const a=lerp(a0,a1,i/9);P.push([x+Math.cos(a)*r,y+Math.sin(a)*r*.5])}p.stroke(P,1.2,1,m,{z,t:.1})},
 lidBit=(p,x,y,f)=>{p.rect(x,y,11,6,LID,{z:26,t:.1});p.rect(x,y,11,1,LID,{z:28,t:.9});p.rect(x,y+5,11,1,RIM,{z:28,t:.1});p.rect(x+(f?-2:11),y+1,2,1,RIM,{z:28,t:.7});p.rect(x+(f?-2:11),y+4,2,1,RIM,{z:28,t:.4})};
function scraps(p,cx,by,v,k=1){const r=new Rng(v*331+7);
 shard(p,cx-13*k,by-3,11*k,4.4,.1+r.range(-.3,.2),PAN,3);if(v%4!==1)shard(p,cx+12*k,by-1,8*k,3.4,-.35+r.range(-.2,.5),PAN,8);
 rimBit(p,cx+(v%2?-2:3)*k,by-3,11*k,2.9+r.range(-.3,.4),5.6,RIM,11);p.stroke([[cx-22*k,by+1],[cx-6*k,by-5-v%3*2]],1.1,.9,M.iron,{z:12,t:-.1});if(v%3)p.stroke([[cx+5*k,by+2],[cx+23*k,by-4]],1,.8,M.iron,{z:14});
 for(let i=0;i<5;i++)p.ball(cx+r.range(-24,24)*k,by+r.range(-1,3),1.3,.9,i%2?PAN:RIM,{z:16});lidBit(p,Math.round(cx+(v%2?-9:1)*k),by-4+v%2,v%2);
 // dust, thick on top and in every hollow
 for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const i=y*p.w+x;if(!p.m[i])continue;const d=vnoise(x/3.4+v*5,y/2.6);if(d>.6){p.m[i]=DUST;p.t[i]-=.15}else if(d<.2&&p.m[i]===PAN)p.t[i]-=.7}}
// lay a finished surface over at an angle, a pixel at a time
const lean=(q,by,ang,W,H,cx,Y)=>{const p=new Sculpt(W,H,3),c=Math.cos(ang),s=Math.sin(ang),fx=q.w/2;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x+.5-cx,Z=y+.5-Y,u=Math.floor(X*c+Z*s+fx),v=Math.floor(-X*s+Z*c+by);if(u<0||v<0||u>=q.w||v>=q.h)continue;const j=v*q.w+u;if(!q.m[j])continue;const a=q.nx[j],b=q.ny[j];p.set(x,y,q.z[j],a*c-b*s,a*s+b*c,q.m[j],q.t[j],0,q.f[j])}return p};
const WEED=[ramp(100,.4,.4),ramp(84,.45,.42),ramp(125,.3,.38)];
// what lies up against it and what has taken root there. so: the ground of this land. gr: 0 dry straw, 1 green
const settle=(p,base,o)=>{const{so,gr,seed,ht=11,weed=1}=o,R_=n=>hash2(seed*13+7,n);let x0=p.w,x1=0;for(let x=0;x<p.w;x++)for(let y=Math.floor(base*.55);y<=base&&y<p.h;y++)if(p.has(x,y)){x0=Math.min(x0,x);x1=Math.max(x1,x)}if(x1<=x0)return;x0=Math.max(0,x0-7);x1=Math.min(p.w-1,x1+7);const L=x1-x0,top=x=>{const u=(x-x0)/L,e=Math.min(1,u*L/9,(1-u)*L/8);return e*(ht*(.3+.9*Math.pow(1-u,1.5)+.35*Math.pow(u,5))*(.55+vnoise(x/7,seed)*.85)+1.5)},bot=x=>{const u=(x-x0)/L;return Math.min(1,u*L/10,(1-u)*L/10)*(1+vnoise(x/5,seed+4)*4)};
 // tide lines: the mud has stood higher than this
 for(let y=0;y<base;y++)for(let x=0;x<p.w;x++)if(p.has(x,y)&&!p.f[y*p.w+x]){const i=y*p.w+x,h=base-y;if(h<ht*1.3+vnoise(x/8,seed+9)*ht){p.t[i]-=.35;if(vnoise(x/4,y/3+seed)>.42)p.m[i]=so}}
 for(let x=x0;x<=x1;x++){const t=top(x),b=bot(x),sl=(top(x+1)-top(x-1))*.45;for(let y=Math.ceil(base-t);y<=base+b-1&&y<p.h;y++){const d=(y-base+t)/(t+b+.01);p.set(x,y,52+d*6,clamp(-sl,-.8,.8),-.62+d*.5,so,(vnoise(x/3,y/2)-.5)*1.1-.3+(d<.18?.4:0),0,0)}}
 for(let j=0;j<3;j++)p.ball(x0+5+R_(j)*(L-10),base-1,1.4+R_(j+9)*1.8,1.2+R_(j+5),M.stone2,{z:60});
 const lf=gr?WEED[seed%3]:DRYL;p.rig=0;for(let j=0,n=Math.max(2,Math.round(L/(gr?2.6:5)*weed));j<n;j++){const u=R_(j+30),x=x0+3+(weed<.6?(j%2?1-u*u*.3:u*u*.3):u)*(L-6),y=base-top(x)*.55+1,h=(gr?5+R_(j+80)*7:3+R_(j+80)*5)*(weed<.6?.62:1);for(const a of[-.55,0,.5])p.stroke(p.curve(x,y,-1.57+a+R_(j+60)*.3-.15,h*(1-Math.abs(a)*.4),a*.9,4),1,.3,lf,{z:64+j%3,t:.1})}
 if(gr&&weed>=.6)for(let j=0;j<2+seed%3;j++){const x=x0+6+R_(j+200)*(L-12),y=base-top(x)-4-R_(j+210)*5;p.ball(x,y,1.5,1.4,[M.cream,ramp(330,.45,.62),M.gold,ramp(262,.4,.62)][(seed+j)%4],{z:72,t:.4})}};
const soil=l=>l.L&&l.L.dirt?l.L.dirt:M.mud,spec=n=>CAMP[n-1];
// a heap in the land. Half of it is under
function heapArt(n,gr,so){const p=new Sculpt(64,34,n),v=n*7+3;scraps(p,32,23,v,.86+n%4*.05);for(let y=28;y<34;y++)for(let x=0;x<64;x++)p.cut(x,y);settle(p,26,{so,gr,seed:n,ht:1.6+n%3*.7,weed:.3});return p.bake()}
// where you began, and where you sleep: the same bits, and a bedroll that has been slept in. lv 1 when the ground has begun to take
function homeArt(lv,so=M.mud){const p=new Sculpt(84,46,5);scraps(p,29,33,2,1);const b=ramp(28,.3,.44);
 for(let y=0;y<13;y++)for(let x=0;x<34;x++){const e=x<2||x>31?1.5:0;if(y<e||y>12-e)continue;p.set(46+x+y*.35,25+y,9+Math.sin(x*.9)*.4,0,-.5+y*.06,b,(y<1.5?.8:0)+(x%8===0?-.6:0)-(y>10?.6:0))}
 for(let y=0;y<12;y++)for(let x=0;x<17;x++)p.set(64+x+y*.35,25.5+y,12+Math.sin((x+y)*.5)*.8,(x<2?-.6:0),-.4,ramp(214,.2,.42),(y%5===2?-.5:0)+(x<2?.6:0));p.ball(53,31,6,3.4,M.cream,{z:13,t:-.5});p.rect(49,30,7,1,M.cream,{z:22,t:-1.1});
 for(let y=42;y<46;y++)for(let x=0;x<84;x++)p.cut(x,y);settle(p,38,{so,gr:lv,seed:11,ht:1.4,weed:lv?.3:.16});return p.bake()}
// the emptiest first land (l.v3): no heaps. A thin scatter of dull metal dust, and single pieces. k: 'dust', or 0 a panel, 1 a bit of rim and a strut, 2 the green plate with its hinge
function bitArt(k,so=M.mud,seed=1){const du=k==='dust',p=new Sculpt(du?72:26,du?34:16,seed+3),R=n=>hash2(seed*17+3,n);
 if(du){for(let i=0;i<150;i++){const a=R(i)*TAU,q=Math.pow(R(i+200),.7),x=36+Math.cos(a)*34*q,y=17+Math.sin(a)*15*q;if(vnoise(x/6+seed,y/4)<.4)continue;p.px(x|0,y|0,i%9===0?PAN:i%7===0?RIM:DUST,i%9===0?.5:-.4+R(i+400)*.6,{z:2,flat:1});if(i%4===0)p.px((x|0)+1,y|0,DUST,-.7,{z:2,flat:1})}return p.bake()}
 if(k===0)shard(p,13,9,9,3.6,.12+R(1)*.3,PAN,4);else if(k===1){rimBit(p,12,11,8,2.9,5.4,RIM,8);p.stroke([[6,12],[21,8]],1,.8,M.iron,{z:9})}else lidBit(p,7,6,seed%2);
 for(let y=0;y<16;y++)for(let x=0;x<26;x++){const i=y*26+x;if(p.m[i]&&vnoise(x/3.4+seed,y/2.6)>.6){p.m[i]=DUST;p.t[i]-=.15}}
 for(let y=13;y<16;y++)for(let x=0;x<26;x++)p.cut(x,y);settle(p,13,{so,gr:0,seed,ht:1,weed:.12});return p.bake()}
// the small green plate, seen again on the front of a bed with somebody just out of it. Open, and what was in it
const boxArt=()=>{const p=new Sculpt(26,24,2);p.rect(2,11,22,12,RIM,{z:3,t:-.1});p.rect(3,12,20,10,HOLE,{z:9,flat:1});p.rect(3,20,20,2,DUST,{z:10,t:-.6});p.ball(13,20.6,5,1.3,'#6d5650',{z:14,flat:1});p.ball(13,20.6,3.6,.7,HOLE,{z:15,flat:1});p.rect(2,2,22,9,LID,{z:12,t:.25});p.rect(2,2,22,1,LID,{z:13,t:1});p.rect(2,10,22,1,RIM,{z:14,t:.8});for(const x of[5,19])p.rect(x,9,3,3,RIM,{z:16,t:.4});return p.bake()},
 leafArt=()=>{const p=new Sculpt(18,24,4),s=SP(1),L=s?leafRamp(s):M.leaf;pot(p,9,23);p.stroke([[9,15],[8,10],[9,6]],.8,.6,L,{z:14});p.stroke(p.curve(9,8,-.5,8,-.7),2.3,0,L,{leaf:1,z:20,t:.3});return p.bake()};
// ---- what they had with them. Small things, each drawn once and worn by the weather
const T_=(p,x,y,w,h,m,z=4,t=0)=>{p.rect(x,y,w,h,m,{z,t});p.rect(x,y,w,1,m,{z:z+1,t:t+1});if(h>2)p.rect(x,y+h-1,w,1,m,{z:z+.5,t:t-1})},CLO=[M.red,ramp(210,.35,.45),M.cream,ramp(38,.5,.52),ramp(150,.25,.42),ramp(285,.22,.45)],
 pot=(p,x,y,m=M.red)=>{p.rect(x-4,y-6,8,6,m,{z:6,t:0});p.rect(x-5,y-8,10,2,m,{z:9,t:.6});p.rect(x-3,y-8,6,1,M.dark,{z:12,t:-.4})},twig=(p,x,y,h,b=0)=>{p.stroke([[x,y],[x+b*.5,y-h*.6],[x+b,y-h]],.8,.4,DRYL,{z:14,t:-.4});p.stroke([[x+b*.4,y-h*.5],[x+b*.4+3,y-h*.45+1]],.6,.3,DRYL,{z:14});p.stroke([[x+b*.8,y-h*.8],[x+b*.8-3,y-h*.7+2]],.6,.3,DRYL,{z:14})},
 boot=(p,x,y,m,f=1)=>{p.rect(x,y-8,4,8,m,{z:6,t:-.1});p.rect(f>0?x:x-3,y-3,7,3,m,{z:7,t:.1});p.rect(x,y-8,4,1,m,{z:9,t:1.1});p.rect(f>0?x:x-3,y-1,7,1,M.dark,{z:9})};
const ITEM={
 dish:[20,18,(p,v)=>{pot(p,10,17,CLO[v%6]);twig(p,10,9,7,v%2?3:-2)}],
 boots:[26,18,(p,v)=>{boot(p,5,16,M.dark);boot(p,14,17,M.dark);p.rect(5,6,4,2,M.wool,{z:11})}],
 bootstick:[26,30,(p,v)=>{for(const x of[7,18]){p.stroke([[x,29],[x+(x>9?1:-1),8]],1,.9,M.wood,{z:2});boot(p,x-2,14,CLO[(v+1)%6],x>9?1:-1)}}],
 ring:[52,28,(p,v)=>{for(let i=0;i<13;i++){const a=i/13*TAU;p.ball(26+Math.cos(a)*21,16+Math.sin(a)*8,3.2,2.6,i%4?M.stone:M.stone2,{z:4+Math.sin(a)*4})}twig(p,26,19,8,2)}],
 ash:[36,18,(p,v)=>{p.ball(18,12,13,4.4,M.dark,{z:1,t:-.6});for(let i=0;i<9;i++){const a=i/9*TAU;p.ball(18+Math.cos(a)*14,12+Math.sin(a)*4.6,2.7,2.2,M.stone2,{z:5+Math.sin(a)*3})}p.stroke([[10,13],[23,10]],1.5,1.2,M.dark,{z:7,t:.6});p.stroke([[14,9],[25,13]],1.4,1,M.dark,{z:8,t:.4});p.ball(18,11,3,1.2,'#a8a0a0',{z:12,flat:1})}],
 tent:[66,44,(p,v)=>{const m=CLO[v%6];for(let y=0;y<34;y++){const w=y*.82;for(let x=-w;x<w;x++){if(x>4&&y>12+x*.6&&hash2(x>>2,y>>2)>.35)continue;p.set(32+x,6+y+(x>0?Math.abs(x)*.12:0),16-Math.abs(x)*.3,x<0?-.6:.6,-.2,m,(x|0)%9===0?-.8:0)}}p.rect(31,2,2,40,M.wood,{z:24,t:.4});p.rect(27,24,9,16,HOLE,{z:26,flat:1});p.stroke([[6,38],[1,42]],.5,.5,M.bone,{z:5});p.stroke([[56,40],[64,43]],.5,.5,M.bone,{z:5})}],
 bedroll:[40,16,(p,v)=>{T_(p,4,7,30,7,CLO[v%6],5,0);for(let x=8;x<34;x+=6)p.rect(x,8,1,5,CLO[v%6],{z:8,t:-1});p.ball(8,9,5,3.4,M.wool,{z:10});p.rect(24,7,10,7,CLO[(v+2)%6],{z:9,t:.2})}],
 buckets:[34,20,(p,v)=>{for(const[x,t]of[[8,0],[24,1]]){if(t){p.ball(x,14,6,4.4,M.iron,{z:3});p.ball(x+4,14,3,4,M.dark,{z:12,t:-.6})}else{p.rect(x-5,7,10,11,M.iron,{z:3});p.ball(x,7,5,1.8,M.dark,{z:8,t:-.6});p.stroke([[x-5,7],[x,1],[x+5,7]],.6,.6,M.iron,{z:9,t:.6})}}}],
 wall:[64,30,(p,v)=>{blocks(p,2,8,60,20,{bh:6,top:x=>8+vnoise(x/6,v+3)*7+(x>44?(x-44)*.6:0),k:v,moss:.12})}],
 door:[30,48,(p,v)=>{p.rect(3,4,24,42,M.stone2,{z:3});T_(p,6,7,18,38,CLO[v%6],6,-.3);p.rect(6,18,18,2,M.iron,{z:9,t:.4});p.rect(6,34,18,2,M.iron,{z:9,t:.4});p.ball(20,27,1.8,1.8,M.brass,{z:12});for(let i=0;i<6;i++)p.stroke([[10+i*1.6,22+i%2*2],[9+i*1.8,30+i%3]],.4,.3,'#d8ccb0',{z:14,flat:1})}],
 line:[74,36,(p,v)=>{p.rect(4,6,2,29,M.wood,{z:3});p.rect(68,8,2,27,M.wood,{z:3});p.stroke([[5,8],[37,13],[69,10]],.5,.5,M.bone,{z:4});[[12,0],[27,1],[42,2],[55,0]].forEach(([x,k],i)=>{const m=CLO[(v+i)%6],y=10+Math.sin((x-5)/64*Math.PI)*3|0;if(k===0)T_(p,x,y,9,12+i,m,6,0);else if(k===1){T_(p,x,y,10,9,m,6,0);p.rect(x,y+9,4,7,m,{z:6,t:-.2});p.rect(x+6,y+9,4,5,m,{z:6,t:-.2})}else{p.rect(x,y,3,9,m,{z:6});p.rect(x+5,y,3,9,m,{z:6});p.rect(x-2,y+7,4,2,m,{z:7});p.rect(x+3,y+7,4,2,m,{z:7})}})}],
 books:[28,20,(p,v)=>{for(let i=0;i<5;i++)T_(p,4+hash2(i,v)*4,15-i*3,16+hash2(v,i)*3|0,3,CLO[(v+i)%6],3+i,0);p.rect(6,2,11,2,M.cream,{z:12,t:.4})}],
 chair:[24,34,(p,v)=>{const m=v%2?M.wood:CLO[v%6];p.rect(5,3,13,14,m,{z:3,t:-.1});p.rect(8,5,7,9,M.dark,{z:4,t:-.6});T_(p,4,17,15,4,m,8,.4);for(const x of[5,16])p.rect(x,21,2,11,m,{z:6,t:-.4})}],
 table:[48,30,(p,v)=>{T_(p,3,10,42,4,M.wood,8,.4);for(const x of[6,38])p.rect(x,14,3,14,M.wood,{z:4,t:-.4});pot(p,14,10,CLO[v%6]);T_(p,24,7,8,3,M.cream,11,.2);p.ball(37,8,2.6,2.4,M.brass,{z:12})}],
 labels:[62,18,(p,v)=>{for(let r=0;r<2;r++)for(let i=0;i<7;i++){const x=5+i*8+r*3,y=6+r*6;p.rect(x,y+3,1,5,M.wood,{z:3+r*4});T_(p,x-2,y,5,4,M.cream,5+r*4,.1);p.rect(x-1,y+2,3,1,INK,{z:9+r*4,flat:1})}}],
 crate:[28,24,(p,v)=>{T_(p,3,8,21,14,M.wood,4,0);for(let x=8;x<24;x+=5)p.rect(x,9,1,12,M.wood,{z:6,t:-1.1});p.stroke([[3,8],[9,1],[25,3]],1.4,1.2,M.wood,{z:3,t:.4});p.rect(6,8,15,2,HOLE,{z:9,flat:1});p.rect(8,14,9,3,INK,{z:8,flat:1})}],
 tins:[34,18,(p,v)=>{for(let i=0;i<7;i++){const x=4+i%4*7+(i>3?3:0),y=i>3?8:15;p.rect(x-2,y-5,5,6,M.iron,{z:4+(i>3?-1:3),t:.1});p.rect(x-2,y-3,5,2,CLO[(v+i)%6],{z:6+(i>3?-1:3)});p.ball(x+.5,y-5,2.5,1,M.dark,{z:8,t:-.4})}}],
 post:[24,40,(p,v)=>{p.rect(10,10,3,29,M.wood,{z:3,t:-.2});T_(p,2,4,20,11,M.wood,6,.1);for(let i=0;i<3;i++)p.rect(4,7+i*2,[14,11,8][(i+v)%3],1,INK,{z:9,flat:1})}],
 gauge:[18,56,(p,v)=>{p.rect(6,3,5,52,M.cream,{z:3,t:-.2});for(let i=0;i<10;i++)p.rect(6,5+i*5,i%2?2:4,1,M.red,{z:6,flat:1});p.rect(3,30+v%3*6,12,2,M.red,{z:8,t:.3})}],
 rope:[44,40,(p,v)=>{p.rect(4,3,3,36,M.wood,{z:3});p.stroke([[6,8],[18,20],[28,24],[36,35]],.8,.8,M.bone,{z:6});p.ball(37,35,5,3,M.bone,{z:4});p.ball(37,35,2.4,1.2,M.dark,{z:9,t:-.5});p.rect(5,7,3,3,M.bone,{z:8,t:.5})}],
 heap:[44,26,(p,v)=>{p.ball(22,20,19,11,M.stone2,{z:1,t:-.3});for(let i=0;i<11;i++)p.ball(6+hash2(i,v)*32,10+hash2(v,i)*12,3+hash2(i,9),2.6,i%3?M.stone:M.stone2,{z:9+i*.4})}],
 cards:[36,16,(p,v)=>{p.ball(18,10,15,5,M.stone,{z:2});p.ball(18,8,13,3.6,M.stone,{z:6,t:.6});for(let r=0;r<2;r++)for(let i=0;i<5;i++){p.rect(8+i*4,6+r*3,3,2,M.cream,{z:20,t:.7});p.px(9+i*4,6+r*3,(i+r+v)%2?'#a03a3a':INK,0,{z:40})}}],
 deckchair:[34,30,(p,v)=>{p.stroke([[4,28],[26,4]],1,1,M.wood,{z:4});p.stroke([[10,8],[28,28]],1,1,M.wood,{z:3});for(let k=0;k<22;k++){const x=8+k*.75,y=24-k*.86+Math.sin(k/21*Math.PI)*3;p.rect(x-3,y,9,1,k%6<3?CLO[v%6]:M.cream,{z:8,t:.2-k*.02})}}],
 broom:[20,42,(p,v)=>{p.stroke([[13,3],[9,30]],1,1,M.wood,{z:3});p.rect(5,29,9,2,CLO[v%6],{z:7});for(let i=0;i<9;i++)p.stroke([[5+i,31],[3+i*1.4,40]],.6,.4,DRYL,{z:5})}],
 slab:[28,30,(p,v)=>{for(let y=0;y<26;y++)for(let x=-9;x<9;x++)if(y>vnoise((x+9)/4,v)*4)p.set(13+x+y*.12,3+y,8-Math.abs(x)*.4,x/12,-.2,M.stone2,y<4?.8:0)}],
 bigstone:[60,40,(p,v)=>{p.ball(30,24,25,17,M.stone2,{});p.ball(22,18,14,11,M.stone,{z:4,t:.1});p.ball(41,27,13,9,M.stone,{z:3});for(let i=0;i<9;i++)p.ball(10+i*4.6,13+hash2(i,v)*4,3,1.8,M.moss,{z:26})}],
 coat:[26,48,(p,v)=>{p.stroke([[13,47],[13,3]],1.3,1.1,M.wood,{z:2});p.stroke([[7,6],[13,4],[19,6]],.8,.8,M.wood,{z:3});const m=CLO[v%6];for(let y=7;y<36;y++){const w=4+(y-7)*.14+(y<12?(y-7)*.5:2.4);p.rect(13-w,y,w*2,1,m,{z:7,t:(y>30?-.4:0)});p.px(13,y,m,-1.4,{z:30});p.px(9,y,m,-.7,{z:30})}for(const s of[-1,1])p.stroke([[13+s*5,10],[13+s*8,26]],2,1.7,m,{z:6,t:-.2});p.rect(15,24,3,1,M.cream,{z:32})}],
 hatpost:[24,54,(p,v)=>{p.stroke([[11,53],[12,8]],1.5,1.3,M.wood,{z:2});p.rect(5,15,13,9,M.iron,{z:6});for(let y=17;y<23;y+=2)p.rect(7,y,9,1,M.dark,{z:9,t:-.6});p.ball(12,7,6,4.6,CLO[v%6],{z:9});p.rect(6,9,12,3,CLO[(v+2)%6],{z:12,t:.3});p.ball(12,2.6,2,2,M.cream,{z:14})}],
 stairs:[50,48,(p,v)=>{for(let i=0;i<8;i++){const x=4+i*4.6,y=41-i*4.8;p.rect(x,y,13,5,M.stone,{z:12-i,t:-.4});p.rect(x,y-1.6,13,2,M.stone,{z:14-i,ny:-.7,t:.9})}for(let i=0;i<6;i++)p.stroke([[17+i*4.6,45-i*4.8],[17+i*4.6,47]],.9,.9,M.stone2,{z:1,t:-.6})}],
 sheet:[30,40,(p,v)=>{p.rect(4,4,22,35,M.wood,{z:2,t:-.4});for(let x=4;x<26;x+=6)p.rect(x,4,1,35,M.wood,{z:3,t:-1.2});p.rect(8,9,14,17,M.cream,{z:7,t:.3});p.px(15,10,M.brass,1.4,{z:30});if(v%3===0)for(let i=0;i<4;i++){p.stroke([[9,13+i*3],[21,12+i*3+i%2]],.4,.4,INK,{z:12,flat:1});p.stroke([[11+i*3,11],[12+i*3,24]],.3,.3,'#8a5a4a',{z:12,flat:1})}else for(let i=0;i<4;i++)p.rect(10,13+i*3,[9,7,10,4][(i+v)%4],1,INK,{z:12,flat:1})}],
 stick:[10,34,(p,v)=>{p.stroke([[4,33],[6,2]],1.4,1.1,M.wood,{z:3});for(let i=0;i<9;i++)p.rect(4,5+i*2,3,1,M.cream,{z:9,t:.2})}],
 stool:[22,20,(p,v)=>{T_(p,4,6,14,4,M.wood,8,.4);for(const x of[5,14])p.rect(x,10,2,8,M.wood,{z:5,t:-.4})}],
 whiteline:[74,16,(p,v)=>{for(let i=0;i<7;i++)p.ball(6+i*10,10+Math.sin(i*.9)*2,3.3,2.5,M.bone,{z:3,t:.3})}],
 saucers:[76,14,(p,v)=>{for(let i=0;i<10;i++){const x=6+i*7;p.ball(x,9+i%2,3.4,1.9,M.cream,{z:3+i%2,t:.2});if(i>6)p.ball(x,8+i%2,1.1,1,M.red,{z:16,t:.2})}}],
 figures:[44,30,(p,v)=>{T_(p,2,18,40,3,M.wood,8,.4);for(const x of[5,36])p.rect(x,21,2,8,M.wood,{z:4,t:-.4});for(let i=0;i<9;i++){const x=6+i*4;p.ball(x,15,1.7,2.6,ramp(34,.42,.52),{z:14});p.ball(x,11.4,1.4,1.4,ramp(34,.42,.56),{z:15});if(i===5)p.rect(x-1,14,3,3,M.cream,{z:24})}}],
 prints:[66,20,(p,v)=>{let x=4,y=13;for(let i=0;i<9;i++){p.ball(x,y+(i%2?2:-2),2.6,1.5,M.mud,{z:2,t:-1.3});x+=7;y+=i===4?-5:i===5?4:0}}],
 paws:[42,14,(p,v)=>{p.ball(21,8,5,2.6,CLO[v%6],{z:4});p.ball(21,7,3.6,1.4,M.dark,{z:12,t:-.6});for(let i=0;i<8;i++){const a=i/8*TAU;p.ball(21+Math.cos(a)*(12+i%3*2),8+Math.sin(a)*4,1.2,.9,M.mud,{z:1,t:-1.2})}}],
 vane:[24,50,(p,v)=>{p.stroke([[12,49],[12,10]],1,.8,M.iron,{z:2});p.stroke([[3,10],[21,8]],.8,.8,M.iron,{z:5});p.rect(2,7,5,6,M.red,{z:7});p.stroke([[21,8],[18,5]],.7,.5,M.iron,{z:6});p.ball(12,6,1.6,1.6,M.brass,{z:8})}],
 beans:[44,54,(p,v)=>{p.rect(12,34,18,15,M.iron,{z:4});p.rect(15,39,9,7,M.dark,{z:7,t:-.4});p.ball(21,33,7,2.4,M.iron,{z:10,t:.5});p.rect(15,27,12,6,CLO[v%6],{z:12});p.rect(26,28,8,1.6,CLO[v%6],{z:11});const L=[[[20,27],[17,16],[23,8],[18,2]],[[22,27],[28,18],[25,10],[33,5]]];for(const s of L){p.stroke(s,.9,.6,WEED[0],{z:16});for(let i=1;i<4;i++)for(const d of[-1,1])p.ball(s[i][0]+d*3,s[i][1]+3,2.4,1.7,WEED[0],{z:18,t:d*-.2})}}],
 bollard:[24,26,(p,v)=>{p.rect(7,8,10,17,M.iron,{z:4});p.ball(12,8,7,4,M.iron,{z:8,t:.4});p.rect(9,12,3,9,M.red,{z:11,t:-.5})}],
 notebooks:[30,14,(p,v)=>{for(const x of[3,17]){T_(p,x,4,11,8,CLO[v%6],5,.1);p.rect(x+2,6,7,3,M.cream,{z:9,t:.3})}}],
 satchel:[24,22,(p,v)=>{T_(p,3,7,17,13,M.wood,5,0);T_(p,3,7,17,6,M.wood,9,.3);p.rect(10,12,3,3,M.brass,{z:14,t:.4});p.stroke([[4,8],[9,1],[18,7]],.7,.7,M.wood,{z:3})}],
 hole:[44,20,(p,v)=>{p.ball(22,11,18,7,M.mud,{z:1,t:-.1});p.ball(22,11,13,4.6,'#120c1c',{z:18,flat:1})}]};
function itemArt(k,v,gr,so){const I=ITEM[k],q=new Sculpt(I[0],I[1],v+3);I[2](q,v,q.r);const a=(hash2(v*7,k.length)-.5)*.22,W=I[0]+12,H=I[1]+10,base=H-5,sunk=I[1]>26?3:1,p=lean(q,I[1]-sunk,/row|ring|ash|labels|beds|pit|trays|wall|raft|plank/.test(k)?0:a,W,H,W/2,base);for(let y=base;y<H;y++)for(let x=0;x<W;x++)p.cut(x,y);settle(p,base,{so,gr,seed:v*3+k.length,ht:I[1]>26?3:1.1,weed:I[1]>26?.45:.22});const b=p.bake(),c=b.c.data;for(let i=0;i<W*H;i++)if(p.m[i]&&p.z[i]<52){const y=i/W|0,x=i%W,s=.12+.16*(y/base)+(vnoise(x/4,y/4+v)-.5)*.2,m=hex(so[2]);for(let q=0;q<3;q++)c[i*4+q]=lerp(c[i*4+q],m[q],clamp(s))}return b}
// forty of them, in order, and what lies by each heap: [thing, tiles right, tiles down, variant]
const CAMP=[[['bootstick',2.7,0.4,0]],
 [['bigstone',3,0.2,2],['dish',4.9,0.9,1]],
 [['dish',2.2,0.8,0]],
 [['door',2.9,0.2,2],['satchel',4.1,0.8,0]],
 [['bedroll',2.8,0.8,2],['ash',-2.8,0.8,2]],
 [['buckets',-2.9,0.5,1],['dish',2.4,0.8,3]],
 [['stairs',3.2,0.3,0]],
 [['wall',3.6,0.2,4]],
 [['line',3.8,0.2,2]],
 [['labels',3.4,0.7,1],['labels',3.7,1.5,2]],
 [['tent',3.4,0.3,1],['cards',-3,0.9,0]],
 [['hole',3,0.8,0]],
 [['stool',2.4,0.6,0],['stick',3.4,0.5,0],['dish',-2.6,0.8,2]],
 [['line',3.8,0.2,5]],
 [['hatpost',2.7,0.4,0]],
 [['cards',2.8,0.7,1],['buckets',-2.9,0.6,2]],
 [['table',3.3,0.3,1],['chair',3,1,3],['books',-2.6,0.8,2]],
 [['ash',2.8,0.8,0],['boots',4.3,0.8,3]],
 [['chair',2.3,0.5,1],['chair',3.9,0.6,2]],
 [['crate',2.4,0.7,0]],
 [['stairs',3.2,0.3,1],['rope',-2.8,0.4,0]],
 [['door',3.8,0.2,1],['ash',2.4,0.9,1],['stool',-2.4,0.7,0]],
 [['whiteline',3.4,0.9,0]],
 [['figures',3,0.5,0]],
 [['sheet',2.6,0.4,3],['chair',3.9,0.6,4]],
 [['door',2.7,.3,4],['heap',4.4,.5,1]],
 [['bollard',2.4,0.5,0],['dish',3.6,0.7,4]],
 [['heap',3,0.6,4],['tins',-2.8,0.8,1]],
 [['deckchair',2.8,0.6,0]],
 [['coat',2.5,0.4,1]],
 [['broom',2.2,0.4,1],['slab',3.4,0.6,0]],
 [['saucers',3.4,0.7,0]],
 [['stairs',3.1,0.3,2],['post',-2.5,0.4,1]],
 [['prints',3.3,0.7,0]],
 [['gauge',2.2,0.4,1],['vane',3.1,0.4,0],['chair',4.2,0.6,0]],
 [['ring',3,0.6,1],['bedroll',-2.8,0.9,0]],
 [['sheet',2.6,0.4,1]],
 [['notebooks',2.4,0.7,1]],
 [['paws',2.6,0.7,0]],
 [['beans',2.7,0.4,0]],
 []];
// the ones you cannot walk through
const TALL={wall:3,door:1,table:2,tent:3,bigstone:3,stairs:2,stove:1,heap:2,crate:1,beans:1,sheet:1,chair:1,bollard:1,slab:1,coat:1,hatpost:1,figures:2};
// what you, or somebody, put there afterwards
const stoneArt=(n,name,gr,so)=>{const p=new Sculpt(26,34,n),w=6+n%3,h=17+n%4*2,x0=13;for(let y=0;y<h;y++)for(let a=-w;a<w;a++){const top=vnoise(a/4,n)*4+Math.abs(a)*.35;if(y<top)continue;p.set(x0+a,28-h+y,8-Math.abs(a)*.5,a/w*.7,y<top+2?-.7:.05,n%2?M.stone:M.stone2,(y<top+1.5?1:0)+(hash2(a+n,y)>.93?-.7:0))}if(name)for(let i=0;i<3;i++)for(let a=0;a<[7,9,5][(i+n)%3];a++)if(hash2(a,i+n)>.2)p.px(x0-4+a,28-h+7+i*3,M.stone2,-1.6,{z:40,flat:0});settle(p,28,{so,gr,seed:n+90,ht:1.6,weed:.35});return p.bake()},
 nameOf=n=>(who(n).name||'Number '+n),who=n=>(D().forty||[]).find(q=>q.n===n)||(D().forty||[])[n-1]||{n};
const seedAt=l=>(l.seed*7+l.n*131)%99991;
// ---- 2 where they stand. Found once for each land, then kept in the save. Everything round a heap stays open ground, so nobody's way is ever cut
const LANDN=n=>{let k=0;while(n>COUNT[k]){n-=COUNT[k];k++}return k},ofLand=k=>{const a=(D().forty||[]).filter(q=>q.land===k+1).map(q=>q.n);if(a.length===COUNT[k]&&new Set(a).size===a.length)return a;let s=1;for(let i=0;i<k;i++)s+=COUNT[i];return Array.from({length:COUNT[k]},(_,i)=>s+i)};
// only what stands is solid, never more than three tiles together, with open ground all round it
// a heap in a crowded garden lies by itself, without the things around it: at[n][2]
const campOf=n=>{const a=st()&&st().at[n];return a&&a[2]?[]:CAMP[n-1]||[]};
const DOOR=41,core=(n,x,y)=>{if(n===DOOR)return[[x-1,y],[x,y],[x+1,y]];const o=[];for(const q of campOf(n)){const w=TALL[q[0]];if(!w)continue;const X=x+.5+q[1]-w/2,Y=Math.floor(y+.9+q[2]-.35);for(let a=0;a<w;a++)o.push([Math.round(X)+a,Y])}return o.filter((q,i)=>o.findIndex(r=>r[0]===q[0]&&r[1]===q[1])===i)},lies=(n,x,y)=>[[x-1,y],[x,y],[x+1,y]].concat(campOf(n).map(q=>[Math.floor(x+.5+q[1]),Math.floor(y+.9+q[2]-.35)]));
const markAt=k=>k==='stone'?[-1.9,1.55]:[-.9,1.75];
const flood=l=>{const W=l.W,s=l.I(l.pod[0],l.pod[1]+1.2),seen=new Uint8Array(l.N),q=[s];seen[s]=1;for(let i=0;i<q.length;i++)for(const d of[1,-1,W,-W]){const n=q[i]+d;if(n<0||n>=l.N||seen[n]||l.solid[n]||l.water[n])continue;if(l.can[n]&&!l.live[n])continue;seen[n]=1;q.push(n)}return seen};
function clearOf(l,x,y){const N=(q,r)=>Math.hypot(q.x-x,(q.y-y)*1.15)<r;
 if((G.homes||[]).some(h=>h.land===l.n&&Math.abs(h.x-x)<10&&Math.abs(h.y-y)<9))return false;
 if((l.vaults||[]).some(q=>N(q,8))||(l.faces||[]).some(q=>N(q,6))||(l.relics||[]).some(q=>N(q,7)))return false;
 for(const q of[l.pod,l.stairs,l.gate,l.fire,l.church,l.pond])if(q&&Math.hypot(q[0]-x,q[1]-y)<(q===l.church||q===l.gate?11:9))return false;
 const A=G.lore&&G.lore.at||{};for(const k in A)if(A[k]&&A[k][2]===l.n&&Math.abs(A[k][0]-x)<8&&Math.abs(A[k][1]-y)<5)return false;
 const S=G.sit&&G.sit.at||{};for(const k in S)if(Array.isArray(S[k])&&Math.hypot(S[k][0]-x,S[k][1]-y)<8)return false;
 for(const q of G.trees||[])if(q.land===l.n&&N(q,5))return false;
 return true}
// a heap may lie here if a ring all the way round it can still be walked
function fits(l,n,x,y,pass,reach){let L0=3,R0=3;if(pass<4)for(const q of campOf(n)){L0=Math.max(L0,Math.ceil(-q[1])+2);R0=Math.max(R0,Math.ceil(q[1])+2)}const up=pass>3?1:2,dn=pass<2?4:pass<4?3:2;if(x-L0<4||x+R0>l.W-5||y-6<3||y+dn>l.H-5)return false;const rx=Math.max(L0,R0),inCore=new Set((pass>3?[[x-1,y],[x,y],[x+1,y]]:core(n,x,y)).map(q=>l.I(q[0],q[1])));let live=0;
 for(let b=-up;b<=dn;b++)for(let a=-L0;a<=R0;a++){const i=l.I(x+a,y+b);if(l.solid[i]||l.water[i]||l.can[i]||l.busy[i]||l.keep[i]||l.floor[i]||l.plots.has(i)||l.parts.has(i)||i===l.homeI||pass<5&&l.live[i]&&inCore.has(i)||l.worn[i]>60&&pass<4)return false;if(l.live[i])live++;if(!reach[i])return false}
 if(pass<5&&(l.marks||[]).some(m=>(m.b||[]).some(q=>q[0]<x+rx+1&&q[0]+q[2]>x-rx&&q[1]<y+dn+1&&q[1]+q[3]>y-up)))return false;
 if(l.need[2][l.I(x,y)]>.72&&pass<3)return false;return live<(pass<1?1:pass<2?9:pass<3?24:999)}
function place(l){const s=st(),at=s.at,ns=ofLand(l.n);let reach=null;const gone=ns.filter(n=>!at[n]);if(l.n===4&&!at[DOOR])gone.push(DOOR);if(!gone.length)return;reach=flood(l);const used=ns.filter(n=>at[n]).map(n=>at[n]),sd=seedAt(l),S=Math.hypot(l.W,l.H);
 for(const n of gone){let best=null,bs=-1e9;for(let pass=0;pass<6&&!best;pass++)for(let t=0;t<(pass<4?420:900);t++){const x=5+hash2(sd+n*17+pass,t*3+1)*(l.W-10)|0,y=8+hash2(t*5+2,sd+n*29+pass)*(l.H-14)|0,d=Math.hypot(x-l.home[0],y-l.home[1]);if(d<15||l.v3&&(Math.hypot(x-l.pod[0],y-l.pod[1])<18||l.wake&&Math.hypot(x-l.wake[0],y-l.wake[1])<26)||!fits(l,n,x,y,pass,reach)||!(pass<5?clearOf(l,x,y):!(l.vaults||[]).some(q=>Math.hypot(q.x-x,q.y-y)<5)&&Math.hypot(l.pod[0]-x,l.pod[1]-y)>6))continue;let near=99;for(const u of used)near=Math.min(near,Math.hypot(u[0]-x,(u[1]-y)*1.2));if(near<(pass<2?l.v3?24:13:pass<5?9:6))continue;
   // spread over the whole land, the first of each land not far from home
   const k=ns.indexOf(n),want=k===0&&l.n===0?20:22+hash2(n,sd)*S*.36,sc=Math.min(near,24)*1.1-Math.abs(d-want)*.7-l.need[2][l.I(x,y)]*4;if(sc>bs){bs=sc;best=pass>3?[x,y,1]:[x,y]}}
  if(best){at[n]=best;used.push(best)}}}
function mind(l){if(!st()||!l||!l.home||l.n>4||l.deep)return;l._why=1;const at=st().at,A=ofLand(l.n).concat(l.n===4?[DOOR]:[]);
 // whatever else now stands there wins; the heap finds another place
 for(const n of A){const a=at[n];if(a&&core(n,a[0],a[1]).some(([x,y])=>{const i=l.I(x,y);return!l.in(x,y)||l._whyS&&l._whyS.has(i)?false:l.solid[i]||l.water[i]||l.can[i]||l.plots.has(i)||l.parts.has(i)}))delete at[n]}
 if(l._whyS)for(const i of l._whyS){l.solid[i]=0;l.busy[i]=0}l._whyS=null;place(l);const S=new Set();l._whyB=l.v3&&!st().box?1:0;
 for(const n of A){const a=at[n];if(!a||l._whyB)continue;for(const[x,y]of core(n,a[0],a[1])){const i=l.I(x,y);l.solid[i]=1;S.add(i);l.busy[i]=1;}for(const[x,y]of lies(n,a[0],a[1])){const i=l.I(x,y);if(!l.in(x,y)||l.solid[i]||l.water[i]||l.live[i])continue;l.busy[i]=1}
  if(l.finds)l.finds=l.finds.filter(f=>!S.has(l.I(f.x,f.y)))}
 l._whyS=S;l.ok=0;l.count&&l.count()}
const green=(l,x,y)=>{let g=0,k=0;for(let b=-3;b<=3;b++)for(let a=-4;a<=4;a++)if(l.in(x+a,y+b)){const i=l.I(x+a,y+b);if(l.solid[i]||l.busy[i])continue;g+=l.green[i]>.3?1:0;k++}return k&&g/k>.35?1:0};
// a door in the mud in Clock City, with a window in it that does not open
const art=(l,n,k,j)=>{const c=(l._whyG=l._whyG||{}),a=st().at[n];if(!c[n]||G.day!==c[n][1])c[n]=[green(l,a[0],a[1]),G.day];const g=c[n][0],so=soil(l),L9=l.n;return j===undefined?Atlas.get('wy_h'+n+g+'_'+L9,()=>heapArt(n,g,so)):Atlas.get('wy_i'+k+j+g+'_'+L9,()=>itemArt(k,j,g,so))};
const PEN=(l,e)=>{const s=st();if(!s||l.deep||l.kind||l.n>4)return;const see=(a,m)=>a&&a[0]>e.x0-m&&a[0]<e.x1+m&&a[1]>e.y0-3&&a[1]<e.y1+5;for(const n of ofLand(l.n)){const a=s.at[n];if(!see(a,6))continue;
  const f=s.f[n]||{},X=(a[0]+.5)*TS,Y=(a[1]+1)*TS;if(l.v3){const so=soil(l);GL.sprite(Atlas.get('wy_bd'+n%4,()=>bitArt('dust',so,n%4)),X,Y+8,{flat:1,sink:0,z:-7e8});GL.sprite(Atlas.get('wy_b'+n%3+n%2,()=>bitArt(n%3,so,n)),X+(n%5-2)*3,Y+4,{sink:0,z:Y-6,gy:Y-6})}else GL.sprite(art(l,n),X,Y+9,{sink:0,z:Y-6,gy:Y-6});if(l._whyB)continue;for(const[k,dx,dy,v]of campOf(n)){const y=Y+dy*TS;GL.sprite(art(l,n,k,v),X+dx*TS,y+4,{sink:0,z:y-2,gy:y-2,solid:TALL[k]?1:0})}
  const g=l._whyG&&l._whyG[n]?l._whyG[n][0]:0;if(f.s){const[dx,dy]=markAt('stone'),y=Y+(dy-1)*TS+8;GL.sprite(Atlas.get('wy_s'+n+(f.n?1:0)+g+'_'+l.n,()=>stoneArt(n,f.n,g,soil(l))),X+dx*TS,y+3,{sink:0,z:y,gy:y-1,solid:1})}
  if(f.p){const[dx,dy]=markAt('plant'),y=Y+(dy-1)*TS+8,q=SP(f.p[0]);if(q){const age=G.day-f.p[1];GL.sprite(plantSprite(q,age>7?2:age>1?1:0,n%3),X+dx*TS,y+2,{sink:2,z:y})}}}
 if(l.n===4&&see(s.at[DOOR],4)){const a=s.at[DOOR],y=(a[1]+1)*TS;GL.sprite(Atlas.get('wy_door'+green(l,a[0],a[1]),()=>doorArt(green(l,a[0],a[1]),soil(l))),(a[0]+.5)*TS,y+6,{sink:0,z:y-2,gy:y-3,solid:1})}};
function doorArt(gr,so){const p=new Sculpt(72,62,8);blocks(p,4,8,64,48,{bh:8,k:5,moss:.08,top:x=>8+Math.abs(x-36)*.28+vnoise(x/5,3)*5});p.rect(22,14,28,43,M.iron,{z:14,t:-.3});for(const y of[15,33,50])p.rect(22,y,28,2,M.iron,{z:17,t:.3});for(let i=0;i<6;i++)for(const x of[24,47])p.px(x,18+i*7,M.iron,1.4,{z:60});p.rect(27,20,18,9,RIM,{z:18,t:-.2});p.rect(28,21,16,7,'#0d0a16',{z:24,flat:1});p.stroke([[30,27],[35,21]],.4,.4,'#2c3048',{z:30,flat:1});p.rect(29,37,14,11,M.cream,{z:20,t:.2});for(let i=0;i<4;i++)p.rect(31,39+i*2,[9,8,9,6][i],1,INK,{z:26,flat:1});settle(p,55,{so,gr,seed:77,ht:4,weed:.4});return p.bake()}
// ---------- words. Until data/lore/why-talk.js is there, plain labels stand in for them
const w=(path,or)=>{let o=D();for(const k of path.split('.')){if(o==null)return or;o=o[k]}return o===undefined||o===null||o===''?or:o},pick=(a,k)=>Array.isArray(a)?a.length?a[Math.floor(hash2(k*13+5,a.length*7+3)*a.length)%a.length]:'':a||'',
 fill=(t,o)=>String(t||'').replace(/\{(\w+)\}/g,(m,k)=>o[k]===undefined?m:o[k]);
const ASK=[['yes','Yes.'],['no','No.'],['already','I already am.'],['whatfor','What for?']];
const read=n=>!!(st().f[n]&&st().f[n].r),full=n=>{const f=st().f[n];return!!(f&&f.s&&f.p&&f.n)},touch=n=>st().f[n]=st().f[n]||{};
const count=()=>{let c=0;if(st())for(let n=1;n<41;n++)if(full(n))c++;return c},readN=()=>Object.values(st().f).filter(f=>f.r).length;
// has a small lid been opened yet? Everything below waits for this
const box=()=>!!(st()&&st().box);
// ---- 3 reading and marking
function page(n){const q=who(n),f=touch(n),pg=[].concat(q.page||'The page is too wet to read.').slice();
 // number seventeen got further than the others. Somebody answers, if you have done something for no reason that day
 if(n===17&&w('seventeen.yes')){if(f.ink===undefined&&st().idle===G.day)f.ink=G.day;if(f.ink)pg[pg.length-1]+='\n'+w('seventeen.yes')}
 const id='why_'+n;LORE.by[id]={id,k:'note',act:LANDN(n)+1,th:'land',t:'',x:pg,by:q.name||'',paper:pg.join('').length>330||n%3===0?'exercise':'note'};
 if(!f.r)f.r=G.day;Lore.open(id);delete G.lore.seen[id];
 if(n===17&&f.ink){const go=()=>{const e=[...document.querySelectorAll('.lpaper .ltx p')].filter(e=>e.textContent===w('seventeen.yes'))[0];if(e)e.style.cssText='font-family:Georgia,serif;font-style:italic;color:#2b3c66;font-size:1.25em'};go();const m=$('#menu');if(m&&!m._why){m._why=1;m.addEventListener('mousedown',()=>setTimeout(go,0),true)}}
 return id}
const LAB=k=>w('near.mark.'+({stone:0,plant:1,name:2}[k]),{stone:'Set a stone',plant:'Plant ours here',name:'Say the name'}[k]);
const ours=()=>{const s=(typeof curSeed==='function'&&curSeed())||1;return SP(s)?s:1};
function mark(n,k,by){const f=touch(n),l=G.land,a=st().at[n],q=who(n);if(!a||!box())return'';const here=l.n===LANDN(n)&&!G.deep;let t='';
 const puff=j=>{const[dx,dy]=markAt(j);return[a[0]+.5+dx,a[1]+dy]};
 if(k==='stone'&&!f.s){f.s=G.day;if(here){Juice.sound('place',2);Juice.dust(...puff('stone'),9,'#947f7e')}t=q.stone||''}
 if(k==='plant'&&!f.p){f.p=[by?1:ours(),G.day];if(here){Juice.sound('plant');Juice.dust(...puff('plant'),6,'#7a5a4a')}}
 if(k==='name'&&!f.n){f.n=G.day;if(here)Juice.sound('ui',1);t=q.name||''}
 if(by)f.by=by;if(full(n)&&!f.d){f.d=G.day;const c=count(),m=w('marked.'+c);if(m&&!by)t=m;if(c===40&&!st().all)st().all=G.day}
 return t}
let after=0;
const look=n=>{const q=who(n),f=st().f[n]||{};if(full(n)&&f.r&&!f.by)return w('near.done','')+(q.stone?'\n'+q.stone:'');return q.lies||w('near.camp','')||'Scrap.'};
function visit(n){if(n===DOOR)return door();const q=who(n),f=touch(n),s=st();if(!f.d1)f.d1=G.day;
 // the first heap is gone through slowly, one thing at a time. After that you know what you are looking for
 const S_=[].concat(w('near.search',[]));if(!s.srch)s.srch=n;let k=s.srch===n&&!f.r&&!f.q?-1:S_.length;
 const go=()=>{k++;if(k===0)return Lore.talk({n:'',say:w('near.scrap','Scrap.'),whole:1,ask:[['Search it',go]]});if(k<=S_.length)return Lore.talk({n:'',say:S_[k-1],whole:1,ask:k<S_.length?[['Go on',go]]:opts()});f.q=1;again(look(n))};
 const opts=()=>{f.q=1;const a=[[f.r?w('near.again','Read it again'):w('near.read','Read the page'),()=>{UI.untalk();page(n);after=n}]];for(const k of['stone','plant','name'])if(!f[k[0]]&&(k!=='name'||f.r))a.push([LAB(k),()=>again(mark(n,k)||look(n))]);return a},
 again=t=>Lore.talk({n:f.r?q.name||'':'',say:t||'...',whole:1,ask:opts()});if(k<0)go();else again(look(n))}
const onHeap=(l,o)=>{for(const n of ofLand(l.n)){const a=st().at[n];if(a&&Math.abs(o.wx-a[0]-.5)<1.7&&o.wy-a[1]-1<.7&&o.wy-a[1]-1>-1.1)return n}return 0};
function hit(o,l){const s=st();if(!s||l.deep||l.kind||l.n>4)return 0;if(l.n===4&&s.at[DOOR]){const a=s.at[DOOR],dy=o.wy-a[1]-1;if(Math.abs(o.wx-a[0]-.5)<1.1&&dy<.3&&dy>-2.9)return DOOR}
 const h=onHeap(l,o);if(h)return h;for(const n of ofLand(l.n)){const a=s.at[n];if(!a)continue;const dx=o.wx-a[0]-.5,dy=o.wy-a[1]-1;if(Math.abs(dx)>7||dy<-4||dy>2)continue;for(const q of campOf(n)){const I=ITEM[q[0]];if(Math.abs(dx-q[1])<Math.min(1.3,I[0]/TS*.45)&&dy<q[2]+.25&&dy>q[2]-Math.min(2.6,I[1]/TS*.9))return n}const f=s.f[n]||{};if(f.s){const q=markAt('stone');if(Math.abs(dx-q[0])<.6&&dy<q[1]-.4&&dy>q[1]-2.2)return n}}return 0}
const dusty=()=>{const t=w('near.before','Scrap. Dusty.').split('. ');return[t[0].replace(/\.$/,''),(t[1]||'').replace(/\.$/,'')]};
function thing(o,l){if(l.kind==='vault')return bedThing(o,l);if(!st()||l.deep||l.kind)return null;const h=homeThing(o,l);if(h)return h;if(l.n>4)return null;const n=box()?hit(o,l):onHeap(l,o);if(!n)return null;const a=st().at[n],f=st().f[n]||{},T={t:'why',own:Why,n,x:a[0]+.5,y:a[1]+2.1};
 if(!box()){const[t,u]=dusty();return{...T,plain:1,name:t,sub:u}}
 return{...T,name:n===DOOR?'A door':f.r&&who(n).name||dusty()[0],sub:n===DOOR?'Look':full(n)?'':'Look closer'}}
// once you have done a few, somebody else has seen, and goes out by themselves
const KEEP={17:1,40:1};
function helpers(){const s=st(),c=count();if(s.job){if(G.day>s.job.d){finish(s.job);s.job=null}return}if(c<5||G.day-(s.hd||0)<2)return;const l=G.land;if(!l||l.n>4)return;if(hash2(G.day,c+9)>clamp(.25+c*.02))return;
 const left=ofLand(l.n).filter(n=>!full(n)&&!KEEP[n]&&s.at[n]);if(!left.length||Object.values(s.f).filter(f=>f.by).length>=16)return;
 const F=(G.people||[]).filter(p=>p.id!==G.self&&p.land===l.n&&!p.sit&&Family.age(p)>=16&&(p.met||p.mum===G.self||p.dad===G.self));if(!F.length)return;const p=F[Math.floor(hash2(G.day,31)*F.length)],n=left[Math.floor(hash2(7,G.day)*left.length)];s.hd=G.day;s.job={n,id:p.id,d:G.day}}
function finish(j){for(const k of['stone','plant','name'])mark(j.n,k,j.id);const s=st();(s.hq=s.hq||[]).push([j.id,j.n,G.day]);if(s.hq.length>6)s.hq.shift()}
// where they stand while they do it, if you happen to pass
function walkers(l){const j=st().job;if(!j||l.deep||l.kind||l.n!==LANDN(j.n)||G.hour<9||G.hour>17.5)return;const a=st().at[j.n],p=Family.act.get(j.id);if(!a||!p||p.in)return;if(!Family.near.includes(p)&&Math.hypot(G.me.x-a[0],G.me.y-a[1])>16)return;const[dx,dy]=markAt('stone'),x=a[0]+.5+dx-.9,y=a[1]+dy+.35;if(Math.hypot(p.x-x,p.y-y)<1.2){p.wait=2;p.dir=2;p.flip=false;if(!j.t)j.t=G.time;if(G.time-j.t>6)mark(j.n,'stone',j.id);if(G.time-j.t>13)mark(j.n,'plant',j.id);if(G.time-j.t>18){finish(j);st().job=null}}else{p.tx=x;p.ty=y;p.wait=0;p.pose=''}}
// ---- 4 the records: the first morning, a day spent doing nothing, a crooked plant that was kept, a stone
function odd(){const S=G.species||[];return S.filter(s=>s.parent>0&&s.day).map(s=>({s,v:(s.rar||0)*1.2+((s.hab||[]).length?1.4:0)+(s.body?1.6:0)+(s.unk?1.5:0)+(s.count>0?1:-1.5)+(s.best>30?.6:0)+hash2(s.id,41)})).sort((a,b)=>b.v-a.v).slice(0,3).map(q=>q.s).sort((a,b)=>a.day-b.day)}
function log(){const s=st();if(!s)return[''];const T=w('log',{}),out=[[0,T.first||'Day 1. One bed, opened. One person, standing. One plant, held.']],O=[].concat(T.odd||'Day {day}. Item: one {plant}, kept.'),Z=[].concat(T.stone||[]);
 for(const d of s.none.slice(-4))out.push([d+.2,fill(pick(T.nothing,d)||'Day {day}. *Nothing.*',{day:d})]);
 odd().forEach((q,i)=>out.push([q.day,fill(O[i%O.length],{day:q.day,plant:q.name})]));
 if(Z.length)Object.keys(s.f).filter(n=>s.f[n].s&&!s.f[n].by).sort((a,b)=>s.f[a].s-s.f[b].s).slice(0,2).forEach((n,i)=>out.push([s.f[n].s+.1,fill(Z[i%Z.length],{day:s.f[n].s,who:who(+n).name||''})]));
 out.sort((a,b)=>a[0]-b[0]);const L_=[T.head,...out.map(q=>q[1]),...[].concat(T.foot||[])].filter(Boolean),pg=[];let cur='',k=0;for(const t of L_){if(k>=4||cur.length+t.length>430){pg.push(cur);cur='';k=0}cur+=(cur?'\n':'')+t;k++}pg.push(cur);return pg}
const enter=()=>{if(typeof LORE_ADD!=='function'||typeof LORE==='undefined'||!LORE.by||LORE.by.why_log)return;const e={id:'why_log',main:1,act:5,th:'server',k:'log',room:'last',by:'ALMANAC'};if(LORE.by['why-box'])e.need='why-box';Object.defineProperty(e,'x',{get:log,enumerable:true});Object.defineProperty(e,'t',{get:()=>'The log',enumerable:true});LORE_ADD([e])};
enter();
// ---- 5 being asked straight out. Three times in a life, by different people
function canAsk(k){const s=st();if(!s||!box()||s.said[k])return false;if(k==='room')return true;if(G.day-Math.max(-99,...Object.values(s.said).map(q=>q.d))<6)return false;return readN()>=2||k==='ruth'&&(G.lands||[]).length>3}
const question=k=>({q:pick(w('ask.'+k+'.q',''),1)||'Would you help them, if they asked?',a:ASK.map(([a,t])=>[a,(w('askb',[]).find(q=>q[0]===a)||[a,t])[1]])});
function answer(k,a){const s=st();if(!s||s.said[k])return'';s.said[k]={a,d:G.day,g:G.gen||1,by:G.self};return pick(w('ask.'+k+'.a.'+a,''),G.day)}
const lean_=()=>{const s=st(),A=Object.values(s.said).map(q=>q.a),c=k=>A.filter(a=>a===k).length,n=c('no')+(s.card.s==='taken'||s.card.s==='turned'||s.card.gift?1.5:0),y=c('yes'),al=c('already'),wf=c('whatfor'),m=Math.max(n,y,al,wf);if(!m||y&&y===n)return'neither';return m===n?'refuse':m===y?'help':m===al?'already':'whatfor'};
// years later somebody says it back to you. A year is forty-eight days
function quote(p,peek){const s=st();if(!s||!p||!box())return'';const ks=Object.keys(s.said).filter(k=>G.day-s.said[k].d>=48&&!(s.qd&&s.qd[k+p.id]));if(!ks.length||G.day-(s.ql===undefined?-99:s.ql)<12)return'';const a=Family.age(p),kid=p.mum===G.self||p.dad===G.self,me=Family.me(),role=kid?'child':me&&me.mate===p.id?'mate':'friend';if(a<8)return'';for(const k of ks){const Q=w('quote',[]).filter(q=>[].concat(q.of||[]).includes(s.said[k].a)&&(!q.from||q.from===k)&&(!q.who||q.who==='any'||q.who===role)&&!(s.qs||[]).includes(q.say));if(!Q.length)continue;const q=Q[Math.floor(hash2(p.id,G.day)*Q.length)];if(!peek){(s.qs=s.qs||[]).push(q.say);(s.qd=s.qd||{})[k+p.id]=G.day;s.ql=G.day}return q.say}return''}
// how far along the staircase you are. People talk about the step you are on, once each
const stepN=()=>{const s=st(),r=readN(),A=Object.keys(s.said).length;return count()>=20?10:read(17)?9:s.none.length&&r>9?8:A>1?7:G.lore&&G.lore.seen&&G.lore.seen.why_log?6:r>=14?5:r>=9?4:r>=5&&s.list?3:r>=3?2:r?1:0};
function remark(p){const s=st();if(!box())return'';const a=Family.age(p),h=(s.hq||[]).find(q=>q[0]===p.id);
 if(h){s.hq=s.hq.filter(q=>q!==h);const H=w('help',[]).filter(q=>(q.need||0)<=count()&&!(s.hs||[]).includes(q.id));if(H.length){const q=H[Math.floor(hash2(p.id,h[1])*H.length)];(s.hs=s.hs||[]).push(q.id);return fill(q.say,{name:who(h[1]).name||'',n:h[1]})}}
 if(a<16)return'';const g=stepN();if(!g||hash2(p.id,G.day+3)>.45)return'';const L_=[].concat(p.lore?w('steps.'+p.lore+'.'+g,[]):w('villagers.'+g,[])),said=s.vs=s.vs||{};for(let i=0;i<L_.length;i++){const k=(p.lore||'v')+g+'.'+i;if(!said[k]){said[k]=G.day;return L_[i]}}return''}
const born=()=>{const m=Family.me();return!!(m&&(m.mum||m.dad))};
let ask_=null;
function talkOf(p,t){ask_=null;const s=st();if(!t||!s||!p)return t;const a=Family.age(p);
 // nobody has looked yet, and it is late in the story: a child wants to know. If there are no children, whoever is about
 if(!s.box&&(G.lands||[]).length>3&&s.dq!==G.day){const kids=(G.people||[]).some(q=>q.land===p.land&&q.id!==G.self&&Family.age(q)>=4&&Family.age(q)<14);if(kids?a>=4&&a<14:a>=14){s.dq=G.day;t.doing=w('door.q','What is the little door for?');t.mood='calm';ask_={id:p.id,k:'door'};return t}}
 if(!s.box||p.prob&&!p.prob.till)return t;
 if(p.lore==='bettany'&&born()&&!(s.bd||{})[G.self]&&w('steps.bettany.10')){const m=Family.me(),b=s.bw=s.bw||{};b[G.self]=b[G.self]||G.day;if((G.day-(m.born||0))%48<3||G.day-b[G.self]>12){(s.bd=s.bd||{})[G.self]=G.day;t.doing=w('steps.bettany.10');t.mood='happy';return t}}
 if(a>=4&&a<14&&canAsk('child')&&s.ka!==G.day&&hash2(p.id,G.day)<.6){t.doing=question('child').q;t.mood='calm';s.ka=G.day;ask_={id:p.id,k:'child'};return t}
 const r=remark(p)||(hash2(p.id+3,G.day)<.5?quote(p):'');if(r){t.doing=r;t.mood='calm'}return t}
function choices(p,show,bye){const q=ask_;if(!q||q.id!==p.id)return null;ask_=null;if(q.k==='door')return w('door.a',[['Shall we look?','']]).map(([l,r])=>Family.btn(l,()=>{found('asked');show([[r||'...']],'calm',[bye])}));
 return question('child').a.map(([k,l])=>Family.btn(l,()=>{const r=answer('child',k);show([[r||'...']],'calm',[bye])}))}
// the end has one more line, by what you have said over the years
let ends=0;
function endings(){if(ends||typeof LORE==='undefined'||!LORE.fix||!LORE.fix.ends)return;const F=LORE.fix.ends;ends=1;for(const k of['stop','turn','teach'])if(Array.isArray(F[k])){const base=F[k];Object.defineProperty(F,k,{configurable:true,enumerable:true,get(){if(!box())return base;const g=lean_(),t=w('end.'+k+'.'+g,'')||w('endmore.'+g+'.'+k,'');return t?base.concat([t]):base}})}}
// after the end the evening question still comes. Tonight you may ask it back
function radio(l){const s=st(),E=G.lore&&G.lore.end;if(!E||!box()||s.back||G.deep||G.hour<18||G.hour>20||G.day<=E.d||s.rd!==undefined&&G.day-s.rd<4||UI.open||UI.talking||Game.paused||UI.showing)return;s.rd=G.day;const f=face(),T=(say_,ask)=>Lore.talk({n:'The radio',face:f,say:say_,tone:380,slow:27,ask}),A=[].concat(w('radio.ans',['...'])),go=i=>T(A[i],i+1<A.length?[['...',()=>go(i+1)]]:undefined);
 T(w('radio.ask','Anything green?'),[['Yes.',()=>{Lore._.hang(1);UI.untalk()}],[w('radio.back','And up there?'),()=>{s.back=G.day;go(0)}]])}
const face=()=>{try{const a=artOf(Atlas.get('lore_ph1',()=>Lore._.ART.radio()),64);a.className='lph';return a}catch(e){return el('canvas')}};
// for the room: the shelf of people, and the card with you on it
const shelf=()=>{const c=count(),all=box()&&c===40,s=st()||{},B=[].concat(w('born',[]));return{n:c,all,new:all&&!s.shown,people:all?Array.from({length:40},(_,i)=>{const q=who(i+1);return{n:i+1,name:q.name||'',age:q.age,job:q.job||'',year:q.year,reason:q.reason||''}}):[],surprise:all&&!s.shown?[].concat(w('shelf.surprise',[])):[],me:st()&&born()?{born:true,card:'none',line:B[2]||B[0]||'',lines:B}:{born:false,card:'chosen',line:''}}};
const shelfSeen=()=>{if(box()&&count()===40)st().shown=G.day};
const CARD={take:'taken',turn:'turned',back:'shelf',gift:'',quiet:'',leave:''};
function card(k){const s=st();if(!s||!box())return{state:'shelf',lines:[],ask:[]};const c=s.card;let L_=[];if(k&&k in CARD){L_=[].concat(k==='gift'?w('card.back',[]):k==='back'?w('card.putback',[]):w('card.'+k,[]));if(CARD[k])c.s=CARD[k];if(k==='gift')c.gift=G.day;if(k==='quiet')c.q=G.day;if(k!=='leave')c.d=G.day}
 else L_=born()?[]:c.q?[].concat(w('card.later',[])):[pick(w('shelf.before',[]),G.day)].filter(Boolean);
 const lab=(k,t)=>[k,t],a=born()?[]:c.s==='shelf'?[lab('take','Take it'),lab('turn','Turn it face down')]:[lab('back','Put it back')];if(!born()&&c.d&&!c.q)a.push(lab('quiet','Please stop being pleased'));if(a.length)a.push(lab('leave','Leave it'));return{state:c.s,lines:L_,ask:a}}
// ---- 6 the lid. On the front of the bed somebody has just got out of. Open it, or break the bed up and it falls out. Nobody says anything
const bedOf=l=>l&&l.kind==='vault'&&l.v&&l.v.cap&&l.v.done&&!l.cine?l.capo:null,lk=v=>v.n+'.'+v.id+'.'+v.seed;
const lidSt=l=>st().lids[lk(l.v)]||0; // 0 shut, 1 open, 2 all in pieces
const broken=l=>!!(bedOf(l)&&st()&&lidSt(l)>1);
let hits=0,hitAt=-9,up=null;
function bedThing(o,l){const q=bedOf(l);if(!q||!st())return null;const k=lidSt(l),dx=o.wx-q.x,dy=o.wy-q.y;if(Math.abs(dx)>(k>1?2.6:1.9)||dy>(k>1?.7:.35)||dy<-6.2)return null;const t={t:'why',own:Why,x:q.x,y:q.y+.9};if(k>1){const[a,b]=dusty();return{...t,plain:1,name:a,sub:b}}if(Math.abs(dx)<1.05&&dy<-4.7&&!k)return{...t,lid:q,name:w('lid.name','A small lid'),sub:'Open'};return{...t,bed:q,name:'An empty bed',sub:'Break it up'}}
function found(how){const s=st(),first=!s.box;if(first){s.box={d:G.day,how};try{Lore.saw('why-box',1)}catch(e){}if(!Game.manual)setTimeout(()=>Game.save(),1500)}return first}
function gift(x,y){up={x,y,t:G.time,l:L()};G.inv.trims.push(1);UI.sig='';UI.bar&&UI.bar()}
// everything else in the room stops making a noise for a while
const hush=()=>{for(const S of[typeof Muse!=='undefined'&&Muse,typeof Sound!=='undefined'&&Sound])if(S&&typeof S.duck==='function'){try{S.duck(.02,12)}catch(e){}return}};
function openLid(T){const l=L(),q=T.lid;if(lidSt(l))return;st().lids[lk(l.v)]=1;Juice.sound('ui',0);hush();found('lid');gift(q.x,q.y-4)}
function breakBed(T){const s=st(),l=L(),q=T.bed;if(G.time-hitAt<.35)return;if(G.time-hitAt>9)hits=0;hitAt=G.time;hits++;const m=G.me;m.sw=.3;m.swT=G.time;Juice.shake(2+hits);Juice.sound('hit');Juice.sparks(q.x+(rnd()-.5)*2,q.y-2-rnd()*2,9,'#dbb678');Juice.dust(q.x,q.y-.2,6,'#b69c84');if(hits<3)return;
 hits=0;const had=lidSt(l);s.lids[lk(l.v)]=2;Juice.sound('crumble');Juice.shake(6);Juice.stop(.08);for(let i=0;i<70;i++)Juice.bit({x:q.x+(rnd()-.5)*3.4,y:q.y+rnd()*.3,z:rnd()*5,vx:(rnd()-.5)*3.4,vy:(rnd()-.3)*1.4,vz:rnd()*1.6,g:9,c:['#e0d8c4','#9b9490','#94693f','#b69c84','#4c4552'][i%5],w:i%4?2:3,l:.9+rnd()*.7});Juice.dust(q.x,q.y-.4,40,'#b69c84');ease(l);
 if(!had){hush();found('break');gift(q.x,q.y-.9);if(w('lid.break'))say(w('lid.break'))}}
// a bed in pieces is something you can walk over
function ease(l){const q=bedOf(l);if(!q||l._whyE)return;l._whyE=1;for(let y=Math.floor(q.y-1);y<=Math.floor(q.y);y++)for(let x=Math.floor(q.x-2);x<q.x+2;x++){const i=l.I(x,y);if(l.in(x,y)&&l.cls&&l.cls[i]!==2)l.solid[i]=0}}
function drawBed(l){const q=bedOf(l);if(!q)return;const k=lidSt(l),X=q.x*TS,Y=q.y*TS;if(k>1){ease(l);GL.sprite(Atlas.get('wy_wreck',()=>{const p=new Sculpt(92,42,4);scraps(p,30,26,2,1);scraps(p,64,30,5,.85);return p.bake()}),X,Y+7,{sink:0,z:Y-6,gy:Y-6})}else if(k)GL.sprite(Atlas.get('wy_box',boxArt),X,Y-76,{sink:0,z:Y+2,flat:1})}
function drawUp(l){if(!up||up.l!==l)return;const t=G.time-up.t;if(t>6||t<0){up=null;return}const m=G.me,u=smooth(clamp(t/1.3)),x=lerp(up.x,m.x,u),y=lerp(up.y,m.y-2.3,u),a=clamp((6-t)*1.4);GL.sprite(Atlas.get('wy_leaf',leafArt),x*TS,y*TS+10,{sink:0,flat:1,z:1e6-1,a});GL.light(x*TS,y*TS,46,[.95,1,.8],.5*a,0,16)}
// where you sleep. The bits lie to the left of the bedroll, and one of them has a hinge
// in the emptiest first land they lie where you woke up: l.wake, set by the land itself
function homeThing(o,l){const W=l.v3&&l.wake,A=W||l.pod,dx=o.wx-A[0]-(W?0:-1.5),dy=o.wy-A[1];if(Math.abs(dx)>(W?1.8:1.13)||dy<-1.5||dy>.8)return null;const T={t:'why',own:Why,home:1,x:A[0]-(W?0:.4),y:A[1]+1.1};if(l.n===0&&(box()||(G.lands||[]).length>3))return{...T,name:w('lid.name','A small lid'),sub:'Look'};const[a,b]=dusty();return{...T,home:0,plain:1,name:a,sub:b}}
function lookHome(){hush();const s=st();s.home=s.home||G.day;found('home');Lore.talk({n:'',say:w('near.home','')||w('lid.home','It is open.'),whole:1})}
// ---- 7 Clock City. A door with a window that does not open, and a typed list. One name under yours
function door(){Lore.talk({n:'',say:'A door. A typed list, pinned up. A window.',whole:1,ask:[['Read the list',()=>{UI.untalk();list()}],['Look through the window',()=>{UI.untalk();dark()}]]})}
function list(){const s=st(),me=Family.me()||{name:''},you=(G.was&&G.was.length?Family.get(G.was[0]):me)||me,N=[].concat(w('next.list',['41. {name}.'])),id='why_list',a=[N[0]];for(const n of[37,38,39,40])a.push(n+'. '+(who(n).name||'')+'.');for(const t of N.slice(1))a.push(fill(t,{name:you.name||'',n:42}));if(N.length<2)a.reverse();s.list=s.list||G.day;LORE.by[id]={id,k:'log',act:5,th:'land',t:'',x:[a.slice(0,1).join(),a.slice(1).join('\n')].filter(Boolean).length>1?[a.join('\n')]:[a[0]],by:''};Lore.open(id);delete G.lore.seen[id]}
// beds, going back farther than the light does. Nothing happens in it, ever
function darkArt(){const W=320,H=180,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#07060c';g.fillRect(0,0,W,H);const put=(s,x,y)=>{const q=document.createElement('canvas');q.width=s.w;q.height=s.h;q.getContext('2d').putImageData(s.c,0,0);g.drawImage(q,Math.round(x-s.w/2),Math.round(y-s.h))};
 const vx=92,vy=70;for(let i=13;i>=0;i--){const k=1/(1+i*.27),x=vx+196*k,y=vy+92*k,wd=Math.max(12,Math.round(62*k)),h=Math.round(wd*1.48);if(typeof Dress!=='undefined'){try{const p=new Sculpt(wd,h,i+2);Dress.capsule(p,0,0,wd,h,{fr:2,pw:0,op:0,hb:0});put(p.bake(),x,y)}catch(e){}}}
 // floor boards run away under them, and the light from the window you are at stops after the second
 const im=g.getImageData(0,0,W,H),d=im.data;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,bed=d[i]+d[i+1]+d[i+2]>60;let r=d[i],gg=d[i+1],b=d[i+2];if(!bed&&y>vy+4){const u=(x-vx)/(y-vy+.01),j=Math.abs(((u*3)%1+1)%1-.5)>.44,v=j?34:58+vnoise(u*9,y/5)*16;r=v*.9;gg=v*.88;b=v}
  const k=clamp((x-vx)/196)*clamp((y-10)/90,.35,1),q=Math.floor((Math.pow(k,2.6)*.62+.012+(((x&1)*2+(y&1)*3)%4/4-.4)*.05)*14)/14;d[i]=r*Math.max(.01,q)*.72;d[i+1]=gg*Math.max(.012,q)*.82;d[i+2]=b*Math.max(.022,q)*1.06}
 // your own breath on it, and the frame
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,e=Math.min(x,y,W-1-x,H-1-y);if(e<9){const m=e<2?[24,20,26]:e<8?[74+(e<4?20:0),50+(e<4?14:0),40]:[16,12,18];for(let j=0;j<3;j++)d[i+j]=m[j]*.7}else{const f=Math.max(0,1-Math.hypot((x-212)/52,(y-150)/24))*vnoise(x/3,y/3);if(f>.2&&(x+y)%2){d[i]+=9;d[i+1]+=11;d[i+2]+=16}}}
 g.putImageData(im,0,0);return c}
let glass=null;
function dark(){const m=$('#menu');if(!m)return;st().glass=st().glass||G.day;hush();glass=glass||darkArt();UI.open='glass';m.className='show';m.innerHTML='';const k=Math.max(1,Math.floor(Math.min(innerWidth/330,innerHeight/190)));glass.style.cssText='image-rendering:pixelated;width:'+320*k+'px;height:'+180*k+'px;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)';m.append(glass);m.onmousedown=()=>{m.onmousedown=null;UI.menu(null);if(w('next.window'))Lore.talk({n:'',say:w('next.window'),whole:1})}}
// ---- 8 joining on
function init(){if(!(G.hp>0))G.hp=G.maxHp;const s=G.why=G.why||{};s.v=2;for(const k of['at','f','said','lids'])s[k]=s[k]||{};s.none=s.none||[];s.card=s.card||{s:'shelf'};s.from=s.from||G.day;ask_=null;after=0;up=null;hits=0;s.t=s.t&&s.t.d===G.day?s.t:{d:G.day,a:0,h:0,w:0};for(const l of G.lands||[]){l._why=0;l._whyS=null}endings();join()}
let still=0,lx=0,ly=0,slow=0,morn=0,joined=0;
const did=()=>{const s=st();if(s&&s.t)s.t.a++};
function morning(){const s=st();if(!s)return;const t=s.t;if(t&&t.d===G.day-1&&!t.a&&t.h>=9&&t.w<45){s.none.push(t.d);if(s.none.length>12)s.none.shift()}s.t={d:G.day,a:0,h:0,w:0};if(box())helpers();morn=1}
function tick(l,dt){const s=st();if(!s||!G.me)return;const m=G.me;if(s.t){s.t.h+=dt*HPD;const q=Math.hypot(m.x-lx,m.y-ly);if(q<1.5)s.t.w+=q;lx=m.x;ly=m.y;still=m.mv?0:still+dt;if((still>45||m.sit||m.pose==='sit')&&s.idle!==G.day)s.idle=G.day}
 if(after&&!UI.open){const n=after;after=0;if(!full(n)&&!UI.talking)visit(n)}
 if((slow-=dt)>0)return;slow=.3;if(l.deep||l.kind)return;if(!l._why||morn){morn=0;mind(l)}if(l.n>4)return;if(box()){walkers(l);radio(l)}
 // draw the next one ready before you get to it, one picture at a time
 if(!l.v3||box())for(const n of ofLand(l.n)){const a=s.at[n];if(!a||Math.hypot(a[0]-m.x,a[1]-m.y)>26)continue;const all=Atlas.all,g=l._whyG&&l._whyG[n]?l._whyG[n][0]:0;if(!all['wy_h'+n+g+'_'+l.n]){art(l,n);break}const i=campOf(n).find(q=>!all['wy_i'+q[0]+q[3]+g+'_'+l.n]);if(i){art(l,n,i[0],i[3]);break}}}
function join(){if(joined||typeof Game==='undefined')return;joined=1;const wrap=(o,k,f)=>{if(!o||typeof o[k]!=='function')return;const was=o[k];o[k]=function(...a){return f.call(this,was.bind(this),...a)}};
 wrap(Game,'useAt',(was,...a)=>{did();return was(...a)});wrap(Game,'do',(was,T)=>{const F=T&&T.it&&Homes.FN&&Homes.FN[T.it.t],q=T&&(T.t==='pod'||T.t==='home'||T.t==='homeout'||T.q==='seat'||F&&(F.act==='sit'||F.act==='sleep'));if(!q)did();if(T&&(T.t==='beast'||T.t==='pal')&&st())st().idle=G.day;return was(T)});
 wrap(Family,'talk',(was,p)=>talkOf(p,was(p)));wrap(Family,'choices',(was,p,show)=>choices(p,show,Family.btn('Goodbye',()=>Family.close()))||was(p,show));
 if(typeof Plant!=='undefined'&&Plant.shake)wrap(Plant,'shake',(was,...a)=>{did();return was(...a)})}
return{init,morning,tick,thing,do:T=>T.plain?0:T.lid?openLid(T):T.bed?breakBed(T):T.home?lookHome():visit(T.n),draw:(l,e)=>{if(!st())return;if(l.kind==='vault')drawBed(l);else PEN(l,e);drawUp(l)},
 box,broken,homeArt,bitArt,shelf,shelfSeen,card,canAsk,question,answer,quote,count,page,mark,log,_:{CAMP,ITEM,heapArt,itemArt,stoneArt,doorArt,boxArt,leafArt,darkArt,scraps,mind,ofLand,place,visit,hit,helpers,finish,lean_,radio,odd,core,flood,who,full,remark,dark,list,found,stepN}}})();
