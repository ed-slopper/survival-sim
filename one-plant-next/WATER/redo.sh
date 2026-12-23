cd /tmp/claude-0/s/948338513693/scratchpad/WATER; cp water.js water_old.js; cat > new.txt <<'EOF'
// ---------- the one rule, the same on the first day and on the last. What grows holds water and drops litter and seed; most of it falls near,
// a little of it far. "near" counts plants close by, "big" how much lives in ever wider rings (9, 17, 33, 65, 129 tiles across), each ring for the same.
// So a lone plant reaches one tile, a patch as far as it is wide, and a wood as far as a wood is wide: slow for many days, then all at once.
// Only squares of 4 x 4 tiles where something lives, is wet or lies in reach of that are worked out
const RING=[4,8,16,32,64];
function grid(l,s){const{W,H,N}=l,gw=W+1,A=s._A||(s._A=new Float64Array(gw*(H+1))),cw=s._cw=Math.ceil(W/4),ch=s._ch4=Math.ceil(H/4),big=s._big||(s._big=new Float32Array(cw*ch)),on=s._on||(s._on=new Uint8Array(cw*ch)),lc=s._lc||(s._lc=new Uint8Array(cw*ch)),S=G.species;lc.fill(0);
 if(s._rs!==S.length){s._rs=S.length;s._rot=S.map(q=>hasGene(q,'rot')?1.5:1)}const rot=s._rot;let x0=W,x1=-1,y0=H,y1=-1;
 for(let y=0,i=0;y<H;y++){let c=0;const o=(y+1)*gw,u=o-gw;for(let x=0;x<W;x++,i++){const id=l.live[i];if(id){const g=mn(1,.15+l.age[i]*.03)*(rot[id-1]||1);c+=g;lc[(y>>2)*cw+(x>>2)]=1;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}A[o+x+1]=A[u+x+1]+c}}
 s._box=[x0,y0,x1,y1];
 // squares that must be looked at: living ones and their neighbours, wet ones, and all that lie in reach
 const was=s._was||(s._was=new Uint8Array(cw*ch));was.set(on);on.fill(0);const mark=(i,r)=>{const X=(i%W)>>2,Y=(i/W|0)>>2;for(let b=mx(0,Y-r);b<=mn(ch-1,Y+r);b++)for(let a=mx(0,X-r);a<=mn(cw-1,X+r);a++)on[b*cw+a]=1};
 const any=x1>=0;for(let Y=0;Y<ch;Y++)for(let X=0;X<cw;X++){const k=Y*cw+X;let v=0;if(any){const x=X*4+2,y=Y*4+2;if(x>x0-66&&x<x1+66&&y>y0-66&&y<y1+66)for(const r of RING){const a=mx(0,x-r),b=mx(0,y-r),c=mn(W,x+r),d=mn(H,y+r);v+=(A[d*gw+c]-A[b*gw+c]-A[d*gw+a]+A[b*gw+a])/(4*r*r)}}big[k]=v;if(v>K.w0*.6)on[k]=1;if(lc[k])for(let b=mx(0,Y-1);b<=mn(ch-1,Y+1);b++)for(let a=mx(0,X-1);a<=mn(cw-1,X+1);a++)on[b*cw+a]=1}
 const wc=s._wc||(s._wc=new Uint8Array(cw*ch));{const keep=on.slice();on.fill(0);for(const q of s.sp)mark(l.I(q.x,q.y),4);for(const[i,q]of s._dug)mark(i,q.f>.05?2:0);for(const B of s._bas)if((s.bas[B.i]||0)>.04)mark(B.i,3);wc.set(on);for(let k=0;k<on.length;k++)on[k]|=keep[k]}
 for(const[i,,v]of foot(l,s))if(v>1||v&&s.rain)on[((i/W|0)>>2)*cw+((i%W)>>2)]=1;
 for(let Y=0;Y<ch;Y++)for(let X=0;X<cw;X++)if(X<1||Y<1||X>=cw-1||Y>=ch-1)on[Y*cw+X]=wc[Y*cw+X]=0;
 const L=s._list=[],Q=s._gone=[],w=s._wet=[];for(let k=0;k<on.length;k++){if(on[k])L.push(k);else if(was[k])Q.push(k);if(wc[k])w.push(k)}}
const box=(s,W,x,y,r)=>{const A=s._A,g=W+1,H=A.length/g-1,a=mx(0,x-r),b=mx(0,y-r),c=mn(W,x+r+1),d=mn(H,y+r+1);return(A[d*g+c]-A[b*g+c]-A[d*g+a]+A[b*g+a])/((2*r+1)*(2*r+1))};
function wide(s,x,y){const w=s._cw,h=s._ch4,B=s._big,u=(x-1.5)/4,v=(y-1.5)/4,X=mx(0,mn(w-2,fl(u))),Y=mx(0,mn(h-2,fl(v))),f=clamp(u-X),g=clamp(v-Y),k=Y*w+X;return(B[k]*(1-f)+B[k+1]*f)*(1-g)+(B[k+w]*(1-f)+B[k+w+1]*f)*g}
// run f(i,x,y) over the tiles of a list of squares
const each4=(l,s,L,f)=>{const W=l.W,cw=s._cw;for(const k of L){const X=(k%cw)*4,Y=(k/cw|0)*4;for(let y=Y;y<Y+4&&y<l.H;y++)for(let x=X;x<X+4&&x<W;x++)f(y*W+x,x,y)}};
// ---------- the damp. It creeps out from every spring, losing a share at each step; what grows keeps most of that share. And a stand of plants makes its own: dew, shade, deep roots
// b: how many sixths of a day go by. all: settle at once
function damp(l,s,b=1,all){const{W,N}=l,M=s._M,T=s._T||(s._T=new Float32Array(N)),h=s._H||(s._H=new Float32Array(N));grid(l,s);const L=s._list;for(const k of s._gone)each4(l,s,[k],i=>{T[i]=M[i]=0;if(!l.water[i]&&l.ex.season&&l.ex.season._seep)l.ex.season._seep[i]=0});
 each4(l,s,L,(i,x,y)=>{T[i]=l.water[i]?1:l.can[i]?0:K.air*clamp((wide(s,x,y)-K.w0)*K.w1*(1.22-.5*s._hs[i]));h[i]=clamp(.5*l.green[i]+.55*box(s,W,x,y,2)+.22*l.soil[i])});
 for(const[i,q]of s._dug)h[i]=mx(h[i],.35+.1*q.d);for(const[i]of s._up)for(const[a,c]of N4){const j=i+a+c*W;if(j>0&&j<N)h[j]=clamp(h[j]+.2)}
 for(const q of s.sp)T[l.I(q.x,q.y)]=1+.1*q.p;for(const[i,q]of s._dug)if(q.f>.05)T[i]=mx(T[i],.4+.62*q.f);for(const B of s._bas){const v=s.bas[B.i]||0;if(v>.04)for(let k=0;k<B.o.length*mn(1,v*1.7);k++)T[B.o[k]]=mx(T[B.o[k]],mn(1,.34+v*.9-k*.006))}
 for(const[i,d,v]of foot(l,s))if(v>1||v&&s.rain)T[i]=mx(T[i],(v>2?.62:s.rain?.54:.4)-(d>1.5?.05:0));
 const go=i=>{if(l.can[i]||T[i]>=1)return;const ls=lerp(K.bare,K.kept,h[i]);let v=T[i];for(const[a,c,f]of N8){const j=i+a+c*W,m=T[j];if(m<=v||m<.2)continue;const q=m-ls*f*clamp(1-fallAt(l,s,j,i)*.32,.62,1.7);if(q>v)v=q}T[i]=v},w=s._wet;
 for(let k=0;k<4;k++){each4(l,s,w,go);for(let q=w.length-1;q>=0;q--)each4(l,s,[w[q]],go)}
 const up=all?1:1-Math.pow(1-K.up,b/6),dn=all?1:1-Math.pow(1-K.down,b/6);let n=0;each4(l,s,L,i=>{const t=mn(1,T[i]),m=M[i];M[i]=m+(t-m)*(t>m?up:dn);if(M[i]>.3)n++});s.n=n}
// the rest of the game reads land.wet. It never falls below what the ground holds
function wetten(l,s){const w=l.wet,M=s._M,q=l.ex&&l.ex.season,sp=q&&q._sn?(q._seep&&q._seep.length===l.N?q._seep:(q._seep=new Float32Array(l.N))):null;each4(l,s,s._list,i=>{const v=l.water[i]?1:M[i];if(w[i]<v)w[i]=v;if(sp)sp[i]=v});for(const p of l.plots.values())if(!p.wet&&w[p.i]>.3)p.wet=1}
// ---------- the earth. A skin first, then crumb, and only where something lives within reach. Then seed that blew in
function earth(l,b=1){const s=of(l),{W,N}=l,C=s._C,M=s._M,so=l.soil,s0=s._s0,q=b/6,held=l.day>0&&!G.sprig;
 const fs=s._fs||(s._fs=new Set(foot(l,s).map(q=>q[0]))),lip=new Set,sil=s._silt,sow=[];for(const q of s.sp)for(const[a,c]of LIP)lip.add(l.I(q.x+a,q.y+c));let n=0;
 each4(l,s,s._list,(i,x,y)=>{if(lip.has(i)&&!l.live[i]&&!l.plots.has(i)){so[i]=s0[i]=0;return}if(l.floor[i]||l.can[i]||l.water[i]||l.solid[i])return;
  // nothing else in the game may wake dead ground in one go. On the very first day, and while the plant is in the hands, the land is still being laid out
  let v=so[i];if(held&&v>s0[i]+.03&&s0[i]<Soil.RICH)v=s0[i]+.03;
  const dg=s._dug.get(i),w=mx(M[i],l.wet[i]);if(dg&&dg.d>1||s._up.has(i)){so[i]=s0[i]=0;C[i]=0;return}
  if(w>.3&&(C[i]<.2||s._T[i]>.3))C[i]=mn(1,C[i]+K.skin*q*(w+.3)*(.7+.6*hash2(i,7)));else if(C[i]>0)C[i]=mx(0,C[i]-.03*q);
  const wd=wide(s,x,y),e=wd+1.3*box(s,W,x,y,1)+box(s,W,x,y,2);
  if(e>.05){const f=mn(2.4,Math.pow(e,.8))*(w>.3?1:.12+w*.4)*(.25+.75*C[i])*(dg?1.8:1)*(fs.has(i)?1.5:1)*(.65+.7*hash2(i,19))*(l.need[1][i]>.42||l.need[2][i]>.42?.65:1);if(v<Soil.CRUMB)v=mn(Soil.CRUMB+.01,v+K.soil*q*f);else if(v<.5+e*.14)v=mn(1,v+K.ripe*q*f)}
  else if(v>0&&!sil.has(i))v=mx(0,v-K.dry*q*(v>=Soil.CRUMB?.5:1));
  so[i]=s0[i]=v;if(v>=Soil.CRUMB){n++;if(!l.live[i]&&w>.3&&wd>.1&&rnd()<1-Math.pow(1-K.seed*mn(1,wd),b))sow.push(i)}});
 for(const i of sow)blow(l,s,i);silt(l,s);s.ok=n;l.dirty=true;s._seen=0}
// a seed on the wind: from any plant within one of the rings, the kind that minds this ground least
function blow(l,s,i){const W=l.W,x=i%W,y=i/W|0,S=G.species;let bd=.5,id=0;for(let t=0;t<14;t++){const r=RING[t%5],X=x+fl((rnd()*2-1)*r),Y=y+fl((rnd()*2-1)*r);if(!l.in(X,Y))continue;const j=l.I(X,Y),q=l.live[j];if(!q||q===id||l.age[j]<5||!S[q-1])continue;if(!l.canGrow(i,S[q-1]))continue;const m=l.miss(i,S[q-1])+rnd()*.12;if(m<bd){bd=m;id=q}}if(id&&!l.plots.has(i)&&i!==l.homeI){l.live[i]=id;l.age[i]=0;l.root[i]=0}}
EOF
python3 - <<'EOF'
p='water.js';t=open(p).read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a);t=t.replace(a,b)
a=t.index("// ---------- the damp. It creeps");b=t.index("// the lip in front of a spring stays bare")
t=t[:a]+open('new.txt').read()+t[b:]
i=t.index("const K={");j=t.index("const N8=")
t=t[:i]+"const K={bare:.36,kept:.075,up:.7,down:.3,skin:1,soil:.4,ripe:.06,dry:.02,spread:1,air:.62,w0:.04,w1:4,seed:.4,rainPop:700,rainDay:17,open:3,fish:12};\n"+t[j:]
# keeping: the damp is worked out again on loading, the skin in four steps
r("const pk=a=>Game.pack(Uint8Array.from(a,v=>rd(clamp(v)*255)));if(this._M){o.m=pk(this._M);o.c=pk(this._C)}","if(this._C)o.c=Game.pack(Uint8Array.from(this._C,v=>v<.06?0:v<.3?60:v<.65?130:220));")
r("q._M=un(q.m);","q._M=new Float32Array(N);")
i=t.index(" s._s0=Float32Array.from(l.soil);");j=t.index("return s}",i)
print(t[i:j])
t=t[:i]+" s._s0=Float32Array.from(l.soil);silt(l,s);damp(l,s,1,1);damp(l,s,1,1);wetten(l,s);"+t[j:]
r("for(let k=0;k<8;k++)damp(l,s,1);wetten","damp(l,s,1,1);wetten")
r("d<6||d>40||","d<6||d>150||l.wall&&l.wall[i]>0||");r("if(s._bas.length>8)break;","if(s._bas.length>29)break;")
r("!l.floor[q]&&!own[q]&&","!l.floor[q]&&!own[q]&&!(l.wall&&l.wall[q]>0)&&")
r("want=3+r.int(2)","want=l.N>4e4?7+r.int(3):3+r.int(2)");r("t<900&&o.length","t<2500&&o.length");r("d=o.length?r.range(20,46):r.range(13,19)","d=!o.length?r.range(13,19):o.length<3?r.range(20,46):r.range(40,110)")
r("(l.solid[i]||l.can[i]||l.water[i]||l.keep[i])ok=0","(l.solid[i]||l.can[i]||l.water[i]||l.keep[i]||l.wall&&l.wall[i]>0)ok=0")
open(p,'w').write(t)
EOF
node --check water.js; grep -n "s\._e\|_D\b\|K\.\(dew\|near\|fishy\)\|s\.n>" water.js | cut -c1-220; grep -n "grown" water.js | cut -c1-300; ls -la ../START/start.js