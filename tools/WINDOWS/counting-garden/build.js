// the counting display, out of plants only. Every ability is one the game has; no rule of the game is touched here.
window.SEGBUILD=(LY)=>{const l=G.land,W=l.W;const bad=i=>l.solid[i]||l.water[i]||l.can[i]||l.plots.has(i)||l.live[i]||(l.floor&&l.floor[i]);let b=null,bd=1e9;
 for(let y=10;y<l.H-26;y++)for(let x=22;x<W-22;x++){const d=Math.hypot(x-l.pod[0],y-l.pod[1]);if(d>=bd||d<26)continue;let ok=1;const w0=l.wall?l.wall[y*W+x]:0;for(let v=-9;v<=25&&ok;v++)for(let u=-20;u<=20;u++){const i=(y+v)*W+x+u;if(bad(i)||l.wall&&l.wall[i]!==w0){ok=0;break}}if(ok){bd=d;b=[x,y]}}if(!b)return null;const[cx,cy]=b;
 l.props=l.props.filter(p=>Math.abs(p.x-cx)>21||Math.abs(p.y-cy-8)>19);l.beasts.length=0;
 const add=(name,look,o)=>addSpecies({name,note:'',rule:'',genes:[],parent:1,rar:0,count:0,best:0,day:1,fate:'small',look:{form:'weed',hue:108,bloom:38,seed:3,petal:0,flowers:1,...look},...o});
 const X=add('Lantern sprout',{form:window.XF||'bell',hue:112,bloom:window.XB||128,sat:.34,lit:.33,seed:11},{hab:[{on:'watered',to:'itself',do:'light',amt:1,cost:'thirsty',then:{do:'open',to:'itself'}},{on:'neighbour flowers',to:'itself',do:'light',amt:1,cost:'thirsty',then:{do:'open',to:'itself'}}]}),
  D=add('Waker',{form:'star',hue:120,bloom:300,seed:12},{hab:[{on:'watered',to:'itself',do:'open',amt:1,cost:'thirsty'}]}),
  H=add('Hearth sprout',{form:'tulip',hue:80,bloom:14,seed:13},{hab:[{on:'neighbour flowers',to:'ground',do:'warm',amt:1}]}),
  pass=(n,h,sp)=>add(n,{hue:h,sat:.4,lit:.38,bloom:(h*7)%360,seed:20+h%50},{use:{id:'wire'+n,v:'pass',a:{what:'water',speed:sp},on:'warm',k:[1,1]}});
 const Z=[0,1,2,3,4].map(k=>pass('Slow runner '+(k+1),92+k*9,1)),S=LY.S.map((_,k)=>pass('Runner '+(k+7)%10,96+k*5,8));
 const put=(q,s,a=60)=>{const i=(cy+q[1])*W+cx+q[0];l.live[i]=s.id;l.age[i]=a;l.root[i]=255;l.wet[i]=.05;return i};
 const seg={};for(const q of LY.X)(seg[q[2]]=seg[q[2]]||[]).push(put(q,X));const Di=LY.D.map(q=>put(q,D)),Hi=LY.W.map(q=>put(q,H));LY.Z.forEach((P,k)=>P.forEach(q=>put(q,Z[k%5])));LY.S.forEach((P,k)=>P.forEach(q=>put(q,S[k])));
 for(let i=0;i<l.N;i++)if(l.live[i])Tend.mark(l,i);l.count();l.dirty=true;return window.SEG={cx,cy,seg,Di,Hi,
  dry(){const st=Season.state(l);st.f=[];for(const i in l.live)break},
  read(){const R=Habit.of(l),on={};for(const s in seg)on[s]=seg[s].filter(i=>R.V.some(v=>v.k==='lamp'&&v.of===i&&R.t-v.t0<v.dur-.6)).length;const k=Object.keys(on).filter(s=>on[s]>=3).sort().join('');const T={abcdef:0,bc:1,abdeg:2,abcdg:3,bcfg:4,acdfg:5,acdefg:6,abc:7,abcdefg:8,abcdfg:9,'':'-'};return[k in T?T[k]:'?'+k,Object.entries(on).map(q=>q.join('')).join(' ')]}}};
