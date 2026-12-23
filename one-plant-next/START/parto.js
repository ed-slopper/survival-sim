// ---------- where somebody was when the game was kept, and back to there. p = {l, x, y, c: [cave, level] | v: ruin | h: home, b: the way out}
const posNow=()=>{const m=G.me,s=G.deep;if(!m||!G.land||G.sprig)return null;const r=n=>+(+n).toFixed(2),p={x:r(m.x),y:r(m.y)};if(climbing()||Space.to||Game.busy)p.q=1;if(!s)return p;p.b=G.back?[r(G.back[0]),r(G.back[1])]:null;if(s.cave)p.c=[s.id,s.k];else if(s.v)p.v=s.v.id;else if(s.hm){p.h=s.hm.id;const b=Space.stack[0];if(b)p.b=[r(b.x),r(b.y)]}else p.o=1;return p};
// can one walk there from where one comes in, and is nobody waiting there
function safeAt(s,a,b){if(!s.in(b[0],b[1]))return false;const W=s.W,g=s.I(b[0],b[1]),q=[s.I(a[0],a[1])],n=new Uint8Array(s.N);if(s.solid[g]||s.water[g]||s.cave&&typeof Cave!=='undefined'&&!Cave.stand(s,b[0],b[1]))return false;for(const f of s.foes||[])if(Math.hypot(f[0]-b[0],f[1]-b[1])<7)return false;n[q[0]]=1;for(let h=0;h<q.length;h++){if(q[h]===g)return true;for(const d of[1,-1,W,-W]){const j=q[h]+d;if(j>=0&&j<s.N&&!n[j]&&!s.solid[j]){n[j]=1;q.push(j)}}}return false}
function resume(p){const l=G.land,m=G.me;if(!p||!l||!v3(l)||G.sprig)return;const free=(x,y)=>l.in(x,y)&&Game.free(l,fl(x),fl(y-.1)),put=(x,y)=>{if(free(x,y)){m.x=x;m.y=y;return true}if(!l.in(x,y))return false;const f=nearFree(l,x,y);if(!f)return false;[m.x,m.y]=f;return true};
 const inside=p.c||p.v!==undefined||p.h!==undefined||p.o;if(!inside){put(p.x,p.y);return}
 if(p.b)put(p.b[0],p.b[1]);G.back=[m.x,m.y];
 try{if(p.h!==undefined){const h=typeof Homes!=='undefined'&&Homes.get(p.h);if(!h)return;const s=Homes.room(h),a=[s.pl.dx+.5,s.pl.dy+.05],b=!p.q&&!s.solid[s.I(p.x,p.y)]?[p.x,p.y]:a;Space.enter(s,...b)}
  else if(p.v!==undefined){const v=l.vaults&&l.vaults.find(q=>q.id===p.v);if(!v)return;const s=Ruins.drop(l,v),a=[s.drop[0],s.drop[1]];Cave.go(s,...(!p.q&&safeAt(s,a,[p.x,p.y])?[p.x,p.y]:a))}
  else if(p.c){const s=Cave.level(l,p.c[0],p.c[1]),a=Cave.foot(s);Cave.go(s,...(!p.q&&safeAt(s,a,[p.x,p.y])?[p.x,p.y]:a))}else return;
  if(Space.to)Space.dim=1}catch(e){console.warn('back',e);Space.to=null;Space.dim=0;G.deep=null}}
