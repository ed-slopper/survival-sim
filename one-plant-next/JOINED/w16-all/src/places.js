'use strict';
// ---------- the insides of buried places: which rooms, how they hang together, what opens from inside, what goes home.
// The rules behind it are in DESIGN.md, the plans in plan.md. Ruins builds the rooms and keeps the puzzles; this file only widens its plans
// In the save: v.pl (1 = made this way; older places keep their old plan), v.push {key:1} ways cleared from inside, v.well, v.haul, v.back; land.ex.pl [x,y] water that rose and has not been seen yet
const Places=(()=>{
const T=()=>G.time,me=()=>G.me,is=s=>!!(s&&s.v&&s.v.pl&&PLAN[s.v.th]),A=()=>Vaults.A,spr=(n,v)=>Vaults.art(n,v||0),fl=Math.floor;
const save=()=>{if(!Game.manual)setTimeout(()=>Game.save(),60)};
const{C}=Vaults.kit;
const D={};// what stands where; the look lives in places-draw.js
// ---------- plans. Each takes the old plan, not yet mirrored, and gives the whole building
const PLAN={
 cinema(P){const at=c=>P.rooms.find(q=>q.c===c);
  P.rooms.push(
   {c:'U',x:84,y:6,w:22,h:10,fl:'boards',f:[M.wood,M.iron,M.wood],wl:'blocks',w_:[M.stone2,M.iron,M.stone],pre:D.under},
   {c:'W',x:98,y:26,w:7,h:32,fl:'boards',f:[M.wood,M.wood,M.iron],wl:'panel',w_:[M.wood,M.stone2,M.iron],pre:D.service},
   {c:'T',x:7,y:40,w:18,h:18,wh:84,fl:'pave',f:[M.stone2,M.stone,M.stone2],wl:'plaster',w_:[M.stone2,M.iron,M.brass],mu:.7,pre:D.stairs},
   {c:'R',x:4,y:7,w:22,h:15,fl:'boards',f:[M.wood,M.iron,M.wood],wl:'blocks',w_:[M.wood,M.iron,M.stone],pre:D.roof});
  Object.assign(at('S'),{pl:{cut:(u,v)=>Math.min(u,1-u)<.12*(v*2.6-1.6),t:[[0,.78,8,17],[1,.2,5,6],[1,.88,5,9],[2,.62,7,4]],hue:0}});
  Object.assign(at('L'),{pl:{cut:(u,v)=>u>.93&&v<.45,t:[[2,.27,7,6],[1,.9,5,9],[3,.62,3,3],[0,.95,3,5]],led:[6,.36,.72,.5],hue:3}});
  Object.assign(at('O'),{pl:{cut:(u,v)=>u+v*.8<.2||1-u+v*.8<.2,t:[[0,.95,4,5],[1,.6,4,3]],still:[.56,.5,.36,.24],hue:1}});
  Object.assign(at('G'),{pl:{cut:(u,v)=>u<.1&&v<.4||u>.84&&v>.6,t:[[2,.4,5,4],[0,.7,3,6],[1,.2,3,5]],hue:0}});
  Object.assign(at('P'),{pl:{cut:(u,v)=>u<.2&&v<.35,t:[[0,.9,2.5,3]],k:.5,hue:3}});
  Object.assign(at('F'),{pl:{cut:()=>0,t:[[2,.2,6,8],[2,.8,7,6],[1,.4,3,4]],hue:4}});
  const pl={U:{cut:(u,v)=>u>.68&&v>.55||u<.12&&v<.3,t:[[0,.8,3,4],[2,.45,4,2]],hue:2},W:{cut:()=>0,t:[[0,.13,2,2],[1,.3,2.4,2],[0,.5,2.6,2],[1,.7,2.4,2],[0,.88,2,2]],k:.35,hue:3},T:{cut:(u,v)=>u+v<.24||1-u+v<.3||u+1-v<.22,t:[[1,.55,3,4],[2,.8,3,3],[3,.86,3,3]],led:[9,.0,.5,.3],hue:4},R:{cut:(u,v)=>v<.62-Math.min(u,1-u)*2.1,t:[[0,.9,3,4],[2,.8,4,3]],k:.7,hue:1}};for(const c in pl){at(c).pl=pl[c];at(c).dress=()=>{}}
  const b=at('P').dress;at('S').dress=D.seats;at('G').pre=D.stage;at('P').dress=(B,R)=>{b(B,R);D.pegs(B,R);const k=B.s.ob.find(q=>q.t==='p_pegs');if(k)B.s.ob=B.s.ob.filter(q=>q.t!=='cans'||q.rm!==R.id||Math.abs(q.x-k.x)>2)};const l=at('L').dress;at('L').dress=(B,R)=>{D.lamp(B,R);l(B,R);D.vessel(B,R,'jar')};P.j.push(['G','U'],['U','W'],['O','W',undefined,'service'],['S','T'],['P','T',undefined,'stairs'],['T','R'],['G','R',undefined,'fly']);
  P.lk.push(['T','root','T>R']);P.mud=[['S','T']];P.steps=[['G','U'],['T','R'],['P','T'],['R','G']];return P},
 baths(P){const at=c=>P.rooms.find(q=>q.c===c),S=at('S'),y2=at('A').y,y3=at('M').y;
  P.W=S.x+S.w+24;P.drop=S.h-6;at('G').pre=D.furnace;const o=at('O');o.x=S.x+S.w+4;o.dress=D.camp;
  P.rooms.push({c:'C',x:S.x+S.w+7,y:y2,w:14,h:y3+12-y2,fl:'slab',wl:'blocks',w_:[M.stone2,M.stone,M.iron],mu:.7,pre:D.cistern});
  P.j.push(['A','B',undefined,'hot'],['G','C'],['O','C',undefined,'cistern']);P.steps=[['G','C'],['O','C']];for(const q of P.lk)if(q[1]==='bells')q[1]='gutter';
  const pl={S:{cut:(u,v)=>Math.min(u,1-u)+v*.5<.1,t:[[0,.12,5,6],[1,.62,5,6],[2,.12,6,4],[2,.9,6,3]],k:.8,hue:0},A:{cut:(u,v)=>u+v*.8<.24||1-u+v*.8<.24,t:[[1,.9,3,5],[2,.3,4,2]],hue:4},M:{cut:(u,v)=>u<.18&&v<.4,t:[[2,.75,5,3],[0,.9,3,4]],k:.7,hue:2},B:{cut:(u,v)=>u+1-v<.2||1-u+1-v<.2,t:[[3,.06,2,3]],k:.45,hue:3},G:{cut:(u,v)=>u>.8&&v<.3||u<.14&&v>.7,t:[[1,.85,3,4],[2,.4,3,2]],k:.7,hue:3},O:{cut:(u,v)=>u+v<.26||1-u+1-v<.3,t:[[0,.9,2.4,2.5]],k:.5,hue:3},C:{cut:(u,v)=>u+v*2<.3||1-u+v*2<.3,t:[[0,.45,4,4],[1,.7,4,5],[0,.95,3,3]],k:.8,hue:1}};for(const c in pl)at(c).pl=pl[c];for(const c of'GC')at(c).dress=()=>{};return P},
 // everything hangs from the roof, out of reach of the water that came every spring. One lets it down
 market(P){const at=c=>P.rooms.find(q=>q.c===c),S=at('S'),y2=at('A').y,x=S.x+S.w+4;P.W=x+24;P.drop=S.h-6;S.pre=D.hall;S.dress=()=>{};
  Object.assign(at('O'),{x,y:24,w:14,h:11,pre:D.stall});P.rooms.push({c:'L',x,y:7,w:19,h:11,fl:'boards',f:[M.wood,M.wood,M.iron],wl:'blocks',w_:[M.stone2,M.wood,M.iron],pre:D.loft},{c:'K',x:x+3,y:43,w:17,h:26,wh:56,fl:'slab',wl:'blocks',w_:[M.stone2,C.silver,M.iron],pre:D.cold});at('A').pre=D.scale;
  P.j.push(['O','L'],['S','L',undefined,'winch'],['O','K'],['G','K',undefined,'cold']);P.lk.push(['L','winch','O>K']);P.steps=[['O','L'],['O','K']];
  const pl={S:{cut:(u,v)=>Math.min(u,1-u)+v<.16||Math.min(u,1-u)+1-v<.14,t:[[1,.75,6,9],[2,.15,8,7],[0,.3,4,4]],hue:4,big:['p_slab','p_lath','p_awn']},O:{cut:(u,v)=>u>.75&&v<.25,t:[[2,.8,4,3]],k:.4,hue:3},L:{cut:(u,v)=>v<.5-Math.min(u,1-u)*2,t:[[1,.8,3,4],[2,.35,4,2]],k:.5,hue:3},K:{cut:(u,v)=>u+v<.2||1-u+1-v<.24,t:[[1,.35,5,4],[0,.75,4,4]],k:.6,hue:1},A:{cut:(u,v)=>u<.16&&v>.55,t:[[2,.7,5,3],[1,.2,2,3]],k:.7,hue:3},M:{cut:(u,v)=>u>.85&&v>.5,t:[[0,.85,4,5],[2,.4,3,2]],k:.7,hue:3},B:{cut:(u,v)=>u+v<.25,t:[[1,.8,4,4]],k:.7,hue:4},G:{cut:(u,v)=>1-u+1-v<.3,t:[[0,.9,3,3]],k:.5,hue:2}};for(const c in pl)at(c).pl=pl[c];for(const c of'OLK')at(c).dress=()=>{};return P},
 // one walks under the water before one walks in it, and the deep end is the way on
 pool(P){const at=c=>P.rooms.find(q=>q.c===c),S=at('S'),x=S.x+S.w+5,o=S.pre,q=S.dress;P.W=x+34;P.drop=S.h-4;S.pre=(B,R)=>{B.pool(R.cx-14,R.y+8,28,9,1)};S.dress=(B,R)=>{const n=B.s.ob.length;q(B,R);B.s.ob=B.s.ob.filter((q,i)=>{if(i<n||!/^(chairL|ring|lockers|bench)$/.test(q.t)||hash2(q.x*3,q.y*7)>.6)return true;for(const i of q.solid||[])B.s.solid[i]=0;return false});B.re()};
  Object.assign(at('O'),{x:x+2,y:7,w:16,h:10,pre:D.lost,dress:()=>{}});P.rooms.push({c:'D',x,y:28,w:30,h:24,wh:92,fl:'tile',wl:'tiles',pre:D.deep,dress:()=>{}},{c:'U',x:x+1,y:62,w:28,h:9,wh:64,fl:'slab',f:[M.stone2,C.silver,M.iron],wl:'blocks',w_:[M.stone2,C.navy,M.iron],pre:D.below,dress:()=>{}});at('G').pre=D.boiler;at('G').dress=()=>{};P.H=Math.max(P.H,75);
  P.j=P.j.filter(j=>j[1]!=='O');P.j.push(['S','O'],['O','D'],['G','U'],['U','D'],['S','D',undefined,'deck']);P.lk.push(['O','root','O>D']);P.steps=[['O','D'],['U','D']];
  const pl={S:{cut:(u,v)=>u<.12&&v<.3||1-u<.1&&v>.75,t:[[0,.72,6,8],[2,.75,8,4],[1,.2,3,4]],k:.9,hue:1},O:{cut:(u,v)=>u<.2&&v<.35,t:[[2,.85,4,3],[0,.9,2,3]],k:.5,hue:3},D:{cut:(u,v)=>Math.min(u,1-u)+v*.7<.14,t:[[0,.85,4,5],[1,.3,3,3],[2,.55,4,2]],k:.6,hue:2},U:{cut:(u,v)=>u>.9&&v<.4,t:[[2,.2,4,3],[1,.9,3,4]],k:.35,hue:2},A:{cut:(u,v)=>u+1-v<.24,t:[[1,.15,3,4],[2,.6,4,2]],k:.7,hue:3},M:{cut:(u,v)=>u<.16&&v<.45,t:[[2,.8,5,4]],k:.7,hue:2},B:{cut:(u,v)=>1-u+1-v<.26,t:[[0,.8,3,4],[3,.1,2,3]],k:.7,hue:4},G:{cut:(u,v)=>u<.12&&v>.6,t:[[1,.9,3,3]],k:.5,hue:3}};for(const c in pl)at(c).pl=pl[c];return P}};
function plan(v,r,flip,K,old){const P=PLAN[v.th](old(v,r,false,{...K,flipPlan:p=>p}));if(flip&&P.sat!==undefined)P.sat=P.W-1-P.sat;return K.flipPlan(P,flip)}
// ---------- the outline of a room. Real walls are cut at an angle (pl.cut), then mud and fallen ceiling lie along the edges (pl.t: side 0 left 1 right 2 front 3 back, where, how wide, how deep). Doors, the rope and one way two tiles wide stay clear
// s.bk 1 = mud lies there; s.led 1 = the edge of a higher floor; s.wild 1 = water that nobody let in
// from the first door of a room, two tiles wide, without leaving the room: null if some door cannot be reached
function inside(s,R,to=[]){const W=s.W,at=new Uint8Array(s.N),pv=new Int32Array(s.N).fill(-1),f=(x,y)=>{if(x<R.x||y<R.y||x+1>=R.x+R.w||y+1>=R.y+R.h)return 0;for(const i of[y*W+x,y*W+x+1,y*W+W+x,y*W+W+x+1])if(s.solid[i]&&!s.hold[i]||s.can[i]||s.water[i])return 0;return 1},T_=R.mouth.map(m=>[fl(m[0]),fl(m[1]),2]).concat(R===s.by.S?[[fl(s.stair[0]),fl(s.stair[1]),2]]:[],to);
 const by=(x,y,n,g)=>{let b=-1,bd=99;for(let c=-n;c<=1;c++)for(let a=-n;a<=1;a++){const X=x+a,Y=y+c,d=Math.abs(a+.5)+Math.abs(c+.5);if(s.in(X,Y)&&f(X,Y)&&(!g||at[Y*W+X])&&d<bd){bd=d;b=Y*W+X}}return b};if(!T_.length)return{at,ends:[],pv};
 const q=[by(...T_[0],0)];if(q[0]<0)return null;at[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(!at[j]&&f(j%W,j/W|0)){at[j]=1;pv[j]=q[h];q.push(j)}}const ends=T_.map(t=>by(...t,1));return ends.some(e=>e<0)?null:{at,pv,ends}}
// what lies across the way from door to door is taken away again, two tiles wide, where that costs least
function clear(s,R){const W=s.W,b=i=>s.solid[i]&&!s.hold[i]||s.water[i],T_=R.mouth.map(m=>[clamp(fl(m[0]),R.x,R.x+R.w-2),clamp(fl(m[1]),R.y,R.y+R.h-2)]);if(R===s.by.S)T_.push([fl(s.stair[0]),fl(s.stair[1])]);if(T_.length<2)return;const D=new Map(),P=new Map(),Q=[],k=(x,y)=>y*W+x,c=(x,y)=>1+[k(x,y),k(x+1,y),k(x,y+1),k(x+1,y+1)].reduce((n,i)=>n+(s.can[i]?14:s.bk[i]||s.led[i]||s.wild[i]?5:b(i)?1e6:0),0);D.set(k(...T_[0]),0);Q.push(k(...T_[0]));
 for(let h=0;h<Q.length&&h<90000;h++){const i=Q[h],x=i%W,y=i/W|0;for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+e;if(X<R.x||Y<R.y||X>R.x+R.w-2||Y>R.y+R.h-2)continue;const j=k(X,Y),v=D.get(i)+c(X,Y);if(!D.has(j)||v<D.get(j)-.01){D.set(j,v);P.set(j,i);Q.push(j)}}}
 for(const t of T_)for(let i=k(...t);i!==undefined;i=P.get(i))for(const j of[i,i+1,i+W,i+W+1])if(s.can[j]||s.bk[j]||s.led[j]||s.wild[j]){s.solid[j]=s.can[j]=s.water[j]=s.bk[j]=s.led[j]=s.wild[j]=0}}
// a hollow nobody can get into is filled
const fill=s=>{for(let i=0;i<s.N;i++)if(!s.solid[i]&&!s.can[i]&&!s.water[i]&&!s.see[i]){s.solid[i]=1;s.bk[i]=1}};
// once the things one needs stand: the shortest ways to them stay free of furniture
function lanes(s){if(!s.bk)return true;for(const R of s.rooms){const n=inside(s,R,s.ob.filter(q=>q.rm===R.id&&q.job&&!q.wl&&!/seat|post|puff/.test(q.job)).map(q=>[fl(q.x),fl(q.y-.5),2+((q.w||1)>>1)]));if(!n)return false;for(let e of n.ends)for(;e>=0;e=n.pv[e])for(const j of[e,e+1,e+s.W,e+s.W+1])s.kp[j]=1}return true}
// a chest that ended up walled in was never there
function prune(s){if(!s.bk)return;for(const q of s.ob.slice())if(q.job==='chest'&&q.id!=='side'&&!inside(s,s.rooms[q.rm],[[fl(q.x),fl(q.y-.5),2+((q.w||1)>>1)]])&&inside(s,s.rooms[q.rm])){for(const i of q.solid||[])s.solid[i]=0;s.ob.splice(s.ob.indexOf(q),1)}}
function eat(s,v,seed){if(!has(v)||!s.plan2)return;const W=s.W,r=new Rng(seed+911),kp=s.kp;s.bk=new Uint8Array(s.N);s.hold=new Uint8Array(s.N);for(const q of s.ob)if(q.gone)for(const i of q.solid||[])s.hold[i]=1;s.led=new Uint8Array(s.N);s.wild=new Uint8Array(s.N);const near=(x,y,n)=>{for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++)if(s.in(x+a,y+b)&&kp[s.I(x+a,y+b)])return 1;return 0};
 const ok=R=>!!inside(s,R);
 const dp=s.deep_,spare=(R,x,y)=>dp&&R.c==='D'&&x>=dp[0]-1&&x<=dp[0]+dp[2]&&y>=dp[1]-1&&y<=dp[1]+dp[3]+1||s.v.cap&&R===s.by.G&&Math.abs(x-R.cx)<7&&y<=R.y+7||R===s.by.G&&Math.abs(x-R.cx)<4&&y>=R.y+1&&y<=R.y+6||R===s.by.O&&Math.abs(x-R.cx)<3&&y>=R.y+1&&y<=R.y+4||R.c==='P'&&Math.abs(x-R.cx)<3&&y>=R.y+1&&y<=R.y+4;
 for(const R of s.rooms){const q=R.pl;if(!q)continue;const sd=r.next()*900,old=[];
  for(let k=1;k>.05;k-=.2){for(const[i,a,b,c,d]of old.splice(0)){s.solid[i]=a;s.can[i]=b;s.bk[i]=0;s.water[i]=c;s.led[i]=0;s.wild[i]=0;s.cls[i]=d}
   const set=(i,f)=>{old.push([i,s.solid[i],s.can[i],s.water[i],s.cls[i]]);f(i)};
   for(let y=0;y<R.h;y++)for(let x=0;x<R.w;x++){const X=R.x+x,Y=R.y+y,i=s.I(X,Y);let u=(x+.5)/R.w;const v_=(y+.5)/R.h;if(R.fl_)u=1-u;if(s.solid[i]||s.water[i]||near(X,Y,1)||spare(R,X,Y))continue;if(q.cut(u,v_)&&k>.3&&!near(X,Y,2)){set(i,i=>{s.solid[i]=1;s.can[i]=1});continue}
    const e=[R.fl_?R.w-1-x:x,R.fl_?x:R.w-1-x,R.h-1-y,y],w=(q.k||1);let mud=0;for(let a=0;a<4&&!mud;a++){const p=a<2?y:R.fl_?R.w-1-x:x,L=a<2?R.h:R.w;let d=a===3?0:(vnoise(p/4.2+sd+a*40,a+.5)*3.4-.7)*w;for(const t of q.t)if(t[0]===a){const z=(p-t[1]*L)/t[2];d+=t[3]*Math.exp(-z*z)*(.8+vnoise(p/2.3+sd,a+7)*.4)}if(e[a]<d*k-.2)mud=1}
    if(mud&&!near(X,Y,1))set(i,i=>{s.solid[i]=1;s.bk[i]=1})}
   if(q.still)for(let y=0;y<R.h;y++)for(let x=0;x<R.w;x++){const i=s.I(R.x+x,R.y+y),u=(R.fl_?1-(x+.5)/R.w:(x+.5)/R.w),a=(u-q.still[0])/q.still[2],b=((y+.5)/R.h-q.still[1])/q.still[3];if(!s.solid[i]&&a*a+b*b+(vnoise(x/3+sd,y/2.4)-.5)*.7<k*.95&&!near(R.x+x,R.y+y,1))set(i,i=>{s.water[i]=1;s.wild[i]=1})}
   if(q.led&&k>.3){const[y,a,b,st]=q.led,m=x=>R.fl_?R.w-1-x:x,Y=R.y+y;let run=0;for(let x=Math.round(a*R.w);x<b*R.w;x++){const X=R.x+m(x),i=s.I(X,Y),stp=Math.abs(x-st*R.w)<2.1;if(s.solid[i]||near(X,Y,0))continue;if(stp)set(i,i=>{s.cls[i]=2});else set(i,i=>{s.solid[i]=1;s.led[i]=1});run++}}
   if(ok(R)||(clear(s,R),ok(R)))break}
  // what nobody could get to is mud
  const see=inside(s,R);if(see)for(let y=R.y;y<R.y+R.h;y++)for(let x=R.x;x<R.x+R.w;x++){const i=s.I(x,y);if(!s.solid[i]&&!s.water[i]&&!kp[i]&&!see.at[i]&&!see.at[i-1]&&!see.at[i-W]&&!see.at[i-W-1]&&!s.cls[i]){s.solid[i]=1;s.bk[i]=1}}}}
const has=v=>!!(v.pl&&PLAN[v.th]);
// ---------- when a place is made
function after(s,B){if(!is(s))return;const v=s.v;v.push=v.push||{};const by=s.by;
 for(const[a,b]of s.plan2.steps||[]){const d=s.doors.find(d=>d.A===by[a]&&d.Z===by[b]||d.A===by[b]&&d.Z===by[a]);if(d)way(s,d,i=>{s.cls[i]=2})}
 for(const d of s.doors)if(d.push){d.n=v.push[d.push]?3:0}
 if(s.bk)tidy(s);
 s.pockets=s.ob.filter(q=>q.pocket).map(q=>({id:q.pocket,x:q.x,y:q.y,room:s.rooms[q.rm].c}));
 for(const q of s.ob){if(q.job==='well'&&v.well)q.v=1;if(q.job==='lid'&&v.back)q.v=1;if(q.job==='winch'&&v.let)q.n=5;if(q.job==='drain'&&v.drain){q.v=1;q.n=4}if(q.job==='net'&&v.haul)q.cut=1;if(q.job==='lum'&&v.haul)q.v=1}
 if(v.th==='market'){s.fall=v.let?-1:0;for(const q of s.ob)if(q.t==='p_load'){q.silt=0;q.sol=q.solid;if(!v.let){for(const i of q.solid)s.solid[i]=0;q.solid=[]}}}
 if(v.th==='pool'&&s.deep_){const p=s.deep_;s.prim=new Uint8Array(s.N);for(let y=0;y<p[3];y++)for(let x=0;x<p[2];x++){const i=s.I(p[0]+x,p[1]+y),e=x===0||y<3||x===p[2]-1||y===p[3]-1,st=x>=p[2]-5&&x<=p[2]-3;if(e&&!(st&&y===p[3]-1))s.prim[i]=1;s.dry=s.dry||new Uint8Array(s.N);s.dry[i]=1;if(v.drain)s.water[i]=0}s.wet_=true;s.sink=v.drain?-1:0;const D_=by.D.id;s.ob.push({t:'p_dip',v:0,x:p[0]+p[2]-3.5,y:p[1]+p[3]+.1,w:3,h:1,flat:1,rm:D_,keep:1},{t:'p_lum',v:0,x:p[0]+p[2]*.45,y:p[1]+7,w:3,h:1,solid:[],rm:D_,job:'lum',v:v.haul?1:0,opt:1,keep:1,deep:1},{t:'p_grate',v:v.back?1:0,n:0,x:p[0]+4,y:p[1]+3.05,w:3,h:1,solid:[],rm:D_,job:'lid',opt:1,keep:1,deep:1})}
 for(const q of s.ob)if(q.job==='vessel'&&(typeof Works==='undefined'||!Works.give||Works.had&&Works.had(q.k))){for(const i of q.solid||[])s.solid[i]=0;q.solid=[];q.gone=1}
 {const h=v.th==='cinema'&&s.ob.find(q=>q.t==='r4_h11');if(h)s.ob.push({t:'p_cloth',v:0,x:h.x-1.02,y:h.y+.04,w:1,h:1,solid:[],rm:h.rm})}
 if(v.th==='baths'){s.dry=new Uint8Array(s.N);for(let i=0;i<s.N;i++)if(s.water[i]&&!s.wild[i])s.dry[i]=1;const p=s.pools&&s.pools[0];s.wet_=!!v.pow;if(!v.pow)for(let i=0;i<s.N;i++)if(s.dry[i])s.water[i]=0;
  if(p&&!v.haul){const q={t:'p_tub',v:0,x:p[0]+p[2]/2,y:p[1]+p[3]-2,w:4,h:1,rm:by.S.id,job:'haul',opt:1,keep:1,solid:[]};q.x0=q.x;q.y0=q.y;q.y1=p[1]+p[3]-.35;if(v.pow)q.y=q.y1;s.tub=q;s.ob.push(q)}}}
// after everything stands: ledges stop feet but not light, things on walls go where the wall now is, one light of its own for each room, half drowned rows
function tidy(s){const v=s.v,r=new Rng(v.seed+4242),W=s.W,I=(x,y)=>s.I(x,y);for(let i=0;i<s.N;i++)if(s.led[i])s.solid[i]=0;
 const wallY=(R,x)=>{for(let y=R.y;y<R.y+R.h;y++)if(!s.can[I(x,y)])return y;return R.y};
 s.ob=s.ob.filter(q=>{const R=s.rooms[q.rm];if(!R||!R.pl)return true;if(/^(r4_wet|seatsf|r_plank)$/.test(q.t))return false;if(q.t==='chand'&&(s.lamp_=s.lamp_||s.ob.find(o=>o.t==='p_lamp'))&&(Math.abs(q.x-s.lamp_.x)<9||r.chance(.3)))return false;if(q.t==='crate'&&R.c==='G'){for(const i of q.solid||[])s.solid[i]=0;return false}if(q.t==='r_shroom'||q.t==='fern')return r.chance(.4);if(q.t==='r4_glow')return false;if(!q.wl||q.y!==R.y||q.t==='bigscreen')return true;
  const w=A()[q.t]?A()[q.t][0]/TS/2-.3:0,y=wallY(R,q.x),flat=wallY(R,q.x-w)===y&&wallY(R,q.x+w)===y,own=q.lore||q.job||q.pocket;if(!own&&(!flat||s.bk[I(q.x,y)]&&s.bk[I(q.x,y+1)]&&(q.up||0)<34))return false;q.y=y;return true});
 s.li=s.li.filter(l=>!(l.day&&l.h===12));for(const R of s.rooms){if(!R.pl)continue;R.sway=(R.sway||[]).filter((q,i)=>i%2===0&&!s.can[I(q.x,q.y)]&&!s.bk[I(q.x,q.y)]);
  // what glows grows in one spot, at the edge of the mud, the same colour in the whole room
  const c=R.pl.hue,o=[];for(let y=R.y+1;y<R.y+R.h-1;y++)for(let x=R.x+1;x<R.x+R.w-1;x++){const i=I(x,y);if(s.bk[i]&&(!s.solid[i+1]||!s.solid[i-1]||!s.solid[i+W])&&!R.mouth.some(m=>Math.hypot(m[0]-x,m[1]-y)<4))o.push([x,y])}
  if(o.length){const n=R.w*R.h>400?2:1;for(let k=0;k<n;k++){const p=r.pick(o);R.own=R.own||[];R.own.push([p[0]+.5,p[1]+.6,c]);for(let j=0;j<5;j++)s.ob.push({t:'p_glow',v:c+5*r.int(3),x:p[0]+.5+(j?r.range(-1.3,1.3):0),y:p[1]+.7+(j?r.range(-.7,.7):0),w:1,h:1,rm:R.id,rn:1})}}
  // bigger things in the mud: one or two, never many
  const deep=o.length?[]:o;for(let y=R.y+1;y<R.y+R.h-1;y++)for(let x=R.x+2;x<R.x+R.w-2;x++)if([-1,0,1].every(a=>s.bk[I(x+a,y)])&&s.bk[I(x,y-1)])deep.push([x,y]);const L=R.pl.big||['p_slab','p_lath','p_stone'];for(let k=0,g=[];k<(R.w*R.h>400?4:R.w*R.h>150?2:1)&&deep.length;k++){const p=r.pick(deep);if(g.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<6))continue;g.push(p);s.ob.push({t:L[r.int(L.length)],v:r.int(4),x:p[0]+.5,y:p[1]+1,w:1,h:1,solid:[],rm:R.id,rn:1})}}
 // the lamps of a room take on its colour. Rows stand in the water of the small hall
 const HU=[[.62,1,.8],[.55,.75,1],[.45,.95,.95],[1,.74,.44],[.84,.9,1]];for(const l of s.li){const R=s.rooms[l.rm];if(!R||!R.pl||l.film||!l.c)continue;const k=R===s.by.S?.18:R.pl.hue===3?.3:.55,h=HU[R.pl.hue];l.c=l.c.map((c,i)=>lerp(c,h[i],k))}
 if(v.th==='cinema'){const R=s.by.O;for(let y=R.y+7,k=0;y<R.y+R.h-3;y+=2,k++)for(let x=R.x+4+(k%2)*2;x<R.x+R.w-4;x+=6)if([-1,0,1].every(a=>s.wild[I(x+a,y)])&&r.chance(.75))s.ob.push({t:'p_drown',v:r.int(4),x:x+.5+r.range(-.6,.6),y:y+.8,w:1,h:1,solid:[],rm:R.id,rn:1})}
 // rows that went under
 if(s.big){const R=s.big;for(let y=R.y+7,k=0;y<R.y+R.h-1;y+=3,k++)for(const o of[4,9,14,27,32,37]){const x=R.x+o+2,i=I(x,y);if(!s.bk[i]||!s.bk[i-1]&&!s.bk[i+1]||r.chance(.25))continue;const near=[-2,-1,1,2].some(a=>!s.bk[I(x+a,y)])||!s.bk[i+W]||!s.bk[i-W];s.ob.push({t:'r4_seats',v:r.int(6),x:x+.5+r.range(-.5,.5),y:y+1+r.range(-.3,.3),w:1,h:1,solid:[],rm:R.id,rn:1,silt:near?2:3,alt:'t'+r.pick(['-4','-2','3','5'])})}}
 for(const q of s.ob)if(q.t==='r4_seats'&&q.rm===(s.big||{}).id&&!q.rn&&r.chance(.45)&&s.ob.every(p=>p.t!=='r4_h11'||Math.abs(p.y-q.y)>1.5))q.alt='t'+r.pick(['-3','-1','2','3'])}
// the tiles of a passage: everything open between two rooms, in the lane of the door
function way(s,d,f){const a=d.A.y<d.Z.y?d.A:d.Z,b=a===d.A?d.Z:d.A;if(d.v){const x=fl(d.x)-1;for(let y=a.y+a.h;y<b.y;y++)for(let k=0;k<3;k++)f(s.I(x+k,y))}else{const l=d.A.x<d.Z.x?d.A:d.Z,r=l===d.A?d.Z:d.A;for(let x=l.x+l.w;x<r.x;x++)for(let k=0;k<2;k++)f(s.I(x,d.y-2+k))}}
// ---------- a way that something leans on. From behind three pushes clear it for good. From the front it only knocks
const behind=(s,d)=>{const m=me(),o=d.from===d.A?d.Z:d.A;return d.v?(d.from.y<o.y)===(m.y<d.y-.6):(d.from.x<o.x)===(m.x<d.x)};
function push(s,d){const m=me();if(m.sw>.05)return;m.sw=.3;m.swT=T();if(!behind(s,d)){d.knock=T();Juice.sound('no');Juice.sound('creak');Juice.dust(d.x,d.y-1.6,7,'#b8a890');return}
 d.n=(d.n||0)+1;d.at_=T();Juice.sound('creak');Juice.shake(.5+d.n*.4);Juice.dust(d.x,d.y-.4,8,'#b8a890');if(d.n<3)return;
 s.v.push[d.push]=1;d.open=1;d.at=T()+.1;d.told=0;d.a=0;for(const i of d.tiles)s.solid[i]=0;save()}
// ---------- the old bath master's gutters: one spring, three swivel spouts, four ends. Water runs where they point. One end is a stone bucket on the chain of the door
function puzzles(PZ,K){const{B,s,res}=K;PZ.winch=winch(K);PZ.gutter=(R,d)=>{const f=(t,x,y,o,w=1)=>{for(const[a,b]of[[0,0],[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[0,2]]){const q=B.put(t,0,x+a,y+b,w,1,{keep:1,...o});if(q){res(q.x-1|0,q.y|0,3,1);return q}}return null};
  const a=f('p_spout',R.cx,R.y+3,{job:'spout',n:0}),b=f('p_spout',R.cx-5,R.y+5,{job:'spout',n:1}),c=f('p_spout',R.cx+5,R.y+5,{job:'spout',n:2});if(!a||!b||!c)return false;const r=new Rng(s.v.seed+606),e=[[R.cx-8,R.y+9],[R.cx-2,R.y+9],[R.cx+2,R.y+9],[R.cx+8,R.y+9]];
  let k=-1,w=null;const o=[0,1,2,3].sort((p,q)=>Math.hypot(e[p][0]-d.x,e[p][1]-d.y)-Math.hypot(e[q][0]-d.x,e[q][1]-d.y));for(const i of o)if(!w){w=f('p_bucket',e[i][0]-1,e[i][1],{n:0,opt:1},2);if(w)k=i}if(!w)return false;
  const p=e.map((q,i)=>i===k?[w.x,w.y-.6]:[q[0]+.5,q[1]+.5]);R.src=w;R.gut={a,b,c,p,k};a.v=r.int(2);b.v=r.int(2);c.v=r.int(2);if(end(R.gut)===k)(k<2?b:c).v^=1;d.why='';return true}}
// the winch in the loft: five turns, and all that hangs in the hall comes down, and with it the lift to the cellar
const winch=K=>(R,d)=>{const{B,res}=K;let q=null;for(const[a,b]of[[0,4],[-1,4],[1,4],[0,5],[-2,5],[2,5],[-3,4],[3,4]])if(!q)q=B.put('p_winch',0,R.cx+a-2,R.y+b,4,1,{keep:1,job:'winch',n:0});if(!q)return false;res(q.x-3,q.y,6,2);R.src=q;d.why='';return true};
// where it runs now: 0 to 3
const end=g=>g.a.v?2+g.c.v:g.b.v,flow=R=>{const g=R.gut,s=g.a.v?g.c:g.b,q=g.p[end(g)];return[[g.a.x,g.a.y],[s.x,s.y],q]};
// how high a load still hangs, in pixels
const hang=(s,q)=>s.fall===-1?0:s.fall>0?Math.max(0,q.ht*(1-Math.pow(clamp((T()-s.fall-q.dl)/2.2),2))):q.ht;
// ---------- things one does
const DO={
 winch(s,q){const m=me(),R=s.rooms[q.rm];if(m.sw>.05||R.done||q.n>=5)return;m.sw=.3;m.swT=T();q.n++;q.at=T();Juice.sound('creak');Juice.shake(.4+q.n*.25);if(q.n<5)return;s.v.let=1;s.fall=T()+(s.dark?.3:1.2);if(!s.dark)Ruins.look(s,[{x:s.by.S.cx,y:s.by.S.cy,go:1.1,hold:3.6}]);Vaults._.solve(s,R)},
 // a net of seed, hung up dry by somebody long ago
 net(s,q){const m=me();if(m.sw>.05)return;m.sw=.3;m.swT=T();q.at=T();if(!s.v.let||s.fall!==-1)return Juice.sound('no');q.n=(q.n||0)+1;Juice.sound('snip');Juice.shake(.4);if(q.cut||q.n<3)return;q.cut=1;s.v.haul=1;Juice.sound('reveal',1);gift(s,'sweet','seed',5,q.x,q.y+.4);save()},
 // the plug wheel: four turns, and the deep water goes
 drain(s,q){const m=me();if(q.v||m.sw>.05)return;m.sw=.3;m.swT=T();q.n=(q.n||0)+1;q.at=T();Juice.sound('creak');Juice.shake(.4+q.n*.25);if(q.n<4)return;q.v=1;s.v.drain=1;s.sink=T()+(s.dark?0:.8);Juice.sound('fill');const p=s.deep_;if(!s.dark)Ruins.look(s,[{x:p[0]+p[2]/2,y:p[1]+p[3]/2+2,go:.9,hold:5}]);save()},
 // what shone at the bottom
 lum(s,q){const m=me();if(m.sw>.05)return;m.sw=.3;m.swT=T();q.at=T();if(q.v)return;q.v=1;s.v.haul=1;Juice.sound('snip');Juice.sound('bloom');gift(s,'glow','trim',3,q.x,q.y+.6);save()},
 spout(s,q){const m=me(),R=s.rooms[q.rm];if(m.sw>.05||R.done)return;m.sw=.3;m.swT=T();q.v^=1;q.at=R.gut.at=T();Juice.sound('creak');Juice.sound('pour');if(end(R.gut)===R.gut.k){R.src.n=1;R.gut.go=T()+1.7}},
 // a vessel somebody left: WORKS puts it into the hands
 vessel(s,q){if(typeof Works==='undefined'||!Works.give(q.k,q.x,q.y))return Juice.sound('no');for(const i of q.solid||[])s.solid[i]=0;q.solid=[];q.gone=1;Juice.sound('pick')},
 // the stuck wheel: four turns, and at one place on the land above the water comes up
 well(s,q){const m=me();if(q.v||m.sw>.05)return q.v&&Juice.sound('pour');m.sw=.3;m.swT=T();q.n=(q.n||0)+1;q.at=T();Juice.sound('creak');Juice.shake(.4+q.n*.3);if(q.n<4)return;
  q.v=1;s.v.well=1;Juice.sound('fill');Juice.sound('rise',2);for(let k=0;k<20;k++)Juice.drop(q.x+(rnd()-.5)*2,q.y-1.5);const l=(G.lands||[]).find(l=>(l.vaults||[]).includes(s.v))||G.land,e=(l.sunk||[]).find(e=>e.v===s.v.id),p=typeof Water!=='undefined'&&Water.raise&&Water.raise(l,e?e.x:l.pod?l.pod[0]:0,e?e.y:l.pod?l.pod[1]:0);if(p){l.ex=l.ex||{};l.ex.pl=p}save()},
 // too heavy for anybody. Water lifts it
 haul(s,q){const m=me();if(m.sw>.05)return;m.sw=.3;m.swT=T();q.at=T();if(!s.wet_||q.y<q.y1-.1){Juice.sound('no');Juice.sound('creak');Juice.dust(q.x,q.y-.2,6,'#7a8a80');return}
  q.n=(q.n||0)+1;Juice.sound('splash');Juice.shake(.6);if(q.n<3)return;q.gone=1;s.v.haul=1;Juice.sound('reveal',1);Juice.sparks(q.x,q.y-1,24,'#ffc890');if(typeof Homes!=='undefined'&&Homes.give)Homes.give('tub');save()},
 // the lid on the shaft: opened from below, it leads up, and into the next land if there is a way
 lid(s,q){const m=me();if(m.sw>.05)return;if(q.v)return climb(s);m.sw=.3;m.swT=T();q.n=(q.n||0)+1;q.at=T();Juice.sound('creak');Juice.dust(q.x,q.y-2.4,12,'#b8a890');Juice.shake(.5+q.n*.4);if(q.n<3)return;q.v=1;s.v.back=1;Juice.sound('stone');save()}};
// a plant nobody has up there yet
function gift(s,g,k,n,x,y){const p=SP(G.species[0].id),q=makeSpecies(p,{g:GENES[g]?g:'water',part:GENES[g]?GENES[g].parts[0]:'leaves',when:'always',seed:s.v.seed%99991});if(typeof Muse!=='undefined'&&Muse.book)try{Muse.book({g,part:q.genes[0].part,when:'always'})}catch(e){}const a=addSpecies(q)||q;for(let i=0;i<n;i++)Drops.add(k,x+(rnd()-.5)*1.4,y+rnd()*.4,{id:(a.id||q.id)})}
// straight up into the light, past the rope and the caves: to where the next land begins if there is a way, else beside the sink
function climb(s){if(Space.to)return;let w=null;const l=(G.lands||[]).find(l=>(l.vaults||[]).includes(s.v))||G.land,e=(l.sunk||[]).find(e=>e.v===s.v.id);if(typeof Ways!=='undefined'&&Ways.back)try{w=Ways.back(s.v)}catch(e){console.warn(e)}
 if(!w||w.land!==G.land)w=e?{x:e.x+.5,y:e.y+3}:l.pod?{x:l.pod[0],y:l.pod[1]+1.2}:null;if(!w)return Ruins.DO.rope();Juice.sound('shake');G.me.go=null;Space.stack=[];Space.to={back:{in:null},x:w.x,y:w.y}}
const NAMES={winch:q=>['',q.n>=5?'':'Turn it'],net:q=>['',q.cut?'':'Pull'],drain:q=>['',q.v?'':'Turn it'],lum:q=>['',q.v?'':'Cut a piece'],spout:()=>['','Turn'],vessel:()=>['','Take it'],well:q=>['',q.v?'':'Turn it'],haul:q=>['','Pull'],lid:q=>['',q.v?'Climb':'Push']};
// the water comes in: the floor of the basin is gone, the tub is not
function solved(s,R){if(is(s)&&s.dry&&R.puz==='water'&&!s.wet_)s.rise=T()+2.4}
function tick(l,dt){if(l===G.land&&!G.deep){show(l);return}if(!is(l))return;const s=l;for(const R of s.rooms)if(R.gut&&R.gut.go&&T()>R.gut.go){R.gut.go=0;if(!R.done){if(end(R.gut)===R.gut.k){Juice.sound('fill');Vaults._.solve(s,R)}else R.src.n=0}}
 if(s.rise&&T()>s.rise){s.rise=0;s.wet_=true;for(let i=0;i<s.N;i++)if(s.dry[i]){s.water[i]=1;s.solid[i]=0}s.dirty=true;const q=s.ob.find(q=>q.t==='p_tub');if(q){q.solid=[];q.up_=T()}const m=me(),p=s.pools[0];if(s.dry[s.I(m.x,m.y)]){m.y=p[1]+p[3]+.6;m.go=null}Juice.sound('fill')}
 // the loads: down in three seconds, each at its own pace, and then they stand in the way like anything else
 if(s.fall>0&&T()>s.fall+4){s.fall=-1;for(const q of s.ob)if(q.t==='p_load'){q.solid=q.sol;for(const i of q.solid)s.solid[i]=1}const m=me();for(let k=1;s.solid[s.I(m.x,m.y)]&&k<5;k++)if(!s.solid[s.I(m.x,m.y+k)])m.y+=k}
 if(s.fall>0)for(const q of s.ob)if(q.t==='p_load'&&!q.hit&&hang(s,q)<=0){q.hit=1;Juice.sound('stone');Juice.shake(1.6);if(!s.dark)Juice.dust(q.x,q.y,18,'#b8a890')}
 if(s.sink>0&&T()>s.sink+4){s.sink=-1;const p=s.deep_;for(let y=0;y<p[3];y++)for(let x=0;x<p[2];x++)s.water[s.I(p[0]+x,p[1]+y)]=0;s.dirty=true;Juice.sound('pour')}
 for(const q of s.ob)if(q.up_)q.y=lerp(q.y0,q.y1,smooth(clamp((T()-q.up_-1)/5)))}
// back in the light: the view goes once to where the water came up
let eye=null;function show(l){const p=l.ex&&l.ex.pl;if(eye){const m=me(),u=T()-eye.t,q=u<2?smooth(u/2):u<4.6?1:1-smooth((u-4.6)/1.6);if(u>2&&!eye.b){eye.b=1;const w=l.ex.water;if(w)w._burst={x:eye.p[0],y:eye.p[1],t:T()};Juice.sound('fill')}m.go=null;Game.shot=[lerp(m.x,eye.p[0]+.5,q),lerp(m.y-.8,eye.p[1],q)];if(u>6.2){eye=null;Game.shot=null}return}
 if(!p||Space.to||Space.dim>.02||Game.busy)return;delete l.ex.pl;eye={p,t:T()+.5}}
// ---------- caves. Only the shape: passages and chambers, in tiles. Digging, water and light belong to CAVE.
// Pure: the same numbers give the same cave, nothing of the game is touched, so it runs alone too.
// kind 0 alleys: straight, then a corner. 1 low and wide, many side by side. 2 roots: everything runs together downhill. 3 fallen rock: few great rooms, crawls between. 4 a ring round one great hollow
const cave=(()=>{const hy=(a,b)=>Math.sqrt(a*a+b*b),ab=Math.abs,cl=(v,a,b)=>v<a?a:v>b?b:v;
const rng=n=>{let a=n|0;const f=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<5;i++)f();return{n:f,r:(p,q)=>p+f()*(q-p)}};
// the end of one level is the start of the next, whatever else changes
const joint=(seed,k,W,H)=>{const r=rng(seed*31+k*977+7);return[Math.round(k%2?r.r(W-16,W-10):r.r(10,16)),k?Math.round(r.r(13,H-14)):H-9]};
const K_=[{n:9,rx:[2.6,3.8],ry:[2,2.7],hw:[1.05,1.3],x:3,sep:10.5},{n:9,rx:[5,7.5],ry:[2,2.7],hw:[1.3,1.8],x:5,sep:10},{n:8,rx:[2.6,4],ry:[2,2.9],hw:[1,1.7],x:2,sep:10.5},{n:4,rx:[7,9],ry:[4.6,6],hw:[.9,1.05],x:2,sep:17},{n:7,rx:[2.7,3.8],ry:[2.1,2.8],hw:[1.1,1.5],x:2,sep:10}];
function spots(kind,S,E,W,H,r){const q=K_[kind],o=[{x:S[0],y:S[1],rx:3,ry:2.4,s:1},{x:E[0],y:E[1],rx:3,ry:2.4,e:1}];if(kind===4){const cx=W/2+r.r(-2,2),cy=H/2+r.r(-2,2),a0=r.r(0,6.28);o.push({x:cx,y:cy,rx:8.5,ry:5.6,big:1});for(let i=0;i<q.n;i++){const a=a0+i/q.n*6.283+r.r(-.15,.15);o.push({x:cl(cx+Math.cos(a)*21,8,W-8),y:cl(cy+Math.sin(a)*15,7,H-9),ring:1})}}
 for(let t=0;t<900&&o.length<q.n+2&&kind!==4;t++){const x=r.r(9,W-9),y=r.r(8,H-9);if(o.every(p=>hy(p.x-x,(p.y-y)*1.35)>q.sep*(p.s||p.e?.85:1)))o.push({x,y})}
 for(const p of o)if(!p.rx){p.rx=r.r(...q.rx);p.ry=r.r(...q.ry);if(kind===3&&r.n()<.3){p.rx*=.6;p.ry*=.7}}if(kind<4){const b=o.slice(2).sort((a,b)=>b.rx-a.rx)[0];if(b){b.big=1;b.rx=Math.min(10,b.rx*1.45);b.ry=Math.min(6.5,b.ry*1.5)}}
 for(const p of o){if(p.s||p.e)continue;p.x=+cl(p.x,p.rx+3,W-p.rx-3).toFixed(2);p.y=+cl(p.y,p.ry+3,H-p.ry-3.5).toFixed(2)}return o}
function route(kind,a,b,r){if(kind===0){const f=r.n()<.5;return[[a.x,a.y],f?[b.x,a.y]:[a.x,b.y],[b.x,b.y]]}const n=Math.max(3,Math.round(hy(a.x-b.x,a.y-b.y)/3)),o=[],d=hy(b.x-a.x,b.y-a.y)||1,s=(r.n()<.5?-1:1)*[0,.08,.2,.05,.12][kind]*d,w=r.r(0,6);for(let i=0;i<=n;i++){const u=i/n,k=Math.sin(u*Math.PI)*s+Math.sin(u*7+w)*.5*Math.sin(u*Math.PI);o.push([a.x+(b.x-a.x)*u-(b.y-a.y)/d*k,a.y+(b.y-a.y)*(kind===2&&b.y>a.y?Math.pow(u,1.2):u)+(b.x-a.x)/d*k*.7])}return o}
const cross=(a,b,c,d)=>{const s=(p,q,t)=>Math.sign((q.x-p.x)*(t.y-p.y)-(q.y-p.y)*(t.x-p.x));return a!==c&&a!==d&&b!==c&&b!==d&&s(a,b,c)!==s(a,b,d)&&s(c,d,a)!==s(c,d,b)};
function make(kind,seed,k,W,H,r){const q=K_[kind],S=joint(seed,k,W,H),E=joint(seed,k+1,W,H),C=spots(kind,S,E,W,H,r),L=[],d=(a,b)=>hy(a.x-b.x,(a.y-b.y)*1.2),near=(p,l)=>l.slice().sort((a,b)=>d(p,a)-d(p,b))[0],link=(a,b,x)=>L.push({a,b,x});
 if(kind===4){const R=C.filter(p=>p.ring);R.forEach((p,i)=>link(p,R[(i+1)%R.length]));const y=near(C[0],R);link(C[0],y);link(C[1],near(C[1],R));link(C[2],R[(R.indexOf(y)+(R.length>>1))%R.length])}
 else{const inn=[C[0]],out=C.slice(1);while(out.length){let b=null;for(const a of inn)for(const c of out){const v=d(a,c)+(a.s&&c.e?60:0)+(kind===2&&c.y>a.y?4:0);if(!b||v<b[2])b=[a,c,v]}link(b[0],b[1]);inn.push(b[1]);out.splice(out.indexOf(b[1]),1)}
  const far=(a,b)=>{const D=new Map([[a,0]]),Q=[a];while(Q.length){Q.sort((p,q)=>D.get(p)-D.get(q));const c=Q.shift();if(c===b)return D.get(c);for(const l of L){const n=l.a===c?l.b:l.b===c?l.a:null,v=n&&D.get(c)+d(c,n);if(n&&(!D.has(n)||D.get(n)>v)){D.set(n,v);Q.push(n)}}}return 999};
  // a new way where the detour is longest: that is where a loop is worth most
  for(let e=0;e<q.x;e++){let b=null;for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const a=C[i],c=C[j];if(a.s&&c.e||L.some(l=>l.a===a&&l.b===c||l.a===c&&l.b===a)||L.some(l=>cross(a,c,l.a,l.b)))continue;const v=d(a,c);if(v>(kind===3?34:24))continue;const g=far(a,c)/v;if(g>1.5&&(!b||g>b[2]))b=[a,c,g]}if(!b)break;link(b[0],b[1],1)}}
 const g=new Uint8Array(W*H),dig=(x,y)=>{x=Math.floor(x);y=Math.floor(y);if(x>=2&&y>=2&&x<W-2&&y<H-2)g[y*W+x]=1},ways=[],thin=[];
 for(const l of L){const p=route(kind,l.a,l.b,r),hw=l.x&&kind!==1?Math.max(.9,q.hw[0]-.1):r.r(...q.hw),w=[];for(let i=0;i+1<p.length;i++){const a=p[i],b=p[i+1],n=Math.max(1,Math.ceil(hy(b[0]-a[0],b[1]-a[1])*2));for(let j=i?1:0;j<=n;j++){const u=j/n,x=cl(a[0]+(b[0]-a[0])*u,4,W-4),y=cl(a[1]+(b[1]-a[1])*u,4.5,H-4.5),h=hw*(kind===2?1+.35*y/H:1);if(j%2===0||j===n)w.push([+x.toFixed(2),+y.toFixed(2),+h.toFixed(2)]);for(let m=-h;m<h;m+=.4)for(let e=-h;e<h;e+=.4)dig(x+m,y+e)}}ways.push(w);if(l.x)thin.push(w[w.length>>1].slice(0,2))}
 for(const c of C)for(let y=-c.ry;y<=c.ry;y+=.4)for(let x=-c.rx;x<=c.rx;x+=.4){const u=ab(x/c.rx),v=ab(y/c.ry);if(kind===0?u+v<1.7:u*u+v*v<=1)dig(c.x+x,c.y+y)}
 const m=k?null:[C[0].x,H-1];if(m){for(let y=C[0].y;y<H;y++)for(let x=-1;x<=1;x++)g[y*W+m[0]+x]=1;ways.push([[C[0].x,C[0].y,1.5],[C[0].x,H-1,1.5]])}
 // is it any good? All in one piece, a walk to the end, walls to look at
 const D=new Int16Array(W*H).fill(-1),st=C[0].y*W+C[0].x,en=C[1].y*W+C[1].x,Q=[st];D[st]=0;for(let h=0;h<Q.length;h++)for(const e of[1,-1,W,-W]){const j=Q[h]+e;if(j>=0&&j<W*H&&g[j]&&D[j]<0){D[j]=D[Q[h]]+1;Q.push(j)}}
 let open=0,south=0;for(let i=0;i<W*H;i++)open+=g[i];for(let y=3;y<H-1;y++)for(let x=2,n=0;x<W-2;x++){if(!g[y*W-W+x]&&g[y*W+x]){if(++n===3)south++}else n=0}
 if(Q.length!==open||D[en]<25||south<3)return null;const deg=c=>L.filter(l=>l.a===c||l.b===c).length;
 return{kind,W,H,grid:g,ways,chambers:C.map(({x,y,rx,ry,big})=>({x,y,rx:+rx.toFixed(2),ry:+ry.toFixed(2),big:big?1:0})),start:S,end:E,mouth:m,loops:L.length-C.length+1,low:C.slice(2).sort((a,b)=>b.y-a.y).slice(0,2).map(c=>[c.x,c.y]),dead:C.slice(2).filter(c=>deg(c)===1).map(c=>[c.x,c.y]),thin,walk:D[en],open}}
return(kind,seed,k=0,W=64,H=52)=>{kind=((kind|0)%5+5)%5;let best=null;for(let t=0;t<60;t++){const c=make(kind,seed,k,W,H,rng(seed*7919+k*104729+t*271+kind));if(!c)continue;if(c.loops>0&&c.dead.length>0||t>40&&c.loops>0)return c;best=best||c}return best}})();
return{cave,D,PLAN,DO,NAMES,plan,has,is,after,eat,fill,lanes,prune,puzzles,flow,hang,push,behind,solved,tick,way,climb,
 init(){eye=null;Object.assign(Vaults._.DO,DO);Object.assign(Vaults._.NAMES,NAMES)},
 // the tub stands in the way, but not in the light
 block:(l,x,y)=>is(l)&&(!!(l.prim&&l.v.drain&&l.in(x,y)&&l.prim[l.I(x,y)])||!!(l.led&&l.in(x,y)&&l.led[l.I(x,y)])||!!(l.tub&&!l.tub.gone&&!l.wet_&&Math.abs(x+.5-l.tub.x)<2&&Math.floor(l.tub.y-.5)===Math.floor(y))),
 draw(l,w){if(is(l)&&Places.paint)Places.paint(l,w)}}})();
