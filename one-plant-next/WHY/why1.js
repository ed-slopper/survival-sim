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
