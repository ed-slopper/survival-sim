t=open('bak3/under.js').read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:100]);t=t.replace(a,b)
r("sp:[{x,y the vein above, n dug, t seconds since it burst, d day, s seen from above}]}","sp:[{x,y the vein above, n dug, t seconds since it burst, d day, r it has broken through above, s seen from above}]}")
r("warn:1.5,rise","warn:2.4,rise")
r("p.d=v.hit;p.t=999;p.s=1;p.n=K.wall}","p.d=v.hit;p.t=999;p.s=1;p.r=1;p.n=K.wall}")
# ---- searching in steps
r("function reach(s,x,y,soft=1){","const all=g=>{let q;while(!(q=g.next()).done);return q.value},reach=(...a)=>all(reach_(...a));\nfunction*reach_(s,x,y,soft=1){")
r("see[q[0]]=1;for(const i of q)for(const d of[1,-1,g,-g]){","see[q[0]]=1;let c=0;for(const i of q){if(!(++c&2047))yield;for(const d of[1,-1,g,-g]){")
r("free(j)){see[j]=1;q.push(j)}}return(X,Y,r=.5)","free(j)){see[j]=1;q.push(j)}}}return(X,Y,r=.5)")
i=t.index("// water that has found its own way over the floor");j=t.index("// ---------- making a place out of ways")
t=t[:i]+r"""// a thin runnel that has found its own way over the floor for a very long time. From where it comes out (x0,y0) to where it has soaked away: whoever goes against it comes to the source
const trail=(...a)=>all(trail_(...a));
function*trail_(s,x0,y0,x1,y1,most){const g=s.gw,F=s.F,A=s.A,I=(x,y)=>fl(y*Q)*g+fl(x*Q),ok=i=>F[i]<-.5||F[i]<0&&F[i+1]<.1&&F[i-1]<.1||A[i*4+1]>20,from=new Int32Array(F.length).fill(-2),a=I(x1,y1),z=I(x0,y0),q=[a];from[a]=-1;let c=0;for(const i of q){if(i===z)break;if(!(++c&2047))yield;for(const d of hash2(i,3)<.5?[1,-1,g,-g]:[g,-1,-g,1]){const j=i+d;if(j>g*2&&j<F.length-g*2&&from[j]===-2&&ok(j)){from[j]=i;q.push(j)}}}
 if(from[z]===-2)return;const P=[];for(let i=z,n=0;i!==-1&&n<most*Q;i=from[i],n++)P.push([i%g+.5+(vnoise(n/9,s.land.seed%50)-.5)*5,(i/g|0)+.5+(vnoise(n/8,s.land.seed%50+9)-.5)*4]);yield;
 // drawn out until nothing of the steps is left, then set out again at even distances
 const N=P.length,G_=P.map((p,i)=>{let X=0,Y=0,w=0;for(let k=-7;k<8;k++){const o=P[clamp(i+k,0,N-1)],e=8-ab(k);X+=o[0]*e;Y+=o[1]*e;w+=e}X/=w;Y/=w;const k=fl(Y)*g+fl(X);return F[k]<-.3||A[k*4+1]>20?[X,Y]:[lerp(X,p[0],.5),lerp(Y,p[1],.5)]});yield;
 const L=[];let u=0;for(let i=1;i<N;i++){const p=G_[i-1],q=G_[i],d=hy(q[0]-p[0],q[1]-p[1]);while(u<d){L.push(lerp(p[0],q[0],u/d)/Q,lerp(p[1],q[1],u/d)/Q);u+=.7}u-=d}
 for(let i=0;i<L.length;i+=4){const x=L[i]*Q,y=L[i+1]*Q,w=1.9+vnoise(i/31,4)*2.6,R=Math.ceil(w+2);if(!(i&255))yield;for(let b=-R;b<=R;b++)for(let c=-R;c<=R;c++){const k=(fl(y+b)*g+fl(x+c))*4,d=hy(c,b*1.25);if(d<w+2&&k>0&&k<A.length&&A[k+3]<236)A[k+3]=mx(A[k+3],d<w?232:232-(d-w)*45)}}
 (s.runs=s.runs||[]).push(Float32Array.from(L))}
"""+t[j:]
r("trail(s,b[1],b[2]+.5,...f,40)","trail(s,b[1],b[2]+.5,...f,70)")
# ---- making a place in steps
r("function dig(l,j,o,W,H,N,E,soft,wet,sd,lv){","function*dig(l,j,o,W,H,N,E,soft,wet,sd,lv){")
r("for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){if(mn(field","for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){if(!(X&7))yield;if(mn(field")
r("function place(l,j){const u=st(l);if(!u)return null;const key=l.n+'.'+l.seed+'.'+j;let s=made.get(key);if(s&&s.land===l&&s.lv.bites===u.b[j])return s;const p=plan(l);if(!p)return null;",
"""// made while somebody is still on the way there, a little every frame. Whoever is faster waits for the rest
const JOB=new Map();
function place(l,j,ms){const u=st(l);if(!u)return null;const key=l.n+'.'+l.seed+'.'+j;let s=made.get(key);if(s&&s.land===l&&s.lv.bites===u.b[j])return s;let J=JOB.get(key);if(!J||J.l!==l||J.b!==u.b[j]){J={l,b:u.b[j],g:build(l,j,u)};JOB.clear();JOB.set(key,J)}
 const t0=performance.now();for(;;){const q=J.g.next();if(q.done){JOB.delete(key);if(!q.value)return null;made.set(key,q.value);if(made.size>4)made.delete(made.keys().next().value);return q.value}if(ms&&performance.now()-t0>ms)return null}}
function*build(l,j,u){const p=plan(l);if(!p)return null;yield;let s;""")
r("s=dig(l,j,[b[0],b[1]]","s=yield*dig(l,j,[b[0],b[1]]")
r("R=reach(s,...f);s.sp=[]","R=yield*reach_(s,...f);s.sp=[]")
r("let bad=0;\n  u.sp.forEach((q,i)=>{const vx","let bad=0;\n  for(let i=0;i<u.sp.length;i++){yield;const q=u.sp[i],vx")
r("else s.sp.push({i,x:w[0],y:w[1]})});if(!bad)break}","else s.sp.push({i,x:w[0],y:w[1]})}if(!bad)break}yield;")
r("R=reach(s,...out);for","R=yield*reach_(s,...out);for")
r("dress(s,N,sd,keep);if(j)s.hub","yield;dress(s,N,sd,keep);yield;if(j)s.hub")
r("K_().bite(s,q[0],q[1],q[2]||.66,1);","{K_().bite(s,q[0],q[1],q[2]||.66,1);yield}")
r("if(!j&&s.door)trail(s,s.door[0],s.door[1]+.7,...s.gone,400);if(j&&s.sp.length)for(const q of s.sp)trail(s,q.x,q.y+.6,...s.gone,400);s.A0=s.A.slice();if(j)for(const q of s.sp)if(u.sp[q.i].d)flood(s,q);wash(s);K_().tiles(s);made.set(key,s);if(made.size>4)made.delete(made.keys().next().value);return s}",
"if(!j&&s.door)yield*trail_(s,...s.gone,s.door[0],s.door[1]+.7,400);if(j&&s.sp.length)for(const q of s.sp)yield*trail_(s,q.x,q.y+.6,...s.gone,400);s.A0=s.A.slice();yield;if(j)for(const q of s.sp){flood(s,q);yield}wash(s);yield;K_().tiles(s);return s}")
# ---- the flood in slices
i=t.index("function wash(s){");j=t.index("const depth=(s,x,y)")
t=t[:i]+r"""// first only the numbers, one for each tile. Then what is seen of it, some rows at a time
function rising(s){if(!s.sp)return 0;const u=st(s.land),T=s._T=s._T&&s._T.fill(0)||new Float32Array(s.N);let any=0;for(const q of s.sp){const v=level(u.sp[q.i]);q.v=v;if(v<=0)continue;any=1;const{o,lv,h}=flood(s,q),n=mx(4,fl(o.length*v)),L=lv[mn(n,lv.length)-1]+.04+v*.16;for(let k=0;k<n;k++){const i=o[k];T[i]=mx(T[i],clamp((L-h[i])*2.1+.12,.1,1))}}
 if(!any&&!s._wet)return 0;s._wet=any;return 1}
// foam: the cells where the water ends just now, kept row by row
function rows(s,y0,y1){const W=s.W,T=s._T,A=s.A,A0=s.A0,gw=s.gw,was=s._was=s._was||new Uint8Array(s.N),fo=s._fo=s._fo||[];for(let y=mx(1,y0);y<mn(s.H-1,y1);y++){const R=fo[y]=[];for(let x=1;x<W-1;x++){const i=y*W+x;if(!T[i]&&!T[i-1]&&!T[i+1]&&!T[i-W]&&!T[i+W]&&!was[i])continue;const e=T[i]<.24||!T[i-1]||!T[i+1]||!T[i-W]||!T[i+W];was[i]=T[i]>0||T[i-1]>0||T[i+1]>0||T[i-W]>0||T[i+W]>0?1:0;for(let b=0;b<Q;b++)for(let a=0;a<Q;a++){const u_=(a+.5)/Q-.5,v_=(b+.5)/Q-.5,X=u_<0?i-1:i+1,Y=v_<0?-W:W,f=ab(u_),g=ab(v_),d=(T[i]*(1-f)+T[X]*f)*(1-g)+(T[i+Y]*(1-f)+T[X+Y]*f)*g,k=((y*Q+b)*gw+x*Q+a)*4;A[k+2]=mx(A0[k+2],d>.03?clamp(.42+d*.62)*255:0);A[k+3]=mx(A0[k+3],d>.02?210:0);if(e&&d>.04&&d<.15&&s.F[k>>2]<-.12)R.push(x+(a+.5)/Q,y+(b+.5)/Q)}s.water[i]=!s.solid[i]&&A[((y*Q+2)*gw+x*Q+2)*4+2]>132?1:0}}}
function wash(s){if(rising(s))rows(s,1,s.H-1)}
"""+t[j:]
# ---- the burst
r("function burst(s,q){","""const LOFT=['branch','leaf','bark','roots'];
function burst(s,q){""")
r("Juice.shake(6);Juice.stop(.08);Juice.sound('crumble');Juice.noise({f:300,to:1400,d:1.5,v:.4,ty:'lowpass'});Juice.dust(q.x,q.y+.2,34,s.D[2]);",
"""Juice.shake(7);Juice.stop(.1);Juice.sound('crumble');Juice.noise({f:240,to:1900,d:2.6,v:.5,ty:'lowpass'});Juice.noise({f:3000,to:900,d:3.4,v:.12,q:.5,at:.08});Juice.tone(41,{d:2.4,v:.34,from:1.5,sl:.5});Juice.tone(62,{d:1.4,v:.2,to:.6});Juice.dust(q.x,q.y+.2,34,s.D[2]);
 // the wall itself comes flying, in lumps, with what was held in it
 for(let i=0;i<64;i++){const a=rnd()*2.6+.27,v=1.5+rnd()*6.5;Juice.bit({x:q.x+(rnd()-.5)*2.6,y:q.y+.05,z:.4+rnd()*1.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.62,vz:1.2+rnd()*4.6,g:11,c:s.D[1+fl(rnd()*3)],w:rnd()<.3?5:rnd()<.6?3:2,l:.7+rnd()*1.1})}
 for(let i=0;i<70;i++){const a=rnd()*2.8+.17,v=2+rnd()*6;Juice.bit({x:q.x+(rnd()-.5)*2.4,y:q.y+.1,z:.3+rnd()*1.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.55,vz:rnd()*3.6,g:9,c:rnd()<.5?'#eaf8ff':'#9fd4ea',w:rnd()<.3?3:2,l:.5+rnd()*.8,e:1})}
 // what it carries with it
 s.fl=[];for(let i=0;i<11;i++)s.fl.push({k:LOFT[i%4],v:i%3,x:q.x+(rnd()-.5)*1.2,y:q.y+.7+rnd()*.4,t:.5+i*1.1+rnd(),p:rnd()*6,f:rnd()<.5});""")
r("const d=hy(m.x-q.x,m.y-q.y);if(d<4)q.kick=G.time;Water.rise(l,p.x,p.y,1);if(!Game","const d=hy(m.x-q.x,m.y-q.y);if(d<4)q.kick=G.time;if(!Game")
# ---- carried up
i=t.index("// ---------- the water has you.");j=t.index("// ---------- time goes by.")
t=t[:i]+r"""// ---------- the water has you. It lifts you, the ceiling gives, day breaks in, and you come up with it in your own field
function taken(s,q){if(Space.to||s.lift)return;const m=G.me;s.cold=0;s.lift={t:G.time,q,x:m.x,y:m.y};G.torch=null;m.go=null;Juice.sound('splash');Juice.noise({f:300,to:1500,d:2.4,v:.4,ty:'lowpass'});Juice.tone(55,{d:2.2,v:.26,to:2.2})}
function lifting(l,dt){const f=l.lift,m=G.me,u=G.time-f.t;m.go=null;m.x=f.x;m.y=f.y;m.vx=m.vy=0;m.mv=false;if(rnd()<dt*9)Juice.shake(.5+u*.5);for(let i=0;i<2;i++)if(rnd()<dt*40)Juice.bit({x:m.x+(rnd()-.5)*2.6,y:m.y+.3+(rnd()-.5)*.8,z:.1+rnd()*.4,vx:(rnd()-.5)*.5,vy:0,vz:1.4+rnd()*2.4,g:-1,c:rnd()<.5?'#e9fbff':'#a6dcec',w:1+(rnd()<.3),l:.8+rnd()*.5,e:1});if(u>1.2&&rnd()<dt*26)Juice.bit({x:m.x+(rnd()-.5)*3.4,y:m.y+.4,z:3+rnd(),vx:(rnd()-.5)*.6,vy:0,vz:-1,g:8,c:l.D[1+fl(rnd()*3)],w:2+(rnd()<.4),l:.9});if(u>2.1){l.lift=null;out(l,f.q)}}
function out(s,q){const l=s.land,p=st(l).sp[q.i],m=G.me;let c=[p.x+.5,p.y+2.6];f:for(let r=2;r<8;r+=.5)for(let k=0;k<14;k++){const a=1.2+k*.45,X=p.x+.5+Math.cos(a)*r,Y=p.y+.6+Math.sin(a)*r,i=l.I(X,Y);if(l.in(X,Y)&&!l.solid[i]&&!l.water[i]&&!l.can[i]&&!(l.busy&&l.busy[i])){c=[X,Y];break f}}
 K_().go(null,c[0],c[1],()=>{UI.sig='';UI.bar();m.wetT=G.time;if(p.r)arrive(c);else{HID={t:G.time,p,c,l};heave(l,p,1.15)}})}
// for a breath nobody is to be seen, only the ground that lifts
let HID=null;const hid=()=>!!HID&&!G.deep;
function arrive(c){const m=G.me;m.x=c[0];m.y=c[1];Juice.shake(3);Juice.sound('splash');Juice.flash(c[0],c[1]-1,'#fff4d8',90);for(let i=0;i<46;i++)Juice.bit({x:c[0]+(rnd()-.5),y:c[1],z:.6+rnd(),vx:(rnd()-.5)*4.5,vy:(rnd()-.5)*2,vz:1+rnd()*2.6,g:9,c:rnd()<.5?'#bfe6f2':'#6fc0dc',w:1+(rnd()<.3),l:.8})}
// ---------- above: the ground lifts, holds, and breaks. s: how long it takes
const HV=new Map(),hk=(l,p)=>l.seed+'.'+l.n+'.'+p.x+'.'+p.y;
function heave(l,p,s=2.6){const k=hk(l,p);if(!HV.has(k)){HV.set(k,{t:G.time,s});Juice.tone(44,{d:s,v:.26,to:1.5});Juice.noise({f:140,to:420,d:s,v:.3,ty:'lowpass'})}}
function broke(l,p,quiet){p.r=1;HV.delete(hk(l,p));const c=Water.rise(l,p.x,p.y,1);if(!Game.manual)setTimeout(()=>Game.save(),60);if(quiet||!c)return;const x=c[0]+.5,y=c[1]+.6,D=l.L.dirt;RING.set(hk(l,p),{l,x,y,t:G.time,r:0});Juice.shake(5);Juice.stop(.07);Juice.sound('crumble');Juice.sound('splash');Juice.noise({f:300,to:1700,d:1.6,v:.36,ty:'lowpass'});
 for(let i=0;i<60;i++){const a=rnd()*TAU,v=1+rnd()*4.4;Juice.bit({x:x+(rnd()-.5)*2.6,y:y+(rnd()-.5)*1.1,z:.1+rnd()*.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,vz:1+rnd()*3.4,g:10,c:i%2?D[1+fl(rnd()*3)]:rnd()<.5?'#d9f3fb':'#7cc4dc',w:rnd()<.3?4:2,l:.6+rnd()*.8})}}
// what grows near it feels it, one ring after the other, for some minutes. Then every morning the ground there has had enough
const RING=new Map(),LD=new Map(),near=(l,x,y,r0,r1,f)=>{for(let b=-fl(r1)-1;b<=r1+1;b++)for(let a=-fl(r1)-1;a<=r1+1;a++){const X=fl(x)+a,Y=fl(y)+b,d=hy(a,b*1.15);if(d>r0&&d<=r1&&l.in(X,Y)){const i=l.I(X,Y);if(!l.solid[i]&&!l.water[i]&&!l.floor[i])f(i,d)}}};
function ring(o){const u=G.time-o.t,r=mn(7.5,1.4+u*.045);if(u<0||r-o.r<.5&&r<7.5)return;const l=o.l;near(l,o.x,o.y,o.r,r,(i,d)=>{l.wet[i]=mx(l.wet[i],.9-d*.05);if(l.live[i]||l.green[i]>.15)l.green[i]=mx(l.green[i],mn(1,l.green[i]+.3));if(l.live[i]){l.age[i]=mn(l.age[i]+2,mx(l.age[i],60));Juice.rustle(i,rnd()<.5?1:-1);for(let k=0;k<2;k++)Juice.bit({x:i%l.W+rnd(),y:(i/l.W|0)+.8,z:.3+rnd()*.6,vx:0,vy:0,vz:.35,g:.2,c:'#d6f7c0',w:1,l:.7+rnd()*.5})}});l.dirty=true;o.r=r;if(r>=7.5)RING.forEach((v,k)=>v===o&&RING.delete(k))}
"""+t[j:]
# ---- tick
r("if(Space.to)return;const g=l.gone;","if(Space.to)return;if(l.lift){lifting(l,dt);acc+=dt;slices(l,acc>.3);return}const g=l.gone;")
r("if(l.cave&&l.k===1&&!l.last){const g=gate(l);if(g)hush(l,g[0],g[1],.5,0)}","if(l.cave&&l.k===1&&!l.last){const g=gate(l);if(g){hush(l,g[0],g[1],.5,0);rill(l);if(!Space.to&&u)place(l.land,0,2)}}")
r(" if(!l.way)return;let run=0;"," rill(l);if(!l.way){place(l.land,1,2);return}let run=0;")
r("else{if(p.d===G.day&&p.t<K.rise+K.hold+K.fall+2)run=1;roar(l,q,p)}","else{if(p.d===G.day&&p.t<K.rise+K.hold+K.fall+2)run=1;roar(l,q,p);if(p.d===G.day&&p.t<5&&rnd()<dt*9)Juice.shake(1.1-p.t*.2)}")
r(" acc+=dt;if(run&&acc>.3||l._day!==G.day){acc=0;l._day=G.day;wash(l);if(G.deep===l&&GL.data&&!Game.nogl)try{GL.data('cF',l.gw,l.gh,l.A,true)}catch(e){}}\n",
""" acc+=dt;if(l._day!==G.day){l._day=G.day;if(rising(l))l._y=0}slices(l,run&&acc>.3);if(l.fl)float(l,dt);
""")
r("// what a wall full of water sounds like","""// some rows of it every frame, and only those go to the picture
function slices(l,again){if(l._y===undefined&&again){acc=0;if(rising(l))l._y=0}if(l._y===undefined)return;const y=l._y,n=mx(4,Math.ceil(l.H/14));rows(l,y,y+n);if(G.deep===l&&GL.rows&&!Game.nogl)GL.rows('cF',l.gw,l.gh,mx(0,y)*Q,n*Q,l.A);l._y=y+n>=l.H?undefined:y+n}
// what floats goes where the water goes, and stays lying where it leaves it
function float(l,dt){const q=l.sp.find(q=>q.o&&st(l.land).sp[q.i].d===G.day);if(!q)return;const D=q.o.D,p=st(l.land).sp[q.i],k=p.t<K.rise+K.hold?1:-.35;for(const f of l.fl){if((f.t-=dt)>0)continue;const i=l.I(f.x,f.y),d=l._T[i];f.d=d;if(!(d>.12))continue;let a=0,b=0;for(const[X,Y]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=i+X+Y*l.W;if(D[j]>D[i]){a+=X;b+=Y}}const n=hy(a,b)||1,v=(.55+.5*hash2(fl(f.p*9),3))*k*mx(.12,1-p.t/64),X=f.x+(a/n*v+Math.sin(G.time*.7+f.p)*.16)*dt,Y=f.y+(b/n*v+Math.cos(G.time*.5+f.p*2)*.12)*dt;if(l.at(X,Y)<-.4){f.x=X;f.y=Y}else if(l.at(X,f.y)<-.4)f.x=X;else if(l.at(f.x,Y)<-.4)f.y=Y;if(rnd()<dt*.5&&GL.ripple)GL.ripple(f.x*TS,f.y*TS,.35)}}
// the runnel is to be heard before it is seen, and louder the nearer you are to where it comes from
let lT=-9;function rill(l){if(G.time-lT<.34&&G.time>lT||!l.runs)return;lT=G.time;const m=G.me;let b=99,u=0;for(const L of l.runs)for(let i=0;i<L.length;i+=12){const d=hy(L[i]-m.x,L[i+1]-m.y);if(d<b){b=d;u=i/L.length}}if(b>7)return;const v=(1-b/7)*(.25+.75*(1-u));Juice.noise({f:1900+rnd()*1300,d:.42,v:.034*v,q:1.8});for(let i=0;i<2;i++)if(rnd()<.7)Juice.tone(620+rnd()*760,{d:.06,v:.03*v,at:rnd()*.3,from:.72,sl:.03})}
// what a wall full of water sounds like""")
r("Juice.tone(w>1?58:49+k*14,{d:w>1?.3:.8,v:.16*v*(.5+k),from:.94,sl:.3});","Juice.tone(w>1?38+rnd()*16:49+k*14,{d:w>1?.5:.8,v:(w>1?.3:.16)*v*(.5+k),from:.94,sl:.3});if(w>1){Juice.noise({f:90+rnd()*120,d:.4,v:.2*v,ty:'lowpass'});for(let i=0;i<3;i++)Juice.bit({x:x+(rnd()-.5)*5,y:y+rnd()*1.6,z:2+rnd()*1.6,vx:0,vy:0,vz:0,g:9,c:l.D[1+fl(rnd()*3)],w:1+(rnd()<.4),l:.8})}")
r("if(w>1)Juice.shake(.7);","if(w>1)Juice.shake(.55);")
r("let aT=0;function above(l,u,dt){const m=G.me;for(const p of u.sp){const d=hy(p.x+.5-m.x,p.y+.6-m.y);if(p.d){",
"""let aT=0,rT_=0;function above(l,u,dt){const m=G.me;if(HID){if(HID.l!==l)HID=null;else{m.go=null;m.mv=false;m.vx=m.vy=0;m.x=HID.c[0];m.y=HID.c[1];if(HID.p.r&&G.time-HID.t>1.35){const c=HID.c;HID=null;arrive(c)}}}
 const dk=l.seed+'.'+l.n;if(LD.get(dk)!==G.day){LD.set(dk,G.day);for(const p of u.sp)if(p.r&&p.d!==G.day){near(l,p.x,p.y,0,5,(i,d)=>{l.wet[i]=mx(l.wet[i],.75-d*.06);if(l.live[i]||l.green[i]>.15)l.green[i]=mx(l.green[i],.9-d*.08)});l.dirty=true}}
 if(RING.size&&G.time-rT_>.5||G.time<rT_){rT_=G.time;for(const o of[...RING.values()])if(o.l===l)ring(o)}
 for(const p of u.sp){const d=hy(p.x+.5-m.x,p.y+.6-m.y);if(p.d&&!p.r){const h=HV.get(hk(l,p));if(p.d!==G.day&&!h)broke(l,p,1);else if(h){const e=(G.time-h.t)/h.s;if(rnd()<dt*(6+e*18)){Juice.bit({x:p.x+.5+(rnd()-.5)*4,y:p.y+.6+(rnd()-.5)*2,z:.05,vx:(rnd()-.5)*.8,vy:0,vz:.8+rnd()*1.6,g:8,c:l.L.dirt[1+fl(rnd()*3)],w:1+(rnd()<.4),l:.5});Juice.shake(.25+e*.5)}if(e>=1||e<0)broke(l,p)}else if(d<11&&!Space.to&&Space.dim<.05)heave(l,p);continue}if(p.d){""")
# ---- pictures
r("const SPR=new WeakMap();","""const SPR=new WeakMap();
// the ground just before: plates of dry earth that lift at every edge, dark and wet between them
function lifted(l,p,h,t){const e=clamp((t-h.t)/h.s),v=(p.x*7+p.y*13)%4,X=(p.x+.5)*TS,Y=(p.y+.6)*TS;GL.sprite(sprite('m'+l.n%5+(p.x+p.y)%3,()=>dampArt((p.x+p.y)%3,l.L.dirt)),X,Y+23,{flat:1,sink:0,z:-7e8});const k=smooth(e);for(let i=0;i<9;i++){const a=hash2(i,v)*TAU,r=.35+.65*hash2(i,v+5),o=clamp(k*1.7-hash2(i,v+2)*.7),j=e>.35&&!Juice.calm?Math.sin(t*46+i*2)*.7*e:0;if(o<=0)continue;GL.sprite(sprite('pl'+l.n%5+i%5,()=>plateArt(i%5,l.L.dirt)),X+Math.cos(a)*r*34+j,Y+Math.sin(a)*r*15+9-o*(3+4*hash2(i,9)),{sink:0,flat:1,z:Y+Math.sin(a)*r*15,a:mn(1,o*3)})}}
const plateArt=(v,D)=>{const W=24,H=16,p=new Sculpt(W,H,v+15),g=new Rng(v*41+3),K=[];const n=5+v%2;for(let i=0;i<n;i++){const a=i/n*TAU+g.range(-.3,.3);K.push([W/2+Math.cos(a)*g.range(6,10),6+Math.sin(a)*g.range(3,5)])}const wet=D.map((c,i)=>mix(c,'#122430',.4-i*.05));for(let y=0;y<H;y++)for(let x=0;x<W;x++){const In=(X,Y)=>{let c=1;for(let i=0;i<n;i++){const a=K[i],b=K[(i+1)%n];if((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0])<0)c=0}return c};if(In(x,y))p.set(x,y,4,g.range(-.1,.1),-.5,D,.5+(hash2(x>>1,y+v)-.5)*.9);else if(In(x,y-1)||In(x,y-2)||In(x,y-3))p.set(x,y,3,0,.6,wet,-1+(hash2(x>>1,v)-.5)*.5)}return p.bake({line:0})};""")
i=t.index("// the thin run on the floor, moving");j=t.index("function draw(l,w){const t=w.t,")
t=t[:i]+r"""// the runnel: dark water three to five pixels wide, a bright thread that travels in it, wet banks. It keeps a faint shine of its own for some tiles beyond your light
function runs(l,t,see){const m=G.me;for(const L of l.runs||[]){const N=L.length>>1;for(let k=0;k<N;k++){const x=L[k*2],y=L[k*2+1];if(!see(x,y,1)){k+=7;continue}if(l.at(x,y)>-.1)continue;const d=hy(x-m.x,y-m.y),g=.36*clamp(1.12-d/12.5)**1.5,a=clamp((N-k)/26),w=3+rd(vnoise(k/13,L[0])*2.2)-(a<.5?1:0),X=x*TS,Y=y*TS;GL.sprite(dot(k%5&&1?'#2f6577':'#3a7688',w,3),X,Y+2,{sink:0,flat:1,z:-5.6e8,a:.92*a,em:g});
  const f=vnoise(k*.21-t*2.6,L[1]),b=vnoise(k*.5-t*3.4,7+L[0]);if(f>.55)GL.sprite(dot(WA[f>.72?4:3],f>.72?2:mn(3,w-1),1),X+(vnoise(k/6,9)-.5)*2,Y+1,{sink:0,flat:1,z:-5.5e8,a:a*(.55+f*.5),em:g*1.7});else if(b>.74)GL.sprite(dot(WA[3],1,1),X+(k&1?1:-1)*(w>>1),Y+1,{sink:0,flat:1,z:-5.5e8,a:.8*a,em:g*1.2})}}}
// what you grow has roots, and they come down to where the water is. Pale, for want of day, with a little of its own colour
const MINE=new Map();
function mine(l,u){const k=l.seed+'.'+l.n,e=MINE.get(k);if(e&&e[0]===G.day)return e[1];const C=new Map();let b=0,n=0;const[hx,hy_]=u.hub;for(let y=fl(hy_)-13;y<hy_+13;y+=2)for(let x=fl(hx)-15;x<hx+15;x++)if(l.in(x,y)){const id=l.live[l.I(x,y)];if(id){const c=(C.get(id)||0)+1;C.set(id,c);if(c>n){n=c;b=id}}}b=b||l.live[l.homeI]||1;MINE.set(k,[G.day,b]);return b}
const rootArt=(v,L)=>{const W=86,H=58,p=new Sculpt(W,H,v+23),g=new Rng(v*53+11),B=L.map((c,i)=>mix(c,['#4a3a34','#7d6a58','#b3a184','#dccdaa','#f6ecd2'][i],.74)),f=(x,y,a,n,w,d)=>{const P=[[x,y]];for(let i=0;i<n;i++){a+=g.range(-.55,.55);a+=(1.57-a)*.22;x+=Math.cos(a)*2.1;y+=Math.sin(a)*2.1;P.push([x,y])}p.stroke(P,w,.25,B,{z:4+w*2});if(d)for(let i=2;i<P.length-1;i+=2)if(g.chance(.55))f(P[i][0],P[i][1],1.57+g.pick([-1,1])*g.range(.5,1.25),2+g.int(4),w*.5,d-1)};
 const n=6+v%3;for(let i=0;i<n;i++)f(6+(i+g.range(.1,.9))*(W-12)/n,0,1.57+g.range(-.6,.6),g.pick([5,7,9,13,17,21]),g.range(.7,1.5),2);return p.bake({line:0})};
const roots=(l,x,y,v)=>{const id=mine(l.land,st(l.land)),s=SP(id);if(!s)return;GL.sprite(sprite('r'+id+'_'+v%4,()=>rootArt(v%4,leafRamp(s))),x*TS,y*TS+11,{sink:0,flat:1,z:y*TS-5,em:.05})};
// drops that gather along the crack and let go, one here, one there
const drips=(l,x,y,t,n)=>{for(let i=0;i<n;i++){const P=1.1+hash2(i,rd(x))*1.7,c=t/P+hash2(i,3),f=c%1,X=x*TS+(hash2(i,rd(y)+5)-.5)*52,Y=y*TS-24+hash2(i,8)*13,h=f<.55?0:((f-.55)/.45)**2*(y*TS+3-Y);GL.sprite(dot(WA[f<.55?3:4],1,f<.3?1:2),X,Y+h,{sink:0,flat:1,z:y*TS+3,a:.95,em:.22});if(f>.97&&GL.ripple&&rnd()<.12)GL.ripple(X,y*TS+3,.3)}};
// the sheet that shoots out: wide as the hole and wider below, torn into tongues, foam where it falls. f: one of four moments
const sheetArt=(v,f)=>{const W=132,H=74,p=new Sculpt(W,H,v+41),C=['#1d5570','#3d8fb4','#86cbe4','#d2f1fb','#ffffff'];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const q=y/H,hw=22+q*44,u=(x-W/2-(v%2?3:-3)*q)/hw;if(ab(u)>1)continue;const a=u*2.4,r=y+u*u*15,e=vnoise(a*4+v*9,r/11-f*2.3),s=vnoise(a*11+v,r/17-f*3.1),end=H-12-u*u*24+(vnoise(a*5+v*3,f*3.1)-.5)*22;if(r>end+8)continue;const h=q*.52+ab(u)*.2+(r>end?.25:0);if(e*.62+s*.5<h)continue;const foam=r>end-9||s>.7||ab(u)>.86;p.set(x,y,4+(1-ab(u))*3,(s-.5)*1.2,-.2,C,(foam?1.5:-.1)+(s-.5)*2.6-(q<.12?.9:0),.2,1)}return p.bake({line:0})};
const loftArt=(k,v,L)=>{const p=new Sculpt(26,14,v+3),B=['#1d1012','#3c2318','#63402a','#8a6240','#b08a5c'],g=new Rng(v*7+k.length);if(k==='branch'){p.stroke(p.curve(2,9,-.2+v*.12,21,.3),1.7,.6,B,{z:5});p.stroke(p.curve(11,8,-1.1,6,.4),.8,.3,B,{z:4});p.stroke(p.curve(16,8,.7,5,-.4),.7,.2,B,{z:4})}else if(k==='leaf'){p.stroke(p.curve(4,9,-.25,14,.4),.7,.4,L,{z:4});for(let i=0;i<4;i++)p.stroke(p.curve(7+i*3,8-i*.4,i%2?.9:-1,5.5,.3),1.8,0,L,{leaf:1,z:6,t:.4})}else if(k==='bark'){for(let y=5;y<11;y++)for(let x=3;x<22;x++)if(x>3+hash2(y,v)*4&&x<21-hash2(y,v+4)*5)p.set(x,y,4,0,y<7?-.6:.4,B,(y<7?.7:-.4)+(hash2(x>>2,y)-.5))}else for(let i=0;i<7;i++)p.stroke(p.curve(12,7,g.range(0,TAU),g.range(4,9),g.range(-.8,.8)),1,.2,B,{z:4});return p.bake()};
"""+t[j:]
r("if(u)for(const p of u.sp)if(!p.d&&see(p.x,p.y,4)){","if(u)for(const p of u.sp)if(p.d&&!p.r&&see(p.x,p.y,4)&&HV.has(hk(l,p)))lifted(l,p,HV.get(hk(l,p)),t);else if((!p.d||!p.r)&&see(p.x,p.y,4)){")
r("g[0],g[1],jolt(l.gT));trickle(l,g[0],g[1],op?1:.4,t);return}","g[0],g[1],jolt(l.gT));roots(l,g[0],g[1],v+1);drips(l,g[0],g[1],t,op?16:11);trickle(l,g[0],g[1],op?1:.6,t);return}")
r("jolt=h=>t-(h||-9)<.16?","jolt=h=>t-(h||-9)<.16&&!Juice.calm?")
r("q.go?Math.sin(t*60)*.9:jolt(q.hit));trickle(","q.go&&!Juice.calm?Math.sin(t*60)*(.5+(t-q.go)*.5):jolt(q.hit));roots(l,q.x,q.y,v);drips(l,q.x,q.y,t,9);trickle(")
r("  if(k>.25&&rnd()<.5&&GL.ripple)","""  // for some seconds it is the brightest thing down here
  if(p.d===G.day&&p.t<11){const e=p.t<.18?p.t/.18:clamp(1-(p.t-1.6)/9.4)**1.4,fk=Juice.calm?1:.93+.07*Math.sin(t*13)*Math.sin(t*7.7);GL.light(q.x*TS,(q.y+1.2)*TS,330,[.7,.9,1],1.7*e*fk,1,30);GL.light(q.x*TS,(q.y+.6)*TS,120,[.85,.96,1],.9*e*fk,0,20);const h=p.t<.14?p.t/.14:clamp(1-(p.t-2.4)/6);if(h>.03){const f=fl(t*(Juice.calm?7:13)),a=v%2;for(let z=0;z<2;z++)GL.sprite(sprite('sh'+z+(f+z*2)%4,()=>sheetArt(a+z,(f+z*2)%4)),q.x*TS+(z?5:-4),q.y*TS-14+66*(.45+.55*h),{sink:0,flat:1,z:q.y*TS+7+z,sx:(.7+.3*h)*(z?-1:1),sy:.45+.55*h,a:(z?.7:.95)*mn(1,h*2.4),em:.62})}}
  if(k>.25&&rnd()<.5&&GL.ripple)""")
r(" // under the field: a thread of day"," // foam where it is just coming to, and what floats\n if(l._fo&&l.sp.some(q=>u.sp[q.i].d===G.day&&u.sp[q.i].t<K.rise+K.hold+K.fall)){const n=fl(t*5);for(let y=mx(1,fl(w.y0));y<mn(l.H,w.y1+1);y++){const R=l._fo[y];if(R)for(let i=0;i<R.length;i+=2){const x=R[i],b=R[i+1];if(x<w.x0||x>w.x1)continue;const c=vnoise(x*1.7+n*.13,b*1.9-n*.09),h=hash2(rd(x*8)+n%7,rd(b*8));if(c+h*.35<.52)continue;GL.sprite(dot(WA[h>.35?4:3],h>.6?4:h>.3?3:2,h>.5?2:1),x*TS,b*TS+1,{sink:0,flat:1,z:-4.9e8,a:.9,em:.2})}}}\n if(l.fl){const L=leafRamp(SP(mine(l.land,u))||SP(1));for(const f of l.fl)if(f.t<=0&&see(f.x,f.y,2)){const d=f.d>.12?1:0,b=d?Math.sin(t*1.9+f.p):0;GL.sprite(sprite('lo'+f.k+f.v+(f.k==='leaf'?mine(l.land,u):''),()=>loftArt(f.k,f.v,L)),f.x*TS,f.y*TS+7+b,{sink:d?2:0,flip:f.f,z:f.y*TS+1})}}\n if(l.lift){const e=clamp((t-l.lift.t)/2.1),X=l.lift.x*TS,Y=l.lift.y*TS;GL.light(X,Y-34,50+300*e*e,[1,.95,.82],2.6*e*e,0,60);GL.light(X,Y-10,30+120*e,[.7,.92,1],.9*e,0,14);for(let i=0;i<26;i++){const c=t*1.3+hash2(i,2),f=c%1,a=hash2(i,fl(c))*TAU,r=(9+16*hash2(i,5))*(1-f*.4);GL.sprite(dot(WA[f<.5?4:3],2+(i%3),1),X+Math.cos(a)*r,Y+Math.sin(a)*r*.45-f*e*30,{sink:0,flat:1,z:Y+Math.sin(a)*r*.45+2,a:(1-f)*.9,em:.3})}}\n // under the field: a thread of day")
i=t.index("// what comes out of the ground, for whoever leads it on.");j=t.index("// how far the water has come, 0 to 1")
t=t[:i]+t[j:]
r("sources,hard,fresh,draw,well}","broke,hid,rows,rising,hard,fresh,draw,well}")
open('under.js','w').write(t)
