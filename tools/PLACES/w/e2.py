p='/home/user/game-plan/one-plant-next/PLACES/places.js';t=open(p).read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:80]);t=t.replace(a,b)
sub(" for(const d of s.doors)if(d.push){d.n=v.push[d.push]?3:0}\n",""" for(const d of s.doors)if(d.push){d.n=v.push[d.push]?3:0}
 if(s.bk)tidy(s);
""")
sub("// the tiles of a passage:","""// after everything stands: ledges stop feet but not light, things on walls go where the wall now is, one light of its own for each room, half drowned rows
function tidy(s){const v=s.v,r=new Rng(v.seed+4242),W=s.W,I=(x,y)=>s.I(x,y);for(let i=0;i<s.N;i++)if(s.led[i])s.solid[i]=0;
 const wallY=(R,x)=>{for(let y=R.y;y<R.y+R.h;y++)if(!s.can[I(x,y)])return y;return R.y};
 s.ob=s.ob.filter(q=>{const R=s.rooms[q.rm];if(!R||!R.pl)return true;if(q.t==='r4_wet')return false;if(q.t==='r_shroom'||q.t==='fern')return r.chance(.4);if(q.t==='r4_glow')return false;if(!q.wl||q.y!==R.y||q.t==='bigscreen')return true;
  const w=A()[q.t]?A()[q.t][0]/TS/2-.3:0,y=wallY(R,q.x),flat=wallY(R,q.x-w)===y&&wallY(R,q.x+w)===y,own=q.lore||q.job||q.pocket;if(!own&&(!flat||s.bk[I(q.x,y)]&&s.bk[I(q.x,y+1)]&&(q.up||0)<34))return false;q.y=y;return true});
 s.li=s.li.filter(l=>!(l.day&&l.h===12));for(const R of s.rooms){if(!R.pl)continue;R.sway=(R.sway||[]).filter((q,i)=>i%2===0&&!s.can[I(q.x,q.y)]&&!s.bk[I(q.x,q.y)]);
  // what glows grows in one spot, at the edge of the mud, the same colour in the whole room
  const c=R.pl.hue,o=[];for(let y=R.y+1;y<R.y+R.h-1;y++)for(let x=R.x+1;x<R.x+R.w-1;x++){const i=I(x,y);if(s.bk[i]&&(!s.solid[i+1]||!s.solid[i-1]||!s.solid[i+W])&&!R.mouth.some(m=>Math.hypot(m[0]-x,m[1]-y)<4))o.push([x,y])}
  if(o.length){const n=R.w*R.h>400?2:1;for(let k=0;k<n;k++){const p=r.pick(o);R.own=R.own||[];R.own.push([p[0]+.5,p[1]+.6,c]);for(let j=0;j<5;j++)s.ob.push({t:'p_glow',v:c+5*r.int(3),x:p[0]+.5+(j?r.range(-1.3,1.3):0),y:p[1]+.7+(j?r.range(-.7,.7):0),w:1,h:1,rm:R.id,rn:1})}}
  // bigger things in the mud: one or two, never many
  const deep=o.length?[]:o;for(let y=R.y+1;y<R.y+R.h-1;y++)for(let x=R.x+2;x<R.x+R.w-2;x++)if([-1,0,1].every(a=>s.bk[I(x+a,y)])&&s.bk[I(x,y-1)])deep.push([x,y]);const L=R.pl.big||['p_slab','p_lath','p_stone'];for(let k=0,g=[];k<(R.w*R.h>400?4:R.w*R.h>150?2:1)&&deep.length;k++){const p=r.pick(deep);if(g.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<6))continue;g.push(p);s.ob.push({t:L[r.int(L.length)],v:r.int(4),x:p[0]+.5,y:p[1]+1,w:1,h:1,solid:[],rm:R.id,rn:1})}}
 // rows that went under
 if(s.big){const R=s.big;for(let y=R.y+7,k=0;y<R.y+R.h-1;y+=3,k++)for(const o of[4,9,14,27,32,37]){const x=R.x+o+2,i=I(x,y);if(!s.bk[i]||!s.bk[i-1]&&!s.bk[i+1]||r.chance(.25))continue;const near=[-2,-1,1,2].some(a=>!s.bk[I(x+a,y)])||!s.bk[i+W]||!s.bk[i-W];s.ob.push({t:'r4_seats',v:r.int(6),x:x+.5+r.range(-.5,.5),y:y+1+r.range(-.3,.3),w:1,h:1,solid:[],rm:R.id,rn:1,silt:near?2:3,alt:'t'+r.pick(['-4','-2','3','5'])})}}
 for(const q of s.ob)if(q.t==='r4_seats'&&q.rm===(s.big||{}).id&&!q.rn&&r.chance(.45)&&s.ob.every(p=>p.t!=='r4_h11'||Math.abs(p.y-q.y)>1.5))q.alt='t'+r.pick(['-3','-1','2','3'])}
// the tiles of a passage:""")
sub("{const p=PLAN","{const p=PLAN",0)
sub("block:(l,x,y)=>!!(","block:(l,x,y)=>!!(l.led&&l.in(x,y)&&l.led[l.I(x,y)])||!!(")
sub("return{cave,D,PLAN,DO,NAMES,plan,has,is,after,","return{cave,D,PLAN,DO,NAMES,plan,has,is,after,eat,puzzles,flow,")
sub("for(let i=0;i<s.N;i++)if(s.water[i])s.dry[i]=1;","for(let i=0;i<s.N;i++)if(s.water[i]&&!s.wild[i])s.dry[i]=1;")
# the spouts
sub("// ---------- things one does","""// ---------- the old bath master's gutters: one spring, three swivel spouts, four ends. Water runs where they point. One end is a stone bucket on the chain of the door
function puzzles(PZ,K){const{B,s,res}=K;PZ.gutter=(R,d)=>{const f=(t,x,y,o,w=1)=>{for(const[a,b]of[[0,0],[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[0,2]]){const q=B.put(t,0,x+a,y+b,w,1,{keep:1,...o});if(q){res(q.x-1|0,q.y|0,3,1);return q}}return null};
  const a=f('p_spout',R.cx,R.y+3,{job:'spout',n:0}),b=f('p_spout',R.cx-5,R.y+5,{job:'spout',n:1}),c=f('p_spout',R.cx+5,R.y+5,{job:'spout',n:2});if(!a||!b||!c)return false;const r=new Rng(s.v.seed+606),e=[[R.cx-8,R.y+9],[R.cx-2,R.y+9],[R.cx+2,R.y+9],[R.cx+8,R.y+9]];
  let k=-1,w=null;const o=[0,1,2,3].sort((p,q)=>Math.hypot(e[p][0]-d.x,e[p][1]-d.y)-Math.hypot(e[q][0]-d.x,e[q][1]-d.y));for(const i of o)if(!w){w=f('p_bucket',e[i][0]-1,e[i][1],{n:0,opt:1},2);if(w)k=i}if(!w)return false;
  const p=e.map((q,i)=>i===k?[w.x,w.y-.6]:[q[0]+.5,q[1]+.5]);R.src=w;R.gut={a,b,c,p,k};a.v=r.int(2);b.v=r.int(2);c.v=r.int(2);if(end(R.gut)===k)(k<2?b:c).v^=1;d.why='';return true}}
// where it runs now: 0 to 3
const end=g=>g.a.v?2+g.c.v:g.b.v,flow=R=>{const g=R.gut,s=g.a.v?g.c:g.b,q=g.p[end(g)];return[[g.a.x,g.a.y],[s.x,s.y],q]};
// ---------- things one does""")
sub("const DO={\n","""const DO={
 spout(s,q){const m=me(),R=s.rooms[q.rm];if(m.sw>.05||R.done)return;m.sw=.3;m.swT=T();q.v^=1;q.at=R.gut.at=T();Juice.sound('creak');Juice.sound('pour');if(end(R.gut)===R.gut.k){R.src.n=1;R.gut.go=T()+1.7}},
""")
sub("const NAMES={","const NAMES={spout:()=>['','Turn'],")
sub("if(!is(l))return;const s=l;\n","if(!is(l))return;const s=l;for(const R of s.rooms)if(R.gut&&R.gut.go&&T()>R.gut.go){R.gut.go=0;if(!R.done){if(end(R.gut)===R.gut.k){Juice.sound('fill');Vaults._.solve(s,R)}else R.src.n=0}}\n")
open(p,'w').write(t)

p='/home/user/game-plan/one-plant-next/PLACES/patch.py';t=open(p).read()
sub("W='src/water.js'\n","""sub(V," // ---- placing things\\n"," if("+P+"PL)Places.eat(s,v,seed);\\n // ---- placing things\\n")
sub(V,"if(N4)Ruins.puzzles(PZ,{B,s,pc,res,spot});","if(N4)Ruins.puzzles(PZ,{B,s,pc,res,spot});if("+P+"1)Places.puzzles(PZ,{B,s,res});")
sub(V," return{s,id,P:P_,w,h,X0,Y0,k,bt,dR:near("," const bd=s.bk?Places.px.edge(s,k,w,h,X0,Y0,near,P_.seed):null;return{s,id,P:P_,w,h,X0,Y0,k,bt,bd,dR:near(")
sub(V,"near([0,1,1,1,1]),dF:","near([0,1,1,1,1,1,1]),dF:")
sub(V,"const c=o?(","const c=o?s.bk&&s.bk[i]?5:s.led&&s.led[i]?6:(") if 0 else None
sub(V,"const c=o?(s.cls[i]===2?3","const c=o?(s.bk&&s.bk[i]?5:s.led&&s.led[i]?6:s.cls[i]===2?3") if 0 else sub(V,"const c=o?s.cls[i]===2?3","const c=o?s.bk&&s.bk[i]?5:s.led&&s.led[i]?6:s.cls[i]===2?3")
sub(V,"  if(q===1||q===3){if(q===3){","  if(q>4)mul=Places.px.mud(J,i,x,y,o,q,S_,T);else if(J.bd&&q===0)mul=Places.px.rock(J,i,x,y,o,S_,T,cap);else if(q===1||q===3){if(q===3){")
sub(V,"if(S_.ru)Dress.wall(o,x,b,hh,S_,T,y);","if(S_.ru)Dress.wall(o,x,b,hh,S_,T,y);if(J.bd)Places.px.wall(s,o,x,y,b,hh,T,sd);")
sub('src/dress.js'," if(!ru.lv||sw>.7)return 0;const n="," if(s.v.pl&&s.bk){Places.px.floor(o,x,y,ru,s);return 0}if(!ru.lv||sw>.7)return 0;const n=")
sub('src/ui.js',"$('#greent').textContent=G.deep?G.land.name:","$('#greent').textContent=G.deep?(G.deep.v&&G.deep.v.ver>3?'':G.land.name):")
W='src/water.js'
""")
t=t.replace("""sub(V,"const c=o?(","const c=o?s.bk&&s.bk[i]?5:s.led&&s.led[i]?6:(") if 0 else None\n""","")
t=t.replace("""sub(V,"const c=o?(s.cls[i]===2?3","const c=o?(s.bk&&s.bk[i]?5:s.led&&s.led[i]?6:s.cls[i]===2?3") if 0 else ""","")
open(p,'w').write(t)
