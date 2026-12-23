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
const v3=l=>!!(l&&l.v3&&!l.deep&&!l.kind),st=(l,v)=>{const e=l.ex=l.ex||{},c=e.cave=e.cave||{},s=c[v]=c[v]||{};s.pit=s.pit||{n:0,d:0,q:0,w:0};s.lv=s.lv||[];s.pl=s.pl||[];if(s.nw===undefined){if(s.open||s.lv.length||s.pl.length)s.nw=0;else if(typeof Places!=='undefined'&&Places.cave)s.nw=1}return s};
const vaultOf=(l,id)=>(l.vaults||[]).find(v=>v.id===id),sunks=l=>v3(l)&&l.sunk||[],mouthV=l=>!v3(l)||!l.mouth?null:l.mouthV!==undefined?l.mouthV:((l.vaults||[]).find(v=>v.th==='cinema')||(l.vaults||[])[0]||{id:0}).id,ways=l=>{const m=mouthV(l);return m===null?sunks(l):[{x:l.mouth[0],y:l.mouth[1],v:m,mouth:1},...sunks(l).filter(q=>q.v!==m)]},levels=l=>LEVELS[l.n%5],lvl=(s,k)=>s.lv[k]=s.lv[k]||{x:0,bites:[]};
const power=()=>!G.tools||G.tools.shovel?3:G.tools.scrap?2:1,tooled=()=>!G.tools||G.tools.shovel||G.tools.scrap;
// ---------- the shape of one cave, always the same for the same land. Rooms like bubbles, ways between them like worm tracks
const PL=new Map();
// kd: the kind of land, for caves whose passages come from Places. Without it the older shape, which stays for every cave somebody has already been in
function plan(seed,k,last,mo,bl,kd){const key=seed+'.'+k+'.'+last+'.'+!!mo+'.'+kd;if(PL.has(key))return PL.get(key);let p=null;const pl=kd===undefined||typeof Places==='undefined'||!Places.cave?null:Places.cave(kd,seed,k,W,H),ct=city(seed,bl),from=k&&!pl?plan(seed,k-1,false,mo,bl).xi:-1;for(let t=0;t<400&&!p;t++)p=pl&&t<60?shaped(new Rng(seed*97+k*1311+t*7919+7),k,last,mo&&!k,ct,pl,t):draft(new Rng(seed*97+k*1311+t*7919+7),k,last,mo&&!k,ct,from);if(!p)throw Error('cave '+key);if(PL.size>12)PL.clear();PL.set(key,p);return p}
// the lie of the land under the mud: the narrow gaps between what stands there. The same for every level, one over the other
function city(seed,bl){const r=new Rng(seed*31+77),f=(n,a,b,ws)=>{const o=[a];for(let i=1;i<n;i++)o.push(o[i-1]+(ws&&ws[i]||r.range(.8,1.2)));const k=(b-a)/(o[n-1]-a);return o.map(v=>a+(v-a)*k)},w=(bl||[]).filter(q=>q.w&&q.h),u=w.length>3?w.slice(0,5):null,m=(g)=>{if(!u)return null;const s=u.reduce((a,q)=>a+q[g],0)/u.length;return u.map(q=>clamp(q[g]/s,.75,1.3))};
 return{x:f(4,r.range(9,11.5),r.range(52,55),m('w')),y:f(4,9.5,39.5,m('h')),hx:[0,1,2,3].map(()=>r.range(2.7,3.4)),hy:[0,1,2,3].map(()=>r.range(2.5,3.2)),m:1+r.int(2)}}
// ways and hollows from Places, in tiles. The soft mud: where a loop closes, and once on the way that has to be walked
function shaped(r,k,last,mo,ct,pl,t){const near=p=>{let b=0,d=9e9;pl.chambers.forEach((c,i)=>{const q=hy(c.x-p[0],c.y-p[1]);if(q<d){d=q;b=i}});return b},C=pl.chambers.map((c,i)=>({id:i,i,j:0,x:c.x,y:c.y,rx:i<2?mx(4,c.rx):c.rx,ry:i<2?mx(3.3,c.ry):c.ry,r:mx(2.6,(c.rx+c.ry)/2)})),L=[],E=[],soft=[],wide=1+mn(t,20)*.02;
 pl.ways.forEach((w,i)=>{if(i===pl.ways.length-1&&!k)return;const a=near(w[0]),b=near(w[w.length-1]),m=w[w.length>>1],x=pl.thin.some(q=>q[0]===m[0]&&q[1]===m[1]);L.push(w.map(q=>[q[0],q[1],(q[2]+.12)*wide]));E.push({a,b,w,x});if(x)soft.push([m[0],m[1],m[2]*wide+1.15])});
 const P=new Map([[0,null]]),q=[0];for(const i of q)for(const e of E)if(!e.x&&(e.a===i||e.b===i)){const j=e.a===i?e.b:e.a;if(!P.has(j)){P.set(j,[i,e]);q.push(j)}}if(!P.has(1))return null;const way=[];for(let i=1;P.get(i);i=P.get(i)[0])way.push(P.get(i)[1]);const c=way.filter(e=>e.w.length>4),e=c.length>2?c[1+r.int(c.length-2)]:c[0];if(e){const m=e.w[e.w.length>>1];soft.push([m[0],m[1],m[2]*wide+1.15])}
 const S=[];for(const c of C){S.push([c.x,c.y,c.rx,c.ry]);for(let j=0;j<3;j++){const q=r.range(0,TAU);S.push([c.x+Math.cos(q)*c.rx*.75,c.y+Math.sin(q)*c.ry*.65,c.rx*r.range(.35,.55),c.ry*r.range(.4,.6)])}}
 const pool=pl.low.filter(p=>near(p)>1).map(p=>{const c=C[near(p)];return[c.x+(r.chance(.5)?1:-1)*c.rx*.35,c.y+c.ry*.25,mn(3,c.rx*.5),mn(1,c.ry*.3)]});return draft(r,k,last,mo,ct,-1,{C,E,S,L,soft,pool,way})}
function draft(r,k,last,mo,ct,from,pl){const sdE=r.int(9e3);const C=pl?pl.C:[],N=[];let E=pl?pl.E:[],way=pl?pl.way:[],e0=C[0],x0=C[1],S=pl?pl.S:[],soft=pl?pl.soft:[],pool=pl?pl.pool:[],L=pl?pl.L:[];const drip=[];if(!pl){
 // the crossings that did not fill up. What the mud closed is simply not there
 for(let j=0;j<ct.y.length;j++)for(let i=0;i<ct.x.length;i++){const id=j*9+i,must=id===from||mo&&j===ct.y.length-1&&i===ct.m;if(!must&&r.chance(.26))continue;N.push(id);C.push({id,i,j,x:ct.x[i]+r.range(-.7,.7),y:ct.y[j]+r.range(-.6,.6),r:r.range(2.5,4.3)})}if(C.length<8)return null;
 // the shortest net along the alleys that joins them all, then the longest way through it. What is off that way is blind
 const inn=[0];while(inn.length<C.length){let b=null;for(const a of inn)for(let c=0;c<C.length;c++)if(!inn.includes(c)){const A_=C[a],B_=C[c],s=A_.i===B_.i&&ab(A_.j-B_.j)===1||A_.j===B_.j&&ab(A_.i-B_.i)===1;if(!s)continue;const d=hy(A_.x-B_.x,A_.y-B_.y),q=d*(.55+hash2(A_.id*31+B_.id,sdE)*.9);if(!b||q<b[0])b=[q,a,c,d]}if(!b)return null;inn.push(b[2]);E.push({a:b[1],b:b[2],d:b[3]})}
 const nb=i=>E.flatMap(e=>e.a===i?[[e.b,e]]:e.b===i?[[e.a,e]]:[]),far=s=>{const o=new Map([[s,{d:0,p:null,e:null}]]),q=[s];for(const i of q)for(const[j,e]of nb(i))if(!o.has(j)){o.set(j,{d:o.get(i).d+e.d,p:i,e});q.push(j)}let b=s;for(const[i,v]of o)if(v.d>o.get(b).d)b=i;return[b,o]};
 const a=from>=0?N.indexOf(from):mo?N.indexOf((ct.y.length-1)*9+ct.m):far(0)[0],[b,o]=far(a);let i=b;const rooms=[b];while(o.get(i).p!==null){way.push(o.get(i).e);i=o.get(i).p;rooms.push(i)}if(way.length<4)return null;void rooms;
 e0=C[a];x0=C[b];e0.r=4;x0.r=4.6;
 for(const c of C){const o=r.chance(.5)?1:-1;S.push([c.x-o*.4,c.y,c.r*1.02,c.r*.86],[c.x+o*c.r*r.range(.95,1.3),c.y-c.r*r.range(.15,.6),c.r*.78,c.r*.6]);for(let j=0,n=2+r.int(2);j<n;j++){const q=r.range(0,TAU),u=c.r*r.range(.55,.85),z=c.r*r.range(.5,.72);S.push([c.x+Math.cos(q)*u*1.2,c.y+Math.sin(q)*u*.8,z*1.1,z*.9])}}
 const tight=way[1+r.int(way.length-2)],plug=way.filter(e=>e!==tight),stop=[r.pick(plug)];if(k>0&&plug.length>2){const e=r.pick(plug);if(!stop.includes(e))stop.push(e)}
 const tunnel=(A,B,w0,w1,wig)=>{const n=7,dx=B.x-A.x,dy=B.y-A.y,d=hy(dx,dy),nx=-dy/d,ny=dx/d,s=r.range(-1,1)*wig,s2=r.range(-1,1)*wig*.6,zz=r.chance(.5)?1:-1,P=[];for(let j=0;j<=n;j++){const u=j/n,q=Math.sin(u*Math.PI)*s+Math.sin(u*TAU)*s2;const z=j&&j<n?(j%2?1:-1)*r.range(.25,.95)*zz:0;P.push([clamp(A.x+dx*u+nx*(q+z),5,W-5),clamp(A.y+dy*u+ny*(q+z),6,H-5),lerp(w1,w0,Math.pow(ab(u-.5)*2,1.4))*(j&&j<n?r.range(.95,1.3):1)])}return P};
 for(const e of E){const q=e===tight?.74:r.range(1.05,1.75)*(way.includes(e)?1:.85),P=tunnel(C[e.a],C[e.b],1.9,q,1.1);L.push(P);if(stop.includes(e))soft.push([(P[3][0]+P[4][0])/2,(P[3][1]+P[4][1])/2,mx(2.1,q+.95)])}
 // one more that goes nowhere, and is stopped with mud
 {const c=C[r.int(C.length)],q=r.range(0,TAU),z={x:clamp(c.x+Math.cos(q)*(c.r+6),6,W-6),y:clamp(c.y+Math.sin(q)*(c.r+4),7,H-6)},P=tunnel(c,z,1.4,1,1.4);L.push(P);const m=P[5];if(hy(m[0]-e0.x,m[1]-e0.y)>6&&hy(m[0]-x0.x,m[1]-x0.y)>6.5)soft.push([m[0],m[1],1.7])}}
 // a cave you walk into opens to the south, and the day stands in it
 // a low wide place with a broken roof. The day comes in at one end of it, the way on is up at the other end, so the light never stands in a passage
 let M=null,hall=null;if(mo){const sd=(e0.x>W/2?-1:1)*(r.chance(.25)?-1:1),y=mn(H-4.2,e0.y+8),mx_=e0.x+sd*r.range(4.9,5.9);M=[mx_,y];const top=[],bot=[],st=[];for(let u=-6;u<13;){const n=r.range(.9,2.3);st.push(u);top.push(ab(u)<1.6?r.range(2.6,3):r.range(1.9,3.5));bot.push((ab(u)<1.8||ab(u+n)<1.8||u<0&&u+n>0?1:.8-ab(u+n/2)*.2)+r.range(-.12,.22));u+=n}
  const lo=-r.range(3.6,4.4),hi=r.range(8.2,9.6),tilt=r.range(-.09,.09);hall=(X,Y)=>{const u=(mx_-X)*sd,h=y-Y+u*tilt;let i=0;while(i<st.length-1&&st[i+1]<u)i++;return mx(lo-u+hash2(fl(Y*1.3),7)*.9,u-hi+hash2(fl(Y*1.1),9)*1.3,h-top[i],-h-bot[i])};
  M.sd=sd;L.push([[e0.x,e0.y,2.6],[e0.x+sd*r.range(.2,.8),e0.y+3.4,2.2],[e0.x-sd*r.range(0,.7),y-1.8,2]])}
 if(!pl)for(const c of C)if(c!==e0&&c!==x0&&c.r>2.9&&pool.length<3&&r.chance(.62))pool.push([c.x+(r.chance(.5)?1:-1)*c.r*r.range(.4,.7),c.y+c.r*r.range(-.1,.3),c.r*r.range(.55,.8),c.r*r.range(.2,.28)]);
 // the field itself: how far each spot lies inside the earth, in tiles. Below 0 is open
 const gw=W*Q,gh=H*Q,F=new Float32Array(gw*gh),A=new Uint8Array(gw*gh*4),sd=r.int(900);const seg=[];for(const P of L)for(let j=1;j<P.length;j++){const a=P[j-1],b=P[j],dx=b[0]-a[0],dy=b[1]-a[1];seg.push([a[0],a[1],dx,dy,dx*dx+dy*dy||1e-6,a[2],b[2]-a[2]])}
 const cS=new Float32Array(W*H);{const o=(x,y)=>{let d=9;for(const s of S){const q=hy(x-s[0],y-s[1])-mx(s[2],s[3]);if(q<d)d=q}for(const s of seg){const u=clamp(((x-s[0])*s[2]+(y-s[1])*s[3])/s[4]),q=hy(x-s[0]-s[2]*u,y-s[1]-s[3]*u)-s[5]-s[6]*u;if(q<d)d=q}return d};for(let y=0;y<H;y++)for(let x=0;x<W;x++)cS[y*W+x]=mn(o(x+.5,y+.5),hall?hall(x+.5,y+.5):9)}
 for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){if(cS[(gy>>2)*W+(gx>>2)]>4.6){F[gy*gw+gx]=3;continue}const X=(gx+.5)/Q,Y=(gy+.5)/Q,x=X+(vnoise(X/6+sd,Y/3.4)-.5)*3.1+(vnoise(X/1.9+sd,Y/1.9+50)-.5)*.6,y=Y+(vnoise(X/4.6+40,Y/4.6+sd)-.5)*1.7+(vnoise(X/1.9+90,Y/1.9+sd)-.5)*.6;let d=9;
  for(const s of S){const u=(x-s[0])/s[2],v=(y-s[1])/s[3],q=(Math.sqrt(u*u+v*v)-1)*mn(s[2],s[3]);if(q<d)d=q}const bk=vnoise(fl(X/1.5+vnoise(Y/2,sd)*.8)*.73+sd,fl(Y/1.25+vnoise(X/2,sd)*.8)*.81)-.42;d+=bk*1.5;for(const s of seg){const u=clamp(((x-s[0])*s[2]+(y-s[1])*s[3])/s[4]),q=hy(x-s[0]-s[2]*u,y-s[1]-s[3]*u)-s[5]-s[6]*u+mx(-.35,bk*.55);if(q<d)d=q}
  // what stands on both sides, thick with mud
  if(pl){if(hall)d=mn(d,hall(X,Y)+(vnoise(X*1.4+sd,Y*1.4)-.5)*.5)}else{const n=(vnoise(X/3.1+sd,Y/3.1+7)-.5)*1.5+(vnoise(X/1.3,Y/1.3+sd)-.5)*.35;let e=9;for(let i=0;i<4;i++)e=mn(e,ab(x-ct.x[i])-ct.hx[i],ab(y-ct.y[i])-ct.hy[i]);d=mx(d,mn(3,e+n+bk*.9));if(hall)d=mn(d,hall(X,Y)+(vnoise(X*1.4+sd,Y*1.4)-.5)*.5)}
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
 {const run=(n,f)=>{for(let t=0;t<90;t++){const e=r.pick(E),a=C[e.a],b=C[e.b];let x,y;if(pl){const c=r.pick(C);x=c.x+r.range(-1,.2)*c.rx;y=c.y+r.range(-.6,.8)*c.ry}else{if(a.j!==b.j)continue;x=lerp(a.x,b.x,r.range(.2,.7));y=ct.y[a.j]+f*ct.hy[a.j]}let ok_=1;for(let i=0;i<=n*2;i++)if(at(x+i/2,y)>-.42||hy(x+i/2-e0.x,y-e0.y)<3.4||hy(x+i/2-x0.x,y-x0.y)<3.2)ok_=0;if(ok_)return[x,y]}};let q;
  if(k===1&&(q=run(6,-.35)))for(let i=0;i<5;i++)drip.push([q[0]+i*1.5,q[1],4.2,i*.13]);
  if(k===2&&(q=run(1,.3)))things.push({t:'slab',v:0,x:q[0],y:q[1]});if(k===2&&(q=run(3,.1))&&things.every(o=>o.t!=='slab'||hy(o.x-q[0],o.y-q[1])>7))things.push({t:'turn',v:0,x:q[0]+1.5,y:q[1],w:2});
  if(last&&(q=run(6,.42)))things.push({t:'kerb',v:0,x:q[0]+3,y:q[1],w:2})}
 for(let j=0;j<26;j++){const c=r.pick(C),q=r.range(0,TAU),x=c.x+Math.cos(q)*c.r*.9,y=c.y+Math.sin(q)*c.r*.7;if(ok(x,y,.35))things.push({t:'stones',v:r.int(4),x,y})}
 const p={xi:x0.id,M,F,A,gw,gh,E:[e0.x,e0.y],X:[x0.x,x0.y],soft,pool,drip,things,rooms:C.length,way:way.length,at};if(M)for(let y=M[1]-2;y<M[1]-.4;y+=.2)for(const a of[-.45,0,.45])if(at(M[0]+a,y)>-.15)return null;return walk(p,1)?p:null}
// can somebody get from the way in to the way down? open=1: with the soft mud dug away. Steps of a quarter tile, the same body that walks
function walk(p,open){const g=p.gw,F=open?p.F.map((d,i)=>p.A[i*4+1]>20?-1:d):p.F,free=i=>F[i]<0&&F[i-1]<0&&F[i+1]<0&&F[i-g]<0,b=p.things.filter(t=>t.b),cell=(x,y)=>fl(y*Q)*g+fl(x*Q),s=p.M?cell(p.M[0],p.M[1]-1):cell(p.E[0],p.E[1]+1.5),z=cell(p.X[0],p.X[1]+1.5),see=new Uint8Array(F.length);for(const t of b)for(let y=-3;y<4;y++)for(let x=-3;x<4;x++)if(hy(x,y)/Q<t.b+.3)see[cell(t.x+x/Q,t.y+y/Q)]=1;if(!free(s)||!free(z))return 0;const q=[s];see[s]=1;for(const i of q){if(i===z)return q.length;for(const d of[1,-1,g,-g]){const j=i+d;if(j>g&&j<F.length-g&&!see[j]&&free(j)){see[j]=1;q.push(j)}}}return 0}
// ---------- one level as a place to walk in
let made=new Map(),scene=null,pend=null,hits={x:0,y:0,n:0},noT=-9;
function level(l,id,k){const key=l.n+'.'+l.seed+'.'+id+'.'+k;if(made.has(key))return made.get(key);const n=levels(l),c=st(l,id),lv=lvl(c,k),p=plan(l.seed+id*37,k,k===n-1,mouthV(l)===id,l.blocks&&l.blocks[0]&&(l.blocks[0].lots||l.blocks)||null,c.nw?l.n%5:undefined);
 const s=space(l,p.F.slice(),p.A.slice(),W,H,k);Object.assign(s,{key,id,k,last:k===n-1,c,lv,p,E:p.E,X:p.X,M:p.M,blk:p.things.filter(t=>t.b).map(t=>[t.x,t.y,t.b]),home:[fl(p.E[0]),fl(p.E[1])+1]});for(const b of lv.bites)bite(s,b[0],b[1],b[2]||.66,1);tiles(s);made.set(key,s);return s}
function space(l,F,A,w,h,k=0){const c=layers(l,k),s=new Space({w,h,kind:'cave',name:'',dirt:c.D,lamp:0,light:{amb:[0,0,0],sunC:[0,0,0],mist:0}});s.can.fill(0);s.pal.vein=c.v;s.pal.str=c.s;s.pal.grav=c.g;Object.assign(s,{L:l.L,cave:1,dark:1,land:l,F,A,gw:w*Q,gh:h*Q,D:c.D});
 s.at=(x,y)=>{const u=x*Q-.5,v=y*Q-.5,i=fl(u),j=fl(v),a=u-i,b=v-j,g=(p,q)=>F[clamp(q,0,s.gh-1)*s.gw+clamp(p,0,s.gw-1)];return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b};
 s.upload=function(){Land.prototype.upload.call(this);const N=F.length;for(let i=0;i<N;i++)A[i*4]=clamp(.5+F[i]/6)*255;GL.data('cF',this.gw,this.gh,A,true)};return s}
const tiles=s=>{for(let y=0;y<s.H;y++)for(let x=0;x<s.W;x++){const i=y*s.W+x;s.solid[i]=s.at(x+.5,y+.6)>0?1:0;s.water[i]=!s.solid[i]&&s.A[(fl((y+.55)*Q)*s.gw+fl((x+.5)*Q))*4+2]>132?1:0;s.wet[i]=0}};
// take a round piece of earth away
function bite(s,x,y,r=.66,quiet){const g=s.gw;for(let j=fl((y-r-1.6)*Q);j<(y+r+1.6)*Q;j++)for(let i=fl((x-r-1.6)*Q);i<(x+r+1.6)*Q;i++){if(i<1||j<1||i>=g-1||j>=s.gh-1)continue;const k=j*g+i,X=(i+.5)/Q,Y=(j+.5)/Q,d=hy(X-x,Y-y)-r*(1+(vnoise(X*2.2,Y*2.2)-.5)*.4);if(d<s.F[k])s.F[k]=mx(d,-3)}if(!quiet){tiles(s);s.dirty=true}}
// ---------- walking. The body slides along round walls
const stand=(s,x,y)=>{for(const a of[-.25,0,.25])for(const b of[-.2,0])if(s.at(x+a,y+b)>-.02)return false;for(const b of s.blk||[])if(hy(x-b[0],(y-b[1])*1.35)<b[2]+.2)return false;if(s.X&&s.lv&&s.lv.x>=full(s)&&hy(x-s.X[0],(y-s.X[1])*1.5)<1.3)return false;return true};
const full=s=>s.M?QUOTA*DAYS:s.last?18:12;
function move(s,m,dx,dy){const d=hy(dx,dy);if(d<1e-6)return;for(const a of[0,.45,-.45,.85,-.85,1.2,-1.2,1.45,-1.45]){const c=Math.cos(a),n=Math.sin(a),k=a?mx(.35,c):1,x=m.x+(dx*c-dy*n)*k,y=m.y+(dx*n+dy*c)*k;if(stand(s,x,y)){m.x=x;m.y=y;if(a>.9||a<-.9)touch(s,1);return}}touch(s,0);
 if(!stand(s,m.x,m.y))for(let r=.1;r<8;r+=.15)for(let a=0;a<14;a++){const x=m.x+Math.cos(a*.449)*r,y=m.y+Math.sin(a*.449)*r;if(stand(s,x,y)){m.x=x;m.y=y;return}}}
// narrow places and water make you slow
const slow=(s,m)=>{const o=-s.at(m.x,m.y-.1);return clamp(.42+o*.62,.5,1)*(wade(s,m.x,m.y)?.72:1)},wade=(s,x,y)=>!!s.A&&s.A[(clamp(fl(y*Q),0,s.gh-1)*s.gw+clamp(fl(x*Q),0,s.gw-1))*4+2]>130;
// ---------- going from place to place. Everything keeps its spot on the screen, the old dims, the new comes up
function go(s,x,y,f){if(Space.to)return;const m=G.me;m.go=null;if(!G.deep)G.back=[m.x,m.y];Space.stack=[];Space.to=s?{s,x,y}:{back:{in:null},x,y};pend={s,f}}
const quiet=n=>Juice.sound(n);
// the three ways up: out of the ground, out of a level, up the rope
function up(s){s=s||G.deep;if(scene||Space.to||!s)return;if(s.way!==undefined){UN().leave(s);return}if(s.cave){if(s.k>0){const u=level(s.land,s.id,s.k-1);climb();go(u,...beside(u))}else if(s.M){const q=s.land.mouth;go(null,q[0]+.5,q[1]+.7,()=>{UI.sig=''})}else{const q=spot(s.land,s.id);climb();go(null,q.x+.5,q.y+3,()=>{UI.sig=''})}}
 else{const l=G.land,id=s.v?s.v.id:0;rope(l,id,-1)}}
const climb=()=>{quiet('shake');const m=G.me;for(let k=0;k<8;k++)Juice.dust(m.x,m.y-.4,1,'#5a4038')};
const beside=u=>{const[x,y]=u.X;for(let r=1.9;r<6;r+=.3)for(const a of[1.57,1,2.1,.4,2.7,0,3.14,-1.57]){const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r*.8;if(stand(u,X,Y))return[X,Y]}return[x,y+2]},foot=s=>{if(s.M)return[s.M[0],s.M[1]-1.3];const[x,y]=s.E;for(let r=1.3;r<5;r+=.3)for(const a of[1.57,1.1,2,.5,2.6]){const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r*.85;if(stand(s,X,Y))return[X,Y]}return[x,y+1.5]};
function land_(s){Juice.sound('fall');Juice.shake(1.6);const m=G.me;Juice.dust(m.x,m.y,18,s.D[2])}
function down(s){if(scene||Space.to)return;if(!s.last){const n=level(s.land,s.id,s.k+1);Juice.sound('crumble');go(n,...foot(n),()=>land_(n));return}
 // the odd hole
 if(s.c.rope>=2)return rope(s.land,s.id,1);const m=G.me;if(scene)return;
 const tr=G.inv.trims;if((G.glow&&G.glow.n>0||tr.length)&&!s.c.pl.some(p=>p.k===s.k&&hy(p.x-s.X[0],p.y-s.X[1])<2.7)){const q=beside(s);put(s,m.y<s.X[1]-1.2||hy(m.x-q[0],m.y-q[1])>2?m.x:q[0],m.y<s.X[1]-1.2?m.y:q[1],G.glow&&G.glow.n>0?G.glow.s:tr[tr.length-1],G.glow&&G.glow.n>0?3:0);if(G.glow&&G.glow.n>0)spend();else{tr.pop();UI.sig='';UI.bar()}return}
 if(!s.fallT||G.time-s.fallT>3.2){s.fallT=G.time;m.sw=.2;m.swT=G.time;s.c.saw=1}}
// ---------- the place on the surface
function spot(l,id){const q=sunks(l).find(q=>q.v===id)||{x:l.pod?fl(l.pod[0]):9,y:l.pod?fl(l.pod[1])+2:9,v:id};return q}
const near=(l,x,y,r=2.6)=>sunks(l).find(q=>hy(x-q.x-.5,(y-q.y-.5)*1.2)<r);
const owns=(l,o)=>!!near(l,o.wx,o.wy);
function digPit(l,q){const m=G.me,s=st(l,q.v),p=s.pit;if(m.sw>.05||s.open)return;m.sw=G.tools&&!tooled()?.42:.34;m.swT=G.time;if(tooled())G.tool=UI.slots&&UI.slots.some(x=>x.k==='shovel')?'shovel':G.tool;Game.face(q.x+.5,q.y+.5);const D=l.L.dirt;
 if(p.w){Juice.sound('splash');for(let k=0;k<9;k++)Juice.drop(q.x+.5+(rnd()-.5)*1.6,q.y+.5+(rnd()-.5));GL.ripple&&GL.ripple((q.x+.5)*TS,(q.y+.8)*TS,.8);return}
 p.q+=power();s.hit=G.time;Juice.sound('dig');Juice.dust(q.x+.5+(rnd()-.5)*1.5,q.y+1+(rnd()-.5)*.5,9,D[rnd()<.5?0:1]);Juice.shake(.6);G.inv.dirt=tooled()?mn(99,(G.inv.dirt||0)+(p.q%3?0:1)):G.inv.dirt;
 if(p.q<QUOTA)return;p.q=0;p.n++;p.d=G.day;
 if(p.n<DAYS){p.w=1;s.fillT=G.time;Juice.sound('fill');return}
 // through
 s.open=1;p.w=0;for(let k=0;k<3;k++)Juice.dust(q.x+.5,q.y+.6,22,D[k]);Juice.sound('crumble');Juice.shake(5);Juice.stop(.08);
 const c=level(l,q.v,0);
 go(c,...foot(c),()=>{land_(c);Juice.dust(c.E[0],c.E[1],40,c.D[2]);UI.sig=''})}
// walking in at the mouth: no scene, only the dark
function walkIn(l){if(scene||Space.to||G.deep)return;const id=mouthV(l),s=st(l,id),c=level(l,id,0);s.open=1;go(c,...foot(c),()=>{UI.sig=''})}
// ---------- digging inside. Soft mud goes quickly, old earth slowly, and nothing is ever closed for good
// the first earth in front of the hand: straight on, or a little to either side where a gap is too narrow for you
function reach(s,cx,cy,a){let b=null;for(const o of[0,.32,-.32])for(let t=.1;t<1.75;t+=.06){const x=cx+Math.cos(a)*t-Math.sin(a)*o,y=cy+Math.sin(a)*t+Math.cos(a)*o;if(s.at(x,y)>-.02){if(!b||t<b[2]-.3)b=[x,y,t];break}}return b}
function digWall(s,o){const m=G.me,cx=m.x,cy=m.y-.15,a=Math.atan2(o.wy-cy,o.wx-cx);const h=reach(s,cx,cy,a);if(!h)return false;const[x,y]=h;
 if(m.sw>.05)return true;m.sw=.34;m.swT=G.time;Game.face(x,y);const i=(fl(y*Q)*s.gw+fl(x*Q))*4,so=s.A[i+1]>70;if(x<2.6||y<4.2||x>s.W-2.6||y>s.H-2.6){Juice.sound('stone');return true}
 if(UN()&&UN().hard(s,x,y))return true;
 if(hy(hits.x-x,hits.y-y)>.55)hits={x,y,n:0};hits.n+=power()*(so?1:.34);Juice.sound('dig');Juice.dust(x,y+.2,7,s.D[so?2:1]);Juice.shake(.5);if(hits.n<3)return true;hits.n=0;const X=+(x+Math.cos(a)*.34).toFixed(2),Y=+(y+Math.sin(a)*.34).toFixed(2);s.lv.bites.push([X,Y]);bite(s,X,Y);Juice.sound('crumble');Juice.dust(X,Y+.3,18,s.D[2]);return true}
function digFloor(s){const m=G.me,[x,y]=s.X;if(m.sw>.05)return;m.sw=.34;m.swT=G.time;Game.face(x,y);s.hitT=G.time;const P=s.M&&s.c.pit;
 if(P&&P.w){Juice.sound('splash');for(let k=0;k<7;k++)Juice.drop(x+(rnd()-.5)*1.6,y+(rnd()-.5)*.8);GL.ripple&&GL.ripple(x*TS,y*TS,.8);return}
 s.lv.x+=power();if(P&&s.lv.x<full(s)&&s.lv.x>=(P.n+1)*QUOTA){P.n++;P.w=1;s.lv.x=P.n*QUOTA;Juice.sound('fill')}Juice.sound('dig');Juice.dust(x+(rnd()-.5)*1.4,y+.3+(rnd()-.5)*.5,8,s.D[1]);Juice.shake(.7);if(s.lv.x<full(s))return;s.lv.x=full(s);
 Juice.sound('crumble');Juice.shake(3.4);Juice.stop(.07);Juice.dust(x,y+.3,40,s.D[2]);if(!stand(s,m.x,m.y)){const b=beside(s);m.x=b[0];m.y=b[1]}if(s.last){Juice.sound('stone');s.fallT=G.time}s.dirty=true;if(!Game.manual)setTimeout(()=>Game.save(),60)}
// ---------- plants in the dark
const isLit=s=>!!(s&&s.look&&s.look.glow),spend=()=>{if(--G.glow.n<=0)G.glow=null;UI.sig='';UI.bar()};
const plants=s=>s.cave?s.c?s.c.pl.filter(p=>p.k===s.k):[]:s.v?s.v.grow||[]:[];
function free(s,x,y){if(s.cave)return stand(s,x,y)&&s.at(x,y)<-.3&&!wade(s,x,y)&&!(s.X&&hy(x-s.X[0],y-s.X[1])<1.35&&!s.lv.open&&s.lv.x>0)&&plants(s).every(p=>hy(p.x-x,p.y-y)>.7);const i=s.I(x,y);return s.in(x,y)&&!s.solid[i]&&!s.water[i]&&!s.can[i]&&plants(s).every(p=>hy(p.x-x,p.y-y)>.7)}
function put(s,x,y,id,n=0){const p={x:+x.toFixed(2),y:+y.toFixed(2),s:id,n:isLit(SP(id))?3:n,d:G.day};if(s.cave){p.k=s.k;s.c.pl.push(p)}else(s.v.grow=s.v.grow||[]).push(p);p.t=G.time;Juice.sound('plant');Juice.dust(x,y+.1,7,s.D?s.D[1]:'#5a4038');return p}
// what the dark makes of it: every plant loses its green down here, night after night, and the palest begin to give light of their own. The child is one kind for each parent, so the same plant always learns the same thing
function wick(id){const s=SP(id);if(!s||isLit(s))return id;if(PA.shine(s)<.8){const q=PA.lighter(id,PA.shine(s)<.1?.4:.28);if(q!==id)return q}let c=G.species.find(q=>q.wick&&q.parent===id);if(c)return c.id;const n=G.species.filter(q=>q.wick).length,g=G.land.n%2?'moon':'glow',hue=[172,190,268,204,150][G.land.n%5];c=child_(id,g,{part:'leaves',bloom:hue,seed:G.land.seed+id*13,place:'dark',name:T.names[n]});c.wick=1;c.rar=2;c.look.glow=1;c.look.bloom=hue;if(!c.look.flowers)c.look.flowers=1;addSpecies(c);return c.id}
// three nights to settle, then a step lighter every second night. Where day still falls in nothing changes much
const fade=p=>{if(p.n<3){p.n++;if(p.n>=3){p.s=wick(p.s);p.b=0}else if(p.n===2&&PA.shine(SP(p.s))>.1)p.s=wick(p.s)}else if(!isLit(SP(p.s))&&(p.b=(p.b||0)+1)>1){p.b=0;p.s=wick(p.s)}};
function night(l){for(const v of l.vaults||[])for(const p of v.grow||[])fade(p);
 for(const q of ways(l)){const s=l.ex&&l.ex.cave&&l.ex.cave[q.v];if(!s||!s.pit)continue;if(s.pit.w){s.pit.w=0;s.pit.q=0}
  for(const p of s.pl){const c=level(l,q.v,p.k);const day=p.k===0&&(c.M?hy(p.x-c.M[0],p.y-c.M[1])<3.6:hy(p.x-c.E[0],p.y-c.E[1])<3);if(day){if(p.n<3)p.n++}else fade(p);
   if(c.last&&c.lv.x>=full(c)&&hy(p.x-c.X[0],p.y-c.X[1])<3)p.ro=mn(2,(p.ro||0)+1)}const c=s.pl.filter(p=>p.ro);s.rope=mx(s.rope||0,...c.map(p=>p.ro))}}
// ---------- on the rope. A shaft through the earth, then nothing on any side
function rope(l,id,dir){const m=G.me,s=st(l,id),v=vaultOf(l,id),q=s.pl.filter(p=>p.ro).sort((a,b)=>b.ro-a.ro)[0];const sh=shaft(l,id);sh.sid=q?q.s:1;const y=dir>0?4.2:sh.H-7;scene={s:sh,dir,y:y,v:0,t:0,id,l,wait:1};go(sh,sh.W/2,y,()=>{scene.wait=0});quiet('creak');void v}
function shaft(l,id){const key=l.n+'.'+l.seed+'.'+id+'.shaft';if(made.has(key))return made.get(key);const w=30,h=40,g=w*Q,F=new Float32Array(g*h*Q),A=new Uint8Array(F.length*4),sd=l.seed%700;for(let j=0;j<h*Q;j++)for(let i=0;i<g;i++){const x=(i+.5)/Q,y=(j+.5)/Q,k=j*g+i,W1=(x-w/2)*(sd%2?1:-1),c=fl(y/2.3+hash2(sd,4)*2+(vnoise(x/1.7,sd)-.5)*.4),lg=hash2(c*3,sd+1)>.5?2.1+hash2(c,sd)*1.6:9,e=mx(-W1-lg-ab(y*.3%1-.5)*.7-(vnoise(x/1.1,y/.8+sd)-.5)*.9,W1-11),b=9.6+(vnoise(x/3.2+sd,1)-.5)*2.6+(vnoise(x/1.1,sd)-.5)*.6-y;F[k]=clamp(mn(e,b),-3,3);A[k*4+3]=255}
 const s=space(l,F,A,w,h,levels(l));Object.assign(s,{key,shaft:1,home:[w>>1,4],blk:[]});made.set(key,s);return s}
function ride(dt){const c=scene,m=G.me;m.go=null;m.vx=m.vy=0;m.mv=false;m.sw=0;m.dir=c.dir>0?0:1;m.flip=false;if(G.deep===c.s||c.wait){Game.liftT=G.time;if(G.deep!==c.s)return;m.x=c.s.W/2+Math.sin(G.time*.9)*.13*clamp((c.y-9)/8);m.y=c.y}else{if(!Space.to&&!c.wait)scene=null;return}if(c.wait||Space.to)return;
 c.t+=dt;const k=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+(Input.ay||0),aim=k>.3?1:k<-.3?-1:c.dir;c.v=lerp(c.v,aim*3.1*(.72+.28*Math.sin(c.t*3.1)),1-Math.pow(.05,dt));c.y+=c.v*dt;const n=fl(c.t*1.1);if(n!==c.n){c.n=n;Juice.sound('shake',3)}m.y=c.y;
 if(rnd()<dt*5)Juice.bit({x:m.x+(rnd()-.5)*15,y:m.y+3,z:9,vx:0,vy:0,vz:-2,g:9,c:'#86a6b4',w:1,l:1.1});
 if(c.y>c.s.H-6.4&&c.v>0){const l=c.l,v=vaultOf(l,c.id),t=v&&typeof Ruins!=='undefined'&&Ruins.drop&&Ruins.drop(l,v);if(!t){c.v=0;c.y=c.s.H-6.5;c.dir=-1;return}v.dig=3;v.roped=1;scene=null;go(t,t.drop[0],t.drop[1],()=>{Juice.sound('splash');Juice.dust(G.me.x,G.me.y,6,'#4a3a38');for(let i=0;i<8;i++)Juice.drop(G.me.x+(rnd()-.5),G.me.y+(rnd()-.5)*.6);G.me.dir=0;t.landed&&t.landed()})}
 else if(c.y<3.4&&c.v<0){const u=level(c.l,c.id,levels(c.l)-1);scene=null;climb();go(u,...beside(u))}}
// ---------- the light you carry. One place for all of it: caves, ruins, the land at night
const tint=s=>hex(hsl(s.look.bloom,.62,.7)).map(v=>v/255);
const lit=()=>{if(G.torch)return{r:205,k:1.5*flick(G.time,G.torch.left),c:FIRE,torch:1};const g=G.glow,s=g&&g.n>0&&SP(g.s);if(s)return{r:222*fire_(s),k:1.32,c:tint(s),s};const p=palest();return!p?null:isLit(p)?{r:222*fire_(p),k:1.32,c:tint(p),s:p}:{...PA.lamp(p),s:p,pale:1}};
// the lightest of the cuttings you have with you. A green one shows nothing
const palest=()=>{let b=null,v=.1;for(const id of G.inv&&G.inv.trims||[]){const s=SP(id),q=s?isLit(s)?2:PA.shine(s):0;if(q>v){v=q;b=s}}return b};
// how good a lamp a kind is: every step of glow or moonlight bred into it, and a little for each generation it has been kept
const fire_=s=>{let n=0;for(const q of s.genes||[])if(q.g==='glow'||q.g==='moon')n+=q.n||1;return mn(1.45,1+.075*mn(5,mx(0,n-1))+.02*mn(8,mx(0,(s.look.gen||1)-1)))};
// what the eye can make out, a good deal more than what counts as lit for those who live down here (bright)
function seen(s,x,y){const q=lit(),m=G.me;let b=bright(s,x,y);if(q)b=mx(b,clamp(1.15-hy(x-m.x,(y-m.y)*1.2)/(q.torch?16:q.r/22)));for(const p of plants(s)){const v=glim(p);if(v)b=mx(b,clamp(1.1-hy(x-p.x,(y-p.y)*1.2)/(9*v)))}return b}
function bright(s,x,y){const m=G.me,q=lit();let b=q?clamp(1.15-hy(x-m.x,(y-m.y)*1.2)/(q.torch?10.5:mn(6.2,q.r/20.6))):0;for(const t of torches(s))b=mx(b,clamp(1.15-hy(x-t.x,(y-t.y)*1.2)/10.5));if(s.M)b=mx(b,clamp(1.3-hy(x-s.M[0],y-s.M[1])/9));else if(s.cave&&s.k===0&&s.E)b=mx(b,clamp(1.2-hy(x-s.E[0],y-s.E[1])/7));for(const p of plants(s)){const v=glim(p);if(v)b=mx(b,clamp(1.1-hy(x-p.x,(y-p.y)*1.2)/(6*v)))}return b}
// how much light stands in a plant down here: 1 a lamp, less a shimmer, 0 nothing
const glim=p=>{const s=SP(p.s);return isLit(s)?1:PA.shine(s)>.1?.3+.5*PA.shine(s):0};
// ---------- pictures
const sprite=(k,f)=>Atlas.get('cv_'+k,f);
// an opening in the ground, or only a place that gives way. deep: how far the far side goes down. in: what is at the bottom: 0 mud, 1 water, 2 nothing
const mudk=D=>D.map((c,i)=>mix(c,'#0d090e',.62-i*.05));
function bowl(rx,ry,deep,inn,D,v,o={}){const g=new Rng(v*131+rx*7+17),sd=o.side||(hash2(v,rx+5)>.5?1:-1),w=rd(rx*2+44),h=rd(ry*2+30),cx=w/2-sd*4,cy=h/2+1,p=new Sculpt(w,h,v+3),bl='#050409',wa=['#10181f','#17262e','#21363d','#35525a','#7fa3a4'];
 // broken by hand: short straight pieces with steps between them, one end high and blunt, the other low. Never a rounded eye
 const edge=(f,lo,hi)=>{const E=[];let x=-rx-1,y=f(0);while(x<=rx+1){const n=g.int(5)+3+rd(rx/8),u=clamp((x+n/2+rx)/(2*rx)),k=clamp(f(u)+g.range(-1,1)*ry*.13,lo,hi),sl=g.range(-.16,.16);for(let i=0;i<n;i++)E.push(k+sl*(i-n/2));x+=n;y=k}return E},c0=g.range(.55,.7),
  T=edge(u=>-ry*(u<c0?lerp(.42,.95,u/c0):lerp(.95,.72,(u-c0)/(1-c0))),-ry*1.05,-ry*.3),B=edge(u=>ry*(u<.35?lerp(.3,.78,u/.35):lerp(.78,.5,(u-.35)/.65)),ry*.22,ry*.95),at=(E,X)=>E[clamp(rd(X*sd+rx+1),0,E.length-1)],Lx=y=>-rx+(hash2(fl(y/3),v)*4|0)+(y<-ry*.2?3:0),Rx=y=>rx-(hash2(fl(y/4),v+7)*4|0);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x-cx,Y=y-cy,S=X*sd,t=at(T,X),b=at(B,X),q=hash2(x*3+v,y*7);if(S>Lx(Y)&&S<Rx(Y)&&Y>t&&Y<b){const d=Y-t,wl=mn(deep*.6,inn===2?3+hash2(fl(S/5),v+2)*3:9);
   // slabs that broke off and stayed, one below the other, on the side where nothing was thrown out
   const stp=S+d*.5+(hash2(fl(Y/4),v+9)-.5)*2,si=fl((stp+rx)/(rx*.23)),sf=(stp+rx)/(rx*.23)-si;
   if(o.steps&&si<3&&d>1){const ed=sf>.8;p.set(x,y,3-si,ed?.6:0,ed?-.1:.35,D,(ed?-1.9:-.35)-si*.62+(hash2(fl(x/3)+si*7,fl(y/2)+v)-.5)*.5)}
   else if(d>=wl){if(inn===2)p.set(x,y,0,0,0,bl,0,0,1);else if(inn===1){const s=vnoise(x/5,y/2+v);p.set(x,y,0,(s-.5)*.5,-.2,wa,-.7+s*1.1,.04)}else p.set(x,y,1,0,-.1,mudk(D),-1.3+vnoise(x/5+v,y/3)*1.5+(q>.95?.7:0))}
   else{const u=d/wl;p.set(x,y,4,0,.3,D,-.1-u*1.9+(hash2(fl((Y+S*.12)/2),v)-.5)*.9);if(o.odd&&d>1&&d<3&&S>-rx*.1&&S<rx*.5)p.set(x,y,5,0,-.2,M.stone2,d<2?.3:-.5)}}
   // the near lip, broken off here and there
   else if(S>Lx(Y)&&S<Rx(Y)&&Y>=b&&Y<b+2&&hash2(fl(X/5),v+4)>(inn===1?.42:.72))p.set(x,y,6,0,-.5,D,(inn===1?.35:-.6)+(q-.5)*.7);
   // what was thrown out lies on one side only
   else{const e=hy((S-rx)/(rx*.46),(Y-ry*.05)/(ry*1.15))+(vnoise(x/4+v,y/3)-.5)*.7;if(e<.62||e<.85&&(x+y&1))p.set(x,y,7+(1-e)*4,sd*.3,-.2,D,(vnoise(x/3,y/3+v)-.5)*1.7-.1)}}
 for(let i=0;i<(o.clods===undefined?13:o.clods);i++)p.ball(cx+sd*rx*g.range(.9,1.42),cy+ry*g.range(-.9,.95),g.range(1.5,4.3),g.range(1.2,2.8),D,{z:13,t:g.range(-.5,.5)});return p.bake({line:0})}
const A={
 // cracks that run round a place that wants to sink
 sag:(n,D,v)=>{const p=new Sculpt(70,46,v+2),g=new Rng(v*37+n*5+3),sd=hash2(v,3)>.5?1:-1,dk=['#0d090e','#171017','#231822','#33242a','#4a3638'];for(let y=0;y<46;y++)for(let x=0;x<70;x++){const S=(x-35)*sd,X=(S+3)/(23+n*3+(S>0?5:-3)),Y=(y-23-S*.14)/(12+n*2),r=mx(hy(X,Y)*.8,ab(X),ab(Y))+(vnoise(x/6+v,y/5)-.5)*.5;if(r<1&&hash2(x,y*3)>r*r*.9)p.set(x,y,0,0,Y*-.4,D,-1.3+r*.9+(vnoise(x/4,y/3+v)-.5)*.9)}
  // a few long cracks, kinked, all leaning the same way
  for(let j=0;j<3+n*2;j++){let x=35+g.range(-22,14),y=23+g.range(-11,11),a=(j%3?-.12:1.15)+g.range(-.25,.25);for(let q=0;q<3;q++){const L=g.int(9)+5;for(let i=0;i<L;i++){x+=Math.cos(a);y+=Math.sin(a)*.8;p.set(x,y,3,0,0,dk,-.3);if(n>0&&j%2)p.set(x,y+1,2,0,-.3,D,.1)}a+=g.range(-.7,.7)}}return p.bake({line:0})},
 // the mud that came down with the hole
 heap:(v,D)=>{const p=new Sculpt(84,46,v+5),g=new Rng(v*7+3);for(let i=0;i<58;i++){const u=g.range(-1,1),q=g.next(),h=(u<.35?mx(0,(u+1)/1.35):mx(0,(1-u)/.65))*mn(q,.6),x=42+u*36*(v%2?1:-1),y=41-h*27;p.ball(x,y,g.range(4,9)*(1.1-h*.4),g.range(3,5.5),D,{z:(1-q)*10+4,t:g.range(-.5,.35)})}for(let i=0;i<9;i++)p.ball(g.range(8,76),g.range(34,43),1.8,1.4,D,{z:28,t:g.range(-.2,.8)});return p.bake()},
 // roots from above that will bear you
 strands:(v,D)=>{const p=new Sculpt(46,150,v+3),g=new Rng(v+9),B=['#1b1216','#33241f','#54402f','#7a6246','#a08a64'];for(let i=0;i<2;i++){let x=[30,40][i],a=0;const n=150-g.int(20)-i*64;for(let y=0;y<n;y++){a+=g.range(-.12,.12);a*=.96;x+=a*.5;const w=i?.8:2.2;for(let k=-w;k<=w;k++)p.set(x+k,y,3+(i?0:3)-ab(k),k/w*.8,0,B,(y<56?(y-56)/22:0)+(k<0?.4:-.3)+(hash2(y>>2,i)-.5)*.7)}for(let q=0;q<4;q++){const y=60+g.int(mx(4,n-66));p.stroke(p.curve(x+g.range(-3,3),y,1.57+g.range(-.9,.9),g.range(5,12),g.range(-.8,.8)),.7,.1,B,{z:2})}}return p.bake()},
 root:v=>{const g=new Rng(v*17+3),p=new Sculpt(44,46,v+3),B=['#190f13','#30211e','#4e3a2d','#73593f','#9a8059'];const f=(x,y,a,l,w,n)=>{const q=p.curve(x,y,a,l,g.range(-.7,.7),8);p.stroke(q,w,.2,B,{z:4+w*3});if(n)for(let i=2;i<8;i+=2)if(g.chance(.75))f(q[i][0],q[i][1],1.57+g.range(-1.1,1.1),l*g.range(.3,.6),w*.55,n-1)};for(let i=0;i<2+v%3;i++)f(9+i*11+g.range(-3,3),0,1.57+g.range(-.4,.4),g.range(20,38),g.range(1,1.9),2);return p.bake()},
 trunk:v=>{const R=7+v*2,n=R*2+8,p=new Sculpt(n,n,v+7),B=['#120c10','#2a1c1c','#46302a','#66493a','#87674e'];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x-n/2+.5,Y=(y-n/2+.5)*1.08,a=Math.atan2(Y,X),r=hy(X,Y)/(R*(1+(vnoise(Math.cos(a)*2+v*5+9,Math.sin(a)*2+9)-.5)*.34));if(r>1.15)continue;if(r>.86)p.set(x,y,4,X/R*.7,Y/R*.7,B,-.9+hash2(fl(a*5),v)*1.2);else{const ring=Math.sin(r*r*(16+v*5)+vnoise(x/4,y/4)*1.6);p.set(x,y,2,0,0,B,-.2+ring*.8+(r<.12?-1.4:0)-(ab(Math.sin(a*1.5+v))<.07&&r>.25?1.3:0))}}return p.bake()},
 stump:(v,D)=>{const g=new Rng(v*11+5),h=[26,17,34,21][v],p=new Sculpt(26,h+10,v+2);let x=13;for(let i=0;i<=h;i++){const u=i/h,w=mx(1.5,(1-Math.pow(u,.7+v*.12))*(7.5+v%2*2.5)*(.72+vnoise(i/3.5,v*9)*.6));x+=g.range(-.55,.55);p.ball(x,h+5-i,w,mn(3.4,w*.6)+.4,D,{z:i*.2,t:-.4+u*.5+(vnoise(i/1.7,v+4)-.5)*1.3})}for(let i=0;i<5;i++)p.ball(13+g.range(-10,10),h+5+g.range(-1,2),g.range(1.4,3.4),g.range(1,2),D,{z:3,t:g.range(-.6,.3)});return p.bake()},
 // a step in the floor, worn round and half gone
 kerb:(v,D)=>{const p=new Sculpt(104,16,6);for(let x=0;x<104;x++){const e=mn(1,mn(x,103-x)/16),g=vnoise(x/9,4),y0=5+rd((vnoise(x/15,2)-.5)*5+(vnoise(x/4,8)-.5)*2);if(g<.36||hash2(x,1)>e*1.6)continue;for(let y=0;y<4;y++)p.set(x,y0+y,4,(vnoise(x/4,y)-.5)*.5,y<1?-.8:.75,D,(y<1?.45:-.4)+(vnoise(x/5,y+5)-.5)*1.1);if(hash2(x,6)>.4)p.set(x,y0+4,1,0,0,D,-1.3)}return p.bake({line:0})},
 // roots that go straight and then turn, along something that is not there any more
 turn:()=>{const p=new Sculpt(62,46,5),B=['#190f13','#30211e','#4e3a2d','#73593f','#9a8059'],f=(o,w)=>{const P=[];for(let i=0;i<=9;i++)P.push([3+i*4.3,10+o+(vnoise(i*.9,o+3)-.5)*2.6]);P.push([46-o*.6,12+o]);for(let i=1;i<=6;i++)P.push([48-o+(vnoise(i*.9,o+9)-.5)*2.6,12+o+i*4.6]);p.stroke(P,w,.4,B,{z:3+w})};f(0,1.7);f(4,1.1);f(-4,.7);p.stroke(p.curve(14,10,-2,7,.8),.6,.2,B,{z:2});p.stroke(p.curve(48,30,.3,9,.9),.6,.2,B,{z:2});return p.bake({line:0})},
 // a stone, broken flat on one side
 // one big block that came down, broken along flat faces
 boulder:(v,D)=>{const w=50,h=38,p=new Sculpt(w,h,v+21),g=new Rng(v*19+4),f=v%2?1:-1,K=[[-.95,.1],[-.8,-.42],[-.28,-.82],[.3,-.7],[.62,-.28],[.98,.12],[.9,.5],[-.86,.52]].map(q=>[q[0]*21*f+g.range(-2,2),q[1]*17+g.range(-1.5,1.5)]);if(f<0)K.reverse();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x-25,Y=y-21;let d=9;for(let i=0;i<8;i++){const a=K[i],b=K[(i+1)%8],n=hy(b[0]-a[0],b[1]-a[1]);d=mn(d,((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))/n)}if(d<0)continue;const T=Y<-3+X*.14*f+(vnoise(x/5,v)-.5)*3,S=X*f>5+(Y*.4);p.set(x,y,mn(d,6)+4,S?.5*f:-.25*f,T?-.75:.35,hash2(fl((Y+X*.12)/3),v)>.7?M.stone2:D,(T?.5:.15)-(S?.6:0)+(vnoise(x/3,y/3+v)-.5)*.9)}return p.bake()},
 slab:(v,D)=>{const p=new Sculpt(26,20,4);for(let y=0;y<20;y++)for(let x=0;x<26;x++){const X=(x-12)/10,Y=(y-11)/6.5,r=hy(X,Y)+(vnoise(x/4,y/4)-.5)*.35;if(r<1&&x<18+(y-10)*.12)p.set(x,y,6*(1-r),X*.7,Y*.8,y>14?D:M.stone2,-.5+(vnoise(x/3,y/3+4)-.5)*1.1-(x>16?.7:0))}return p.bake()},
 stones:(v,D)=>{const g=new Rng(v*5+1),p=new Sculpt(30,16,v+2);for(let i=0;i<2+v;i++)p.ball(15+g.range(-9,9)*(i?1:.2),9+g.range(-5,4),g.range(1.6,4.2),g.range(1.4,2.9),i%2?M.stone2:D,{z:i,t:-.6});return p.bake()},
 // one length of rope: two shoots grown round each other
 vine:(L,g,v)=>{const p=new Sculpt(24,32,4+v);for(let y=0;y<32;y++)for(const s of[0,1]){const a=y/32*TAU+s*Math.PI,x=12+Math.sin(a)*1.8,z=Math.cos(a)*3+6;for(let k=-1;k<=1;k++)p.set(x+k,y,z-ab(k),k*.7,0,L,(k<0?.9:0)+.25+(z>6?.3:-.8),g?.07:0)}const l=[[[5,-.4,7,.8],[21,-2.7,6,-.8]],[[13,-2.9,8,-.7]],[[2,-2.5,5,-.9],[17,-.7,8,.9],[27,-2.4,5,-.6]],[[9,-.2,5,.9],[24,-.5,7,.7]]][v];for(const[y,a,n,b]of l)p.stroke(p.curve(12+(a<-1.6?-2:2),y,a,n,b),1.9,0,L,{leaf:1,z:14,t:.4,e:g?.2:0});if(v===2)p.stroke(p.curve(14,8,.4,7,2.4),.6,.3,L,{z:12,t:.6,e:g?.1:0});return p.bake()},
 bead:L=>{const p=new Sculpt(4,4,2);p.ball(2,2,1.7,1.5,L,{});return p.bake()},leaf:(L,v,g)=>{const p=new Sculpt(9,8,2);p.stroke(p.curve(1,5,v?-.2:-.9,7,.6),1.6,0,L,{leaf:1,z:3,t:.5,e:g?.45:0});return p.bake()},
 // a cutting in the hand
 sprig:s=>{const p=new Sculpt(16,19,4),lit_=s.look.glow,L=lit_?leafRamp(s):PA.tones(s.look).L,B=lit_?ramp(s.look.bloom,.6,.66):PA.tones(s.look).B,v=lit_?1:PA.shine(s);p.stroke([[8,18],[7.6,12],[8.4,5]],.8,.5,L,{z:9});p.stroke(p.curve(8,12,-2.5,6,.5),1.7,0,L,{leaf:1,z:12,e:lit_?.35:v*.4});p.stroke(p.curve(8,9,-.5,6.5,-.5),1.8,0,B,{leaf:1,z:14,t:.5,e:lit_?.9:v*.6});p.stroke(p.curve(8.3,6,-1.9,5,.4),1.5,0,B,{leaf:1,z:16,t:.9,e:lit_?1:v*.7});return p.bake()},
 pebble:()=>{const p=new Sculpt(4,4,2);p.ball(2,2,1.6,1.4,M.stone2,{});return p.bake()}};
const isVis=(w,x,y,q=6)=>x>w.x0-q&&x<w.x1+q&&y>w.y0-q&&y<w.y1+q+3;
// a runner along the ground from a to b, n: how much of the way it has come
function runner(id,ax,ay,bx,by,n,t){const s=SP(id);if(!s)return;const L=leafRamp(s),g=isLit(s)?1:0,d=hy(bx-ax,by-ay)*TS,N=mx(3,d/2.2)|0;for(let i=0;i<=N*n;i++){const u=i/N,x=lerp(ax,bx,u)+Math.sin(u*7+ax)*.12*Math.sin(u*Math.PI),y=lerp(ay,by,u)+Math.sin(u*5+ay)*.09*Math.sin(u*Math.PI);GL.sprite(sprite('bd'+id,()=>A.bead(L)),x*TS,y*TS+2,{flat:1,sink:0,z:ay*TS-6});if(i%6===3)GL.sprite(sprite('lf'+id+(i%4>1?1:0),()=>A.leaf(L,i%4>1?1:0,g)),x*TS+(i%12>6?3:-3),y*TS+1,{flat:1,sink:0,flip:i%12<=6,z:ay*TS-5})}void t}
// one plant in the dark, on its way
function drawPlant(p,t,k=1){const s=SP(p.s);if(!s)return;const X=p.x*TS,Y=p.y*TS+2,n=p.n,b=.5+.5*Math.sin(t*1.15+p.x*2),pop=clamp((t-(p.t||-9))*4),q=isLit(s),v=q?1:PA.shine(s),old=n>=3;
 // thinner and longer from night to night, looking for a day. What is pale shimmers, what is a lamp is a lamp
 GL.sprite(plantSprite(s,old||q?2:1,fl(p.x*7+p.y*3)%3),X,Y,{sink:2,sx:old||q?1:[1,.93,.88][n]||1,sy:(old||q?1:[1,1.08,1.18][n]||1)*(.6+.4*pop),em:q?.12+.05*b:v?(.12+.3*v)*k:0,flip:hash2(rd(p.x*9),rd(p.y*9))>.5,z:Y});
 if(!v)return;const c=q?tint(s):PA.lamp(s)?PA.lamp(s).c:null;if(!c)return;
 // round pools, one in the other, the widest the faintest: so the shape of the passage is never drawn by an edge of light. In a narrow place it keeps small. It opens a little more every day it stands
 const z=(q?fire_(s):.3+.55*v)*(1+.2*clamp((G.day-(p.d===undefined?G.day:p.d)-3)/12)),h=q?1:.5+.4*v;const lv=L(),o=lv.cave&&lv.at?clamp((-lv.at(p.x,p.y)-.7)/1.5):1;GL.light(X,Y-7,(lerp(118,250,o)+b*5)*z,c,lerp(.6,1.05,o)*k*h,0,30);GL.light(X,Y-7,(104+b*4)*mn(1,.4+.6*z),c,.55*k*h,0,20);GL.light(X,Y-7,38,c,.3*k,0,12);if(q&&rnd()<.05)Juice.bit({x:p.x+(rnd()-.5)*1.4,y:p.y,z:.4+rnd(),vx:(rnd()-.5)*.2,vy:0,vz:.18,g:-.02,c:'#b8ffe8',w:1,l:2.2,e:1})}
// the ring you can just feel, and what you carry
const tall=()=>{const s=typeof StyleAD!=='undefined'&&StyleAD.short;return typeof s!=='number'||s<=0?1:s<.5?1-s:mn(1,s)};
function carry(l,w){const m=G.me,t=w.t,dk=l.cave||l.dark,q=lit();if(Game.demo)return;const dm=typeof Haunt!=='undefined'&&Haunt.dim&&Haunt.dim()||1,br=(1+Math.sin(t*1.9)*.02+Math.sin(t*4.7)*.012)*dm,air=clamp(1-Space.dim*.8);
 if(!q||l.kind==='home')return;const k=dk?1:l.deep?.3:w.night*.62;const f=m.flip?-1:1,sd=m.dir===2,hx=m.x*TS+(sd?7*f:m.dir===1?-7:7),hy_=(m.y-(scene?1.75:.62)*tall())*TS+(m.mv?(fl(m.step)%2?-1:0):0);if(q.torch){GL.sprite(sprite('branch',A.branch),hx,hy_+4,{sink:0,flat:1,z:m.y*TS+(m.dir===1?-2:3),flip:sd&&m.flip});flame(hx,hy_-13,t,G.torch.left,0,m.y*TS+(m.dir===1?-1:4),mx(dk?1:.12,k)*air*dm);return}if(k<.02&&!dk)return;
 GL.sprite(sprite('sp'+q.s.id,()=>A.sprig(q.s)),hx,hy_,{sink:0,flat:1,z:m.y*TS+(m.dir===1?-2:3),flip:sd&&m.flip,glow:mx(.3,k)});GL.light(hx,hy_-9,q.r*br,q.c,1.12*k*air*(q.pale?q.k:1),1,24);GL.light(hx,hy_-9,q.pale?30:46,q.c,.45*k*air*(q.pale?q.k*.7:1),0,12)}
function draw(l,w){const t=w.t;PA.draw(l,w);if(UN())UN().draw(l,w);if(v3(l)){for(const q of sunks(l))if(isVis(w,q.x,q.y))pit(l,q,w)}
 if(l.cave)cave(l,w);else if(l.dark||l.v&&l.v.roped){for(const p of plants(l))if(isVis(w,p.x,p.y,9)){if(rope_(l)&&l.drop&&p.ro)void 0;drawPlant(p,t,l.dark?1:.45)}if(rope_(l))hang(l,w)}
 drawHot(l,w);carry(l,w);const o=Game.over;if((l.cave&&!l.shaft||l.dark)&&o&&!scene&&seen(l,o.wx,o.wy)>.2&&!UI.open&&/^(seed|trim|glow)$/.test(G.tool)&&canPlant()&&hy(G.me.x-o.wx,G.me.y-o.wy)<2.5&&free(l,o.wx,o.wy)&&!Game.thing(o))GL.sprite(prop('marker',0),o.wx*TS,(o.wy+.5)*TS,{sink:0,flat:1,z:1e6,glow:.12,a:.6})}
const canPlant=()=>G.tool==='glow'?!!(G.glow&&G.glow.n):G.tool==='trim'?G.inv.trims.length>0:!!curSeed(),rope_=l=>l.v&&l.v.roped&&l.drop;
// the rope as it hangs in a ruin
function hang(l,w){const[x,y]=l.drop,c=st(G.land,l.v.id),q=c.pl.filter(p=>p.ro)[0],id=q?q.s:1,s=SP(id);if(!s||!isVis(w,x,y,9))return;vines(id,x,y-.35,9,w.t,1);GL.light(x*TS,(y-1.2)*TS,46,isLit(s)?tint(s):[.6,.7,.8],.4,0,20)}
function vines(id,x,y,n,t,end){const s=SP(id),L=leafRamp(s),g=isLit(s);for(let i=0;i<n;i++){const v=fl(hash2(i,id)*4);GL.sprite(sprite('vn'+id+v,()=>A.vine(L,g,v)),x*TS+Math.sin(t*.9+i*.2)*(end?.3:.8),(y-i*2)*TS+1,{flat:1,sink:0,z:y*TS-1,a:1,flip:hash2(id,i)>.5,glow:g?.5:0})}}
function pit(l,q,w){const s=st(l,q.v),p=s.pit,X=(q.x+.5)*TS,Y=(q.y+.5)*TS,D=l.L.dirt,n=p.n,k=l.n%5,t=w.t,h=t-(s.hit||-9),jx=h<.16?Math.sin(h*70)*.6:0;
 if(typeof Start!=='undefined'&&Start.A&&Start.A.sink)GL.sprite(sprite('sink'+k+'_'+l.seed%3,()=>Start.A.sink(l.seed%3,D)),X,Y+52,{flat:1,sink:0,z:-8e8});else GL.sprite(sprite('sag'+k,()=>A.sag(1,D,k)),X,Y+23,{flat:1,sink:0,z:-8e8});
 const part=s.open?3:n+(p.q>QUOTA*.45?.5:0);if(part>0||s.open){const z=s.open?[25,15,15,2]:[[0,0,0,0],[13,8,5,0],[17,10.5,8,0],[20,12,10,0],[22,13,12,0],[24,14,13,0]][rd(part*2)]||[24,14,13,0],inn=p.w?1:z[3],spd=sprite('pit'+k+'_'+(s.open?9:rd(part*2))+inn,()=>bowl(z[0],z[1],p.w?z[2]*.5:z[2],inn,D,k+rd(part*2)*3,{rim:.5}));GL.sprite(spd,X+jx,Y+spd.h/2,{flat:1,sink:0,z:-7.9e8});
  if(s.open){if(rnd()<.03)Juice.bit({x:q.x+.5+(rnd()-.5)*1.4,y:q.y+.8,z:.2,vx:0,vy:0,vz:.35,g:-.05,c:mix(D[3],'#ffffff',.2),w:1,l:1.6})}else if(p.w&&GL.ripple&&t-(s.fillT||0)<3&&rnd()<.05)GL.ripple(X,Y+4,.5)}}
function cave(l,w){const t=w.t,m=G.me,wt=w.night,vis=(x,y,q)=>isVis(w,x,y,q);if(l.shaft){vines(l.sid||1,l.W/2,l.H-1,20,t);const s=SP(l.sid);if(isLit(s))for(let y=3;y<l.H;y+=3.5){GL.light(l.W/2*TS+3,y*TS,40,tint(s),.42,0,14)}return}
 const k5=l.land.n%5,D=l.D,[ex,ey]=l.E,[hx,hy_]=l.X,c=l.c;
 if(l.M){const[x,y]=l.M,S=sky(G.hour||12),a=clamp((S.sunC[0]+S.sunC[1])*.8),q=[lerp(.34,.66,a),lerp(.46,.84,a),lerp(.85,1.04,a)],sd=l.M.sd||1;if(vis(x,y,14)){
  // pale, low, and spread along the ground: strong at the opening, then in uneven patches between the stones, then nothing
  for(const[u,h,r,i,c]of[[.3,-2.5,164,1.5,1],[-2,-2.4,112,.85,1],[2.6,-2.6,134,1.25,1],[4.8,-2.5,112,.85,1],[6.4,-2.6,84,.45,1]])GL.light((x-u*sd)*TS,(y+h)*TS,r,q,lerp(i*.36,i*.76,a)*(.94+.06*Math.sin(t*.3+u)),c,34);if(rnd()<.09*a)Juice.bit({x:x+(rnd()-.5)*3,y:y-rnd()*4,z:.4+rnd()*1.5,vx:(rnd()-.5)*.1,vy:-.06,vz:-.02,g:0,c:'#dfeaf2',w:1,l:3})}}
 else if(vis(ex,ey,9)){GL.sprite(sprite('heap'+k5+'_'+l.k+'_'+l.k%3,()=>A.heap(l.k%3,D)),ex*TS,(ey+.55)*TS,{sink:3,z:(ey+.2)*TS});GL.sprite(sprite('str'+l.k%3,()=>A.strands(l.k%3)),ex*TS+4,(ey-.35)*TS,{sink:0,flat:1,z:(ey+.25)*TS});
  // what comes down the hole: daylight at the top, further down only the shine of what you planted beside it
  let lt=null;if(l.k===0){const S=sky(G.hour||12),a=clamp((S.sunC[0]+S.sunC[1])*.8);lt=[[lerp(.36,1,a),lerp(.46,.93,a),lerp(.85,.8,a)],lerp(.3,1.12,a),170]}else{const p=c.pl.filter(p=>p.k===l.k-1&&p.n>=3);const u=level(l.land,l.id,l.k-1),q=p.find(p=>hy(p.x-u.X[0],p.y-u.X[1])<4.5);lt=q?[tint(SP(q.s)),.42,110]:[[0,0,0],0,1]}
  GL.light(ex*TS,(ey-.4)*TS,lt[2],lt[0],lt[1],1,70);GL.light(ex*TS,(ey+.3)*TS,lt[2]*.45,lt[0],lt[1]*.6,0,60);if(l.k===0&&rnd()<.09)Juice.bit({x:ex+(rnd()-.5)*2.2,y:ey+rnd(),z:1+rnd()*4,vx:(rnd()-.5)*.1,vy:0,vz:-.12,g:0,c:'#fff0cf',w:1,l:3});if(rnd()<.02)Juice.bit({x:ex+(rnd()-.5)*1.6,y:ey+.4,z:6,vx:0,vy:0,vz:0,g:9,c:D[3],w:1,l:1.3})}
 if(vis(hx,hy_)){const f=full(l),x=l.lv.x,op=x>=f,n=op?3:mn(2,fl(x/f*3)),fil=l.M&&c.pit.w,jx=t-(l.hitT||-9)<.16?Math.sin(t*70)*.6:0,s=op?sprite('hole'+k5+'_'+l.k+'_'+(l.last?1:0),()=>bowl(27,15,l.last?9:15,2,D,k5+(l.last?5:2),{odd:l.last,steps:1})):l.M&&x>8?sprite('dug'+k5+'_'+l.k+'_'+n+(fil?1:0),()=>{const z=[[13,8,5],[17,10.5,8],[21,12.5,11]][n];return bowl(z[0],z[1],fil?z[2]*.5:z[2],fil?1:0,D,k5+n*3,{steps:1})}):sprite('sag'+k5+'_'+l.k+'_'+n+(l.last?1:0),()=>A.sag(n,D,k5+(l.last?4:1)));GL.sprite(s,hx*TS+jx,hy_*TS+s.h/2,{flat:1,sink:0,z:-7.9e8});
  if(op&&!l.last){const u=c.pl.filter(p=>p.k===l.k+1&&p.n>=3).find(p=>hy(p.x-level(l.land,l.id,l.k+1).E[0],p.y-level(l.land,l.id,l.k+1).E[1])<5);if(u)GL.light(hx*TS,hy_*TS+5,54,tint(SP(u.s)),.5,0,10)}
  if(l.last&&op){const a=t-(l.fallT||-99);if(a>=0&&a<.62){GL.sprite(sprite('peb',A.pebble),(hx+(.9-a*1.3))*TS,(hy_-.1+a*.3)*TS-Math.sin(clamp(a/.62)*3)*6+a*8,{sink:0,flat:1,z:1e5,s:1-a*.9})}if(a>.01&&a<3){if(!l.pb&&a<.5)l.pb=1;if(l.pb===1&&a>1.9){l.pb=0;Juice.tone(620,{d:.5,v:.05,to:.5,r:1});Juice.noise({f:900,d:.3,v:.05,q:.6})}}
   if(c.rope>=2){const q=c.pl.filter(p=>p.ro>1)[0];if(q)GL.light(hx*TS,(hy_+.2)*TS,40,isLit(SP(q.s))?tint(SP(q.s)):[.5,.7,.6],.4,0,10)}}}
 for(const q of l.p.things){if(!vis(q.x,q.y,4))continue;if(q.t==='root'){const s=sprite('root'+q.v,()=>A.root(q.v)),b=t-(q.br||-9),sw=Math.sin(t*.5+q.x)*.35+(b<1.6?Math.sin(b*7)*Math.exp(-b*2)*2.4:0);if(earth(l.land.n).r<hash2(rd(q.x*5),q.v))continue;if(b>2&&m.mv&&hy(m.x-q.x,m.y-q.y)<1.1)q.br=t;GL.sprite(s,q.x*TS-sw*s.h/16,q.y*TS-3,{sink:0,flat:1,z:q.y*TS-2,sway:sw,flip:q.v%2})}else if(q.t==='trunk')GL.sprite(sprite('trunk'+q.v,()=>A.trunk(q.v)),q.x*TS,q.y*TS-9,{sink:0,flat:1,z:q.y*TS-3});else if(q.w===2){const s=sprite(q.t+k5+l.k,()=>A[q.t](0,D));GL.sprite(s,q.x*TS,q.y*TS+s.h/2,{sink:0,flat:1,z:-7.8e8})}else GL.sprite(sprite(q.t+k5+l.k+q.v,()=>A[q.t](q.v,D)),q.x*TS,(q.y+(q.b?.3:0))*TS,{sink:2,flip:hash2(rd(q.x),rd(q.y))>.5})}
 for(const p of c.pl)if(p.k===l.k&&vis(p.x,p.y,8)){drawPlant(p,t);if(p.ro){const a=Math.atan2(p.y-hy_,p.x-hx),ed=p.ro>1?.35:.62;runner(p.s,p.x,p.y,hx+Math.cos(a)*1.35*ed,hy_+Math.sin(a)*.8*ed+(p.ro>1?.25:0),1,t);if(p.ro>1)for(let j=0;j<3;j++)runner(p.s,p.x,p.y,hx+Math.cos(a)*.3+(j-1)*.1,hy_+.45,1,t)}
   else for(const[qx,qy]of l.last?[]:[[hx,hy_]])if(l.lv.x>=full(l)&&p.n>=3&&hy(p.x-qx,p.y-qy)<2.8){const a=Math.atan2(p.y-qy,p.x-qx);runner(p.s,p.x,p.y,qx+Math.cos(a)*.8,qy+Math.sin(a)*.5,1,t)}}
 // drops
 for(const d of l.p.drip){if(!vis(d[0],d[1],1))continue;const u=(t+d[3])%d[2],q=u/.55,n=fl((t+d[3])/d[2]);if(q<1)GL.sprite(sprite('drop',()=>{const p=new Sculpt(2,4);p.rect(0,0,2,3,'#a8ccd6',{flat:1});return p.bake({line:0})}),d[0]*TS,(d[1]-4.4*(1-q*q))*TS,{sink:0,flat:1,z:d[1]*TS+9});else if(d[5]!==n&&q<1.4){d[5]=n;if(d[4]&&GL.ripple)GL.ripple(d[0]*TS,d[1]*TS,.8);else GL.touch(d[0]*TS,d[1]*TS,2,.5,0,0);for(let j=0;j<2;j++)Juice.bit({x:d[0],y:d[1],z:.05,vx:(rnd()-.5)*1.6,vy:(rnd()-.5)*.5,vz:.9,g:7,c:'#9fc0ca',w:1,l:.3});const r=hy(d[0]-m.x,d[1]-m.y);if(r<11)Juice.tone(900+hash2(rd(d[0]*9),n)*900,{d:.09,v:.035*(1-r/11),from:.55,sl:.03,r:1})}}}
// ---------- heat and resin. Rules for every land, said nowhere: sap thickens in plants that stand dry in hard sun for days; what is thick with sap burns when it touches something hot; what burns ends.
const TORCH=170,now_=()=>G.day*24+G.hour,resin=s=>{if(!s)return 0;const d=s.dr||{};return clamp((s.look&&s.look.sticky?.65:0)+mx(0,d.sticky||0)*.5+mx(0,d.oily||0)*.7)},sappy=s=>resin(s)>=.5;
const pk=l=>l.cave?l.key:l.v?'v'+(G.land?G.land.n:0)+'.'+l.v.id:l.deep||l.kind?'':'L'+l.n,torches=l=>{const k=pk(l);return k?(G.tor||[]).filter(t=>t.p===k):[]};
const hots=l=>{const a=l.ex&&l.ex.hot;return a?a.filter(h=>now_()>=h.a&&now_()<h.b):[]};
// is there anything here hot enough
function hotAt(l,x,y,r=1.25){for(const t of torches(l))if(hy(t.x-x,t.y-y+.4)<r)return t;for(const p of plants(l)){const s=SP(p.s);if(p.n>=1&&s&&s.look.ember&&hy(p.x-x,p.y-y+.4)<r)return p}if(l.deep||l.kind)return null;
 for(const h of hots(l))if(hy(h.x-x,h.y-y-.2)<r)return h;if(typeof Season!=='undefined'&&Season.fires)for(const f of Season.fires)if(f.l===l&&hy(f.x-x,f.y-y-.2)<r)return f;if(l.fire&&hy(l.fire[0]-x,l.fire[1]-y)<r+.4)return l.fire;
 for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const X=fl(x)+a,Y=fl(y)+b;if(!l.in(X,Y)||hy(X+.5-x,Y+.5-y)>r)continue;const i=l.I(X,Y),s=l.live[i]&&SP(l.live[i]);if(s&&s.look.ember&&Plant.grown(i))return{x:X+.5,y:Y+.5}}return null}
const child_=(id,g,o)=>{const s=SP(id),c=makeSpecies(s,{g,when:'always',...o});c.look.form=s.look.form;delete c.fam;return c};
// what stands dry and hot thickens. One dry corner at a time, a little surer every day it has not happened
function sapDay(l){const x=l.ex=l.ex||{};if(l.day<4)return;const c=[];let have=0;for(let i=0;i<l.N;i++){const id=l.live[i];if(!id||i===l.homeI||l.age[i]<18)continue;const s=SP(id);if(!s)continue;if(sappy(s)){have++;continue}if(isLit(s)||s.gift)continue;c.push(i)}if(have>1||!c.length){x.sap=0;return}
 x.sap=(x.sap||0)+1;if(rnd()>.12+x.sap*.14)return;let b=-1,bv=-9;for(let k=0;k<60;k++){const i=c[fl(rnd()*c.length)],v=l.need[0][i]-l.wet[i]*.8+(l.solid[i-l.W]?.15:0)+rnd()*.25;if(v>bv){bv=v;b=i}}
 const id=l.live[b];let q=G.species.find(s=>s.sap===id);if(!q){q=child_(id,'sticky',{part:'bark',seed:l.seed+id*7});q.sap=id;addSpecies(q)}x.sap=0;const X=b%l.W,Y=b/l.W|0;for(let v=-2;v<3;v++)for(let u=-2;u<3;u++)if(hy(u,v)<1.9&&l.in(X+u,Y+v)&&l.live[l.I(X+u,Y+v)]===id&&l.I(X+u,Y+v)!==l.homeI)l.live[l.I(X+u,Y+v)]=q.id;l.dirty=true;l.count&&l.count()}
// a dry stalk in the green that begins to smoulder before noon. Where the sun is weak it is an old one that has caught inside
function heatDay(l){const x=l.ex=l.ex||{},t=now_();x.hot=(x.hot||[]).filter(h=>h.b>t);if(l.day<3||x.hot.length>2)return;x.cool=(x.cool||0)+1;if(l.rain&&x.cool<5||rnd()>.18+x.cool*.17)return;const c=[];for(let i=l.W*3;i<l.N-l.W*3;i++)if(l.live[i]&&i!==l.homeI&&l.age[i]>14&&!l.solid[i]&&!l.water[i]&&!l.plots.has(i))c.push(i);if(!c.length)return;
 let b=-1,bv=-99;for(let k=0;k<70;k++){const i=c[fl(rnd()*c.length)],X=i%l.W+.5,Y=(i/l.W|0)+.5,d=hy(X-l.pod[0],Y-l.pod[1]),v=l.need[0][i]-l.wet[i]+(sappy(SP(l.live[i]))?.3:0)-ab(d-9)*.06-(d<3.5?3:0)+rnd()*.3;if(v>bv){bv=v;b=i}}x.cool=0;const a=G.day*24+9.5+rnd()*2;x.hot.push({k:'stalk',x:b%l.W+.5,y:(b/l.W|0)+.8,a,b:a+7.5+rnd()*2.5})}
function struck(d){const l=d.l;if(!l||l.deep)return;const x=l.ex=l.ex||{};let bx=d.x,by=d.y,bd=2.6;for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const X=fl(d.x)+u,Y=fl(d.y)+v;if(!l.in(X,Y))continue;const i=l.I(X,Y),q=hy(X+.5-d.x,Y+.8-d.y);if(l.live[i]&&i!==l.homeI&&q<bd){bd=q;bx=X+.5;by=Y+.8}}(x.hot=x.hot||[]).push({k:'struck',x:bx,y:by,a:now_(),b:now_()+9});if(x.hot.length>4)x.hot.shift()}
// a cutting held to it
function kindle(l,x,y){const m=G.me,h=hotAt(l,x,y),v=G.inv.trims;if(!h||!v.length||m.sw>0)return false;m.sw=.34;m.swT=G.time;Game.face(x,y);if(G.torch)return true;const id=v[v.length-1],s=SP(id);
 if(!sappy(s)){Juice.noise({f:5200,to:2400,d:.5,v:.06,q:.6});for(let k=0;k<5;k++)smoke(x,y-.3,'#a9a3a6');return true}
 v.pop();G.torch={s:id,left:TORCH,t:G.time};Juice.noise({f:500,to:1700,d:.6,v:.22,q:.5});Juice.noise({f:3200,d:.12,v:.1,at:.16});Juice.sparks(x,y-.5,12,'#ffcf7a');UI.sig='';UI.bar();return true}
const smoke=(x,y,c='#6d646c',z=.5)=>Juice.bit({x:x+(rnd()-.5)*.25,y,z:z+rnd()*.2,vx:.12+rnd()*.16,vy:0,vz:.55+rnd()*.35,g:-.05,c,w:rnd()<.4?2:1,l:1.8+rnd()*1.4});
const burnOut=(x,y)=>{Juice.noise({f:2600,to:300,d:.7,v:.12,q:.5});for(let k=0;k<9;k++)smoke(x,y,'#59515a',.8)};
function burnTick(l,dt){const wx=!l.deep&&!l.kind&&l.rain?3:1;if(G.torch){const t=G.torch;t.left-=dt*wx;if(t.left<=0){G.torch=null;burnOut(G.me.x,G.me.y-.2);UI.sig='';UI.bar()}else if(rnd()<dt*(t.left<20?5:1.6))Juice.noise({f:1500+rnd()*2600,d:.03+rnd()*.05,v:.035,q:1.5})}
 if(G.tor&&G.tor.length){const k=pk(l);for(const t of G.tor){t.left-=dt*wx;if(t.left<=0&&t.p===k)burnOut(t.x,t.y)}G.tor=G.tor.filter(t=>t.left>0)}
 const x=l.ex;if(!l.deep&&!l.kind&&l.rain&&x&&x.hot&&rnd()<dt*.03)x.hot=x.hot.filter(h=>h.k!=='stalk'||now_()<h.a)}
const flick=(t,left,p=0)=>{const e=clamp(left/26);return(.9+.07*Math.sin(t*11+p)+.06*Math.sin(t*17.3+p*2)+.05*Math.sin(t*5.1))*(.35+.65*e)*(left<14&&Math.sin(t*9+p)*Math.sin(t*23)>.55?.45:1)},FIRE=[1,.8,.55];
A.flame=v=>{const p=new Sculpt(12,18,3),g=['#a8391c','#e06a22','#ffab3d','#ffdc7a','#fff6cf'];for(let y=0;y<16;y++){const u=y/15,w=Math.sin(Math.pow(u,.62)*Math.PI)*(3.6+v%2*.5)*(u>.9?.7:1),c=6+Math.sin(u*3.4+v*1.6)*(1-u)*2.4;for(let x=-4;x<5;x++)if(ab(x)<=w)p.set(fl(c+x),y+1,2,0,0,g[clamp(rd(u*2.6+1.6-ab(x)/w*1.8),0,4)],0,1,1)}return p.bake({line:0})};
A.branch=()=>{const p=new Sculpt(14,22,4),B=['#1d1012','#3c2318','#63402a','#8a6240','#b08a5c'];p.stroke([[6,21],[7,14],[7,6]],1.3,1,B,{z:6});p.stroke(p.curve(7,12,-.6,5,.4),.7,.3,B,{z:5});p.ball(7,6,2.1,2.4,M.gold,{z:8,t:-.6});p.px(6,9,'#ffe9a0',0,{z:20,e:.3});return p.bake()};
A.stalk=()=>{const p=new Sculpt(22,34,5),B=['#170f12','#33221f','#5d4234','#8b6a4c','#b9966a'];for(const[x,a,l]of[[8,-1.75,26],[11,-1.5,30],[14,-1.25,22]]){const q=p.curve(x,32,a,l,.35,8);p.stroke(q,1.3,.5,B,{z:4});const e=q[q.length-1];p.ball(e[0],e[1],2.2,2.6,B,{z:6,t:.4})}for(let i=0;i<7;i++)p.px(8+hash2(i,2)*7,27+hash2(i,5)*5,['#ff8a3a','#ffc25a'][i%2],0,{z:30,e:.9});return p.bake()};
A.struck=()=>{const p=new Sculpt(26,40,6),B=['#08070a','#151118','#251d22','#3a2d2e','#54423c'];p.stroke([[12,39],[11,24],[8,6]],4.4,1.4,B,{z:4});p.stroke([[14,38],[16,22],[20,11]],3.2,.8,B,{z:5});for(let y=9;y<36;y++){const x=11.5+Math.sin(y*.7)*1.2+(y<24?(24-y)*-.12:0);p.px(rd(x),y,hash2(y,3)>.45?'#ff7a2e':'#c2401c',0,{z:40,e:.9});if(hash2(y,7)>.6)p.px(rd(x)+1,y,'#ffc061',0,{z:40,e:1})}return p.bake()};
function flame(X,Y,t,left,p,z,k=1){const f=flick(t,left,p),n=fl(t*9+p*3)%4;GL.sprite(sprite('flame'+n,()=>A.flame(n)),X,Y,{sink:0,flat:1,z,sx:.7+.35*f,sy:.55+.55*f,glow:1});if(rnd()<.14)Juice.bit({x:X/TS+(rnd()-.5)*.2,y:Y/TS+.4,z:1.1,vx:(rnd()-.5)*.4,vy:0,vz:1.3+rnd(),g:-.1,c:rnd()<.5?'#ffb24a':'#ff7a2e',w:1,l:.7,e:1});GL.light(X,Y-6,390*(.86+.14*f),FIRE,1.6*f*k,1,34);GL.light(X,Y-6,80,[1,.72,.42],.35*f*k,0,18)}
function drawHot(l,w){const t=w.t,dk=l.cave||l.dark?1:l.deep?.4:mx(.16,w.night*.75);for(const q of torches(l))if(isVis(w,q.x,q.y,13)){GL.sprite(sprite('branch',A.branch),q.x*TS,q.y*TS+3,{sink:2,z:q.y*TS});flame(q.x*TS,q.y*TS-13,t,q.left,q.x,q.y*TS+1,dk)}
 for(const o of l.deep||l.kind?[]:hots(l)){if(!isVis(w,o.x,o.y))continue;const X=o.x*TS,Y=o.y*TS,b=.6+.4*Math.sin(t*2.3+o.x);GL.sprite(sprite('hot'+o.k,A[o.k]),X,Y+2,{sink:2,z:Y+1});GL.light(X,Y-6,44,[1,.5,.2],(.25+w.night*.5)*(.6+.4*b),0,12);if(rnd()<.16)smoke(o.x,o.y-.1,rnd()<.5?'#8d858c':'#6b626b',.9);if(rnd()<.02)Juice.bit({x:o.x,y:o.y,z:.5,vx:(rnd()-.5)*.5,vy:0,vz:1,g:.2,c:'#ff9a3a',w:1,l:.8,e:1})}
 if(l.deep||l.kind)return;const h=G.hour;for(const z of ooze){const u=t-z.t;if(u>26||u<0)continue;const y=mn(5,u*.35);GL.sprite(sprite('ooze',()=>{const p=new Sculpt(4,6,3);p.ball(2,3,1.5,2.1,M.gold,{e:.12});p.px(1,2,'#fffbe0',0,{z:9,e:.6});return p.bake({line:0})}),z.x*TS+3,(z.y-.55)*TS+y,{sink:0,flat:1,z:z.y*TS+4,a:clamp((26-u)/4)})}
 // what is full of resin breathes a little smoke at noon
 if(h>11&&h<15.5&&!l.rain)for(let k=0;k<4;k++){const X=fl(lerp(w.x0,w.x1,rnd())),Y=fl(lerp(w.y0,w.y1,rnd()));if(!l.in(X,Y))continue;const i=l.I(X,Y),s=l.live[i]&&SP(l.live[i]);if(s&&l.age[i]>16&&sappy(s)&&l.wet[i]<.5&&rnd()<.5)smoke(X+.5,Y+.6,'#b9b2b4',.8)}}
const ooze=[];
// ---------- in the black there are ears and hands
function breath(v,f,pan){const a=Juice.ac;if(!a||v<.002)return;const t=a.currentTime,s=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain(),p=a.createStereoPanner?a.createStereoPanner():null;s.buffer=Juice.nb;s.loop=true;q.type='bandpass';q.Q.value=.8;q.frequency.setValueAtTime(f*.8,t);q.frequency.linearRampToValueAtTime(f*1.15,t+1.4);q.frequency.linearRampToValueAtTime(f*.75,t+3.2);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+1.4);g.gain.linearRampToValueAtTime(0,t+3.2);s.connect(q);q.connect(g);if(p){p.pan.value=clamp(pan,-.8,.8);g.connect(p);p.connect(Juice.out)}else g.connect(Juice.out);s.start(t,rnd()*.4);s.stop(t+3.3)}
let brT=-9,bump=-9;const wayUp=l=>l.M||l.E||l.drop;
function listen(l){const m=G.me,q=wayUp(l);if(!q||G.time-brT<2.7)return;brT=G.time;const d=hy(q[0]-m.x,q[1]-m.y),k=clamp(1-d/34);breath(.012+.1*k*k,190+620*k,(q[0]-m.x)/9)}
const touch=(l,h)=>{if(G.time-bump<.46)return;bump=G.time;Juice.noise({f:h?520:340,to:h?900:210,d:.16,v:.09,ty:'bandpass',q:.8});if(!h)Juice.tone(84,{d:.07,v:.06,to:.7})};
// ---------- what the game asks
const S={go,foot,T,resin,sappy,hotAt,kindle,sapDay,heatDay,hots,torches,TORCH,struck,mouthV,ways,full,plan,walk,level,levels,power,owns,near:bright,lit,up,put,wick,night,rope,plants,EARTH,isLit,key(){},stand,st,
 get scene(){return scene},calm(){scene=null;pend=null},
 init(){tie();PA.init();made.clear();scene=pend=null;if(UN())UN().st(G.land)},
 morning(l){if(G.torch)G.torch=null;G.tor=[];if(l.deep||l.kind)return;sapDay(l);heatDay(l);PA.morning(l);if(v3(l))night(l)},
 block(l,x,y){if(!v3(l))return false;for(const q of sunks(l)){const s=l.ex&&l.ex.cave&&l.ex.cave[q.v];if(!s||!s.pit)continue;const r=s.open?1.65:s.pit.n?1.05+s.pit.n*.12:0;if(r&&hy(x-q.x-.5,(y-q.y-.5)*1.55)<r)return true}return false},
 // in the black nothing shows itself, but a hand still finds it
 thing(o,l){if(scene)return null;const T=S.find(o,l);return T&&(l.cave||l.dark)&&!feel&&T.t!=='torch'&&seen(l,T.x,T.y)<.16?null:T},
 find(o,l){for(const q of torches(l))if(hy(o.wx-q.x,o.wy-q.y+.5)<.7&&!G.torch&&!(G.tool==='trim'&&G.inv.trims.length))return{t:'torch',own:S,q,x:q.x,y:q.y+.2,name:'',sub:''};if(v3(l)){if(l.mouth&&ab(o.wx-l.mouth[0]-.5)<1.7&&o.wy>l.mouth[1]-3&&o.wy<l.mouth[1]+.2)return{t:'cmouth',own:S,x:l.mouth[0]+.5,y:l.mouth[1]+.2,name:'',sub:''};const q=near(l,o.wx,o.wy,2.3);if(!q)return null;const s=st(l,q.v);return{t:s.open?'cdown':'cpit',own:S,q,x:q.x+.5,y:q.y+1.5,name:'',sub:''}}
  if(l.shaft)return null;for(const p of plants(l))if((p.n>=3||isLit(SP(p.s))||PA.shine(SP(p.s))>.1&&G.day>p.d)&&hy(o.wx-p.x,o.wy-p.y+.5)<.8&&(isLit(SP(p.s))?!(G.glow&&G.glow.n>=4):G.inv.trims.length<G.pocket&&G.tool!=='trim'))return{t:'clamp',own:S,p,x:p.x,y:p.y+.2,name:'',sub:''};
  if(rope_(l)&&ab(o.wx-l.drop[0])<.9&&o.wy>l.drop[1]-3.4&&o.wy<l.drop[1]+.7)return{t:'cup',own:S,x:l.drop[0],y:l.drop[1]+.3,name:'',sub:''};
  if(!l.cave)return null;if(UN()){const u=UN().find(l,o);if(u)return{...u,own:S,name:'',sub:''}}const[ex,ey]=l.E,[hx,hy_]=l.X;if(!l.M&&ab(o.wx-ex)<2.1&&o.wy>ey-4.5&&o.wy<ey+.9)return{t:'cup',own:S,x:ex,y:ey+.7,name:'',sub:''};
  if(hy(o.wx-hx,(o.wy-hy_)*1.4)<1.75)return{t:l.lv.x>=full(l)?'chole':'csag',own:S,x:hx,y:hy_+.6,name:'',sub:''};return null},
 do(X){const l=L();if(X.t==='torch'){G.torch={s:X.q.s,left:X.q.left,t:G.time};G.tor=G.tor.filter(q=>q!==X.q);Juice.sound('pick');UI.sig='';UI.bar();return}if(X.t[0]==='u'&&UN())UN().act(l,X);else if(X.t==='cpit')digPit(l,X.q);else if(X.t==='cdown'){const c=level(l,X.q.v,0);Juice.sound('crumble');go(c,...foot(c),()=>land_(c))}else if(X.t==='cmouth')walkIn(l);else if(X.t==='cup')up(l);else if(X.t==='csag')digFloor(l);else if(X.t==='chole')down(l);
  else if(X.t==='clamp'){if(!isLit(SP(X.p.s))){if(X.p.cut!==G.day){X.p.cut=G.day;G.inv.trims.push(X.p.s);Juice.sound('snip');Juice.leaves(X.p.x,X.p.y-.6,5,leafRamp(SP(X.p.s)));UI.sig='';UI.bar()}else Juice.sound('leaf');return}const g=G.glow;G.glow=g&&g.s===X.p.s?{s:g.s,n:mn(4,g.n+1)}:{s:X.p.s,n:1};Juice.sound('snip');Juice.leaves(X.p.x,X.p.y-.6,5,leafRamp(SP(X.p.s)));Juice.sparks(X.p.x,X.p.y-.7,6,'#bfffe8');UI.sig='';UI.bar()}},
 use(l,o,tool,first){const m=G.me,x=o.wx,y=o.wy;if(tool==='can'&&typeof Water!=='undefined'){if(l.water[o.i]){if(first){Water.fill(o);m.sw=.3;m.swT=G.time;Juice.sound('fill')}}else if(first)Water.pour(o.x,o.y);return true}
  if(l.cave&&tool!=='can'){const T_=S.find(o,l);if(T_&&T_.t==='csag'){digFloor(l);return true}if(T_&&/^u/.test(T_.t)){UN().act(l,T_);return true}if(l.at(x,y)>-.12&&digWall(l,o))return true}
  if(/^(seed|trim|glow)$/.test(tool)&&canPlant()&&first){if(!free(l,x,y))return l.cave;const id=tool==='glow'?G.glow.s:tool==='trim'?G.inv.trims.pop():curSeed();put(l,x,y,id,tool==='glow'?3:0);if(tool==='glow')spend();else{if(tool==='seed'&&!--G.inv.seeds[id])delete G.inv.seeds[id];UI.sig='';UI.bar()}m.sw=.12;return true}
  if(l.cave&&l.water[o.i]&&first&&typeof Water!=='undefined'&&Water.scoop&&/^(seed|hand|trim|glow)$/.test(tool)){if(Water.scoop(o)){m.sw=.3;m.swT=G.time;Juice.sound('fill')}return true}
  if(l.cave&&first&&digWall(l,o))return true;return !!l.cave},
 tick(l,dt){burnTick(l,dt);if((l.cave||l.dark)&&!scene)listen(l);if(pend&&!Space.to){const p=pend;pend=null;if((G.deep||null)===(p.s||null)&&p.f)p.f()}if(scene){ride(dt);return}if(UN())UN().tick(l,dt);const m=G.me;if(l.mouth&&v3(l)&&!Space.to){const dx=m.x-l.mouth[0]-.5,dy=m.y-l.mouth[1];if(ab(dx)<1.3&&dy<.42&&dy>-1.6&&m.vy<-.2)walkIn(l)}if(!l.cave)return;if(l.M&&m.y>l.M[1]&&!Space.to)up(l);if(m.mv&&wade(l,m.x,m.y)&&G.time-(S.wt||-9)>.34){S.wt=G.time;GL.ripple&&GL.ripple(m.x*TS,m.y*TS,.7);Juice.noise({f:700,d:.12,v:.05,q:.7})}},draw};
// ---------- joining on, once
let feel=0,tied=0;function tie(){if(tied)return;tied=1;const wrap=(o,k,f)=>{const was=o&&o[k];if(was)o[k]=function(...a){return f.call(this,was.bind(this),...a)}};
 wrap(Game,'move',(was,l,m,dx,dy)=>{if(scene&&m===G.me)return;return l.F?move(l,m,dx,dy):was(l,m,dx,dy)});
 wrap(Game,'chill',(was,l,m)=>scene&&m===G.me?0:l.cave?slow(l,m):was(l,m));
 wrap(Game,'free',(was,l,x,y)=>l.F?x>1&&y>1&&x<l.W-2&&y<l.H-2&&stand(l,x+.5,y+.72):was(l,x,y));
 wrap(Game,'click',(was,first)=>{if(scene)return;return was(first)});wrap(Game,'act',(was,o,only)=>{if(scene)return true;const l=L(),m=G.me;if(!l.cave&&!l.dark||!o)return was(o,only);feel=1;try{let q=o;if(only&&!Game.thing(o))for(const c of[l.E,l.X,l.M?0:l.drop])if(c&&hy(c[0]-m.x,(c[1]-m.y)*1.2)<2.6){const z={x:fl(c[0]),y:fl(c[1]),i:l.I(c[0],c[1]),wx:c[0],wy:c[1]};if(S.find(z,l)){q=z;break}}const r=was(q,only);return r||(only&&l.cave&&!l.shaft&&!(m.sw>0)?digWall(l,q):r)}finally{feel=0}});
 wrap(Plant,'trim',(was,i)=>{const l=G.land,s=SP(l.live[i]),r=was(i);if(sappy(s)){const x=i%l.W+.5,y=(i/l.W|0)+.9;ooze.push({x,y,t:G.time});if(ooze.length>12)ooze.shift();for(let k=0;k<5;k++)Juice.bit({x:x+(rnd()-.5)*.4,y,z:.7,vx:(rnd()-.5)*.5,vy:0,vz:.2,g:2.2,c:k%2?'#ffcf5a':'#e09a2c',w:1,l:1.1,e:.2})}return r});
 wrap(UI,'pick',function(was,k){const v=G.inv&&G.inv.trims;if(k==='trim'&&G.tool==='trim'&&v&&v.length>1){let n=v.length,t=v[n-1];do v.unshift(v.pop());while(--n&&v[v.length-1]===t);this.sig=''}return was(k)});
 if(typeof Season!=='undefined'&&Season.on)Season.on('strike',struck);
 wrap(Game,'useAt',function(was,o,tool,first=true){const l=L();if(scene)return;if(tool==='trim'&&first&&o&&kindle(l,o.wx,o.wy))return;if(tool==='torch'){if(first&&G.torch&&G.me.sw<=0&&hy(o.wx-G.me.x,o.wy-G.me.y)<2.6&&pk(l)&&(l.F?stand(l,o.wx,o.wy)&&!wade(l,o.wx,o.wy):!l.solid[o.i]&&!l.water[o.i])){(G.tor=G.tor||[]).push({p:pk(l),x:+o.wx.toFixed(2),y:+o.wy.toFixed(2),s:G.torch.s,left:G.torch.left});G.torch=null;G.me.sw=.2;G.me.swT=G.time;Juice.sound('plant');UI.sig='';UI.bar()}return}if((l.cave||l.dark)&&G.me.sw<=0&&o){if(l.cave&&tool!=='blade')this.face(o.wx,o.wy);if(tool!=='blade'&&S.use(l,o,tool,first))return}
  if(tool==='glow'){if(!l.deep&&G.glow&&first&&Plant.put(o.i,'trim',G.glow.s))spend();return}
  if(v3(l)){const q=near(l,o.wx,o.wy,2.3);if(q&&!['can','snips'].includes(tool)){if(!st(l,q.v).open)digPit(l,q);return}}return was(o,tool,first)});
 wrap(Game,'toTop',was=>{scene=pend=null;return was()});
 wrap(UI,'tools',was=>{const o=was(),g=G.glow,s=g&&g.n>0&&SP(g.s);if(s)o.push({k:'glow',ic:sprite('sp'+s.id,()=>A.sprig(s)),t:'',n:g.n});if(G.torch)o.push({k:'torch',ic:sprite('branch',A.branch),t:''});return o});
 wrap(UI,'clock',function(was){was();const l=L();if(l&&(l.cave||l.dark)){$('#dayt').textContent='Day '+G.day;$('#greent').textContent=''}});
 if(typeof Bag!=='undefined')void 0}
S.kit={space,bite,tiles,go,foot,beside,st,power};
return S})();
// ---------- the ground of a cave. One pass, in place of the open land's. cF: r how far into the earth (.5 is the edge, 6 tiles wide), g soft mud, b seep water, a damp; above .95 there is nothing under you
GL.caveSrc=`
in vec2 uv;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
uniform vec2 res,cam,size;uniform sampler2D cF,tT;uniform vec4 rp[8];uniform int q9;uniform vec3 dirt[5];uniform float time;uniform vec4 vein;uniform vec3 str[6];uniform float grav;
vec3 P(float l){l=clamp(l,0.,3.999);float f=fract(l);int i=int(l);return mix(dirt[i],dirt[i+1],smoothstep(.25,.75,f));}
float sd(vec2 p){return (texture(cF,p/16./size).r-.5)*96.;}
float rg(vec2 p){return (vn(p/2.7)-.5)*2.2+(vn(p/8.+9.)-.5)*5.;}
float dd(vec2 p){return sd(p)+rg(p);}
float hf(vec2 p){return vn(p/11.+3.)*1.5+vn(p/27.)*2.6+vn(p/4.6+7.)*.55;}
float wf(vec2 q){return vn(q/vec2(13.,10.)+40.)*1.5+vn(q/vec2(5.5,6.)+11.)*.6;}
void main(){
 vec2 p=floor(vec2(uv.x,1.-uv.y)*res)+cam;float d=dd(p),by=bayer(p);vec4 F=texture(cF,p/16./size);
 vec3 c;vec3 nrm=vec3(0,0,1);float gloss=0.,em=0.,hh=0.;
 if(F.a>.95&&d<=0.){float m=vn(p/vec2(60.,26.)+vec2(time*.03,time*.05));c=mix(vec3(.012,.012,.022),vec3(.03,.032,.05),step(.55+by*.2,m));o0=vec4(c,1.);o1=vec4(.5,.5,0.,0.);return;}
 if(d>0.){ // earth. The side of it that looks at you is a wall, the rest is only dark
  float H=33.+vn(vec2(p.x/31.,3.))*15.,h=99.,i=2.;if(d<49.)for(int n=0;n<15;n++){float z=dd(p+vec2(0.,i));if(z<=0.){h=i;break;}i+=clamp(z*.7,3.,16.);if(i>52.)break;}
  if(h<90.){for(int n=0;n<3;n++)if(dd(p+vec2(0.,h-1.))<=0.)h-=1.;}
  float gx=sd(p+vec2(5.,0.))-sd(p-vec2(5.,0.)),gy=sd(p+vec2(0.,5.))-sd(p-vec2(0.,5.));vec2 g=-vec2(gx,gy)/max(6.,length(vec2(gx,gy)));
  if(h<=H){float u=h/H;vec2 q=vec2(p.x,h*1.15+vn(vec2(p.x/19.,7.))*13.);
   float a=wf(q);nrm.xy=vec2(a-wf(q+vec2(2.,0.)),wf(q+vec2(0.,2.))-a)*1.5+vec2(g.x*.85,.5);
   float st=q.y/6.5+vn(vec2(p.x/17.,2.))*1.3;float lay=h21(vec2(floor(st),5.));                    // laid down in beds, one flood after the other
   float l=1.75+a*.5-u*.45+(lay-.5)*1.;if(fract(st)<.17&&vn(vec2(p.x/9.,floor(st)))>.35)l-=.75;
   if(F.g>.45){vec2 k=q/vec2(9.,8.)+(vec2(vn(q/9.+3.),vn(q/8.+60.))-.5)*1.7;vec2 bi=floor(k),bf=k-bi;float m1=9.,m2=9.,id=0.;vec2 mv=vec2(0);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(i,j),r=o+vec2(h21(bi+o),h21(bi+o+41.))-bf;float z=dot(r,r);if(z<m1){m2=m1;m1=z;mv=r;id=h21(bi+o+7.);}else if(z<m2)m2=z;}l=1.5+id*1.2-u*.4-m1*1.1-smoothstep(.16,0.,m2-m1)*1.1;nrm.xy=-mv*1.1+g*.3+vec2(0.,.35);}  // fallen mud, still in lumps
   float run=vn(vec2(p.x/3.1,h/34.+3.))*.7+vn(vec2(p.x/9.,1.))*.5;if(run>.66){gloss=.62;l-=.35;}                       // where water comes down
   if(vein.w>0.&&h21(vec2(floor(p.x/2.),floor(h/2.)))<vein.w*smoothstep(.55,.8,vn(vec2(p.x/15.,h/9.)+77.))){c=vein.rgb;l=9.;gloss=.5;}
   if(l<8.){c=P(l+(by-.5)*.3);vec3 S=str[int(lay*5.99)];c=mix(c,S*(.22+l*.34),F.g>.45?.25:.72);
    if(h21(vec2(floor(st),23.))<grav&&F.g<.45){vec2 k=vec2(p.x+h21(vec2(floor(q.y/4.6),9.))*7.,q.y+vn(vec2(p.x/4.,3.))*3.)/vec2(5.2,4.6),f=fract(k)-.5;float e=h21(floor(k)+3.),e2=h21(floor(k)+17.);f=(f-vec2(e-.5,e2-.5)*.42)*vec2(1.,.8+e*.5);if(e2>.3&&length(f)<.14+e*.24){c=mix(S,vec3(.62,.6,.58),e*.5)*(.5+e*.4-f.y*.9);nrm.xy=f*1.7;}else c*=.8;}}
   if(h<4.){c*=.55+h*.09;nrm.y=-.1;}if(h>H-4.){c=mix(c,P(3.),.35);nrm.y=-.75;}
   hh=h/48.*.19;o0=vec4(c*(1.12-u*.12),1.-gloss);o1=vec4(normalize(nrm).xy*.5+.5,0.,hh);return;}
  float e=min(d,h<90.?(h-H)*1.2:99.);                                       // the broken edge catches a little light, then it is black
  if(e<7.){float k=1.-e/7.;c=P(.7+k*1.5+(vn(p/3.)-.5)*1.2)*(.25+.55*k);nrm.xy=g*.6*k;}else c=dirt[0]*(.10+.05*step(.6,vn(p/7.)))*(1.-.5*smoothstep(7.,30.,e));
  o0=vec4(c,1.);o1=vec4(normalize(nrm).xy*.5+.5,0.,0.);return;}
 // ---- the floor: trodden by nobody, soft, uneven, wet
 vec4 T=texelFetch(tT,ivec2(gl_FragCoord.xy),0);float pr=T.b*smoothstep(0.,.5,T.a);
 float a=hf(p),l=.75+a*.42+(by-.5)*.25;nrm.xy=vec2(a-hf(p+vec2(2.,0.)),a-hf(p+vec2(0.,2.)))*.95;
 vec2 rc=floor(p/9.);float rh=h21(rc+31.);vec2 rq=p-rc*9.-vec2(2.+floor(h21(rc+5.)*4.),3.+floor(h21(rc+9.)*3.));vec2 ex=vec2(1.+step(.96,rh),1.);
 c=P(l);if(rh>.88){if(rq.x>=0.&&rq.x<=ex.x&&rq.y>=0.&&rq.y<=ex.y){c=P(3.1-rq.y*.9);nrm.y=rq.y<.5?-.5:.3;}else if(rq.y==ex.y+1.&&rq.x>=0.&&rq.x<=ex.x+1.)c*=.7;}
 float wet=F.a+(vn(p/14.+5.)-.5)*.5;if(wet>.32){float k=step(.32+by*.14,wet);c=mix(c,c*c*.9+c*.3,k*.7);gloss=k*(.35+.4*smoothstep(.4,.75,wet));}
 float ed=-d;c*=mix(.5,1.,smoothstep(0.,11.,ed));nrm.xy+=vec2(-(sd(p+vec2(4.,0.))-sd(p-vec2(4.,0.))),-(sd(p+vec2(0.,4.))-sd(p-vec2(0.,4.))))*.035*(1.-smoothstep(3.,16.,ed)); // the floor curls up into the wall
 if(pr>.3){c*=.86;gloss=max(gloss,.35);}
 float w=F.b+(vn(p/7.)-.5)*.13+((vn(p/19.+30.)-.5)*.42+(vn(floor(p/vec2(13.,8.)+vn(p/21.))+3.)-.5)*.22)*step(.3,F.b);if(w>.45){
  float dp=clamp((w-.5)*2.4,0.,1.);if(w>.5){c=mix(P(.55)*vec3(.4,.55,.6),vec3(.018,.034,.044),floor(dp*4.+by*.8)/4.*.95);
   nrm=vec3((vn(p/7.+time*.23)-.5)*.35,(vn(p/6.-time*.19+40.)-.5)*.35,1.);
   for(int i=0;i<8;i++){float A=rp[i].z;if(A<=0.||A>=1.)continue;vec2 e=(p-rp[i].xy)*vec2(1.,1.55);float r=length(e),q=r-A*30.,k=1.-abs(q)/2.2;if(k>0.){float v=k*(1.-A)*rp[i].w;nrm.xy+=e/max(r,1.)*v*1.7*sign(q+.01);c+=vec3(.06,.09,.09)*v;}}
   if(w<.515&&vn(p/6.+70.)>.62)c=P(1.25)*vec3(.85,.95,1.);o0=vec4(c,1.);o1=vec4(normalize(nrm).xy*.5+.5,0.,.25);return;}
  c*=.62;gloss=.8;}
 o0=vec4(c,1.-gloss);o1=vec4(normalize(nrm).xy*.5+.5,em,0.);}`;

// ---------- the eye in the dark: where there is no day, what little light falls on things is opened up in the middle tones. Black stays black
{let far=null,k=0,t0=0;const p0=GL.patch,u0=GL.uni;
GL.patch=(n,s)=>{const t=p0?p0(n,s):s;if(n!=='out')return t;const a='uniform vec3 fadeC;',b='c=mix(c,fadeC,fade);',o=t.split(a),q=t.split(b);if(o.length!==2||q.length!==2)return t;
 return t.replace(a,()=>a+'uniform float cvL;').replace(b,()=>'if(cvL>0.){float m=clamp(max(c.r,max(c.g,c.b)),0.,1.);c*=1.+cvL*1.5*(1.-m)*(1.-m)*m/(m+.012);}'+b)};
GL.uni=(n,g,u,H)=>{if(u0)u0(n,g,u,H);if(n!=='out'||!u.cvL)return;const l=G.deep,w=l&&!Game.demo&&(l.cave||l.dark&&!(l.v&&l.v.pow))?1:0,t=G.time;k=l!==far?w:k+clamp((t-t0)*1.2)*(w-k);far=l;t0=t;g.uniform1f(u.cvL,k<.004?0:k)}}
