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
 for(const n of gone){let best=null,bs=-1e9;for(let pass=0;pass<6&&!best;pass++)for(let t=0;t<(pass<4?420:900);t++){const x=5+hash2(sd+n*17+pass,t*3+1)*(l.W-10)|0,y=8+hash2(t*5+2,sd+n*29+pass)*(l.H-14)|0,d=Math.hypot(x-l.home[0],y-l.home[1]);if(d<15||l.v3&&Math.hypot(x-l.pod[0],y-l.pod[1])<18||!fits(l,n,x,y,pass,reach)||!(pass<5?clearOf(l,x,y):!(l.vaults||[]).some(q=>Math.hypot(q.x-x,q.y-y)<5)&&Math.hypot(l.pod[0]-x,l.pod[1]-y)>6))continue;let near=99;for(const u of used)near=Math.min(near,Math.hypot(u[0]-x,(u[1]-y)*1.2));if(near<(pass<2?l.v3?24:13:pass<5?9:6))continue;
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
