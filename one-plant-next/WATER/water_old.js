'use strict';
// ---------- water. Only for lands of version 3: nothing is put there, it is held. A spring gives a little; bare ground loses it at once;
// roots, shade and dead leaves make the ground lose it slower, so the same small spring reaches further. See WATER.md for what is true.
// Kept in land.ex.water: springs, what was dug or heaped, how damp each tile is, the living skin on the mud, hollows, and when it first rained.
// Other parts use: scoop pour hands drink fill lay dug piled (hands and tools), springAt takes life rained at (questions).
const Water=(()=>{
const ab=Math.abs,fl=Math.floor,mn=Math.min,mx=Math.max,rd=Math.round;
// K: everything that sets the pace. Rates are per day
const K={bare:.36,kept:.075,up:.5,down:.3,skin:.24,soil:.11,ripe:.06,dry:.02,spread:1,dew:.44,near:[[0,0,1]],rainPop:85,rainDay:17,open:3,fish:12};
for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const d=Math.hypot(a,b);if(d&&d<2.4)K.near.push([a,b,d<1.2?.7:d<1.6?.5:d<2.1?.17:.1])}
const N8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.38],[-1,1,1.38],[1,-1,1.38],[-1,-1,1.38]],N4=[[1,0],[-1,0],[0,1],[0,-1]];
const on=l=>!!(l&&l.ver>2&&!l.deep&&!l.kind&&l.N&&l.need&&l.need.length===5);
const hc=()=>(G.hour+24)%24;
// ---------- keeping
class State{toJSON(){const o={};for(const k in this)if(k[0]!=='_')o[k]=this[k];const pk=a=>Game.pack(Uint8Array.from(a,v=>rd(clamp(v)*255)));if(this._M){o.m=pk(this._M);o.c=pk(this._C)}o.dg=[...this._dug].map(([i,q])=>[i,q.d,+q.f.toFixed(2)]);o.hp=[...this._up];return o}}
function of(l){if(!on(l))return null;const x=l.ex=l.ex||{};let s=x.water;if(s instanceof State&&s._l===l)return s;const N=l.N,old=s&&s.v;
 if(old){const q=Object.assign(new State,s),un=t=>{const o=new Float32Array(N);if(t)try{const b=Game.unpack(t,Uint8Array);if(b.length===N)for(let i=0;i<N;i++)o[i]=b[i]/255}catch(e){}return o};q._M=un(q.m);q._C=un(q.c);q._dug=new Map((q.dg||[]).map(([i,d,f])=>[i,{d,f}]));q._up=new Map(q.hp||[]);for(const k of['m','c','dg','hp'])delete q[k];s=q}
 else{s=new State;Object.assign(s,{v:1,sp:[],oil:[],vein:null,bas:{},rain:0,life:0,hits:0});s._M=new Float32Array(N);s._C=new Float32Array(N);s._dug=new Map;s._up=new Map}
 x.water=s;s._l=l;s._seen=0;ground(l,s);if(!old){const a=spring(l);s.sp.push({x:a[0],y:a[1],p:0,d:0});l.water[l.I(...a)]=1;clear1(l,a[0],a[1]);silt(l,s);l.ok=0}
 if(!s.vein)s.vein=veins(l,s);basins(l,s);
 s._s0=Float32Array.from(l.soil);s._e=new Float32Array(N);if(!old){for(let k=0;k<30;k++)damp(l,s,1);wetten(l,s)}if(!s._silt)silt(l,s);return s}
// where the first spring is. START says; without it, the old pond of the land gives its place
function spring(l){if(!l.spring){const a=l.pond||[l.home[0]-6,l.home[1]+3];l.spring=[a[0]|0,a[1]|0];l.water.fill(0);l.pond=l.spring}return l.spring}
function clear1(l,x,y){for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(l.in(x+a,y+b)){const i=l.I(x+a,y+b);l.solid[i]=0;l.floor[i]=0}}
// ---------- how high the ground lies. Smaller is lower
function ground(l,s){const{W,H,N}=l,sd=l.seed%311,h=s._h=new Float32Array(N);const w=l.low&&l.low.length===N?l.low:null;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;h[i]=w?w[i]:.5+(fbm(x/19+sd,y/16)-.5)*1.1-clamp((fbm(x/5.5+sd,y/4.2+40)-.52)*1.5,0,.4)}
 let g=0;for(let i=W;i<N-W;i++)g+=ab(h[i]-h[i+1])+ab(h[i]-h[i+W]);s._k=.5/mx(1e-4,g/(N*2)); // one ordinary step of slope counts for half
 // smoothed once: single rough tiles do not steer water
 const o=s._hs=new Float32Array(N);for(let i=0;i<N;i++){const x=i%W,y=i/W|0;if(x<1||y<1||x>=W-1||y>=H-1){o[i]=h[i];continue}o[i]=(h[i]*2+h[i-1]+h[i+1]+h[i-W]+h[i+W])/6}}
const fallAt=(l,s,j,i)=>{const lift=q=>(s._up.has(q)?1.6:0)-(s._dug.has(q)?.5*s._dug.get(q).d:0);return clamp((s._hs[j]-s._hs[i])*s._k+lift(j)-lift(i),-2,2)};
// ---------- what lies deep. Three or four veins of water and, not in every land, one of oil. A thread of mist stands over water at dawn
function veins(l,s){const r=new Rng(l.seed*17+l.n*5+3),o=[],[x0,y0]=l.spring,want=3+r.int(2);for(let t=0;t<900&&o.length<want;t++){const a=r.range(0,TAU),d=o.length?r.range(20,46):r.range(13,19),x=rd(x0+Math.cos(a)*d*1.2),y=rd(y0+Math.sin(a)*d);if(!l.in(x-3,y-3)||!l.in(x+3,y+3)||byMouth(l,x,y,6)||o.some(q=>Math.hypot(q.x-x,q.y-y)<14))continue;let ok=1;for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){const i=l.I(x+c,y+b);if(l.solid[i]||l.can[i]||l.water[i]||l.keep[i])ok=0}if(!ok||t<500&&s._hs[l.I(x,y)]>s._hs[l.I(x0,y0)]+.12)continue;o.push({x,y,k:'w'})}
 if(r.chance(.45)||l.n===1)for(let t=0;t<300;t++){const a=r.range(0,TAU),d=r.range(26,50),x=rd(x0+Math.cos(a)*d*1.2),y=rd(y0+Math.sin(a)*d);if(l.in(x-3,y-3)&&l.in(x+3,y+3)&&!byMouth(l,x,y,6)&&!l.solid[l.I(x,y)]&&!l.can[l.I(x,y)]&&o.every(q=>Math.hypot(q.x-x,q.y-y)>9)){o.push({x,y,k:'o'});break}}return o}
// the mouth of the first cave (START's l.mouth) is on a hillside. It stays dry itself; what seeps out of it stains the rock and ends at the foot below
const byMouth=(l,x,y,q)=>!!l.mouth&&Math.hypot(x-l.mouth[0],y-l.mouth[1])<q;
// at the foot of a wall of earth (START's l.wall, above 0 where the ground stands high) run-off gathers: first only in the low corners, after the first rain along most of it
function foot(l,s){if(s._ft)return s._ft;const o=[],w=l.wall,W=l.W,N=l.N;if(!w||w.length!==N)return s._ft=o;for(let y=3;y<l.H-3;y++)for(let x=3;x<W-3;x++){const i=y*W+x;if(w[i]>0||l.solid[i]||l.can[i]||l.keep[i])continue;let d=9;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)if(w[i+a+b*W]>0)d=mn(d,Math.hypot(a,b));if(d>2.3)continue;o.push([i,d,vnoise(x/5.3+l.seed%97,y/4.7)*.6+(1-clamp(s._hs[i]))*.6])}const v=o.map(q=>q[2]).sort((a,b)=>a-b),a=v[fl(v.length*.8)]||0,b=v[fl(v.length*.35)]||0;for(const q of o)q[2]=q[2]>a?2:q[2]>b?1:0;
 if(l.mouth){let n=99;const f=q=>Math.hypot(q[0]%W-l.mouth[0],((q[0]/W|0)-l.mouth[1])*.8);for(const q of o)n=mn(n,f(q));for(const q of o)if(f(q)<n+3.2)q[2]=3}return s._ft=o}
// low places that could hold a pool one day: the lowest tile, then its neighbours from low to high
function basins(l,s){const{W,H,N}=l,h=s._hs,[x0,y0]=l.spring,c=[];for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++){const i=y*W+x,d=Math.hypot(x-x0,y-y0);if(d<6||d>40||byMouth(l,x,y,7)||l.solid[i]||l.can[i]||l.keep[i]||l.floor[i])continue;let low=1;for(const[a,b]of N8)if(h[i+a+b*W]<h[i])low=0;if(!low)continue;let rim=0;for(let a=0;a<12;a++)rim+=h[l.I(clamp(x+Math.cos(a/12*TAU)*4.4,1,W-2),clamp(y+Math.sin(a/12*TAU)*3.6,1,H-2))]-h[i];c.push([rim*s._k/12-d*.03,i])}c.sort((a,b)=>b[0]-a[0]);
 s._bas=[];const own=new Uint8Array(N);for(const[v,i]of c){if(s._bas.length>8)break;const x=i%W,y=i/W|0;if(s._bas.some(q=>Math.hypot(q.x-x,q.y-y)<9))continue;const o=[i],seen=new Set(o),edge=[];const add=j=>{for(const[a,b]of N4){const q=j+a+b*W;if(!seen.has(q)&&l.in(q%W,q/W|0)&&!l.solid[q]&&!l.can[q]&&!l.keep[q]&&!l.floor[q]&&!own[q]&&Math.hypot(q%W-x,((q/W|0)-y)*1.3)<5.2){seen.add(q);edge.push(q)}}};add(i);while(o.length<24&&edge.length){let b=0;const f=q=>h[q]*s._k+Math.hypot(q%W-x,((q/W|0)-y)*1.3)*.5;for(let k=1;k<edge.length;k++)if(f(edge[k])<f(edge[b]))b=k;const j=edge.splice(b,1)[0];o.push(j);add(j)}if(o.length<14)continue;for(const j of o)own[j]=1;s._bas.push({i,x,y,o})}}
// ---------- the damp. It creeps out from every spring, losing a share at each step; what grows keeps most of that share
function holds(l,s){const{W,H,N}=l,h=s._H||(s._H=new Float32Array(N)),t=s._t||(s._t=new Float32Array(N)),d=s._D||(s._D=new Float32Array(N));
 // how closely plants stand, over five by five
 for(let y=0;y<H;y++){let c=0;const o=y*W,v=q=>l.live[o+q]?mn(1,l.age[o+q]/14):0;for(let x=-2;x<W;x++){if(x+2<W)c+=v(x+2);if(x-3>=0)c-=v(x-3);if(x>=0)t[o+x]=c}}
 for(let x=0;x<W;x++){let c=0;for(let y=-2;y<H;y++){if(y+2<H)c+=t[(y+2)*W+x];if(y-3>=0)c-=t[(y-3)*W+x];if(y>=0)d[y*W+x]=clamp(c/25)}}
 for(let i=0;i<N;i++)h[i]=clamp(.5*l.green[i]+.55*d[i]+.22*l.soil[i]);
 for(const[i,q]of s._dug)h[i]=mx(h[i],.35+.1*q.d);for(const[i]of s._up)for(const[a,b]of N4){const j=i+a+b*W;if(j>0&&j<N)h[j]=clamp(h[j]+.2)}}
// b: how many sixths of a day go by
function damp(l,s,b=1){const{W,H,N}=l,M=s._M,T=s._T||(s._T=new Float32Array(N));holds(l,s);const h=s._H,D=s._D;
 for(let i=0;i<N;i++){const q=clamp((D[i]-.4)/.5);T[i]=K.dew*q*q*(3-2*q)*(.7+.3*l.soil[i])}
 for(const q of s.sp)T[l.I(q.x,q.y)]=1+.1*q.p;for(const[i,q]of s._dug)if(q.f>.05)T[i]=mx(T[i],.4+.62*q.f);for(const B of s._bas){const v=s.bas[B.i]||0;if(v>.04)for(let k=0;k<B.o.length*mn(1,v*1.7);k++)T[B.o[k]]=mx(T[B.o[k]],mn(1,.34+v*.9-k*.006))}for(let i=0;i<N;i++)if(l.water[i]&&T[i]<1)T[i]=1;
 for(const[i,d,v]of foot(l,s))if(v>1||v&&s.rain)T[i]=mx(T[i],(v>2?.62:s.rain?.54:.4)-(d>1.5?.05:0));
 
 const go=(x,y)=>{const i=y*W+x;if(l.can[i])return;const ls=lerp(K.bare,K.kept,h[i]);let v=T[i];for(const[a,c,f]of N8){const j=i+a+c*W,m=T[j];if(m<=v||m<.2)continue;const q=m-ls*f*clamp(1-fallAt(l,s,j,i)*.32,.62,1.7);if(q>v)v=q}T[i]=v};
 for(let k=0;k<3;k++){for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)go(x,y);for(let y=H-2;y>0;y--)for(let x=W-2;x>0;x--)go(x,y)}
  const up=1-Math.pow(1-K.up,b/6*1.6),dn=1-Math.pow(1-K.down,b/6);let n=0;for(let i=0;i<N;i++){const t=l.rain?mx(mn(1,T[i]),.55):mn(1,T[i]),m=M[i];M[i]=m+(t-m)*(t>m?up:dn);if(M[i]>.3)n++}s.n=n}
// the rest of the game reads land.wet. It never falls below what the ground holds
function wetten(l,s){const w=l.wet,M=s._M,q=l.ex&&l.ex.season,sp=q&&q._sn?(q._seep&&q._seep.length===l.N?q._seep:(q._seep=new Float32Array(l.N))):null;for(let i=0;i<l.N;i++){const v=l.water[i]?1:M[i];if(w[i]<v)w[i]=v;if(sp)sp[i]=v}for(const p of l.plots.values())if(!p.wet&&w[p.i]>.3)p.wet=1}
// ---------- the earth. A skin first, then crumb, and only where something lives beside it. It takes days for every step outward
function earth(l,b=1){const s=of(l),{W,N}=l,S=G.species,e=s._e,C=s._C,M=s._M,so=l.soil,s0=s._s0,q=b/6;e.fill(0);
 // nothing else in the game may wake dead ground in one go. On the very first day, and while the plant is in the hands, the land is still being laid out
 if(l.day>0&&!G.sprig)for(let i=0;i<N;i++)if(so[i]>s0[i]+.03&&s0[i]<Soil.RICH)so[i]=s0[i]+.03;
 for(let i=0;i<N;i++){const id=l.live[i];if(!id||!S[id-1])continue;const x=i%W,y=i/W|0,g=mn(1,.15+l.age[i]*.03)*(hasGene(S[id-1],'rot')?1.5:1);for(const[a,c,k]of K.near){const X=x+a,Y=y+c;if(X>0&&Y>0&&X<W-1&&Y<l.H-1)e[Y*W+X]+=g*k}}
 const rk=s.rain?1.6:1,fs=s._fs||(s._fs=new Set(foot(l,s).map(q=>q[0]))),lip=new Set;for(const q of s.sp)for(const[a,b]of LIP)lip.add(l.I(q.x+a,q.y+b));let n=0;for(let i=0;i<N;i++){if(lip.has(i)&&!l.live[i]&&!l.plots.has(i)){so[i]=0;continue}if(l.floor[i]||l.can[i]||l.water[i]||l.solid[i])continue;const dg=s._dug.get(i),w=mx(M[i],l.wet[i]);if(dg&&dg.d>1||s._up.has(i)){so[i]=0;C[i]=0;continue}
  if(w>.3&&(C[i]<.2||s._T&&s._T[i]>.3))C[i]=mn(1,C[i]+K.skin*q*(w+.3)*(.7+.6*hash2(i,7)));else if(C[i]>0)C[i]=mx(0,C[i]-.03*q);
  const v=so[i];if(e[i]>.12){const f=mn(2.4,Math.pow(e[i],.75))*(w>.3?1:.12+w*.4)*(.25+.75*C[i])*(dg?1.8:1)*(fs.has(i)?1.5:1)*(.65+.7*hash2(i,19))*(l.need[1][i]>.42||l.need[2][i]>.42?.65:1);so[i]=v<Soil.CRUMB?mn(Soil.CRUMB+.01,v+K.soil*rk*q*f):mn(1,.5+e[i]*.2,v+K.ripe*q*f)>v?mn(1,v+K.ripe*q*f):v}
  else if(v>0&&!s._silt.has(i))so[i]=mx(0,v-K.dry*q*(v>=Soil.CRUMB?.5:1))
  if(so[i]>=Soil.CRUMB)n++}
 silt(l,s);s.ok=n;s0.set(so);l.dirty=true;s._seen=0}
// the lip in front of a spring stays bare, so that it can be seen. The other mud it brings up is good from the first hour. Whatever happens, some of it stays open to plant in
const LIP=[[0,1],[-1,1],[1,1],[0,2]];
function silt(l,s){const P=s._silt=new Set();const free=i=>!l.solid[i]&&!l.water[i]&&!l.can[i]&&!l.keep[i]&&!(s._dug.has(i)&&s._dug.get(i).d>1)&&!s._up.has(i);for(const q of s.sp){let n=0;const o=[];for(let b=-4;b<5;b++)for(let a=-4;a<5;a++){const x=q.x+a,y=q.y+b;if(!l.in(x,y))continue;const i=l.I(x,y),d=Math.hypot(a,b);if(!d||d>4.3||!free(i)||LIP.some(q=>q[0]===a&&q[1]===b))continue;o.push([d+hash2(i,31)*.8+(s._hs[i]-s._hs[l.I(q.x,q.y)])*s._k*.1,i])}o.sort((a,b)=>a[0]-b[0]);for(const[,i]of o){if(n++>5)break;P.add(i);l.floor[i]=0;if(l.soil[i]<.5)l.soil[i]=.5;s._C[i]=mx(s._C[i],.3)}}}
const lay=(l,i)=>{const s=of(l);if(!s)return false;l.floor[i]=0;const put=(j,v)=>{if(l.solid[j]||l.water[j]||l.can[j])return;l.soil[j]=mx(l.soil[j],v);s._s0[j]=mx(s._s0[j],l.soil[j])};put(i,.72);for(const[a,b]of N4)if(hash2(i+a,b+5)<.75)put(i+a+b*l.W,.3);l.dirty=true;return true};
// ---------- hollows and channels. A spring can only keep so many tiles open; the rest of what was dug stays mud until it runs stronger
const room=q=>K.open+rd(q.p*5);
function wants(l,s){const W=l.W,o=new Map(),src=[...s.sp.map(q=>[l.I(q.x,q.y),room(q)]),...s._bas.filter(B=>l.water[B.i]).map(B=>[B.i,6])];for(const[v,cap]of src){const seen=new Set([v]),edge=[];let n=0;const add=j=>{for(const[a,b]of N4){const q=j+a+b*W,g=s._dug.get(q);if(g&&!seen.has(q)&&!l.live[q]&&!l.plots.has(q)){seen.add(q);edge.push(q)}}};add(v);if(l.water[v])for(const B of s._bas)if(B.i===v)for(const j of B.o)if(l.water[j])add(j);while(edge.length&&n<cap+5){let b=0;const f=q=>s._hs[q]*s._k*.4-s._dug.get(q).d*.5+Math.hypot(q%W-v%W,(q/W|0)-(v/W|0))*.3;for(let k=1;k<edge.length;k++)if(f(edge[k])<f(edge[b]))b=k;const j=edge.splice(b,1)[0];n++;o.set(j,mx(o.get(j)||0,n<=cap?1:.42));add(j)}}
 // a hole below plants gathers what their roots let go
 for(const[i,g]of s._dug)if(g.d>1&&!o.has(i)){let v=0,n=0;for(const[a,b]of N8){const j=i+a+b*W;v+=s._M[j]*(.4+.6*l.green[j])*(fallAt(l,s,j,i)>0?1.25:.8);n++}v=clamp((v/n-.27)*2.6);if(v>.08)o.set(i,s.rain?v:mn(.55,v))}return o}
// would water here shut you, or your bed, in? Then it stays mud
function cuts(l,i){const W=l.W,run=(st)=>{const seen=new Set([st]),q=[st];for(let h=0;h<q.length&&q.length<90;h++)for(const[a,b]of N4){const j=q[h]+a+b*W;if(j===i||seen.has(j)||!l.in(j%W,j/W|0)||l.solid[j]||l.water[j]||l.can[j])continue;seen.add(j);q.push(j)}return q.length>=90};const m=G.me;if(!m||l!==G.land)return false;const a=l.I(m.x,m.y);if(a===i||!run(a))return true;if(l.pod){const b=l.I(l.pod[0],l.pod[1]+1.2);if(b===i||!run(b))return true}return false}
const open=(l,s,i)=>{if(l.water[i]||l.plots.has(i)||i===l.homeI||l.busy[i]||l.keep[i]||l.solid[i]||cuts(l,i))return false;l.water[i]=1;l.live[i]=0;l.ok=0;l.dirty=true;s._ch=1;return true},shut=(l,s,i)=>{if(!l.water[i])return;l.water[i]=0;l.ok=0;l.dirty=true;s._ch=1};
function flowTo(l,s,k){const o=wants(l,s);let ch=0;for(const[i,g]of s._dug){const w=o.get(i)||0,was=g.f;if(ab(w-g.f)<.004)continue;g.f+=clamp(w-g.f,-k*.4,k);if(rd(was*12)!==rd(g.f*12))ch=1;if(g.f>.62&&!l.water[i]){if(open(l,s,i))ch=1;else g.f=.6}else if(g.f<.5&&l.water[i])shut(l,s,i)}if(ch)s._seen=0;return ch}
const isSpring=(s,x,y)=>s.sp.some(q=>q.x===x&&q.y===y),near=(l,x,y)=>l===G.land&&G.me&&!G.deep&&Math.hypot(G.me.x-x,G.me.y-y)<14;
// one spadeful out. true: this was mine to answer
function dug(l,x,y){const s=of(l);if(!s||!l.in(x,y)||byMouth(l,x,y,2.6))return false;const i=l.I(x,y),X=x+.5,Y=y+.6;if(l.solid[i]||l.can[i]||l.busy[i]||l.keep[i])return false;if(l.water[i]){for(let k=0;k<8;k++)Juice.drop(x+rnd(),y+.3+rnd()*.5);return true}
 const g=s._dug.get(i)||{d:0,f:0},live=l.live[i]||l.plots.has(i)||i===l.homeI;if(s._up.has(i)){const h=s._up.get(i)-1;h>0?s._up.set(i,h):s._up.delete(i);s._seen=0;return true}if(live&&g.d>0)return true;
 Juice.dust(X,Y,9,l.L.dirt[g.d>1?0:1]);if(oilAt(s,i))return true;
 // the last open earth by a spring is not dug away
 if(!live&&g.d===1&&s._silt.has(i)){let n=0;for(let b=-6;b<7;b++)for(let a=-6;a<7;a++){const j=l.in(x+a,y+b)?l.I(x+a,y+b):-1;if(j>=0&&j!==i&&Soil.ok(l,j)&&!l.water[j]&&!l.solid[j]&&!l.floor[j])n++}if(n<5)return true}
 g.d=mn(4,g.d+1);s._dug.set(i,g);s._seen=0;s.hits++;l.dirty=true;if(g.d===1)l.soil[i]=mx(l.soil[i],.06),s._s0[i]=mx(s._s0[i],l.soil[i]);else{l.soil[i]=0;s._s0[i]=0;s._C[i]=0}
 if(l.wet[i]>.45&&g.d>1&&rnd()<.16)Drops.add('clay',X,Y);
 if(g.d>2)for(const v of s.vein)if(!v.hit&&Math.hypot(v.x-x,v.y-y)<(g.d>3?2.3:1.1)){strike(l,s,v,x,y);break}
 return true}
function strike(l,s,v,x,y){v.hit=G.day||1;const i=l.I(x,y),X=x+.5,Y=y+.6;s._dug.delete(i);s._seen=0;Juice.shake(2.2);Juice.sound('crumble');Juice.dust(X,Y,24,l.L.dirt[0]);if(v.k==='o'){s.oil.push(i);l.soil[i]=0;Juice.sound('squish');return}
 l.water[i]=1;l.live[i]=0;s.sp.push({x,y,p:.25,d:G.day||1});s._burst={x,y,t:G.time};silt(l,s);for(const j of s._silt)s._s0[j]=mx(s._s0[j],l.soil[j]);Juice.sound('fill');for(let k=0;k<8;k++)damp(l,s,1);wetten(l,s);l.ok=0;l.dirty=true;l.count()}
const oilAt=(s,i)=>s.oil.includes(i);
// earth put back, or heaped up. A heap below a plant keeps water by it
function piled(l,x,y){const s=of(l);if(!s||!l.in(x,y))return false;const i=l.I(x,y);if(l.solid[i]||l.can[i]||l.busy[i]||l.keep[i]||l.floor[i]||isSpring(s,x,y)||l.live[i]||l.plots.has(i)||i===l.homeI)return false;const g=s._dug.get(i);
 if(g){shut(l,s,i);g.d--;g.f=0;if(g.d<1)s._dug.delete(i)}else{if(l.water[i]||s._silt.has(i)||oilAt(s,i)||(s._up.get(i)||0)>1||l.soil[i]>=Soil.CRUMB)return false;s._up.set(i,(s._up.get(i)||0)+1);l.soil[i]=0;s._s0[i]=0}
 s._seen=0;l.dirty=true;Juice.dust(x+.5,y+.6,8,l.L.dirt[1]);return true}
// ---------- mornings
function morning(l){const s=of(l);if(!s)return;const W=l.W,grown=(()=>{let n=0;for(let i=0;i<l.N;i++)if(l.live[i]&&l.age[i]>9)n++;return n})();s.grown=grown;
 // a spring with roots round it runs a little stronger every day
 for(const q of s.sp){let n=0;for(let b=-13;b<14;b++)for(let a=-13;a<14;a++)if(l.in(q.x+a,q.y+b)&&l.green[l.I(q.x+a,q.y+b)]>.35)n++;let wide=0;for(const[a,b]of N8)if(s._dug.has(l.I(q.x+a,q.y+b)))wide++;const t=3*(1-Math.exp(-n/150))+mn(.5,wide*.09);q.p+=clamp((t-q.p)*.12,-.03,.12);if(q.d===0)q.d=0}
 // wind and feet close what no water keeps open
 for(const[i,g]of[...s._dug])if(g.f<.12&&!l.live[i]){if(rnd()<(g.d>1?.13:.07)&&!l.plots.has(i)){if(--g.d<1)s._dug.delete(i)}}
 for(const[i,h]of[...s._up])if(rnd()<.04)h>1?s._up.set(i,h-1):s._up.delete(i);
 // hollows below green slopes
 let big=0;for(const B of s._bas){let gr=0,n=0;for(let b=-7;b<8;b++)for(let a=-8;a<9;a++)if(l.in(B.x+a,B.y+b)){gr+=l.green[l.I(B.x+a,B.y+b)];n++}gr/=n;let v=s.bas[B.i]||0;const since=s.rain?G.day-s.rain:-1;v+=clamp((gr-.12)*.12,0,.045)*(since>=0?1.25:.6)+(l.rain&&gr>.1?.05:0)-.012;v=clamp(v,0,since<0?.24:since<4?.32:1);if(v>.001)s.bas[B.i]=+v.toFixed(4);else delete s.bas[B.i];
  const m=v>.32?mx(1,fl((v-.32)/.5*B.o.length)):0;let c=0;for(let k=0,q=0;k<B.o.length;k++){const j=B.o[k];if(k<m){if(l.water[j])c++;else if(q<2&&open(l,s,j)){q++;c++}}else if(l.water[j]&&!s._dug.has(j)&&!isSpring(s,j%W,j/W|0)&&k>m+2)shut(l,s,j)}big=mx(big,c)}
 s.life=big>=9?s.life+1:mx(0,s.life-2);
 if(!s.rain&&s.due&&(typeof Season!=='undefined'?Season.now():G.day*24)>s.due+1){s.rain=fl(s.due/24)+1}
 // rain comes to a land that breathes out enough
 if(!s.rain&&!s.due&&G.day>=K.rainDay&&grown>=K.rainPop&&s.n>=K.rainPop*.8){const T=typeof Season!=='undefined'?Season.now():G.day*24;s.due=(fl(T/24)+1)*24+13.2+hash2(l.seed,5)*3;s._plan=1}
 bring(l,s);flowTo(l,s,.35);s._seen=0;damp(l,s,1);wetten(l,s);l.dirty=true}
// the first rain has a day of its own
function bring(l,s){if(!s.due||s.sent||typeof Season==='undefined')return;const q=Season.state(l);if(!q)return;q.f=q.f.filter(f=>f.t+f.d<s.due-5||f.t>s.due+16);q.f.push({k:'warm',t:s.due,p:11,d:5.5,o:7,s:.6,q:2,a:.2,n:4242,w1:1});q.nx=mx(q.nx,s.due+26);s.sent=1}
// what a front really brings here. Dry land gets its clouds, and nothing out of them
const FALL={warm:1,cold:1,shower:1,storm:1,snow:1,blizzard:1,gale:1};
function front(l,f){if(!on(l))return f;if(!FALL[f.k]&&f.k!=='fog')return f;if(f.w1)return f;const s=l.ex&&l.ex.water;let ok=!!(s&&s.rain);if(f.k==='fog')ok=!!(s&&s.n>70);else if(ok)ok=hash2(f.n,71)<.35+.65*clamp((l.part||0)*9);if(ok)return f;if(f._dry)return f._dry;const c={k:'grey',t:f.t,p:f.p,d:mn(f.d,7),o:mn(f.o,5),s:0,q:f.q*.25,a:f.a,n:f.n};Object.defineProperty(f,'_dry',{value:c,configurable:true});return c}
// ---------- hands. They work under the ground as well, where water is only water
const under=l=>!!(l&&(l.cave||l.dark)&&l.water),cups=l=>on(l)||under(l);
const dewy=()=>{const h=hc();return h>5&&h<8.8?Math.sin((h-5)/3.8*Math.PI):0};
const wetNear=(l,x,y,r)=>{let b=null;for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const X=(x|0)+u,Y=(y|0)+v;if(!l.in(X,Y))continue;const i=l.I(X,Y),d=Math.hypot(X+.5-x,Y+.5-y);if(d<=r&&(l.water[i]||(s=>s&&s._dug.has(i)&&s._dug.get(i).f>.3)(of(l)))&&(!b||d<b[2]))b=[X,Y,d]}return b};
function scoop(p){p=p||G.me;const l=L();if(!cups(l))return false;const w=wetNear(l,p.x,p.y,2.1);if(w){for(let k=0;k<6;k++)Juice.drop(w[0]+.5+(rnd()-.5)*.6,w[1]+.6);GL.ripple&&GL.ripple((w[0]+.5)*TS,(w[1]+.55)*TS,.8)}
 else{if(!on(l)||dewy()<.25)return false;let i=-1;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const X=(p.x|0)+u,Y=(p.y|0)+v;if(l.in(X,Y)&&l.live[l.I(X,Y)]&&l.age[l.I(X,Y)]>9)i=l.I(X,Y)}const s=of(l);if(i<0||s._dw===G.day+'.'+i)return false;s._dw=G.day+'.'+i;Juice.rustle(i,1);for(let k=0;k<5;k++)Juice.drop(i%l.W+rnd(),(i/l.W|0)+.7)}
 G.cup=70;Juice.noise({f:900,to:1500,d:.16,v:.05,q:.6});for(let k=0;k<3;k++)Juice.tone(420+k*130,{v:.022,d:.07,at:k*.05,from:.7});return true}
const hands=()=>G.cup>0?1:0;
function soak(l,x,y,v=.72){const i=l.I(x,y),s=of(l);if(l.wet)l.wet[i]=mx(l.wet[i]||0,v);if(s)s._M[i]=mx(s._M[i],mn(1,s._M[i]+.22));const p=l.plots&&l.plots.get(i);if(p)p.wet=1;l.dirty=true}
function pour(x,y){const l=L();if(!hands()||!cups(l)||!l.in(x,y))return false;x=fl(x);y=fl(y);G.cup=0;soak(l,x,y);for(let k=0;k<9;k++)Juice.drop(x+.5+(rnd()-.5)*.7,y+.6+(rnd()-.5)*.4);Juice.noise({f:2100,d:.2,v:.035,q:.6});for(let k=0;k<3;k++)Juice.tone(700+rnd()*500,{v:.02,d:.06,at:k*.05,from:.7});return true}
function drink(){if(!hands())return false;G.cup=0;Juice.noise({f:700,d:.09,v:.05,ty:'lowpass'});Juice.tone(240,{v:.03,d:.09,to:.7,at:.12});return true}
const fill=o=>{const l=L();if(!cups(l)||!o)return false;const s=of(l),g=s&&s._dug.get(o.i);if(!l.water[o.i]&&!(g&&g.f>.3))return false;for(let k=0;k<9;k++)Juice.drop(o.x+rnd(),o.y+rnd());return true};
// ---------- every frame
let sT=0,fT=0,dT=0;
function tick(l0,dt){if(G.cup>0){G.cup=G.cup-dt;if((dT-=dt)<0){dT=.5+rnd()*1.2;if(G.me)Juice.bit({x:G.me.x+(rnd()-.5)*.3,y:G.me.y+.05,z:.6,vx:0,vy:0,vz:0,g:13,c:'#8fd0dc',w:1,l:.5,d:1})}if(G.cup<=0)G.cup=0}
 const l=G.land,s=of(l);if(!s||l0!==l)return;if((fT-=dt)<0){fT=.5;if(flowTo(l,s,.035)||s._ch){s._ch=0;wetten(l,s)}if(!s.rain&&l.rain&&s.sent){s.rain=G.day;l.dirty=true}}
 for(const i of s.oil)if(rnd()<dt*.35)s._bub={i,t:G.time,u:rnd()};
 if(!G.me||Game.busy)return;let d=99;for(const q of s.sp)d=mn(d,Math.hypot(q.x+.5-G.me.x,q.y+.5-G.me.y)-q.p);
 // the murmur: small round drops over a breath of noise, gone nine steps away
 if(d<9&&(sT-=dt)<0){sT=.12+rnd()*.2;const k=clamp(1-d/9);if(k>.03){Juice.tone(430+rnd()*rnd()*1100,{v:.013*k*k+.002*k,d:.05+rnd()*.05,from:.72,sl:.03});if(rnd()<.5)Juice.noise({f:1200+rnd()*900,d:.5,v:.012*k,q:.5})}}}
// ---------- drawing
const C=['#2f6f8c','#57a3b8','#93d3dd','#dff6f8','#ffffff'],dot=(c,w,h=w,e=.12)=>Atlas.get('wa_'+c+w+'.'+h,()=>{const p=new Sculpt(w,h);p.rect(0,0,w,h,c,{flat:1,e});return p.bake({line:0})});
const A={
 // what the water has washed clean round the mouth: a few flat stones and a lip of pale mud
 rim:(v,D,f)=>{const p=new Sculpt(44,30,v+5),r=p.r,m=['#3a2f38','#5b4d50','#80706a','#a5958a','#c9bba9'],w=[mix(D[0],'#2a1c22',.35),mix(D[0],'#3a2a2c',.2),D[1],D[2],D[3]];const n=f?4:8;for(let k=0;k<n;k++){const a=f?.35+k/(n-1)*2.4+(hash2(k,v)-.5)*.3:Math.PI+.1+k/(n-1)*(Math.PI-.2),rx=11.5+hash2(k,v+2)*4,ry=6+hash2(k,v+4)*2;if(f&&k===1+v%2)continue;const s=1.5+hash2(k,v+6)*(f?1.6:2.6);p.ball(22+Math.cos(a)*rx,16+Math.sin(a)*ry,s+1.1,s*.78,hash2(k,v+8)<.45?w:m,{z:10+Math.sin(a)*5,t:-.2+hash2(k,v+9)*.5})}return p.bake()},
 heap:(v,D,h)=>{const p=new Sculpt(24,20,v+3);p.ball(12,14,9+h,4+h*1.5,D,{t:-.2});p.ball(9+v%3,12-h,5+h,3+h*1.2,D,{z:3,t:.1});for(let k=0;k<14;k++)p.px(3+hash2(k,v)*18,7+hash2(k,v+1)*10,D,hash2(k,v+2)*3-1,{z:30});return p.bake()},
 cup:()=>{const p=new Sculpt(7,4);p.rect(1,0,5,1,C[2],{flat:1,e:.1});p.rect(0,1,7,1,C[1],{flat:1});p.rect(1,2,5,1,C[0],{flat:1});p.px(2,0,C[4],0,{e:.3});return p.bake({line:0})}};
// the spring itself: a stem of water that comes in uneven pushes, breaks at the top and falls in drops
function jet(l,q,t,night,s){const X=(q.x+.5)*TS,Y=(q.y+.6)*TS,v=(q.x*7+q.y*13)%97,D=l.L.dirt,bu=s._burst&&s._burst.x===q.x&&s._burst.y===q.y?clamp(1-(t-s._burst.t)/7):0;
 const push=u=>{const a=vnoise(u*1.15,v)*.55+vnoise(u*4.3,v+3)*.45,c=(u+v)%8.3;return (.5+.62*a)*(c<.55?.35+c*.5:c<1.2?1.32-(c-.55)*.35:1)},top=17+q.p*8+bu*34,H=top*push(t);
 GL.sprite(Atlas.get('wa_rb'+v%3+l.n,()=>A.rim(v%3,D,0)),X,Y+9,{sink:0,z:Y-7,gy:Y-4});GL.sprite(Atlas.get('wa_rf'+v%3+l.n,()=>A.rim(v%3,D,1)),X,Y+9,{sink:0,z:Y+9,gy:Y+5});
 const tk=fl(t*13);for(let k=0;k<H;k++){const u=k/H,w=u<.22?3:u<.62?2:1,j=u>.25&&hash2(k>>1,tk)<.3?(hash2(k,tk+5)<.5?-1:1):0,a=hash2(k*3+1,fl(t*20)-k);GL.sprite(dot(C[u>.72?3:a<.22?3:a<.55?2:1],w,1),X+j,Y-k,{sink:0,flat:1,z:Y+1})}
 for(let k=0;k<5;k++)GL.sprite(dot(C[hash2(k,tk)<.5?4:3],1),X+rd((hash2(k,tk+2)-.5)*5),Y-H+rd((hash2(k,tk+9)-.6)*3),{sink:0,flat:1,z:Y+2});
 const n=fl(20+q.p*9+bu*30),g=190;for(let k=0;k<n;k++){const P=.62+hash2(k,v)*.4+q.p*.05+bu*.3,c=t/P+hash2(k,v+1),u=(c%1)*P,id=fl(c),t0=t-u,h=top*push(t0)*(.55+.5*hash2(k,id)),vz=Math.sqrt(2*g*h*.42),z=h*.6+vz*u-.5*g*u*u,vx=(hash2(k+9,id)-.5)*(34+q.p*9+bu*50),x=vx*u,dy=(hash2(k+5,id)-.42)*9*u/P;if(z<0)continue;const big=hash2(k,id+3)<.3;GL.sprite(dot(C[big?2:hash2(k+2,id)<.4?4:3],1,big?2:1),X+x,Y-z+dy,{sink:0,flat:1,z:Y+dy+3})}
 // foam where it falls back
 for(let k=0;k<7;k++){const u=(t*1.7+hash2(k,v+6))%1,a=hash2(k,fl(t*1.7+hash2(k,v+6)))*TAU,r=2+u*6;GL.sprite(dot(C[u<.4?4:3],u<.5?2:1,1),X+Math.cos(a)*r,Y+Math.sin(a)*r*.5,{sink:0,flat:1,z:Y-1,a:1-u*.7})}
 if(t-(q._r||-9)>.42||t<(q._r||0)){Object.defineProperty(q,'_r',{value:t,writable:true,configurable:true});if(GL.ripple)GL.ripple(X+(rnd()-.5)*6,Y+(rnd()-.5)*3,.5)}
 GL.light(X,Y-6,30+q.p*6,[.6,.85,1],.16+.2*night,0,10)}
function send(l,s){const N=l.N,a=s._a||(s._a=new Uint8Array(N*4));for(let i=0;i<N;i++){const k=i*4;a[k]=0;a[k+1]=0;a[k+2]=l.water[i]||l.floor[i]?0:s._C[i]*255;a[k+3]=0}for(const[i,q]of s._dug){a[i*4]=110+q.d*34;a[i*4+1]=q.f*255}for(const B of s._bas){const v=s.bas[B.i]||0;if(v>.03)for(let k=0;k<B.o.length*mn(1,v*2);k++)a[B.o[k]*4+3]=mn(120,mx(a[B.o[k]*4+3],40+v*260-k*2))}for(const i of s.oil)a[i*4+3]=255;for(const q of s.sp)for(const[c,b]of N8){const i=l.I(q.x+c,q.y+b);if(!l.water[i])a[i*4+3]=mx(a[i*4+3],b>0?92:60)}GL.data('dH',l.W,l.H,a,true);s._seen=1;s._any=1}
let mist=0;
function draw(l,e){const s=of(l);if(!s||l!==G.land){mist=0;return}const{x0,x1,y0,y1,t,night}=e,see=(x,y,q=3)=>x>x0-q&&x<x1+q&&y>y0-q&&y<y1+q;if(!s._seen||GL.wa!==l){GL.wa=l;send(l,s)}
 const h=hc();for(const q of s.sp)if(see(q.x,q.y))jet(l,q,t,night,s);
 for(const[i,n]of s._up){const x=i%l.W,y=i/l.W|0;if(see(x,y))GL.sprite(Atlas.get('wa_hp'+(i%5)+n+l.n,()=>A.heap(i%5,l.L.dirt,n)),(x+.5)*TS,(y+1)*TS+1,{sink:1})}
 for(const i of s.oil){const x=i%l.W,y=i/l.W|0,b=s._bub;if(b&&b.i===i&&t-b.t<.9){const u=(t-b.t)/.9;GL.sprite(dot(u<.8?'#4a4458':'#8a7fa8',u<.4?2:3,2,0),(x+.3+b.u*.4)*TS,(y+.55+b.u*.15)*TS,{sink:0,flat:1,z:y*TS})}}
 if(G.cup>0&&G.me&&!G.deep){const m=G.me;GL.sprite(Atlas.get('wa_cup',A.cup),m.x*TS+(m.dir===2?(m.flip?-6:6):0),(m.y-.66)*TS+(m.mv&&fl(m.step)%2?-1:0),{sink:0,flat:1,z:m.y*TS+(m.dir===1?-2:4)})}
 // dew: small lights that sit on the leaves until the sun has them
 const w=dewy();if(w>.05&&!l.rain){let n=0;for(let y=y0;y<y1&&n<90;y++)for(let x=x0;x<x1&&n<90;x++){const i=y*l.W+x;if(!l.live[i]||l.age[i]<4)continue;const sp=SP(l.live[i]);if(!sp)continue;const f=Seeds.foot(i,l),H=mn(3,Flora.height?Flora.height(sp.look):1.2)*(.35+.65*clamp(l.age[i]/12)),k=i===l.homeI?4:2;for(let c=0;c<k;c++){if(hash2(i,c+G.day)>.35+w*.6)continue;const b=(t*.35+hash2(i,c+9)*7)%1;n++;GL.sprite(dot(b<.12?'#ffffff':'#bfe6ee',1,1,b<.12?.9:.25),(f.x+(hash2(i,c+3)-.5)*.5)*TS,(f.y-H*(.25+.6*hash2(i,c+5)))*TS,{sink:0,flat:1,z:f.y*TS+6,a:.55+.45*w})}}}
 // over deep water a thread of mist stands at dawn, on some days
 if(h>4.6&&h<8)for(const v of s.vein)if(v.k==='w'&&!v.hit&&see(v.x,v.y,1)&&hash2(v.x*3+v.y,G.day)<.6&&rnd()<.16)Juice.bit({x:v.x+.5+(rnd()-.5)*.7,y:v.y+.6,z:.05,vx:(rnd()-.5)*.12,vy:0,vz:.35,g:-.05,c:'#cfd8de',w:rnd()<.4?2:1,l:2.2+rnd()});
 // small flies over water that has been there a while
 if(h>8&&h<19&&!l.rain)for(const q of s.sp)if(q.p>.35&&see(q.x,q.y))for(let k=0;k<mn(5,1+q.p*2);k++){const a=t*(1.4+k*.37)+k*2.1,r=9+Math.sin(t*.9+k)*5;GL.sprite(dot('#2a2230',1,1,0),(q.x+.5)*TS+Math.cos(a)*r+Math.sin(t*5.3+k)*2,(q.y+.2)*TS+Math.sin(a*1.3)*r*.4-8,{sink:0,flat:1,z:(q.y+1.2)*TS})}
 const near=clamp(((s.n||0)-45)/220),up=h>3.6&&h<9.2?Math.sin(clamp((h-3.6)/5.6)*Math.PI):h>20||h<=3.6?.25:0;mist=l.rain?0:near*up}
// ---------- on the graphics card: what was dug, the skin on the mud, tar, and the mist
let P=null,Q=null;const FS=e=>e.HEAD+e.NOISE+`
in vec2 uv;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
uniform vec2 res,cam,size;uniform float time;uniform sampler2D dA,dH,dS,dW;uniform vec3 dirt[5],grass[5];
vec3 pal(vec3 p[5],float l){return p[int(clamp(l,0.,4.))];}
float wb(vec2 t){return(fbm(t*1.7)-.5)*.34+(vn(t*3.2)-.5)*.14;}
void main(){
 vec2 p=floor(vec2(uv.x,1.-uv.y)*res)+cam,t=p/16.,tuv=t/size;vec4 A=texture(dA,tuv),H=texture(dH,tuv);
 float wob=(fbm(t*1.7)-.5)*.7+(vn(p/5.)-.5)*.16;if(A.g+wob*.3>.42||H.r+H.b+H.a<.01)discard;
 vec4 I=texelFetch(dH,ivec2(clamp(floor(t),vec2(0),size-1.)),0);vec3 c,n=vec3(0,0,1);float hh=h21(p),w2=wb(t);
 if(H.a+w2*.8>.62){ // tar. Slow, with a skin that catches the light in bands
  float up=0.;for(int i=1;i<4;i++){vec2 q=t-vec2(0,float(i)/16.);if(texture(dH,q/size).a+wb(q)*.8<=.62){up=float(i);break;}}
  float b=vn(p/vec2(11.,4.)+vec2(time*.05,0.)),r=vn(p/vec2(15.,6.)-vec2(0.,time*.03)+30.);c=vec3(.055,.045,.07);if(b>.6)c=mix(c,vec3(.2,.17,.28),.6);if(r>.7)c=vec3(.24,.2,.16);if(r>.78)c=vec3(.16,.26,.27);if(up>0.)c=pal(dirt,0.)*.5;
  o0=vec4(c,1);o1=vec4(.5+(b-.5)*.1,.5,0.,.25);return;}
 float m=H.r+w2*.75;
 if(m>.34){ // dug. The far side shows its cut, the floor lies in shade
  float d=max(1.,floor((max(I.r,H.r)*255.-110.)/34.+.5)),up=0.,wall=d<1.5?2.:d<2.5?4.:d<3.5?6.:8.;for(int i=1;i<9;i++){vec2 q=t-vec2(0,float(i)/16.);if(texture(dH,q/size).r+wb(q)*.75<=.34&&texture(dA,q/size).g<.4){up=float(i);break;}}
  float side=0.;for(int i=1;i<3;i++){vec2 q=t-vec2(float(i)/16.,0);if(texture(dH,q/size).r+wb(q)*.75<=.34&&texture(dA,q/size).g<.4)side=1.;}
  if(up>0.&&up<=wall){float k=up/wall;c=pal(dirt,2.-k*1.9+(vn(p/vec2(5.,2.))-.5)*1.4)*(1.02-.34*k);n.y=.5;}
  else{c=pal(dirt,d<1.5?1.+floor(vn(p/3.)*1.9):floor(vn(p/3.)*1.8))*(d<1.5?.9:d<2.5?.74:d<3.5?.56:.42);if(side>0.)c*=.76;if(hh>.94)c*=1.25;}
  float f=H.g+(vn(p/4.)-.5)*.2;if(f>.16&&!(up>0.&&up<=wall)){float r=vn(vec2(p.x/9.+time*.2,p.y/3.));bool deep=f>.38;c=deep?mix(vec3(.2,.27,.31),pal(dirt,0.),.3):c*vec3(.6,.62,.68);if(deep&&r>.68)c+=vec3(.1,.16,.17);o0=vec4(c,deep?1.:.5);o1=vec4(.5+(vn(p/5.+time*.4)-.5)*.1,.5+(vn(p/4.-time*.3)-.5)*.1,0.,deep?.25:0.);return;}
  o0=vec4(c,1);o1=vec4(normalize(n).xy*.5+.5,0,0);return;}
 if(m>.2&&H.r>.02){vec2 q=floor(p/vec2(3.,2.));if(h21(q+17.)<(m-.17)*4.2){float k=mod(p.y,2.);c=pal(dirt,k<1.?3.+h21(q):1.4);o0=vec4(c,1);o1=vec4(.5,k<1.?.35:.6,0,0);return;}}
 float g=A.r+wob*.42;if(g>.32)discard;
 float sh=H.a+w2*.3;if(sh>.2&&H.a<.5){ // where water stands just under the mud
  float a=vn(p/vec2(17.,7.)+3.),b=vn(p/vec2(7.,3.)+vec2(time*.12,0));if(a*.55+sh>.6){c=mix(pal(dirt,0.)*.74,vec3(.3,.36,.42),b>.62?.5:.12);o0=vec4(c,.42);o1=vec4(.5+(b-.5)*.2,.45,0,0);return;}}
 // the skin: dull green and grey flecks in patches, closing up as it thickens
 float s=texture(dS,tuv).r;if(s>.47)discard;float k=H.b*(.72+.5*(fbm(t*2.3+11.)-.2));if(k<.1)discard;
 vec2 q=floor((p+vec2(vn(p/4.),vn(p/4.+9.))*2.)/vec2(3.,2.));float r=h21(q+90.),cl=vn(p/6.+50.);if(r*.62+(1.-cl)*.5>k*.86+.04)discard;
 vec3 gr=mix(pal(grass,.4+r*1.7),vec3(.33,.36,.27),.52),li=mix(vec3(.6,.62,.5),pal(dirt,3.),.4);c=h21(q+7.)>.86?li:gr;if(hh>.8)c*=.86;
 o0=vec4(c,1);o1=vec4(.5,mod(p.y,2.)<1.?.42:.56,0,0);
}`;
const FM=e=>e.HEAD+e.NOISE+`
in vec2 uv;out vec4 o;uniform vec2 res,cam,size;uniform float time,k;uniform vec3 col;uniform sampler2D dW;
void main(){vec2 p=floor(vec2(uv.x,1.-uv.y)*res)+cam,t=p/16.;float w=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++)w+=texture(dW,(t+vec2(i,j)*2.2)/size).r;w=smoothstep(.12,.5,w/9.);if(w<.01)discard;
 float b=vn(vec2(p.x/70.+time*.035,p.y/11.))*.6+vn(vec2(p.x/38.-time*.05,p.y/6.+7.))*.4;float a=clamp((b-.36)*2.4,0.,1.)*w*k;a=floor(a*5.+bayer(p)*.9)/5.;if(a<=0.)discard;o=vec4(col,min(.5,a*.52));}`;
if(typeof GL!=='undefined'&&GL.hook){GL.hook.ground.push((gl,e)=>{const l=typeof L==='function'&&L();if(!on(l)||GL.wa!==l||!e.data||!e.data.dH||!e.data.dS)return;if(!P)P=e.prog(e.FSV,FS(e));const u=P.u;gl.useProgram(P.p);gl.bindVertexArray(e.empty);gl.uniform2f(u.res,e.w,e.h);gl.uniform2f(u.cam,...e.cam);gl.uniform2f(u.size,l.W,l.H);gl.uniform1f(u.time,e.time);e.bind(u.dA,e.data.dA,0);e.bind(u.dH,e.data.dH,1);e.bind(u.dS,e.data.dS,2);gl.uniform3fv(u.dirt,l.pal.dirt);gl.uniform3fv(u.grass,l.pal.grass);gl.drawArrays(gl.TRIANGLES,0,3)});
 if(GL.hook.air)GL.hook.air.push((gl,e)=>{const l=typeof L==='function'&&L();if(mist<.03||!on(l)||GL.wa!==l||!e.data||!e.data.dW)return;if(!Q)Q=e.prog(e.FSV,FM(e));const u=Q.u,n=G.hour<5.4||G.hour>20;gl.useProgram(Q.p);gl.bindVertexArray(e.empty);gl.uniform2f(u.res,e.w,e.h);gl.uniform2f(u.cam,...e.cam);gl.uniform2f(u.size,l.W,l.H);gl.uniform1f(u.time,e.time);gl.uniform1f(u.k,mist);gl.uniform3f(u.col,...(n?[.36,.42,.58]:[.9,.84,.8]));e.bind(u.dW,e.data.dW,0);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND)})}
// ---------- laid over the older rules. Lands before version 3 never notice
{const P=Land.prototype,step=P.step,flow=P.flow;
 P.flow=function(){if(!on(this))return flow.call(this);const s=of(this);wetten(this,s)};
 P.step=function(b=1){if(!on(this))return step.call(this,b);const s=of(this),k=typeof G!=='undefined'&&G.land&&G.land!==this?3:1;s._b=k;damp(this,s,k);wetten(this,s);return step.call(this,b*K.spread)};
 if(typeof Soil!=='undefined'){const work=Soil.work,feed=Soil.feed,ly=Soil.lay,far=Soil.adopt;
  Soil.work=function(l,b){return on(l)?earth(l,of(l)._b||1):work.call(this,l,b)};
  Soil.lay=function(l){return on(l)?lay(l,l.I(...l.plantAt)):ly.call(this,l)};
  // rotting things feed what is alive already. Dead ground takes a crumb of it
  Soil.feed=function(l,x,y,r,k=.1){if(!on(l))return feed.call(this,l,x,y,r,k);const s=of(l),R0=Math.ceil(r=mn(2,r||1.5));for(let b=-R0;b<=R0;b++)for(let a=-R0;a<=R0;a++){const X=fl(x)+a,Y=fl(y)+b;if(!l.in(X,Y))continue;const i=l.I(X,Y),d=Math.hypot(X+.5-x,Y+.5-y);if(d>r+.5||l.floor[i]||l.can[i]||l.water[i])continue;const v=l.soil[i],q=k*clamp(1.25-d/(r+.5));l.soil[i]=v>=Soil.CRUMB?mn(1,v+q*.4):s._e[i]>.12?mn(Soil.CRUMB+.01,v+q*.14):mn(.2,v+q*.05)}l.dirty=true}}
 if(typeof Beasts!=='undefined'){const add=Beasts.add;Beasts.add=function(l,k){if(on(l)&&(k==='frog'||k==='turtle')&&life(l)<1)return;return add.call(this,l,k)}}
 if(typeof Wild!=='undefined'&&Wild.stock){const st=Wild.stock;Wild.stock=function(l){if(on(l)&&life(l)<2)return;return st.call(this,l)}}}
// 0 nothing lives in the water, 1 a pool has lasted some days, 2 long enough for fish
const life=l=>{const s=of(l);return!s?2:s.life>=K.fish?2:s.life>=5?1:0};
return{K,on,of,scoop,pour,hands,drink,fill,lay,dug,piled,front,life,morning,tick,draw,dewy,
 springAt:(l,x,y)=>{const s=of(l);return!!s&&isSpring(s,fl(x),fl(y))},takes:(l,i)=>Soil.ok(l,i)&&!l.water[i],rained:l=>{const s=of(l);return!s||!!s.rain},at:(l,x,y)=>{const s=of(l);return s&&l.in(x,y)?s._M[l.I(x,y)]:0},
 init(){for(const l of G.lands||[])if(on(l)){const s=of(l);wetten(l,s);s._seen=0;l.dirty=true}},
 // tar stops you; a deep hole does not, it can be climbed
 block:(l,x,y)=>{const s=on(l)&&l.ex&&l.ex.water;return!!(s&&s.oil&&s.oil.length&&s.oil.includes(l.I(x,y)))}}})();
