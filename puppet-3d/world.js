'use strict';
// The land: a square grid, 80 by 80, true positions in tiles. x to the right, y toward the viewer
const World=(()=>{
let q=20261;const r=()=>{q=(q+0x6D2B79F5)>>>0;let t=q;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+(b-a)*r(),pick=a=>a[r()*a.length|0];
const W=80,H=80,path=[[40.5,81],[41,73],[40.2,68],[38.8,63.6],[37,59.8],[40,56.4],[42.8,53],[42,48],[39.4,43],[40.4,37],[43,31.5],[42.2,26.5],[42,21],[40.6,16.5],[42.6,12],[42,8.4]],side=[[42.6,51.5],[47,45.5],[54,43.4],[62,44.5]],side2=[[38.6,63.4],[31,65.6],[23,64.6],[17,62]],side3=[[30.4,57.4],[32.4,59.3],[37.4,60.4]];
const pond={x:50,y:49,a:4.8,b:3.3},home={x:31.6,y:56.8,door:-1.21},gate=[39.4,44.8],wallY=24,start=[39.9,65];
const things=[],flats=[],solids=[];const add=(k,x,y,o={})=>{const t={k,x,y,s:1,f:0,...o};things.push(t);return t},flat=(k,x,y,s=1,f=0,sy=1)=>flats.push({k,x,y,s,f,sy}),solid=(kind,x,y,a,b)=>solids.push({kind,x,y,a,b});// a,b: half width, half depth. walls and the house are boxes with round ends
const seg=(px,py,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(px-a[0]-dx*t,py-a[1]-dy*t)};
const dP=(P,x,y)=>{let d=99;for(let i=1;i<P.length;i++)d=Math.min(d,seg(x,y,P[i-1],P[i]));return d},dPath=(x,y)=>Math.min(dP(path,x,y),dP(side,x,y)+.12,dP(side2,x,y)+.12,dP(side3,x,y)+.2);
const inPond=(x,y,m=0)=>((x-pond.x)/(pond.a+m))**2+((y-pond.y)/(pond.b+m))**2<1,nearHome=(x,y,m)=>Math.abs(x-home.x)<4.6+m&&y>home.y-3.8-m&&y<home.y+1.6+m;
const beds=[{x:33.2,y:62.4,a:2.6,b:.55},{x:33.4,y:64.2,a:2.7,b:.55}],nearBed=(x,y,m)=>beds.some(b=>Math.abs(x-b.x)<b.a+m&&Math.abs(y-b.y)<b.b+m);
// a tree with its feet: roots and shade flat on the ground, the tree, leaves and blades before it
let nt=0;const tree=(k,x,y,s,f)=>{nt++;const dry=k==='bare',sm=k==='grey'||dry;add(k,x,y,{s,f,tree:1});solid('tree',x,y-.1*s,(dry?.66:sm?.88:1.08)*s,(dry?.34:.46)*s)};
const rock=(x,y,s,dry)=>{const k='rock'+(nt++&1);add(k,x,y,{s,f:nt>>1&1,rock:1});solid('rock',x,y-.12*s,.78*s,.3*s)};
let nw=0;const wall=(x,y,s,f)=>{const i=nw++&1;add('wall'+i,x,y,{s,f,wall:1});solid('wall',x,y-.55,4.75*s,.62)};
add('home',home.x,home.y,{home:1});solid('home',home.x,home.y-1.65,4.15,1.7);
for(const[k,x,y,s]of[['grey',23.4,59.6,1.05],['green',46.4,58.6,1.1],['grey',30.6,51,1.05],['grey',37.6,51.6,.95],['green',35.6,45.6,1.1],['grey',45.2,42.6,1.02],['grey',45.6,36.6,1.1],['green',36,34.8,1.05],['green',58.4,56.4,1],['bare',56.4,41.2,1.1],['green',22,69.4,1.05],['grey',52.6,68.6,1.05],['grey',30,74.4,1.05],['green',45.4,73.2,1.05],['bare',47.6,30.6,1],['bare',35.6,29,.9],['grey',16.6,54,1.05],['green',66.6,60.4,1.05],['grey',69,47,1]])tree(k,x,y,s,k==='green'&&x>40||k==='grey'&&x<40?1:0);
const clear=(x,y,m)=>solids.every(s=>Math.hypot(Math.max(0,Math.abs(s.x-x)-(s.kind==='wall'?s.a:0)),(s.y-y)*1.2)>m+(s.kind==='wall'?1:.6));
// the ravine: broken faces stand like the wings of a stage, left and right in turn, and the way winds between them
for(let i=0;i<10;i++){const x=-4+i*9.2;if(x>30&&x<54)continue;wall(x,wallY-(i%2)*.6,rr(.98,1.1),i%3===1?1:0)}wall(34.4,wallY,1.02,0);wall(49.8,wallY,1.02,1);
wall(33.4,19.2,1,1);wall(50.8,19.6,1,0);wall(32.2,14.6,1,0);wall(49,14.4,.95,1);wall(35,10,1,1);wall(51.4,9.4,1,0);wall(37,4.6,1.1,0);wall(46.6,4.8,1.1,1);wall(24,17,1.05,0);wall(60.6,16.6,1.05,1);wall(26,8,1.1,1);wall(61,7,1.1,0);
for(const[x,y,s]of[[38.3,17.4,.8],[45.6,16.8,.9],[37.7,12.2,.7],[45.3,11.6,.7],[46.7,22.2,.7],[37.4,21.8,.8]])rock(x,y,s,1);
for(let i=0,n=0;i<200&&n<9;i++){const x=rr(26,60),y=rr(25.5,30);if(dPath(x,y)<1.9||!clear(x,y,1.2))continue;rock(x,y,rr(.55,1.05),1);n++}
// the old stone ring in the east
const ring={x:62.4,y:45,a:2.7,b:2};for(let i=0;i<8;i++){const a=i/8*6.283+.35;if(Math.cos(a)<-.8)continue;rock(ring.x+Math.cos(a)*ring.a,ring.y+Math.sin(a)*ring.b,rr(.62,.85),0)}
for(const[x,y]of[[26.6,67.4],[47.6,64.4],[20,58.6],[55,61.4],[43.8,46.6]])rock(x,y,rr(.6,.9),0);
// the wood round the land
for(let i=0,n=0;i<4000&&n<92;i++){const x=rr(-10,90),y=rr(26.5,84),edge=x<13||x>70||y>77;if(!edge&&r()<.8)continue;if(dPath(x,y)<2.8||inPond(x,y,2.4)||nearBed(x,y,2)||nearHome(x,y,1.6)||Math.hypot(x-ring.x,y-ring.y)<5||!clear(x,y,edge?2.7:4.2)||Math.hypot(x-start[0],y-start[1])<4)continue;tree(y<32?pick(['bare','bare','grey']):pick(['green','grey','grey','grey','bare']),x,y,rr(.78,1.05),r()<.5?1:0);n++}
const free=(x,y,m=.4)=>dPath(x,y)>1.2&&!inPond(x,y,.5)&&!nearBed(x,y,m)&&!nearHome(x,y,.2)&&y>26&&clear(x,y,.7);
// dense growth is an island in the grass
const kinds=[['under1','under4','under3','fern'],['fern','under2','under1','toad'],['flowV','flowR','under4'],['toad','dry','under2'],['under3','under1','under3'],['flowR','under2','fern']];
for(let i=0,n=0;i<400&&n<46;i++){const cx=rr(4,76),cy=rr(28,78);if(!free(cx,cy,1))continue;n++;const K=pick(kinds),m=4+r()*6|0;for(let k=0;k<m;k++){const x=cx+rr(-1.7,1.7),y=cy+rr(-.95,.95);if(free(x,y))add(pick(K),x,y,{s:rr(.75,1.12),f:r()<.5?1:0,soft:1})}}
// at the foot of the trees and in the ravine
for(const s of solids.slice())if(s.kind==='tree'&&r()<.6)for(const e of[-1,1])if(r()<.6){const x=s.x+e*(s.a+rr(.1,.5)),y=s.y+rr(-.3,.35);if(dPath(x,y)>1&&!nearHome(x,y,0)&&!nearBed(x,y,.3))add(pick(['under1','fern','toad','under4','under2']),x,y,{s:rr(.65,.95),f:r()<.5?1:0,soft:1})}
for(const[k,x,y]of[['dry',39.3,22.4],['dry',44.9,18.8],['fern',38.2,15.8],['dry',38.9,10.8],['toad',45.2,13.2],['dry',44.6,21.6]])add(k,x,y,{s:rr(.8,1),soft:1});
for(const[k,x,y,s]of[['reed',45.6,50.6,1],['reed',54.4,51,1],['tuftB',53.6,52.2,1.2],['reed',46.6,46.7,.9],['fern',52.8,46,1],['toad',43.6,55.4,1],['fern',27.4,58.2,1],['flowR',35.9,58,.9],['flowV',36.4,57.6,.9],['flowR',28.2,58.6,.85]])add(k,x,y,{s,soft:1});
for(let i=0;i<22;i++){const a=i/22*6.283+rr(-.1,.1);add('stone'+(i%3),pond.x+Math.cos(a)*(pond.a+.16),pond.y+Math.sin(a)*(pond.b+.16),{s:rr(.6,1)})}
for(let i=0;i<70;i++){const x=rr(4,76),y=rr(8,78);if(free(x,y)||y<24&&x>38&&x<46)add('stone'+(i%3),x,y,{s:rr(.4,.9)})}
// dark leaves that only show when they sink past the lower edge
for(let i=0;i<0;i++){const x=rr(2,78),y=rr(32,84);if(dPath(x,y)<1.7||inPond(x,y,1)||nearHome(x,y,.6)||nearBed(x,y,.6))continue;add('leaf'+(1+i%2),x,y,{s:rr(.8,1.25),f:r()<.5?1:0,soft:1,dark:1})}
// ---- is a round foot of size m at x,y inside something hard
const box=(s,x,y,m)=>{const dx=Math.max(0,Math.abs(x-s.x)-s.a+s.b),dy=(y-s.y);return Math.hypot(dx,dy)-s.b-m},ell=(s,x,y,m)=>Math.hypot((x-s.x)/(s.a+m),(y-s.y)/(s.b+m))-1;
const inside=(s,x,y,m)=>(s.kind==='wall'||s.kind==='home'?box(s,x,y,m):ell(s,x,y,m))<0;
const bins=new Map();for(const s of solids)for(let i=Math.floor((s.x-s.a-1)/4);i<=Math.floor((s.x+s.a+1)/4);i++)for(let j=Math.floor((s.y-s.b-1)/4);j<=Math.floor((s.y+s.b+1)/4);j++){const k=i*1000+j;(bins.get(k)||bins.set(k,[]).get(k)).push(s)}
const hard=(x,y,m)=>{if(x<5||x>75||y>77||y<7.6)return true;for(const s of bins.get(Math.floor(x/4)*1000+Math.floor(y/4))||[])if(inside(s,x,y,m))return true;return y<23.6&&!(x>36.4+m&&x<48.4-m)};
// ---- grass: 1 meadow, 2 gold, 3 clover, 4 blue, 5 silver
const K=new Uint8Array(W*H),g=[];for(let i=0;i<1024;i++)g.push(r());const noise=(x,y)=>{const f=a=>a*a*(3-2*a),i=Math.floor(x),j=Math.floor(y),u=f(x-i),v=f(y-j),h=(a,b)=>g[(a*73+b*179)&1023];return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v};
const no=(x,y)=>dPath(x,y)<.95||inPond(x,y,.35)||nearBed(x,y,.25)||Math.abs(x-home.x)<4.2&&y>home.y-2&&y<home.y+1.5||y<26&&hard(x,y,.05);
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=i+.5,y=j+.5;if(no(x,y))continue;const n=noise(x/5.5,y/4.6),m=noise(x/7+40,y/6+9),c=noise(x/6+80,y/5+30);let k=n>.26?1:0;if(m>.77&&n>.3)k=2;if(c>.76&&n>.3)k=3;if(y<33&&n>.45)k=m>.4?2:0;if(y<25)k=0;K[j*W+i]=k}
const spot=(x,y,a,b,k)=>{for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(((i+.5-x)/a)**2+((j+.5-y)/b)**2<1+r()*.3&&!no(i+.5,j+.5))K[j*W+i]=k};spot(ring.x,ring.y,2,1.4,5);spot(42,10,3.4,1.5,4);spot(18,62,3,2,4);spot(44.4,68.4,2.4,1.5,3);spot(37,67.6,2,1.3,2);
// stepping stones on the ways
{let n=0;for(const[P,st]of[[path,1.02],[side3,.86],[side,1.1],[side2,1.1]])for(let i=1,c=0;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;c<L;c+=st){const t=c/L,x=a[0]+(b[0]-a[0])*t+rr(-.16,.16),y=a[1]+(b[1]-a[1])*t+rr(-.08,.08);if(noise(x/3,y/3)>.34||P===side3)flat('step'+(n++%3),x,y,rr(.85,1.15),n&1,.8)}c-=L}}
return{W,H,path,pond,home,beds,ring,things,flats,solids,gate,wallY,start,inPond,dPath,hard,inside,K,no,noise}})();
if(typeof module!=='undefined')module.exports=World;
