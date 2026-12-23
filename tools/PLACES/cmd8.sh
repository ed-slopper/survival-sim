cd /tmp/claude-0/s/948338513693/scratchpad/PLACES; python3 - <<'E'
s=open('d1.js').read()
s=s.replace("const words=(p,x,y,w,c=INK,seed=1)=>","const words=(p,x,y,w,c=INK,seed=1,Z=62)=>").replace("p.px(a,y,c,0,{z:62})","p.px(a,y,c,0,{z:Z})",1).replace("o.ink||INK,s+i);if(o.pin)","o.ink||INK,s+i,Math.max(62,z+20));if(o.pin)")
open('d1.js','w').write(s)
s=open('d7.js').read()
i=s.index("one('sun-bowls'");j=s.index("one('sun-door'")
s=s[:i]+"""one('sun-bowls','bowls',160,64,'d',10,p=>{for(let r=0;r<5;r++)for(let c=0;c<11;c++){const x=8+c*13.6+(r&1)*6|0,y=8+r*12;p.ball(x+6,y,3.4,2.2,[M.red,C.ochre,C.plum][(r+c)%3],{z:1,t:.2});for(let b=0;b<5;b++){const w=4.6-b*b*.17;for(let a=-w;a<=w;a++)p.set(Math.round(x+a),y+b,8+b,a/6,.2,C.terra,.5-b*.25)}p.ball(x,y,4.6,1.7,C.sand,{z:16,t:.5});p.ball(x,y,3.2,1,C.char,{z:26,t:hash2(r,c)>.85?1.8:-.6})}},{lit:1.4,floor:1});
"""+s[j:]
open('d7.js','w').write(s)
E
cat > d8.js <<'E'
// ---------- 2 which words bring which prop
const strip=s=>String(s).replace(/\s+/g,' ').trim(),say1=e=>strip(Array.isArray(e.x)?e.x[0]:e.x||'');
function comp(e){if(ID[e.id])return ID[e.id];const art=String(e.art||'');if(e.k==='tannoy')return[['tannoy',0]];if(e.k==='call')return[['phone',0]];if(e.k==='wall')return[['wall:'+e.id,0]];if(e.k==='score')return[['cabinet',1]];if(e.k==='reel')return[['cansfilm',0]];
 const h=Math.floor(hash2(e.id.length*31+e.id.charCodeAt(e.id.length-1),e.id.charCodeAt(0))*97),hits=[];if(art)for(const n of ORD){const k=K[n];if(!k.re)continue;const m=art.match(k.re);if(m)hits.push([m.index,n])}hits.sort((a,b)=>a[0]-b[0]);const o=[],at={};for(const[i,n]of hits){if(at[i])continue;at[i]=1;o.push([n,h%4]);if(o.length>=(e.k==='scene'?4:2))break}
 if(o.length)return o;if(e.k==='hal')return[[h%2?'repair':'halcard',h%4]];const by=String(e.by||'').toLowerCase();if(e.k==='log')return[[/almanac|early/.test(by)?(h%2?'typer':'logsheet'):h%2?'clipboard':'desk',h%4]];
 if(/office|council|manage|desk|staff|committee|line 3/.test(by))return[['notice',h%4]];return[[['letters','desk','corkboard','clipboard','notice'][h%5],h%4]]}
// ---- words on a wall, in the hand that wrote them: a brush, a stick of chalk, a nail, or the sign shop
const FX={"'":[[1,0],[1,1]],',':[[0,4],[0,5]],'"':[[0,0],[0,1],[2,0],[2,1]]};
const line_=s=>{let w=0;for(const c of s)w+=/[.:,']/.test(c)?2:4;return w};
function wrap(t,n){const o=[''];for(const w of t.split(' ')){const l=o[o.length-1];if(l&&line_(l+' '+w)>n)o.push(w);else o[o.length-1]=l?l+' '+w:w}return o}
function wall(e){const nm='wall:'+e.id;if(K[nm])return nm;const t=say1(e).toUpperCase().replace(/[^A-Z0-9 .,:'"?!\/-]/g,''),by=String(e.by||'').toLowerCase(),art=String(e.art||'').toLowerCase(),plate=/^the |almanac|manage|staff|office|council|line 3|desk|committee/.test(by),hh=Math.floor(hash2(e.id.length,e.id.charCodeAt(e.id.length-1)*7)*3);
 const st=plate?3:/chalk|child|pell|aged/.test(art+by)?1:/scratch|nail|carv/.test(art)?2:hh===1&&t.length>30?1:hh,n=t.length<18?46:t.length<44?62:84,L=wrap(t,n),W=Math.max(...L.map(line_))+12,H=L.length*(plate?7:8)+(plate?9:8);
 const f=(p,v,r)=>{if(plate){const c=[C.navy,C.green,M.red][e.id.length%3];p.rect(0,0,W,H,c,{z:3,t:.1});for(const y of[1,H-2])p.rect(1,y,W-2,1,M.cream,{z:4,t:.4});for(const x of[1,W-2])p.rect(x,1,1,H-2,M.cream,{z:4,t:.4});for(let i=0;i<W*H/60;i++){const x=r.int(W),y=r.int(H);p.px(x,y,C.terra,.4,{z:20});p.px(x+1,y,C.terra,-.3,{z:20})}for(const[x,y]of[[3,3],[W-4,3]])p.px(x,y,M.iron,2,{z:30})}
  L.forEach((s,j)=>{let x=6+(plate?(W-12-line_(s))/2|0:st===2?r.int(4):r.int(3)),y0=4+j*(plate?7:8);const col=plate?'#fff4d8':st===0?(e.id.length%2?'#c23a3a':'#f2ead8'):st===1?'#f4eed8':'#d8ccb8';for(let i=0;i<s.length;i++){const ch=s[i],g=FONT[ch],dy=plate?0:Math.round((hash2(i+j*9,3)-.5)*(st===2?2:1.4)),q=[];if(FX[ch])q.push(...FX[ch]);else if(g!==undefined)String(g).padStart(5,'0').split('').forEach((d,b)=>{for(let a=0;a<3;a++)if(+d>>(2-a)&1)q.push([a,b])});
   for(const[a,b]of q){const X=x+a,Y=y0+b+dy;if(st===1&&hash2(X*3,Y*5)>.88)continue;if(st===2){p.px(X,Y+1,'#1a1220',0,{z:88})}p.px(X,Y,col,0,{z:90,e:plate?.12:.08})}
   if(st===0&&g!==undefined&&hash2(i*5+j,x)>.8){const l=2+hash2(x,i)*5;for(let b=0;b<l;b++)p.px(x+(i%3),y0+5+dy+b,col,0,{z:89})}x+=/[.:,']/.test(ch)?2:4}})};
 A['d_'+nm]=[W,H,f,plate?undefined:{line:0}];K[nm]={n:nm,w:W,h:H,at:'w',tw:W/TS,re:null,lit:.7};return nm}
// ---------- 3 putting a piece in a room
const wallH=(s,R)=>R.wh||38,mouthy=(R,x,w)=>R.mouth.some(m=>m[1]===R.y&&Math.abs(m[0]+.5-x)<w/2+1.6);
const hidden=(s,q)=>{const a=A[q.t],h=a[1]/TS;if(h<2.1)return false;const w=a[0]/TS/2;return s.ob.some(o=>o!==q&&!o.wl&&o.job&&o.job!=='post'&&o.y<q.y-.1&&o.y>q.y-h+.5&&Math.abs(o.x-q.x)<w+.1)};
const behind=(s,x,y,w)=>s.ob.some(o=>!o.wl&&!o.flat&&A[o.t]&&A[o.t][1]>40&&o.y>y+.2&&o.y-A[o.t][1]/TS<y-1&&Math.abs(o.x-x)<A[o.t][0]/TS/2+w/2-.2);
function sureOf(s,B,q){if(hidden(s,q)||!s.kit.walkable(s)){pull(s,B,q);return null}return q}
function pull(s,B,q){const i=s.ob.indexOf(q);if(i>=0)s.ob.splice(i,1);for(const j of q.solid||[])s.solid[j]=0;B.re()}
const clearOf=(s,x,y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++){const i=s.I(x+a,y+b);if(s.crk.has(i))return false}if(s.fo.some(f=>f[1]>x-1.2&&f[1]<x+w+1.2&&f[2]>y-.8&&f[2]<y+h+1.4))return false;return!s.hz.some(z=>z.k==='dart'&&z.x>x-.6&&z.x<x+w+.6&&z.y>y-1&&y<z.y||z.k==='bob'&&Math.abs(z.y-y-.5)<1.6&&z.x>x-3&&z.x<x+w+3||z.k==='arc'&&Math.abs(z.a[1]-y-.5)<1.2&&z.a[0]>x-3&&z.a[0]<x+w+2)};
const seenAt=(s,x,y,w)=>{for(let a=0;a<w;a++)if(s.in(x+a,y)&&s.see[s.I(x+a,y)])return true;return false};
function floorPut(s,B,R,k,v,e,o={}){const w=Math.max(1,Math.round(k.tw)),seed=hash2(e.id.length*7+e.id.charCodeAt(1),e.id.charCodeAt(e.id.length-1)),c=[];const used=s.ob.filter(q=>q.lore&&q.rm===R.id&&q.lore!==e.id);
 if(k.at==='d'){const h=Math.max(1,Math.round(k.h/TS));for(let y=R.y;y<=R.y+R.h-h;y++)for(let x=R.x;x<=R.x+R.w-w;x++){let ok=1;for(let b=0;b<h&&ok;b++)for(let a=0;a<w;a++)if(s.solid[s.I(x+a,y+b)]||s.water[s.I(x+a,y+b)]||s.can[s.I(x+a,y+b)]||s.cls[s.I(x+a,y+b)]){ok=0;break}if(!ok||s.ob.some(q=>q.flat&&q.x>x-1&&q.x<x+w+1&&q.y>y-1&&q.y<y+h+1)||!clearOf(s,x,y,w,h))continue;c.push([Math.hypot(x+w/2-R.cx,(y+h/2-R.cy)*1.4)*(w>4?.6:.1)+hash2(x*7+y,seed*99)*2,x,y])}
  c.sort((a,b)=>a[0]-b[0]);if(!c.length)return null;const[,x,y]=c[0],q={t:'d_'+k.n,v,x:x+w/2,y:y+h-.12,w,h,flat:1,rm:R.id};s.ob.push(q);return q}
 const try_=(evict)=>{c.length=0;const near=o.by;for(let y=R.y;y<R.y+R.h-1;y++)for(let x=R.x;x<=R.x+R.w-w;x++){if(!B.free(x,y,w,1)||!clearOf(s,x,y,w,1)||!seenAt(s,x,y+1,w))continue;const X=x+w/2,back=y===R.y?1:0;let q=hash2(x*13+y,seed*777)*2.4;if(k.h>44)q+=back?-3:2;else q+=back?-1:0;if(near)q+=Math.hypot(X-near.x,(y+1-near.y)*1.5)*1.1;else{for(const u of used)q+=Math.max(0,5-Math.hypot(u.x-X,u.y-y-1))*1.3}const sw=s.hal?s.hal[s.I(X,y+1)]:0;q+=sw>6?(sw-6)*.12:0;if(sw<1)q+=4;if(behind(s,X,y+1,w))q+=9;c.push([q,x,y])}
  c.sort((a,b)=>a[0]-b[0]);for(const[,x,y]of c.slice(0,o.tries||7)){const q=B.put('d_'+k.n,v,x,y,w,1,{});if(!q)continue;const g=sureOf(s,B,q);if(g)return g}return null};
 const p=s.v.lp&&s.v.lp[e.id];if(p&&!o.by&&p[2]===R.id&&B.free(p[0],p[1],w,1)&&clearOf(s,p[0],p[1],w,1)){const q=B.put('d_'+k.n,v,p[0],p[1],w,1,{});if(q){const g=sureOf(s,B,q);if(g)return g}}
 return try_()||(o.by?null:(()=>{ // no room left: an ordinary thing makes way
  const L=s.ob.filter(q=>q.rm===R.id&&!q.job&&!q.keep&&!q.find&&!q.wl&&!q.flat&&!q.lore&&q.solid&&!q.fire).sort((a,b)=>Math.abs((a.w||1)-w)-Math.abs((b.w||1)-w));for(const q of L.slice(0,5)){pull(s,B,q);const g=try_();if(g)return g;s.ob.push(q);for(const i of q.solid)s.solid[i]=1;B.re()}return null})())}
const EASY=/^(poster|painting|xray|sign|cables|tallmirror|neon|drawall|flag|shop|fluor)$/;
function wallPut(s,B,R,k,v,e,o={}){const w=k.w/TS,H=wallH(s,R);if(k.h+3>H){if(k.tw>11)return null;return floorPut(s,B,R,{...k,tw:Math.max(1,Math.round(w-.4)),at:'f'},v,e,o)}const up=Math.round(k.n==='tannoy'?Math.min(H-k.h-2,34):k.h>30?2+Math.max(0,(H-k.h-30)*.15):Math.min(H-k.h-3,11)),c=[],seed=hash2(e.id.length,e.id.charCodeAt(e.id.length-1)*3);
 for(let X=R.x+w/2;X<=R.x+R.w-w/2+.01;X+=.5){let ok=1,cost=hash2(X*2|0,seed*999)*4;for(let a=Math.floor(X-w/2+.1);a<X+w/2-.1&&ok;a++){const i=s.I(a,R.y);if(s.solid[i]&&s.can[i]||!s.solid[s.I(a,R.y-1)])ok=0}if(!ok||mouthy(R,X,w)||!seenAt(s,Math.floor(X-w/2),R.y,Math.ceil(w))&&!seenAt(s,Math.floor(X-w/2),R.y+1,Math.ceil(w)))continue;
  if(s.capo&&s.capo.rm===R.id&&Math.abs(X-s.capo.x)<w/2+2.3)continue;const out=[];for(const q of s.ob){if(q.rm!==R.id||!A[q.t])continue;const qw=A[q.t][0]/TS;if(q.wl){if(q.hang||q.ray||q.sway)continue;if(Math.abs(q.x-X)<(w+qw)/2+.1&&up<q.up+A[q.t][1]&&q.up<up+k.h){if(EASY.test(q.t)&&!q.lore){out.push(q);cost+=q.t==='fluor'?.4:1.2}else{ok=0;break}}}else if(!q.flat&&q.y-R.y<2.4&&A[q.t][1]-(q.y-R.y)*TS>up+3&&Math.abs(q.x-X)<(w+qw)/2-.1){ok=0;break}}if(!ok||s.hz.some(h=>h.k==='dart'&&h.rm===R.id&&Math.abs(h.x-X)<w/2+.6))continue;
  if(R===s.big)cost+=Math.abs(X-R.cx)<13?99:0;if(o.by)cost+=Math.abs(X-o.by.x)*1.2;else for(const q of s.ob)if(q.lore&&q.lore!==e.id&&q.rm===R.id)cost+=Math.max(0,5-Math.abs(q.x-X)+Math.max(0,q.y-R.y-3))*.9;c.push([cost,X,out])}
 c.sort((a,b)=>a[0]-b[0]);const p=s.v.lp&&s.v.lp[e.id],z=p&&!o.by&&p[2]===R.id&&c.find(q=>q[1]===p[0]&&q[0]<90)||c[0];if(!z||z[0]>90)return null;for(const q of z[2])s.ob.splice(s.ob.indexOf(q),1);const q={t:'d_'+k.n,v,x:z[1],y:R.y,wl:1,sure:1,up,rm:R.id};s.ob.push(q);return q}
const roomsFor=(s,e)=>{const S=s.by.S,G_=s.by.G,O=s.by.O,mid=s.path.slice(1,-1),A_=s.rooms.slice(),big=mid.slice().sort((a,b)=>b.w*b.h-a.w*a.h),load=R=>s.ob.filter(q=>q.lore&&q.rm===R.id&&!q.also).length/Math.sqrt(R.w*R.h)*7,want=e.room||'middle';const base=R=>(want==='first'?(R===S?0:R===mid[0]?1:3):want==='last'?(R===G_?0:R===mid[mid.length-1]?1.4:3):want==='side'?(R===O?0:big.includes(R)&&R!==big[0]?1:2.4):R===S||R===G_?3:big.indexOf(R)*.5);return A_.map(R=>[base(R)+load(R)*.8,R]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])};
function put(s,e,B=s.kit&&s.kit.B){if(!s||!e||!B)return null;const L=comp(e).map(([n,v])=>[n.startsWith('wall:')?wall(e):n,v]).filter(([n])=>K[n]);if(!L.length)return null;let got=null;
 for(const R of roomsFor(s,e)){let first=null;for(const[n,v]of L){const k=K[n],o={by:first,tries:first?3:7},q=k.at==='w'?wallPut(s,B,R,k,v,e,o):floorPut(s,B,R,k,v,e,o);if(!q){if(!first)break;continue}q.lore=e.id;q.job='lore';q.opt=1;q.nm=e.t||'';q.lk=e.k;if(first)q.also=1;if(k.anim){q.anim=k.anim;q.n4=k.n4||4}if(k.lit&&!q.also){const h=q.wl?0:Math.min(2.4,k.h/TS*.5),r=36+k.w*.7;s.li.push({x:q.x,y:q.wl?q.y+.6:q.y-h,r:Math.min(150,r),c:[1,.86,.58],k:.42*k.lit,rm:R.id,h:14})}if(!first){first=q;if(!q.flat){const lp=s.v.lp=s.v.lp||{};lp[e.id]=q.wl?[q.x,0,R.id]:[Math.round(q.x-q.w/2),q.y-1,R.id]}}}
  if(first){got=first;break}}return got}
// ---------- 4 ruin. The mud came in from one side, lay there for two hundred years, and one person swept a way through it
function halWay(s){const W=s.W,N=s.N,D=new Float32Array(N).fill(1e9),P=new Int32Array(N).fill(-1),st=s.I(s.stair[0],s.stair[1]),q=[st];D[st]=0;const cost=i=>{let c=1;for(const d of[1,-1,W,-W])if(s.solid[i+d]||s.water[i+d])c+=1.6;return c+(s.crk.has(i)?4:0)};for(let h=0;h<q.length&&h<N*14;h++){const i=q[h];for(const d of[1,-1,W,-W]){const j=i+d;if(s.solid[j]||s.can[j]||s.water[j])continue;const c=D[i]+cost(j);if(c<D[j]-.01){D[j]=c;P[j]=i;q.push(j)}}}
 const way=new Uint8Array(N),to=q=>{let b=-1,bd=1e9;for(let y=-2;y<3;y++)for(let x=-3;x<4;x++){const i=s.I(q[0]+x,q[1]+y);if(s.in(q[0]+x,q[1]+y)&&D[i]<1e8&&Math.hypot(x,y)<bd){bd=Math.hypot(x,y);b=i}}for(let k=0;b>=0&&k<999;k++){way[b]=1;b=P[b]}};const g=s.capo||s.goal;if(g)to([Math.floor(g.x),Math.floor(g.y+.6)]);if(s.by.O)to([s.by.O.cx,s.by.O.cy]);for(const R of s.path)to([R.cx,R.cy]);
 // how far every tile is from the way
 const F=new Float32Array(N).fill(99),o=[];for(let i=0;i<N;i++)if(way[i]){F[i]=0;o.push(i)}for(let h=0;h<o.length;h++)for(const d of[1,-1,W,-W]){const j=o[h]+d;if(j>=0&&j<N&&F[j]>90){F[j]=F[o[h]]+1;o.push(j)}}s.way0=way;return F}
const u01=(ru,x,y)=>ru.side===0?(x-ru.x)/ru.W:ru.side===1?1-(x-ru.x)/ru.W:(y-ru.y)/ru.H;
const deep=(ru,x,y,sw)=>ru.reach-u01(ru,x,y)+(fbm(x/64+ru.sd,y/46+ru.sd)-.5)*.62-sw*1.1;
const swept=(s,x,y)=>{const W=s.W,fx=x/TS-.5,fy=y/TS-.5,X=Math.floor(fx),Y=Math.floor(fy),a=fx-X,b=fy-Y,g=(q,r)=>X+q<0||Y+r<0||X+q>=W||Y+r>=s.H?0:s.sw[(Y+r)*W+X+q];return(g(0,0)*(1-a)+g(1,0)*a)*(1-b)+(g(0,1)*(1-a)+g(1,1)*a)*b};
const mudAt=(s,R,x,y)=>R.ru&&R.ru.lv?deep(R.ru,x*TS,y*TS,swept(s,x*TS,y*TS)):-1;
function ruin(s,B){const r=new Rng(s.v.seed*3+11),v=s.v,side=r.int(2),mid=s.path.slice(1,-1),nice=mid.length>2?mid[mid.length-1-r.int(2)]:null;s.kit.ruin=1;
 for(const R of s.rooms){let lv=R===s.by.S?1:R===s.by.G?(v.cap?0:1):R===s.by.O?3:R.k==='w'?2:1+r.int(3);if(R===nice&&R.k!=='w')lv=0;if(R.tidy)lv=0;if(R.haz==='ball'||R.puz==='mirror')lv=Math.min(lv,1);R.ru={lv,side:R===s.by.O?(R.x>s.W/2?1:0):r.chance(.2)?2:side,reach:[0,.2,.42,.72][lv],sd:r.next()*900,x:R.x*TS,y:R.y*TS,W:R.w*TS,H:R.h*TS,cr:[r.next(),r.next(),r.next()],tide:[0,7,13,20][lv]};if(R.w>30)R.ru.reach*=.86}
 const sw=s.sw=new Float32Array(s.N);for(let i=0;i<s.N;i++)sw[i]=s.hal[i]<1?1:s.hal[i]<2?.72:s.hal[i]<3?.16:0;const tidy=(x,y,k)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(s.in(x+a,y+b)){const i=s.I(x+a,y+b);sw[i]=Math.max(sw[i],a||b?k*.7:k)}};
 for(const q of s.ob)if(q.job&&q.job!=='post'){for(let a=0;a<(q.w||1);a++)tidy(q.x-(q.w||1)/2+a+.5,q.wl?q.y+.5:q.y+.3,.95)}for(const R of s.rooms)for(const m of R.mouth)tidy(m[0],m[1],1);
 if(!s.fo)s.fo=[];const go=(R,t,vv,w,h,want,tries,o={})=>{let n=0;const c=[];for(let y=R.y;y<R.y+R.h-h;y++)for(let x=R.x;x<=R.x+R.w-w;x++){if(o.back&&y>R.y)break;const m=mudAt(s,R,x+w/2,y+h*.6);if(want?m<want:0)continue;let bad=0;for(let b=0;b<h&&!bad;b++)for(let a=0;a<w;a++)if(sw[s.I(x+a,y+b)]>.5){bad=1;break}if(bad)continue;c.push([r.next()-(o.deep?m*.8:0),x,y])}c.sort((a,b)=>a[0]-b[0]);for(const[,x,y]of c.slice(0,tries)){if(!B.free(x,y,w,h)||!clearOf(s,x,y,w,h))continue;const q=B.put(t,vv,x,y,w,h,{});if(!q)continue;q.rn=1;if(A[t][1]>50&&s.ob.some(p=>p.wl&&!p.hang&&p.lore&&p.rm===R.id&&Math.abs(p.x-q.x)<(A[t][0]+A[p.t][0])/32&&q.y-p.y<A[t][1]/TS-1)){pull(s,B,q);continue}if(sureOf(s,B,q))return q;if(++n>3)break}return null};
 for(const R of s.rooms){const lv=R.ru.lv,big=R.w*R.h>400;B.R=R;
  // things that stood in the way of it: some lean, some went over
  for(const q of s.ob.slice()){if(q.rm!==R.id||q.job||q.keep||q.rn||q.ray||q.fire||!A[q.t])continue;if(q.wl){if(/^sign$|^neon$/.test(q.t)&&lv>0&&r.chance(.35+lv*.2)){q.alt='d'+r.int(4)}if(q.t==='fluor'&&lv>1&&r.chance(.45)){q.bad=1;q.dead=r.chance(.5)?1:0}if(/^(poster|painting)$/.test(q.t)&&r.chance(lv*.22))q.alt=r.chance(.5)?'t2':'t-2';continue}
   if(q.flat||q.w>5)continue;const m=mudAt(s,R,q.x,q.y-.3),a=A[q.t];if(m<.03)continue;if(a[1]>40&&a[0]<44&&q.h===1&&!q.find&&r.chance(.42)&&!/col|tree|fount|clock|core|skel/.test(q.t)){const w=Math.max(2,Math.round(a[1]/TS)),x0=Math.floor(q.x-q.w/2),y0=q.y-1;pull(s,B,q);let g=null;for(const d of[0,1-w+q.w,-1,1])if(!g&&B.free(x0+d,y0,w,1)&&clearOf(s,x0+d,y0,w,1)){g=B.put(q.t,q.v,x0+d,y0,w,1,{alt:R.ru.side===1?'g':'f'});if(g)g=sureOf(s,B,g)}if(g){g.rn=1;g.bury=1;continue}s.ob.push(q);for(const i of q.solid||[])s.solid[i]=1;B.re()}
   q.bury=1;if(a[1]>26&&r.chance(.7))q.alt=(R.ru.side===1?'t-':'t')+(1+r.int(m>.2?4:2))}
  if(!lv)continue;
  // the ceiling
  const cn=lv<2?0:big?2:r.chance(lv>2?.95:.6)?1:0;for(let k=0;k<cn;k++){const q=go(R,'r_cave',r.int(3),6,2,big&&k?0:-.12,14,{back:!big||!k,deep:1});if(q){s.li.push({x:q.x-.5,y:q.y-1.6,r:big?170:110,c:[.86,.94,1],k:big?.75:.6,rm:R.id,h:34,day:1});s.ob.push({t:'ray',v:0,x:q.x+1.4,y:q.y+.2,wl:1,hang:1,sure:1,up:0,rm:R.id,ray:1})}}
  const area=R.w*R.h;for(let k=0,n=Math.round(area/(big?150:46)*lv*.55);k<n;k++)go(R,'r_drift',r.int(6),5,1,.02,5,{deep:1});if(lv>1)for(let k=0,n=big?3:1;k<n;k++)go(R,'r_slab',r.int(3),4,1,0,5);
  // what it was carrying
  const O_=['r_boat','r_tub','r_post','r_sofa','r_stop','bigTrolley'];if(lv>1)for(let k=0;k<(big?3:1);k++){const t=O_[r.int(O_.length)],a=A[t];if(!a||s.ob.some(q=>q.t===t))continue;const q=go(R,t,r.int(2),Math.max(1,Math.round(a[0]/TS-.6)),1,.06,8,{deep:1});if(q){q.bury=1;if(t!=='r_stop')q.alt='t'+(r.chance(.5)?'-':'')+(1+r.int(3))}}
  // what he did about it
  if(lv>1)for(let k=0;k<(big?3:1);k++){const c=[];for(let y=R.y;y<R.y+R.h-1;y++)for(let x=R.x+1;x<R.x+R.w-1;x++){const f=s.hal[s.I(x,y)];if(f===2&&B.free(x,y,1,1)&&clearOf(s,x,y,1,1)&&!s.ob.some(q=>q.t==='r_prop'&&Math.hypot(q.x-x,q.y-y)<9))c.push([r.next()-mudAt(s,R,x,y),x,y])}c.sort((a,b)=>a[0]-b[0]);for(const[,x,y]of c.slice(0,5)){const q=B.put('r_prop',0,x,y,1,1,{});if(!q)continue;q.rn=1;if(sureOf(s,B,q))break}}
  // from above, and along the wall
  const wh=wallH(s,R),add_=(t,vv,x,up,o={})=>s.ob.push({t,v:vv,x,y:R.y,wl:1,sure:1,up,rm:R.id,rn:1,...o});for(let x=R.x+2+r.int(3);x<R.x+R.w-2;x+=4+r.int(7)){if(s.ob.some(q=>q.wl&&(q.lore||q.film||q.t==='gclock')&&q.rm===R.id&&Math.abs(q.x-x)<A[q.t][0]/32+2.4)||R===s.big&&Math.abs(x-R.cx)<15)continue;const t=r.chance(.5)?'r_roots':'r_cable';if(!s.solid[s.I(x,R.y-1)]||!s.solid[s.I(x-1,R.y-1)]||!s.solid[s.I(x+1,R.y-1)])continue;if(r.chance(.3+lv*.2))add_(t,r.int(4),x+.5,Math.max(2,wh-A[t][1]+(t==='r_roots'?wh<50?30:4:2)),{hi:1})}
  R.sway=[];for(let k=0,n=big?6:1+r.int(2);k<n;k++){const x=R.x+2+r.next()*(R.w-4),y=R.y+2.6+r.next()*(R.h-4);if(R===s.big&&y<R.y+9)continue;R.sway.push({x,y,k:r.chance(.45)?'r_wire':'r_lamp',v:r.int(4),on:r.chance(.4)?1:0,a:0,va:0,h:26+r.int(14)})}
  R.drip=[];for(let k=0,n=big?5:lv;k<n;k++){const x=R.x+1+r.next()*(R.w-2),y=R.y+1+r.next()*(R.h-2);if(!s.solid[s.I(x,y)])R.drip.push([x,y,r.next()*9,2.4+r.next()*4])}
  for(let k=0,n=Math.round(area/(big?70:26)*lv*.5);k<n;k++){const x=R.x+r.next()*R.w,y=R.y+.6+r.next()*(R.h-1),i=s.I(x,y);if(s.solid[i]||s.water[i]||s.can[i]||sw[i]>.5||s.crk.has(i)||mudAt(s,R,x,y)<-.02)continue;const f=r.chance(.5);s.ob.push({t:f?'fern':'r_shroom',v:r.int(4),x,y,w:1,h:1,rm:R.id,rn:1})}
 }
 // boards over the worst of it, where the way crosses the edge of the mud
 for(let i=0,n=0;i<s.N&&n<9;i++)if(s.way0[i]&&(i%7===0)){const x=i%s.W,y=i/s.W|0,R=s.rooms[s.rm[i]-1];if(!R||!R.ru.lv||s.cls[i]||s.ob.some(q=>q.flat&&Math.hypot(q.x-x-.5,q.y-y-1)<4))continue;if(deep(R.ru,(x+.5)*TS,(y+.5)*TS,0)<.12)continue;s.ob.push({t:'r_plank',v:n%3===0?1:0,x:x+.5,y:y+.75,w:1,h:1,flat:1,rm:R.id,rn:1});n++}
 for(const l of s.li)if(l.tube&&s.ob.some(q=>q.t==='fluor'&&q.bad&&Math.abs(q.x-l.x)<1.2&&q.rm===l.rm)){l.bad=1}}
// everything, once, while a place is being built. The layout underneath does not change
function fit(s,B,walkable){s.kit={B,walkable};B.re();if(!s.fo)s.fo=[];s.hal=halWay(s);let L=[];try{L=typeof Lore!=='undefined'&&Lore.at?Lore.at(s)||[]:[]}catch(e){console.warn(e)}const big=e=>-Math.max(...comp(e).map(([n])=>K[n]?K[n].w:0));s.lost=[];for(const e of L.slice().sort((a,b)=>((b.id in(s.v.lp||{}))-(a.id in(s.v.lp||{})))||big(a)-big(b)))try{if(!put(s,e,B))s.lost.push(e.id)}catch(x){console.warn(e.id,x)}
 if(s.v.nr!==1)ruin(s,B);B.re()}
// ---- the painters. Called for each pixel of floor or wall in a damaged room
const SOFT=/^(carpet|cosmos|plush|neon)$/;
function floor(o,x,y,S_,d,T,s){const ru=S_.ru,sw=swept(s,x,y),m=ru.lv?deep(ru,x,y,sw):-1;
 if(m>0){o.m=T.mud;o.e=0;o.nx=0;o.ny=0;if(m<.022){o.l=m<.008?.7:3;o.ny=-.4;return 1}
  // it dried, shrank and came apart in plates
  const cw=13,ch=9,gx=Math.floor(x/cw),gy=Math.floor(y/ch);let a=99,b=99,h=0,ax=0,ay=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const hx=hash2(gx+i,gy+j),hy=hash2(gy+j+57,gx+i),dx=(gx+i+hx)*cw-x,dy=((gy+j+hy)*ch-y)*1.4,q=Math.hypot(dx,dy);if(q<a){b=a;a=q;h=hx;ax=dx;ay=dy}else if(q<b)b=q}
  const wet=vnoise(x/26+ru.sd,y/18);if(wet>.78){o.l=1+vnoise(x/6,y/3)*1.1+(wet>.8&&((x+y*2)%37<3)?1.6:0);return 1}
  if(b-a<1.25&&m>.05){o.l=.35;return 1}o.l=1.85+(h-.5)*1.1+(vnoise(x/3,y/3)-.5)*.6+(b-a<2.8&&ay<0&&m>.05?.7:0);o.nx=-ax*.035;o.ny=-ay*.045;if(hash2(x,y)>.985)o.l+=.9;return 1}
 if(m>-.05&&ru.lv&&hash2(x>>1,y>>1)>.62+m*-6){o.m=T.mud;o.l=1.7;o.e=0;return 1}
 if(sw>.35&&sw<.62&&ru.lv&&deep(ru,x,y,0)>.06){const q=hash2(x>>1,y);if(q>.45){o.m=T.mud;o.l=1.4+q*1.4;o.ny=-.3;return 1}}
 if(!ru.lv||sw>.7)return 0;const n=vnoise(x/21+ru.sd*2,y/15);
 if(S_.soft){const q=n+(vnoise(x/4,y/3)-.5)*.16,k=.86-ru.lv*.045;if(q>k){o.e=0;const r=Math.floor(y/6);o.m=M.wood;o.l=1+(hash2(Math.floor((x+hash2(r,4)*50)/44),r)-.5)*.9+(vnoise(x/13,y)-.5)*.6-(y%6===0?1:0);if(q<k+.035){o.l=.2}else if(hash2(x>>2,y>>2)>.95){o.m=M.stone2;o.l=2}return 0}if(q>k-.03){o.l=Math.min(4,o.l+1);if(x%3===0)o.l=.4}}
 else{const cx=x>>3,cy=y>>3,q=(a,b)=>vnoise(a/3.1+ru.sd,b/2.5+ru.sd)+hash2(a,b)*.16,k=.98-ru.lv*.055;if(q(cx,cy)>k){const fx=x&7,fy=y&7;o.m=M.stone2;o.e=0;o.nx=o.ny=0;o.l=.95+(vnoise(x/2.4,y/2)-.5)*1.3;if(fy<2&&q(cx,cy-1)<=k)o.l=.1;if(fx<1&&q(cx-1,cy)<=k)o.l=.3;if(hash2(x>>1,y>>1)>.95){o.l=2.6}return 0}if(q(cx,cy)>k-.05&&((x*3+y*5)%17<1||(x-y*2)%23===0))o.l-=1.1}
 // water that came in and stayed, and the rings it left
 const w=vnoise(x/30+ru.sd*3,y/16+ru.sd);if(w>.835){o.e=0;o.m=C.navy;o.nx=0;o.ny=0;o.l=1.1+(w>.85?0:.9)+((x+(y>>1)*5)%61<9&&y%5===0?1.9:0);return 0}if(w>.80)o.l-=.75;const st=vnoise(x/24+ru.sd,y/19+40);if(Math.abs(st-.72)<.014)o.l-=.7;else if(st>.72)o.l-=.25;return 0}
function wallP(o,x,b,hh,S_,T,y){const ru=S_.ru;if(!ru.lv)return;const u=ru.side===2?.35:u01(ru,x,y),td=clamp(ru.reach+.42-u*.8)*ru.tide*1.5+(vnoise(x/9+ru.sd,3)-.5)*5;
 const n=vnoise(x/15+ru.sd*5,b/10+ru.sd)+(vnoise(x/3,b/3)-.5)*.1,k=.9-ru.lv*.055;if(n>k&&b>8&&b<hh-4){const r=Math.floor(b/5),X=x+(r&1)*5;o.e=0;o.nx=0;o.ny=0;if(n<k+.02){o.m=M.stone2;o.l=3}else{o.m=C.terra;o.l=1.5+(hash2(Math.floor(X/10),r)-.5)*.9;if(X%10===0||b%5===0){o.m=M.stone2;o.l=.9}if(n<k+.045)o.l-=.9}}
 for(let c=0;c<3;c++){const X=ru.x+ru.cr[c]*ru.W+(vnoise(b/7,c+ru.sd)-.5)*22;if(Math.abs(x-X)<.8&&b>hh*.2*c){o.l=.2;o.e=0}else if(x-X>0&&x-X<1.8&&b>hh*.2*c)o.l+=.5}
 const run=vnoise(x/3.4+ru.sd,1);if(run>.74&&hh-b<hh*(.3+vnoise(x/3.4,9)*.7))o.l-=.55;
 if(b<td*.55+vnoise(x/6,8)*4){o.m=T.mud;o.e=0;o.l=1.5+(vnoise(x/5,b/3)-.5)*1.5+(b>td*.5?.5:0);o.ny=-.1}else if(b<td){o.l-=.35;if(hash2(x,b)>.5+b/td*.4){o.m=T.mud;o.l=1.5}if(td-b<1.3){o.m=T.mud;o.l=.6}}}
// ---- the same thing, after: leaning, lying down, or with one letter still lit
const raw=(n,v)=>{const a=A[n];return mk(a[0],a[1],(p,r)=>a[2](p,v,r),v*13+n.length*7+n.charCodeAt(0),a[3])};
function warp(b,W,H,at,nrm){const c=new ImageData(W,H),n=new ImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const q=at(x,y),X=q[0],Y=q[1],i=(y*W+x)*4;if(X<0||Y<0||X>=b.w||Y>=b.h)continue;const j=(Y*b.w+X)*4;if(!b.c.data[j+3])continue;for(let k=0;k<4;k++){c.data[i+k]=b.c.data[j+k];n.data[i+k]=b.n.data[j+k]}if(nrm)nrm(n.data,i,c.data)}return{w:W,h:H,c,n,foot:0}}
const alt=(q,v)=>Atlas.get('v_'+q.t+'_'+v+q.alt,()=>{const b=raw(q.t,v),k=q.alt;if(k[0]==='t'){const g=+k.slice(1)*.05,e=Math.ceil(Math.abs(g)*b.h);return warp(b,b.w+e,b.h,(x,y)=>[x-Math.round((b.h-1-y)*g+(g<0?e:0)),y])}
 if(k==='f'||k==='g')return warp(b,b.h,b.w,(x,y)=>k==='f'?[b.w-1-y===-1?0:y,b.h-1-x]:[b.w-1-y,x],(n,i)=>{const a=n[i],c=n[i+1];if(k==='f'){n[i]=255-c;n[i+1]=a}else{n[i]=c;n[i+1]=255-a}n[i+2]=n[i+2]>60?n[i+2]*.3:n[i+2]});
 // a dead sign: every letter out but one
 let x0=b.w,x1=0;for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++)if(b.n.data[(y*b.w+x)*4+2]>90){x0=Math.min(x0,x);x1=Math.max(x1,x)}const g=+k[1],a=x0+(x1-x0)*(.12+g*.2);return warp(b,b.w,b.h,(x,y)=>[x,y],(n,i,c)=>{const x=(i>>2)%b.w;if(n[i+2]>40&&(x<a||x>a+6)){for(let k=0;k<3;k++)c[i+k]=c[i+k]*.34+(k>1?14:8);n[i+2]=0}})});
// ---------- 5 every frame
const knows=()=>{try{return typeof Lore!=='undefined'&&G.lore&&(G.lore.q.pickers||Lore.seen&&Lore.seen('a3_picker'))||G.land&&G.land.n>=2}catch(e){return 0}};
const was={};
function draw(s,w,li,t){const m=G.me,cam=w.cam,q_=GL.q===undefined?2:GL.q,on=(x,y,b=60)=>x*TS>cam[0]-b&&x*TS<cam[0]+GL.w+b&&y*TS>cam[1]-b&&y*TS<cam[1]+GL.h+b*1.5,dt=clamp(t-(s.dt0||t),0,.05);s.dt0=t;const S=(n,v)=>Vaults.art(n,v);
 for(const q of s.ob){if(!on(q.x,q.y,110)||q.gone)continue;if(q.bury&&!q.held){const a=A[q.t],W=q.alt&&/^[fg]/.test(q.alt)?a[1]:a[0],k=clamp(Math.ceil(W/TS+.4),1,7);GL.sprite(S('r_skirt'+k,(q.x*3+q.y*5|0)%8),q.x*TS,q.y*TS+4,{sink:0,z:q.y*TS+.6})}
  if(q.lore&&!q.also){const seen=was[q.lore]||(was[q.lore]=typeof Lore!=='undefined'&&Lore.seen&&Lore.seen(q.lore)?1:0),h=A[q.t][1],u=(t*.42+q.x*.37+q.y*.21)%1;if(!seen&&(t*3|0)%7===0&&typeof Lore!=='undefined'&&Lore.seen(q.lore))was[q.lore]=1;
   if(!seen&&u<.14){const j=hash2(Math.floor(t*.42+q.x*.37+q.y*.21),q.x*9|0),k=u/.14;GL.sprite(S('r_glint',Math.sin(k*3.14)>.8?2:Math.sin(k*3.14)>.4?1:0),q.x*TS+(j-.5)*A[q.t][0]*.6,(q.wl?q.y*TS-q.up:q.y*TS)-h*(.35+j*.4),{flat:1,sink:0,z:q.y*TS+20})}
   if(!seen)li(q.x,q.wl?q.y+.4:q.y-.6,30+Math.min(60,A[q.t][0]*.5),[1,.9,.66],.26+.07*Math.sin(t*1.6+q.x),0,12);const K_=K[q.t.slice(2)];
   if(q.lk==='call'&&Lore.ringing===q.lore&&(t*1.1%2.2)<.95){li(q.x,q.y+.2,70,[1,.85,.5],.9,0,14)}
   if(q_&&K_&&K_.lit>=1.3&&!q.flat)for(let i=0;i<2;i++){const a=t*(1.7+i*.6)+q.x*3+i*2.6,r=9+4*Math.sin(t*.9+i);GL.sprite(S('r_moth',(t*11+i|0)%2),Math.round(q.x*TS+Math.cos(a)*r+(i?6:-4)),Math.round((q.wl?q.y*TS-q.up:q.y*TS)-h*.72+Math.sin(a*1.7)*r*.6),{flat:1,sink:0,z:q.y*TS+24,glow:.2})}}
  // the floor on the way through has been polished by one pair of shoes
  if(q_>1&&!q.wl&&!q.flat&&q.lore&&s.gloss&&A[q.t][1]<70)GL.sprite(S(q.t,q.anim?(t*q.anim|0)%q.n4:q.v),q.x*TS,q.y*TS+A[q.t][1]*.55,{flat:1,sink:0,sy:-.55,a:.13,z:-4e8})}
 for(const R of s.rooms){if(R.x*TS>cam[0]+GL.w+60||(R.x+R.w)*TS<cam[0]-60||(R.y-6)*TS>cam[1]+GL.h||(R.y+R.h+4)*TS<cam[1])continue;
  for(const c of R.sway||[]){const n=c.k,L_=A[n][1];if(!on(c.x,c.y-3))continue;const dx=m.x-c.x,d=Math.hypot(dx,m.y-c.y);if(d<1.5&&m.mv)c.va+=clamp(m.vx,-5,5)*dt*.9;c.va+=(-c.a*15-c.va*.75+Math.sin(t*.7+c.x)*.05)*dt;c.a=clamp(c.a+c.va*dt,-.5,.5);const X=c.x*TS,T_=c.y*TS-c.h-L_,lit=n==='r_lamp'&&c.on&&hash2(t*8|0,c.x*7|0)>.1;GL.sprite(S(n,n==='r_lamp'?(lit?1:0):c.v),X+Math.sin(c.a)*L_,T_+Math.cos(c.a)*L_,{flat:1,sink:0,rot:-c.a,z:c.y*TS+14,lift:c.h,a:d<1.6&&m.y<c.y?.6:1});if(lit)li(c.x+Math.sin(c.a)*3,c.y-.3,64,[1,.84,.5],.5,0,24)}
  if(q_)for(const c of R.drip||[]){if(!on(c[0],c[1]))continue;const u=((t+c[2])%c[3]),f=.42;if(u<f)GL.sprite(S('r_drop',0),Math.round(c[0]*TS),Math.round(c[1]*TS-90*(1-(u/f)*(u/f))),{flat:1,sink:0,z:c[1]*TS+6});else if(u<f+.36)GL.sprite(S('r_rip',Math.min(2,(u-f)/.12|0)),c[0]*TS,c[1]*TS+2,{flat:1,sink:0,z:-4e8,a:1-(u-f)/.4})}
  // things between you and the room
  if(q_&&R.ru&&R.ru.lv){const n=Math.ceil(R.w/11);for(let i=0;i<n;i++){const x=R.x+5+i*11+R.ru.cr[i%3]*4;if(!mouthDown(R,x))GL.sprite(S('r_fore',i%3),x*TS,(R.y+R.h+2.7)*TS,{flat:1,sink:0,z:(R.y+R.h+3)*TS,par:.1})}}}
 // under the clay there is a machine
 if(knows())for(const f of Foes.list){if(f.rm===undefined||f.dead||f.k>4||!on(f.x,f.y))continue;const d=f.flip?-1:1,X=f.x*TS,Y=f.y*TS-(f.z||0)*TS;GL.sprite(S('r_lens',f.wake&&(t*1.3+f.x)%4>.2?1:0),X+4*d,Y-13,{flat:1,sink:0,flip:f.flip,z:f.y*TS+1.5});if((t*.5+f.x)%3<.3)GL.sprite(S('r_glint',0),X-5*d,Y-6,{flat:1,sink:0,z:f.y*TS+1.6})}}
const mouthDown=(R,x)=>R.mouth.some(m=>m[1]>=R.y+R.h-2&&Math.abs(m[0]+.5-x)<6)||R.k==='s';
const label=q=>{const e=typeof LORE!=='undefined'&&LORE.by[q.lore]||{},k=e.k;return[e.t||(k==='call'?'A telephone':k==='wall'?'Something on the wall':k==='tannoy'?'A speaker':k==='hal'?'A brown card':'Something left here'),k==='call'||k==='tannoy'?'Listen':k==='thing'||k==='scene'?'Look':k==='reel'?'Pick it up':'Read']};
const open=q=>{if(typeof Lore==='undefined')return;Juice.sound('pick',2);Lore.open(q.lore);was[q.lore]=1};
return{K,ID,keys:()=>ORD.slice(),comp,put,fit,floor,wall:wallP,alt,draw,label,open,capsule,wed,mudAt,soft:n=>SOFT.test(n)}})();
E
cat d1.js d2.js d4.js d5.js d6.js d7.js d8.js > dress.js; node --check dress.js && echo good