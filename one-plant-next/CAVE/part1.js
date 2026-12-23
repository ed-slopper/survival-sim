'use strict';
// ---------- the way down. The ground has sunk a little; whoever digs there for days breaks into a cave the mud has left.
// Several caves, one under the other, each dug open from the one above. At the bottom an odd hole, and a rope to go down it.
// Nothing here is given and nothing has a name. Light: a plant left in the dark learns to glow. Rope: a plant at the edge of the hole sends a runner down.
// In the save: land.ex.cave[v] = {pit:{n,d,q,w}, open, lv:[{x:how far the floor is dug,bites:[[x,y]..]}], pl:[{k,x,y,s,n,d,ro}], rope, saw}, G.glow={s,n} the cuttings you carry, v.grow what is planted in a ruin
const Cave=(()=>{
const ab=Math.abs,fl=Math.floor,mn=Math.min,mx=Math.max,rd=Math.round,hy=(a,b)=>Math.sqrt(a*a+b*b);
const T={names:['Wick','Low Wick','Sallowlamp']},PA=typeof Pale!=='undefined'?Pale:{shine:()=>0,lamp:()=>null,lighter:id=>id,init(){},morning(){},draw(){},em:()=>0},UN=()=>typeof Under!=='undefined'?Under:null;
const Q=4,W=64,H=52,LEVELS=[4,3,4,3,4],DAYS=3,QUOTA=24;
// each land its own earth. t: mixed into the ground of that land. v: colour of what glints in the walls, and how much. r: roots
const EARTH=[{t:['#24171d','#432b2b','#694738','#91674b','#b98f68'],v:['#b98a52',.12],r:1},{t:['#3c3038','#6a5557','#978079','#c1aea0','#eadfce'],v:['#fff6e8',.62],r:.4},
 {t:['#17122a','#2b2140','#433358','#5f4c74','#83709a'],v:['#8f6ad0',.16],r:1.3},{t:['#1e2742','#36446a','#567096','#86a4c0','#c6dcea'],v:['#e8fbff',.5],r:.3},{t:['#231f2a','#403a42','#655c5c','#8c8078','#b8aa98'],v:['#7f9a94',.14],r:.6}];
// the mud came in floods, and every flood had its own colour. Deeper is older. per level: what the floor leans to, and the beds in its walls (last number: how much gravel)
const BEDS=[['#8a5230',['#a5683a','#8d4a30','#b98a52','#6f4a3c','#9a7a5e','#7c3f2e'],.1],['#5d4a5e',['#6a5270','#8a6a62','#54435c','#a08a86','#7a4a44','#8f7a94'],.16],['#7d766f',['#9b958c','#6f6a6a','#b4ac9e','#84705a','#5c5a62','#a39a92'],.34],['#454a55',['#4a515e','#5d5a58','#39404c','#74706c','#54463e','#636d78'],.22],['#3a3f3c',['#46504a','#39423f','#5e5a4c','#2f3638','#6a6a5c','#4d443a'],.26]];
const vec=(a)=>new Float32Array(a.flatMap(c=>hex(c).map(q=>q/255))),earth=n=>EARTH[(n||0)%5],MIX=new Map(),pal=l=>{const n=l.n%5;if(!MIX.has(n)){const e=earth(n),D=l.L.dirt.map((c,i)=>mix(c,e.t[i],.62)),v=hex(e.v[0]).map(q=>q/255);MIX.set(n,{D,v:new Float32Array([...v,e.v[1]])})}return MIX.get(n)};
// ---------- what is kept
const layers=(l,k)=>{const m=pal(l),B=BEDS[mn(k||0,BEDS.length-1)],n=l.n%5,own=n?.45:0,mixD=B[1].map((c,i)=>mix(c,m.D[1+i%4],own+.1));return{D:m.D.map((c,i)=>mix(c,mix(B[0],i<2?'#0c0a10':'#f0e6d6',[.72,.42,0,.3,.55][i]),n?.3:.55)),v:m.v,s:vec(mixD),g:B[2]}};
const v3=l=>!!(l&&l.v3&&!l.deep&&!l.kind),st=(l,v)=>{const e=l.ex=l.ex||{},c=e.cave=e.cave||{},s=c[v]=c[v]||{};s.pit=s.pit||{n:0,d:0,q:0,w:0};s.lv=s.lv||[];s.pl=s.pl||[];return s};
const vaultOf=(l,id)=>(l.vaults||[]).find(v=>v.id===id),sunks=l=>v3(l)&&l.sunk||[],mouthV=l=>!v3(l)||!l.mouth?null:l.mouthV!==undefined?l.mouthV:((l.vaults||[]).find(v=>v.th==='cinema')||(l.vaults||[])[0]||{id:0}).id,ways=l=>{const m=mouthV(l);return m===null?sunks(l):[{x:l.mouth[0],y:l.mouth[1],v:m,mouth:1},...sunks(l).filter(q=>q.v!==m)]},levels=l=>LEVELS[l.n%5],lvl=(s,k)=>s.lv[k]=s.lv[k]||{x:0,bites:[]};
const power=()=>!G.tools||G.tools.shovel?3:G.tools.scrap?2:1,tooled=()=>!G.tools||G.tools.shovel||G.tools.scrap;
// ---------- the shape of one cave, always the same for the same land. Rooms like bubbles, ways between them like worm tracks
const PL=new Map();
function plan(seed,k,last,mo,bl){const key=seed+'.'+k+'.'+last+'.'+!!mo;if(PL.has(key))return PL.get(key);let p=null;const ct=city(seed,bl),from=k?plan(seed,k-1,false,mo,bl).xi:-1;for(let t=0;t<400&&!p;t++)p=draft(new Rng(seed*97+k*1311+t*7919+7),k,last,mo&&!k,ct,from);if(!p)throw Error('cave '+key);if(PL.size>12)PL.clear();PL.set(key,p);return p}
// the lie of the land under the mud: the narrow gaps between what stands there. The same for every level, one over the other
function city(seed,bl){const r=new Rng(seed*31+77),f=(n,a,b,ws)=>{const o=[a];for(let i=1;i<n;i++)o.push(o[i-1]+(ws&&ws[i]||r.range(.8,1.2)));const k=(b-a)/(o[n-1]-a);return o.map(v=>a+(v-a)*k)},w=(bl||[]).filter(q=>q.w&&q.h),u=w.length>3?w.slice(0,5):null,m=(g)=>{if(!u)return null;const s=u.reduce((a,q)=>a+q[g],0)/u.length;return u.map(q=>clamp(q[g]/s,.75,1.3))};
 return{x:f(4,r.range(9,11.5),r.range(52,55),m('w')),y:f(4,9.5,39.5,m('h')),hx:[0,1,2,3].map(()=>r.range(2.7,3.4)),hy:[0,1,2,3].map(()=>r.range(2.5,3.2)),m:1+r.int(2)}}
function draft(r,k,last,mo,ct,from){const sdE=r.int(9e3);const C=[],N=[];
 // the crossings that did not fill up. What the mud closed is simply not there
 for(let j=0;j<ct.y.length;j++)for(let i=0;i<ct.x.length;i++){const id=j*9+i,must=id===from||mo&&j===ct.y.length-1&&i===ct.m;if(!must&&r.chance(.26))continue;N.push(id);C.push({id,i,j,x:ct.x[i]+r.range(-.7,.7),y:ct.y[j]+r.range(-.6,.6),r:r.range(2.5,4.3)})}if(C.length<8)return null;
 // the shortest net along the alleys that joins them all, then the longest way through it. What is off that way is blind
 const inn=[0],E=[];while(inn.length<C.length){let b=null;for(const a of inn)for(let c=0;c<C.length;c++)if(!inn.includes(c)){const A_=C[a],B_=C[c],s=A_.i===B_.i&&ab(A_.j-B_.j)===1||A_.j===B_.j&&ab(A_.i-B_.i)===1;if(!s)continue;const d=hy(A_.x-B_.x,A_.y-B_.y),q=d*(.55+hash2(A_.id*31+B_.id,sdE)*.9);if(!b||q<b[0])b=[q,a,c,d]}if(!b)return null;inn.push(b[2]);E.push({a:b[1],b:b[2],d:b[3]})}
 const nb=i=>E.flatMap(e=>e.a===i?[[e.b,e]]:e.b===i?[[e.a,e]]:[]),far=s=>{const o=new Map([[s,{d:0,p:null,e:null}]]),q=[s];for(const i of q)for(const[j,e]of nb(i))if(!o.has(j)){o.set(j,{d:o.get(i).d+e.d,p:i,e});q.push(j)}let b=s;for(const[i,v]of o)if(v.d>o.get(b).d)b=i;return[b,o]};
 const a=from>=0?N.indexOf(from):mo?N.indexOf((ct.y.length-1)*9+ct.m):far(0)[0],[b,o]=far(a),way=[];let i=b;const rooms=[b];while(o.get(i).p!==null){way.push(o.get(i).e);i=o.get(i).p;rooms.push(i)}if(way.length<4)return null;void rooms;
 const e0=C[a],x0=C[b];e0.r=4;x0.r=4.6;const S=[],soft=[],pool=[],drip=[];
 for(const c of C){const o=r.chance(.5)?1:-1;S.push([c.x-o*.4,c.y,c.r*1.02,c.r*.86],[c.x+o*c.r*r.range(.95,1.3),c.y-c.r*r.range(.15,.6),c.r*.78,c.r*.6]);for(let j=0,n=2+r.int(2);j<n;j++){const q=r.range(0,TAU),u=c.r*r.range(.55,.85),z=c.r*r.range(.5,.72);S.push([c.x+Math.cos(q)*u*1.2,c.y+Math.sin(q)*u*.8,z*1.1,z*.9])}}
 const tight=way[1+r.int(way.length-2)],plug=way.filter(e=>e!==tight),stop=[r.pick(plug)];if(k>0&&plug.length>2){const e=r.pick(plug);if(!stop.includes(e))stop.push(e)}
 const tunnel=(A,B,w0,w1,wig)=>{const n=7,dx=B.x-A.x,dy=B.y-A.y,d=hy(dx,dy),nx=-dy/d,ny=dx/d,s=r.range(-1,1)*wig,s2=r.range(-1,1)*wig*.6,zz=r.chance(.5)?1:-1,P=[];for(let j=0;j<=n;j++){const u=j/n,q=Math.sin(u*Math.PI)*s+Math.sin(u*TAU)*s2;const z=j&&j<n?(j%2?1:-1)*r.range(.25,.95)*zz:0;P.push([clamp(A.x+dx*u+nx*(q+z),5,W-5),clamp(A.y+dy*u+ny*(q+z),6,H-5),lerp(w1,w0,Math.pow(ab(u-.5)*2,1.4))*(j&&j<n?r.range(.95,1.3):1)])}return P};
 const L=[];for(const e of E){const q=e===tight?.74:r.range(1.05,1.75)*(way.includes(e)?1:.85),P=tunnel(C[e.a],C[e.b],1.9,q,1.1);L.push(P);if(stop.includes(e))soft.push([(P[3][0]+P[4][0])/2,(P[3][1]+P[4][1])/2,mx(2.1,q+.95)])}
 // one more that goes nowhere, and is stopped with mud
 {const c=C[r.int(C.length)],q=r.range(0,TAU),z={x:clamp(c.x+Math.cos(q)*(c.r+6),6,W-6),y:clamp(c.y+Math.sin(q)*(c.r+4),7,H-6)},P=tunnel(c,z,1.4,1,1.4);L.push(P);const m=P[5];if(hy(m[0]-e0.x,m[1]-e0.y)>6&&hy(m[0]-x0.x,m[1]-x0.y)>6.5)soft.push([m[0],m[1],1.7])}
 // a cave you walk into opens to the south, and the day stands in it
 // a low wide place with a broken roof. The day comes in at one end of it, the way on is up at the other end, so the light never stands in a passage
 let M=null,hall=null;if(mo){const sd=(e0.x>W/2?-1:1)*(r.chance(.25)?-1:1),y=mn(H-4.2,e0.y+8),mx_=e0.x+sd*r.range(4.9,5.9);M=[mx_,y];const top=[],bot=[],st=[];for(let u=-6;u<13;){const n=r.range(.9,2.3);st.push(u);top.push(ab(u)<1.6?r.range(2.6,3):r.range(1.9,3.5));bot.push((ab(u)<1.8||ab(u+n)<1.8||u<0&&u+n>0?1:.8-ab(u+n/2)*.2)+r.range(-.12,.22));u+=n}
  const lo=-r.range(3.6,4.4),hi=r.range(8.2,9.6),tilt=r.range(-.09,.09);hall=(X,Y)=>{const u=(mx_-X)*sd,h=y-Y+u*tilt;let i=0;while(i<st.length-1&&st[i+1]<u)i++;return mx(lo-u+hash2(fl(Y*1.3),7)*.9,u-hi+hash2(fl(Y*1.1),9)*1.3,h-top[i],-h-bot[i])};
  M.sd=sd;L.push([[e0.x,e0.y,2.6],[e0.x+sd*r.range(.2,.8),e0.y+3.4,2.2],[e0.x-sd*r.range(0,.7),y-1.8,2]])}
 for(const c of C)if(c!==e0&&c!==x0&&c.r>2.9&&pool.length<3&&r.chance(.62))pool.push([c.x+(r.chance(.5)?1:-1)*c.r*r.range(.4,.7),c.y+c.r*r.range(-.1,.3),c.r*r.range(.55,.8),c.r*r.range(.2,.28)]);
 // the field itself: how far each spot lies inside the earth, in tiles. Below 0 is open
 const gw=W*Q,gh=H*Q,F=new Float32Array(gw*gh),A=new Uint8Array(gw*gh*4),sd=r.int(900);const seg=[];for(const P of L)for(let j=1;j<P.length;j++){const a=P[j-1],b=P[j],dx=b[0]-a[0],dy=b[1]-a[1];seg.push([a[0],a[1],dx,dy,dx*dx+dy*dy||1e-6,a[2],b[2]-a[2]])}
 const cS=new Float32Array(W*H);{const o=(x,y)=>{let d=9;for(const s of S){const q=hy(x-s[0],y-s[1])-mx(s[2],s[3]);if(q<d)d=q}for(const s of seg){const u=clamp(((x-s[0])*s[2]+(y-s[1])*s[3])/s[4]),q=hy(x-s[0]-s[2]*u,y-s[1]-s[3]*u)-s[5]-s[6]*u;if(q<d)d=q}return d};for(let y=0;y<H;y++)for(let x=0;x<W;x++)cS[y*W+x]=mn(o(x+.5,y+.5),hall?hall(x+.5,y+.5):9)}
 for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){if(cS[(gy>>2)*W+(gx>>2)]>4.6){F[gy*gw+gx]=3;continue}const X=(gx+.5)/Q,Y=(gy+.5)/Q,x=X+(vnoise(X/6+sd,Y/3.4)-.5)*3.1+(vnoise(X/1.9+sd,Y/1.9+50)-.5)*.6,y=Y+(vnoise(X/4.6+40,Y/4.6+sd)-.5)*1.7+(vnoise(X/1.9+90,Y/1.9+sd)-.5)*.6;let d=9;
  for(const s of S){const u=(x-s[0])/s[2],v=(y-s[1])/s[3],q=(Math.sqrt(u*u+v*v)-1)*mn(s[2],s[3]);if(q<d)d=q}const bk=vnoise(fl(X/1.5+vnoise(Y/2,sd)*.8)*.73+sd,fl(Y/1.25+vnoise(X/2,sd)*.8)*.81)-.42;d+=bk*1.5;for(const s of seg){const u=clamp(((x-s[0])*s[2]+(y-s[1])*s[3])/s[4]),q=hy(x-s[0]-s[2]*u,y-s[1]-s[3]*u)-s[5]-s[6]*u+mx(-.35,bk*.55);if(q<d)d=q}
  // what stands on both sides, thick with mud
  {const n=(vnoise(X/3.1+sd,Y/3.1+7)-.5)*1.5+(vnoise(X/1.3,Y/1.3+sd)-.5)*.35;let e=9;for(let i=0;i<4;i++)e=mn(e,ab(x-ct.x[i])-ct.hx[i],ab(y-ct.y[i])-ct.hy[i]);d=mx(d,mn(3,e+n+bk*.9));if(hall)d=mn(d,hall(X,Y)+(vnoise(X*1.4+sd,Y*1.4)-.5)*.5)}
  let sf=0;for(const s of soft){const q=s[2]-hy(x-s[0],y-s[1])+(vnoise(X*1.7+sd,Y*1.7)-.5)*.5;if(q>d)d=q;if(q>-.7&&d>-.2)sf=mx(sf,clamp((q+.7)*1.6))}
  d=mx(d,2.4-mn(X,Y-1.6,W-X,H-Y));const i=gy*gw+gx;F[i]=d;let w=0,m=0;for(const p of pool){const q=1-hy((x-p[0])/p[2],(y-p[1])/p[3]);w=mx(w,.5+q*.55);m=mx(m,.75+q*.5)}m=mx(m,.95-hy(x-x0.x,(y-x0.y)*1.2)*.2);A[i*4+1]=sf*255;A[i*4+2]=clamp(w)*255;A[i*4+3]=clamp(m,vnoise(X/6+sd,Y/6)*.5,.92)*255}
 const at=(x,y)=>{const u=x*Q-.5,v=y*Q-.5,i=fl(u),j=fl(v),a=u-i,b=v-j,g=(p,q)=>F[clamp(q,0,gh-1)*gw+clamp(p,0,gw-1)];return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b};
 // pockets nobody can ever come to are filled in
 {const see=new Uint8Array(F.length),q=[fl(e0.y*Q)*gw+fl(e0.x*Q)];see[q[0]]=1;for(const i of q)for(const d of[1,-1,gw,-gw]){const j=i+d;if(j>gw&&j<F.length-gw&&!see[j]&&(F[j]<.05||A[j*4+1]>20)){see[j]=1;q.push(j)}}for(let i=0;i<F.length;i++)if(!see[i]&&F[i]<.3)F[i]=.3}
 // what stands and hangs about: stumps of mud where it drips, roots over the walls, stones
 const things=[],ok=(x,y,d)=>-at(x,y)>d&&hy(x-e0.x,y-e0.y)>3.4&&hy(x-x0.x,y-x0.y)>3.2;for(const c of C)for(let j=0;j<4;j++){const x=c.x+r.range(-1,1)*c.r,y=c.y+r.range(-1,1)*c.r*.8;if(ok(x,y,1.35)&&!(M&&y>e0.y+3.4)&&things.every(q=>hy(q.x-x,q.y-y)>2.6)&&!pool.some(p=>hy((x-p[0])/p[2],(y-p[1])/p[3])<1.5)){things.push({t:'stump',v:r.int(4),x,y,b:.42});if(r.chance(.7))drip.push([x,y,r.range(2.4,6),r.range(0,6)])}}
 if(M){const s=M.sd;things.push({t:'boulder',v:r.int(3),x:M[0]+s*r.range(2.2,2.7),y:M[1]-r.range(.3,.8),b:.95});for(let j=0;j<5;j++)things.push({t:'stones',v:r.int(4),x:M[0]+s*r.range(1.3,3.6),y:M[1]-r.range(-.5,1.5)});for(let j=0;j<4;j++)things.push({t:'stones',v:r.int(4),x:M[0]-s*r.range(2,7),y:M[1]-r.range(.4,2)})}
 for(const p of pool)for(let j=0;j<2;j++)drip.push([p[0]+r.range(-.5,.5)*p[2],p[1]+r.range(-.4,.4)*p[3],r.range(1.6,5),r.range(0,5),1]);
 for(let y=3;y<H-3;y+=1)for(let x=3;x<W-3;x+=1.5)if(at(x,y)<-.1&&at(x,y-.7)>0&&at(x-1,y-.9)>0&&at(x+1,y-.9)>0&&r.chance(.2))things.push({t:'root',v:r.int(6),x:x+r.range(-.4,.4),y:y-.1,w:1});
 // the forest that stood here once
 for(let y=4,n=0;y<H-3&&n<k*2;y+=1)for(let x=4;x<W-4&&n<k*2;x+=2)if(at(x,y)<-.1&&at(x,y-.7)>0&&at(x-1.3,y-1.2)>.2&&at(x+1.3,y-1.2)>.2&&at(x,y-2)>1&&r.chance(.22)&&things.every(q=>hy(q.x-x,q.y-y)>2)){things.push({t:'trunk',v:r.int(3),x,y:y-.1,w:1});n++}
 // small things the plan leaves behind in the mud, one of a kind and none of them good for anything
 {const run=(n,f)=>{for(let t=0;t<90;t++){const e=r.pick(E),a=C[e.a],b=C[e.b];if(a.j!==b.j)continue;const x=lerp(a.x,b.x,r.range(.2,.7)),y=ct.y[a.j]+f*ct.hy[a.j];let ok_=1;for(let i=0;i<=n*2;i++)if(at(x+i/2,y)>-.42||hy(x+i/2-e0.x,y-e0.y)<3.4||hy(x+i/2-x0.x,y-x0.y)<3.2)ok_=0;if(ok_)return[x,y]}};let q;
  if(k===1&&(q=run(6,-.35)))for(let i=0;i<5;i++)drip.push([q[0]+i*1.5,q[1],4.2,i*.13]);
  if(k===2&&(q=run(1,.3)))things.push({t:'slab',v:0,x:q[0],y:q[1]});if(k===2&&(q=run(3,.1))&&things.every(o=>o.t!=='slab'||hy(o.x-q[0],o.y-q[1])>7))things.push({t:'turn',v:0,x:q[0]+1.5,y:q[1],w:2});
  if(last&&(q=run(6,.42)))things.push({t:'kerb',v:0,x:q[0]+3,y:q[1],w:2})}
 for(let j=0;j<26;j++){const c=r.pick(C),q=r.range(0,TAU),x=c.x+Math.cos(q)*c.r*.9,y=c.y+Math.sin(q)*c.r*.7;if(ok(x,y,.35))things.push({t:'stones',v:r.int(4),x,y})}
 const p={xi:x0.id,M,F,A,gw,gh,E:[e0.x,e0.y],X:[x0.x,x0.y],soft,pool,drip,things,rooms:C.length,way:way.length,at};if(M)for(let y=M[1]-2;y<M[1]-.4;y+=.2)for(const a of[-.45,0,.45])if(at(M[0]+a,y)>-.15)return null;return walk(p,1)?p:null}
// can somebody get from the way in to the way down? open=1: with the soft mud dug away. Steps of a quarter tile, the same body that walks
function walk(p,open){const g=p.gw,F=open?p.F.map((d,i)=>p.A[i*4+1]>20?-1:d):p.F,free=i=>F[i]<0&&F[i-1]<0&&F[i+1]<0&&F[i-g]<0,b=p.things.filter(t=>t.b),cell=(x,y)=>fl(y*Q)*g+fl(x*Q),s=p.M?cell(p.M[0],p.M[1]-1):cell(p.E[0],p.E[1]+1.5),z=cell(p.X[0],p.X[1]+1.5),see=new Uint8Array(F.length);for(const t of b)for(let y=-3;y<4;y++)for(let x=-3;x<4;x++)if(hy(x,y)/Q<t.b+.3)see[cell(t.x+x/Q,t.y+y/Q)]=1;if(!free(s)||!free(z))return 0;const q=[s];see[s]=1;for(const i of q){if(i===z)return q.length;for(const d of[1,-1,g,-g]){const j=i+d;if(j>g&&j<F.length-g&&!see[j]&&free(j)){see[j]=1;q.push(j)}}}return 0}
