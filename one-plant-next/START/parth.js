// ---------- what care does at the foot of a wall. Leaves cut and left lying round a plant, damp ground and a neighbour of another kind: each morning of that it gains,
// and grows into the next larger form of its kind. The shade of the wall is what makes it reach. No leaves, no gain: this never happens by itself
const STEPS=[2.6,6.4,13];
// a tall kind takes its time: until then it is seen as the young thing it is and carries nobody. In sixths of a day
const YOUNG=13,mayAge=s=>Flora.tier(s.look)<STEM?10:25+mx(0,Flora.height(s.look)-2.4)*YOUNG,young=(l,i,s)=>l.age[i]<100&&i!==l.homeI&&!l.can[i]&&v3(l)&&!l.deep&&l.age[i]<mayAge(s);
const stageOf=v=>v>=STEPS[2]?3:v>=STEPS[1]?2:v>=STEPS[0]?1:0;
function tended(l){if(!v3(l)||l.deep)return null;const x=st(l);if(l._tn&&l._tn.src===x.tn)return l._tn;const m=new Map();x.tn=Array.isArray(x.tn)?x.tn:[];for(const q of x.tn)if(Array.isArray(q)&&q[0]>=0&&q[0]<l.N)m.set(q[0],q);m.src=x.tn;Object.defineProperty(l,'_tn',{value:m,configurable:true,writable:true,enumerable:false});return m}
// the larger form: at least as tall as what stands there now
function taller(l,i,s){const m=l._tn||tended(l);if(!m||!m.size)return s;const q=m.get(i);if(!q||q[2]!==(s.id|0))return s;let r=stageOf(q[1]),e=s;if(!r||typeof Forest==='undefined'||!Forest.elder)return s;for(;r>0;r--){const f=Forest.elder(s,r-1);if(f!==s&&Flora.height(f.look)>Flora.height(e.look)){e=f;break}}return e}
// a plant somebody has looked after is not lost in the crowd
const cared=(l,i)=>{const q=l._tn.get(i);return!!q&&q[1]>=1&&q[2]===l.live[i]};
// a wall close by that throws shade here: to the north or at either side, not to the south
const inShade=(l,i)=>{const W=l.W,h=l.wall[i];for(const d of[-W,-2*W,1,2,-1,-2]){const j=i+d;if(j>0&&j<l.N&&(l.face[j]||l.bank[j]||l.wall[j]>h))return true}return false};
function tendDay(l){const m=tended(l),gd=typeof Guild!=='undefined'&&Guild.of(l),w=W_()&&W_().of(l);if(!m||!l.face)return;const W=l.W,lit=gd?gd._lt:new Map(),seen=new Set();
 for(const i of lit.keys()){const damp=mx(l.wet[i],w&&w._M?w._M[i]:0)>.25;
  // leaves on dead ground turn to earth, quicker where it is damp
  if(!l.solid[i]&&!l.water[i]&&!l.floor[i]&&l.soil[i]>.05&&l.soil[i]<Soil.CRUMB+.05)enrich(l,i,damp?.14:.05);
  for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const j=i+a+b*W;if(j>W&&j<l.N-W&&l.live[j])seen.add(j)}}
 for(const i of seen){const id=l.live[i];if(l.age[i]<6||!inShade(l,i))continue;let n=0,k=0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const j=i+a+b*W;if(lit.has(j)&&mx(ab(a),ab(b))<2)n++;const q=l.live[j];if(q&&q!==id&&l.age[j]>5)k=mx(k,gd&&Guild.kind(q).feed>.25?1:.6)}
  const damp=mx(l.wet[i],w&&w._M?w._M[i]:0)>.3,g=(.3+.1*mn(n,3)+(damp?.45:0)+.45*k)*(gd?clamp(Guild.vigour(l,i)/100,.75,1.2):1);let q=m.get(i);if(!q||q[2]!==id){q=[i,0,id];m.set(i,q)}q[1]=+mn(12,q[1]+g).toFixed(2);l.root[i]=mx(l.root[i],200);l.age[i]=mn(250,l.age[i]+rd(g*2.6))}
 for(const[i,q]of m)if(l.live[i]!==q[2])m.delete(i);const x=st(l);x.tn=[...m.values()];m.src=x.tn}
function enrich(l,i,v){l.soil[i]=mn(.7,l.soil[i]+v);const w=W_()&&W_().of(l);if(w&&w._s0)w._s0[i]=mx(w._s0[i],l.soil[i])}
// a cutting put on dead ground is no plant, it is leaves. Three of them make earth. At the foot of a plant by a wall it is leaves too: nothing there is planted over
const LEAF=['#4c7a3e','#7aa851','#96bc5c'];
function layLeaves(l,i,id){if(typeof Guild==='undefined'||!v3(l)||l.deep||l.solid[i]||l.water[i]||l.plots.has(i)||l.floor[i]||i===l.homeI&&!l.live[i])return false;
 const wall=against(l,i),q=wall&&heaps(l).get(i),put=()=>{Guild.lay(l,i);if(wall)throwOn(l,i);l.dirty=true;Juice.sound('leaf');Juice.leaves(i%l.W+.5,(i/l.W|0)+.8,6,LEAF);return true};
 if(l.live[i])return(q||l.age[i]>5&&(wall||inShade(l,i)))&&i!==l.homeI?put():false;
 if(l.can[i]||l.busy[i]||l.keep[i])return false;const s=id&&SP(id);
 // a heap stays a heap, and where this kind could not live, it is only leaves
 if(q&&q[1]>.3||wall&&s&&Soil.ok(l,i)&&l.miss(i,s)>.25)return put();
 if(Soil.ok(l,i))return false;enrich(l,i,.16);return put()}
// ---------- the heap. Leaves thrown on leaves, at a plant that stands right against a wall: each night they sink together and rot, and the earth there is a little higher.
// One day adds only so much, however many are thrown. st.hp=[[tile, height in tiles, leaves since last morning]]
const HEAP=.5,HTOP=6.5;
function heaps(l){if(!v3(l)||l.deep)return null;const x=st(l);if(l._hp&&l._hp.src===x.hp)return l._hp;const m=new Map();x.hp=Array.isArray(x.hp)?x.hp:[];for(const q of x.hp)if(Array.isArray(q)&&q[0]>=0&&q[0]<l.N&&q[1]>=0)m.set(q[0],q);m.src=x.hp;Object.defineProperty(l,'_hp',{value:m,configurable:true,writable:true,enumerable:false});return m}
const against=(l,i)=>{const x=i%l.W,y=i/l.W|0;let b=null;for(const[a,c]of DIR)if(isWall(l,x+a,y+c)){const B=beyond(l,x,y,a,c,1);if(B&&B.rise>0&&(!b||B.rise<b.rise))b={...B,dx:a,dy:c}}return b};
const keepH=(l,m)=>{const x=st(l);x.hp=[...m.values()];m.src=x.hp};
function throwOn(l,i){const m=heaps(l);if(!m||!against(l,i))return;let q=m.get(i);if(!q){q=[i,0,0];m.set(i,q)}q[2]++;keepH(l,m)}
function heapDay(l){const m=heaps(l);if(!m||!m.size)return;const w=W_()&&W_().of(l);for(const[i,q]of m){const n=q[2],B=against(l,i);if(n){const damp=mx(l.wet[i],w&&w._M?w._M[i]:0)>.3;q[1]=+mn(HTOP,B?B.rise-.4:HTOP,q[1]+mn(HEAP,n*.1)*(damp?1.1:1)).toFixed(2);q[2]=0;enrich(l,i,.1);for(const d of[1,-1,l.W,-l.W]){const j=i+d;if(j>0&&j<l.N&&!l.solid[j]&&!l.water[j]&&!l.floor[j]&&!isWall(l,j%l.W,j/l.W|0))enrich(l,j,.08)}}else if(q[1]<.05)m.delete(i)}keepH(l,m)}
// a slope of old leaves is as good to go up as a tree, and slower
const heapAt=(l,x,y)=>{const m=heaps(l);if(!m||!m.size)return 0;const q=m.get(y*l.W+x);return q&&q[1]>.8?q[1]:0};
GRIP.push((l,x,y)=>{let h=0;const z=l.wall[l.I(x,y)];for(const[a,b]of[[0,0],...DIR])if(l.in(x+a,y+b)&&l.wall[l.I(x+a,y+b)]===z)h=mx(h,heapAt(l,x+a,y+b));return h?{h,slow:1.35}:0});
// low, wide, crumbling: dark earth inside, leaves lying every way over it, brown below and the newest on top. k: half tiles high, g: some are from today
function heapArt(k,v,D,g){const h=8*k,W=rd(26+h*1.9),toe=mn(9,3+k*.7),H=rd(h+toe+5),p=new Sculpt(W+8,H+4,v*13+k),cx=W*(.5+(v%3-1)*.09)+4,L=[['#1c1416','#35241d','#553a26','#7a5834','#9c7a48'],['#241614','#46281c','#6e3e24','#96603a','#b98a58'],['#1e1c16','#38351f','#59532d','#7d7440','#a29a5e'],['#14211a','#23402a','#376034','#578441','#84a854']];
 const S=v*7.3+k*3.1,side=x=>{const d=x+.5-cx;return ab(d)/(d<0?cx-3:W+5-cx)};
 // how high the heap is above its foot here, and where its foot lies: nearer in the middle, further back at the ends
 const top=x=>{const u=mn(1,side(x)),b=Math.pow(1-Math.pow(u,1.75),1.45);return h*b*(.8+.3*vnoise(x/8+S,4))+2.4*vnoise(x/3.1+S,9)*(1-u)},foot=x=>{const u=mn(1,side(x));return H-toe*(1-Math.sqrt(1-u*u*.96))-2*vnoise(x/5+S,21)};
 for(let x=2;x<W+6;x++){if(side(x)>=1)continue;const f=foot(x),t=f-top(x),sl=(top(mn(W+5,x+3))-top(mx(3,x-3)))/6;for(let y=fl(t);y<=f;y++){const q=(y-t)/mx(1,f-t);p.set(x,y,4+q*5,clamp(-sl*.55,-.7,.7),clamp(-.35+q*.75,-.5,.45),q>.8?D:L[0],(vnoise(x/4+S,y/3)-.5)*1.1-.35)}}
 // leaves from the top down, so that the lower ones lie over the feet of the upper ones
 const n=rd(W*(h+toe)*.075)+8,o=[];for(let q=0;q<n;q++){const u=hash2(q*3+v,k*5+1),x=4+u*W,f=foot(x),t=f-top(x),w=Math.pow(hash2(q*7+k,v+13),1.15);if(side(x)>=.98)continue;o.push([x,t+(f-t)*w,w,q])}o.sort((a,b)=>a[1]-b[1]);
 for(const[x,y,w,q]of o){const c=hash2(q,v*3+2),e=hash2(q*11,k+7),fresh=g&&w<.42&&c<.62||w<.16&&c<.35,m=fresh?L[3]:c<.34?L[0]:c<.62?L[1]:c<.86?L[2]:D,a=(e-.5)*2.3,l=2.2+e*2.4+(k>4?.8:0),s=hash2(q,v+31)<clamp(.5+(x-cx)/W*1.3,.12,.88)?1:-1,X=x+Math.cos(a)*l*s,Y=y+Math.sin(ab(a))*l*.55+.6;p.stroke([[x,y],[(x+X)/2,(y+Y)/2-.7],[X,Y]],1.25+e*.5,.5,m,{z:12+y*.2,t:(c*7%1-.5)*.8+(1-w)*.45-w*.2})}
 // what rolled off lies round the foot
 for(let q=0;q<7+k*2;q++){const x=clamp(rd(cx+(hash2(q*5+v,k)-.5)*W*1.06),1,W+5),y=rd(mn(H+2,foot(clamp(x,3,W+5))+hash2(q,v+4)*4)),m=q%4?L[q%3]:g?L[3]:D;p.px(x,y,m[2]);p.px(x+1,y,m[q%2?3:1]);if(q%3===0)p.px(x+1,y-1,m[3])}
 return p.bake({line:0})}
function drawHeaps(l,see,D){const m=heaps(l);if(!m)return;for(const[i,q]of m){const x=i%l.W,y=i/l.W|0;if(!see(x,y,8))continue;const h=q[1]+mn(.3,q[2]*.05),k=mx(1,mn(12,rd(h*2)));if(h<.12&&!q[2])continue;const B=q[3]!==undefined?null:against(l,i),v=i%5,s=sprite('st_hp'+l.n%5+'.'+k+'.'+v+(q[2]?'g':''),()=>heapArt(k,v,D,q[2]>0));GL.sprite(s,(x+.5+(B?B.dx*.45:0))*TS,(y+(B&&B.dy>0?1.5:1.1))*TS+3,{sink:0,band:5,z:(y+.25)*TS,gy:(y+.8)*TS})}}
