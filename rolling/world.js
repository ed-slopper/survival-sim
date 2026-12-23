'use strict';
// The land: a square grid, 60 by 60, true positions in tiles. x to the right, y toward the viewer (as in the present game)
const World=(()=>{
let q=20261;const r=()=>{q=(q+0x6D2B79F5)>>>0;let t=q;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+(b-a)*r(),pick=a=>a[r()*a.length|0];
const W=60,H=60,path=[[30.5,62],[31,55],[30.2,50],[28.6,45.5],[27,41.6],[30,39],[32.6,35],[32,30],[29.4,25],[30.4,19],[33,13.5],[32.2,8.5],[32,3]];
const pond={x:40,y:31,a:4.8,b:3.3},ship={x:25.2,y:39,s:128},gate=[29.6,34.4],wallY=6;
const plots=[];for(let j=0;j<3;j++)for(let i=0;i<4;i++)plots.push({x:20.4+i*1.35,y:44.2+j*1.5,s:-1,g:0,w:0});
const beds=[{x:37.5,y:43.2,a:3.6,b:.62},{x:38,y:45.1,a:3.8,b:.62},{x:38.2,y:47,a:3.6,b:.62}];
const things=[];const add=(k,x,y,o={})=>{const t={k,x,y,s:1,f:0,c:0,...o};things.push(t);return t};
// distance to the path
const seg=(px,py,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(px-a[0]-dx*t,py-a[1]-dy*t)};
const dPath=(x,y)=>{let d=99;for(let i=1;i<path.length;i++)d=Math.min(d,seg(x,y,path[i-1],path[i]));return d};
const inPond=(x,y,m=0)=>((x-pond.x)/(pond.a+m))**2+((y-pond.y)/(pond.b+m))**2<1;
const nearField=(x,y,m)=>x>19.4-m&&x<25.4+m&&y>43.2-m&&y<48+m,nearBed=(x,y,m)=>beds.some(b=>Math.abs(x-b.x)<b.a+m&&Math.abs(y-b.y)<b.b+m),nearShip=(x,y,m)=>Math.abs(x-ship.x)<2.3+m&&y>ship.y-1.6-m&&y<ship.y+.8+m;
add('ship',ship.x,ship.y,{});
const big=[['rust',17.6,41.2,1.1],['green',35,40.4,1.12],['grey',22.6,33.4,1.05],['rust',27.2,33.8,1],['green',26,27.4,1.15],['grey',34.4,25.4,1.05],['rust',34.6,18.6,1.15],['green',26.6,16.6,1.1],['green',47.2,37.4,1],['bare',45.6,26,1.1],['green',14,48.4,1.05],['rust',44.6,50.6,1.1],['rust',19,57,1.05],['green',35.6,53.8,1.1],['bare',37.4,12.6,1],['bare',26,11.2,.9]];
for(const[k,x,y,s]of big)add(k,x,y,{s,c:k==='bare'?.4:.74*s,f:k==='green'&&x>30||k==='rust'&&x<30?1:0});
const clear=(x,y,m)=>things.every(t=>Math.hypot(t.x-x,(t.y-y)*1.2)>m*(t.c>.4?1:.0)+(t.c?.4:0));
// the wood round the land, and trees strewn through it
for(let i=0,n=0;i<2600&&n<74;i++){const x=rr(-13,73),y=rr(8.5,64),edge=x<6||x>54||y>58;if(!edge&&r()<.72)continue;if(dPath(x,y)<2.6||inPond(x,y,2.2)||nearField(x,y,2.4)||nearBed(x,y,2)||nearShip(x,y,2.6)||!clear(x,y,edge?3.4:5))continue;if(!edge&&y>36&&y<52)continue;add(y<14?pick(['bare','bare','grey']):pick(['green','rust','grey','grey','bare']),x,y,{s:rr(.75,1.08),c:.6,f:r()<.5?1:0});n++}
// ravine wall at the far end
for(let i=0;i<13;i++){const x=-13+i*7.1+rr(-.3,.3);if(x>gate[0]-4.6&&x<gate[1]+4.6)continue;add('wall'+(i%2),x,wallY-.4-(i%2)*.5,{f:i%3==1?1:0,s:rr(.95,1.1)})}
add('wall0',gate[0]-5,wallY,{s:1.05});add('wall1',gate[1]+5,wallY,{s:1.05,f:1});for(const x of[24,32,40])add('wall0',x,1.2,{s:1.15,f:x===32?1:0});
for(let i=0;i<16;i++){const x=rr(18,48);if(dPath(x,8)<1.8)continue;add('rock'+(i%2),x,rr(6.9,11),{s:rr(.5,1.1),c:.55})}
const free=(x,y,m=.4)=>dPath(x,y)>1.15&&!inPond(x,y,.5)&&!nearField(x,y,m)&&!nearBed(x,y,m)&&!nearShip(x,y,.2)&&y>7;
// plants in drifts, as a garden painter sets them
const kinds=[['under1','under4','under3'],['fern','under2','under1'],['flowV','flowW','under4'],['shroom','dry','under2'],['curl','fern','dry'],['under3','under1','under3'],['lamp','under2','under1']];
for(let i=0;i<150;i++){const cx=rr(-8,68),cy=rr(9,62),K=pick(kinds),n=2+r()*4|0;for(let k=0;k<n;k++){const x=cx+rr(-1.5,1.5),y=cy+rr(-.8,.8);if(!free(x,y)||!clear(x,y,.9))continue;const kk=pick(K);add(kk,x,y,{s:rr(.75,1.15),f:r()<.5?1:0,c:0,soft:1})}}
// ship garden, near the pond
for(const[k,x,y,s]of[['lamp',21.6,41.6,1],['under1',22.6,38.4,1],['fern',28.4,38,1],['tuftB',28,39.4,1],['curl',30.6,37.4,1],['shroom',29.4,40.7,1],['fern',35.2,33.4,1],['reed',35.6,32.6,1],['reed',44.4,33,1],['tuftB',43.6,34.2,1.2],['reed',36.6,28.7,.9],['fern',42.8,28,1],['shroomR',33.7,37.2,1]])add(k,x,y,{s,soft:1});
beds.forEach((b,j)=>{for(let i=0;i<7;i++)add([['cab','cab'],['flowR','flowO'],['fern','under1']][j][i%2],b.x-b.a+.7+i*(b.a*2-1.4)/6,b.y+.12+rr(-.08,.08),{s:rr(.85,1.05),soft:1,f:j==2&&i%4==0?1:0})});
for(let i=0;i<22;i++){const a=i/22*6.283+rr(-.1,.1);add('stone'+(i%3),pond.x+Math.cos(a)*(pond.a+.12),pond.y+Math.sin(a)*(pond.b+.12),{s:rr(.6,1)})}
for(let i=0;i<60;i++){const x=rr(2,58),y=rr(8,58);if(free(x,y))add('stone'+(i%3),x,y,{s:rr(.4,.9)})}
// grass
for(let i=0;i<1900;i++){const x=rr(-13,73),y=rr(8,65);if(dPath(x,y)<.85||inPond(x,y,.3)||nearField(x,y,.1)||nearBed(x,y,.1)||nearShip(x,y,0))continue;if(y<11&&r()<.6)continue;add(r()<.12?'dry':'tuft'+(r()*4|0),x,y,{s:rr(.6,1.15),f:r()<.5?1:0,soft:1})}
// dark leaves that only show when they sink past the lower edge
for(let i=0;i<150;i++){const x=rr(-6,66),y=rr(14,64);if(dPath(x,y)<1.7||inPond(x,y,1)||nearField(x,y,.6)||nearBed(x,y,.6))continue;add('leaf'+(1+i%2),x,y,{s:rr(.8,1.25),f:r()<.5?1:0,soft:1,dark:1})}
return{W,H,path,pond,ship,plots,beds,things,gate,wallY,inPond,dPath}})();
if(typeof module!=='undefined')module.exports=World;
