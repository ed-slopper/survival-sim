# RUINS' own lines. Run after JOIN3/join.py (before or after WHY's and START's):  python3 patch.py <game folder>
import sys,shutil,os
g=sys.argv[1];miss=0;here=os.path.dirname(os.path.abspath(__file__))
def sub(f,a,b):
    global miss
    p=g+'/'+f;t=open(p).read();c=t.count(a)
    if c!=1: print('!!',f,c,a[:90]);miss+=1;return
    open(p,'w').write(t.replace(a,b))
shutil.copy(here+'/ruins.js',g+'/src/ruins.js')
V='src/vaults.js'
# --- building
sub(V,"function build(v){for(","function build(v){if(v.ver>3)Ruins.mark(v);for(")
sub(V,"PL=N2&&v.grand?plan(v,r,flip):null","N4=v.ver>3,PL=N4?Ruins.plan(v,r,flip,{GW,TH,cinemaPlan,flipPlan}):N2&&v.grand?plan(v,r,flip):null")
sub(V,"R.guard=1;d.why='It opens when the room is quiet';return true}};","R.guard=1;d.why='It opens when the room is quiet';return true}};if(N4)Ruins.puzzles(PZ,{B,s,pc,res,spot});")
sub(V,"for(let k=0;k<R.w*R.h/(R.clean||","for(let k=0;!N4&&k<R.w*R.h/(R.clean||")
sub(V,"if(R.k==='p'&&r.chance(.35)){const p=spot(R,{off:R.mouth,far:8})","if(R.k==='p'&&r.chance(N4?.2:.35)){const p=spot(R,{off:R.mouth,far:8})")
sub(V," // nobody waits unseen behind a tall thing"," if(N4){if(!Ruins.place(s,{B,pc,res,by,path,spot,keep}))return null;Ruins.who(s,spot)}\n // nobody waits unseen behind a tall thing")
sub(V,"try{Dress.fit(s,B,walkable)}catch(e){console.warn(e)}","try{Dress.fit(s,B,walkable)}catch(e){console.warn(e)}if(N4&&!Ruins.room(s,B))return null;")
sub(V," if(v.done)for(const q of s.ob)if(q.k==='ember')q.gone=1;"," if(N4)Ruins.after(s,B);\n if(v.done)for(const q of s.ob)if(q.k==='ember')q.gone=1;")
sub(V,"V_.push({id:k,ver:2,grand:q.grand||","V_.push({id:k,ver:l.v3||l.ver>2?4:2,grand:q.grand||")
sub(V,"V_.push({id:k,ver:2,grand:l.n===0?","V_.push({id:k,ver:l.v3||l.ver>2?4:2,grand:l.n===0?")
sub(V,"news=[...NEW]","news=l.v3||l.ver>2?NEW.filter(q=>q!=='arcade'):[...NEW]")
sub(V,"PL_=typeof Lore!=='undefined'&&Lore.PLAN&&Lore.PLAN[l.n],","PL0=typeof Lore!=='undefined'&&Lore.PLAN&&Lore.PLAN[l.n],PL_=PL0&&(l.v3||l.ver>2)?PL0.filter(q=>q.th!=='arcade'):PL0,")
# --- what a solved room does: the view goes there
sub(V,"function solve(s,R,quiet){if(R.done)return;","function solve(s,R,quiet){if(R.done)return;if(s.v.ver>3)return Ruins.solve(s,R,filmStart);")
sub(V,"valve(s,q){if(q.v)return Juice.sound('no');","valve(s,q){if(s.v.ver>3)return Ruins.wheel(s,q);if(q.v)return Juice.sound('no');")
sub(V,"valve:q=>['A drain wheel',","valve:q=>[Ruins.is(G.deep)?'A wheel':'A drain wheel',")
sub(V,"if(q.job)return DO[q.job]&&DO[q.job](s,q,T);","if(q.job)return Ruins.no(s,q)||DO[q.job]&&DO[q.job](s,q,T);")
sub(V,"if(d.root&&d.L){if(G.water<1)","if(d.root&&d.L){if(G.tools&&!G.tools.can&&!G.tools.gourd)return say('They want water. You have nothing to carry it in');if(G.water<1)")
sub(V,"if(G.deep===s){G.tool='blade';UI.sig=''}},700)","if(G.deep===s){if(s.v.ver>3)Ruins.hand();else G.tool='blade';UI.sig=''}},700)")
# --- no weapon at the door
sub(V,"if(!G.sword){G.sword=1;UI.card({kind:'gift',s:'On the bottom step'","if(v.ver>3);else if(!G.sword){G.sword=1;UI.card({kind:'gift',s:'On the bottom step'")
sub(V,"i:'blade'})}G.tool='blade';UI.sig='';Juice.sound('steps')","i:'blade'})}if(v.ver>3)Ruins.hand();else G.tool='blade';UI.sig='';Juice.sound('steps')")
sub(V,"V.room=-1;for(const f of s.fo){Foes.spawn","V.room=-1;for(const f of s.fo){if(f[4]&&!G.sword)continue;Foes.spawn")
sub(V,"const all=this.list,R=V.room","if(l.eye)return;const all=this.list,R=V.room")
sub('src/systems.js',"swing(){const me=G.me;if(me.sw>0)return;","swing(){const me=G.me;if(me.sw>0||G.tools&&!G.sword)return;")
# --- every frame
sub(V,"{const A_=R&&R.amb||s.T.amb,","{const A_=Ruins.amb(s,R,R&&R.amb||s.T.amb),")
sub(V,"warm(s,m.x,m.y,30);tickPlay(s,dt);","warm(s,m.x,m.y,30);tickPlay(s,dt);if(s.v.ver>3&&Ruins.tick(s,dt))return;")
sub(V,"let k=l.k*(RL[l.rm]===undefined?1:RL[l.rm]);","let k=l.k*(RL[l.rm]===undefined?1:RL[l.rm])*Ruins.lk(s,l,t);if(k<.01)continue;")
sub(V," // furniture and working parts\n"," Ruins.under(s,w,li,t);\n // furniture and working parts\n")
sub(V,"b=t-(q.at||-9);\n","b=t-(q.at||-9),pk=Ruins.glow(s,q,t);if(pk<1)o.glow=pk;{const z=Ruins.swap(s,q,n,v,t,pk);if(z){n=z[0];v=z[1]}}\n")
sub(V,"if(q.chase)v+=8*","if(q.chase&&pk>.5)v+=8*")
sub(V,"const film=n==='screen';if(film)v=","const film=n==='screen'&&pk>.5&&!q.r4off;if(film)v=")
sub(V,"if(!lit&&n==='fluor')v=0;","if((!lit||pk<.5)&&n==='fluor')v=0;")
sub(V,"glow:lit?(film?.5:1):.15});continue}","glow:(lit?(film?.5:1):.15)*pk,mul:n==='screen'&&!film?[.3,.3,.38]:undefined});continue}")
sub(V,"if(n==='rack'&&hash2","if(n==='rack'&&pk>.5&&hash2")
sub(V,"if(n==='cab')v+=","if(n==='cab'&&pk>.5)v+=")
sub(V,"if(!lit)o.glow=.2;","if(!lit)o.glow=.2*pk;")
sub(V,"v?[.5,1,.4]:[1,.35,.25]","v?[.5,1,.4]:s.v.ver>3?[.95,.85,.6]:[1,.35,.25]")
sub(V,"on?1.1+.2*Math.sin(t*31):.4);","on?1.1+.2*Math.sin(t*31):.4*pk);")
sub(V,"  if(!d.open||t-(d.at||-9)<3){const g=","  if(s.v.ver>3)Ruins.door(s,d,a,li,X,Y,t);else if(!d.open||t-(d.at||-9)<3){const g=")
sub(V,"GL.sprite(slot(s,id),(x+.5)*CK,(y+1)*CK,{flat:1,sink:-1,z:-1e9,gy:0})","GL.sprite(slot(s,id),(x+.5)*CK,(y+1)*CK,{flat:1,sink:-1,z:-1e9,gy:0,glow:Ruins.at(s,(x+.5)*16,(y+.5)*16,G.time)})")
sub(V,"if(R.dance){const[x0,y0,W_,H_]=R.dance;if(Math.abs(","if(R.dance&&Ruins.live(s)){const[x0,y0,W_,H_]=R.dance;if(Math.abs(")
sub(V,"if(R.dance){const[x0,y0,W_,H_]=R.dance;if(m.x>x0","if(R.dance&&Ruins.live(s)){const[x0,y0,W_,H_]=R.dance;if(m.x>x0")
sub(V,"li(X/TS+k*4.2,R.y+1,50,[1,.8,.5],op>.5?.25:.6,0,8)","li(X/TS+k*4.2,R.y+1,50,[1,.8,.5],(op>.5?.25:.6)*Ruins.at(s,R.cx,R.y,t),0,8)")
sub(V,"  else{const c=v.done?[1,.82,.5]:TH[v.th].lc,","  else if(v.ver>3)Ruins.mouth(l,w,v,X,Y);else{const c=v.done?[1,.82,.5]:TH[v.th].lc,")
sub(V,"_:{V,space,paint,","_:{OUT,GW,DO,NAMES,walkable,wakeAll(s){for(const f of s.fo)if(f[4]&&!f[5]){f[5]=1;Foes.spawn(f[0],f[1],f[2],0);const m=Foes.list[Foes.list.length-1];Object.assign(m,{rm:f[3],st:'idle',s:0,hx:f[1],hy:f[2],max:m.hp})}},V,space,paint,")
# --- what stands in it
D='src/dress.js'
sub(D,"const cn=lv<2?0:big?2:","const N4=s.v.ver>3,cn=N4?(big?1:0):lv<2?0:big?2:")
sub(D,"k<n;k++)go(R,'r_drift'","!N4&&k<n;k++)go(R,'r_drift'")
sub(D,"if(lv>1)for(let k=0,n=big?3:1;k<n;k++)go(R,'r_slab'","if(lv>1&&!N4)for(let k=0,n=big?3:1;k<n;k++)go(R,'r_slab'")
sub(D,"'bigTrolley'];if(lv>1)for(","'bigTrolley'];if(lv>1&&!N4)for(")
sub(D,"  if(lv>1)for(let k=0;k<(big?3:1);k++){const c=[];","  if(lv>1&&!N4)for(let k=0;k<(big?3:1);k++){const c=[];")
sub(D,"&&q.h===1&&!q.find&&r.chance(.42)","&&q.h===1&&!q.find&&s.v.ver<4&&r.chance(.42)")
sub(D,"lit=n==='r_lamp'&&c.on&&","lit=n==='r_lamp'&&c.on&&Ruins.at(s,c.x,c.y,t)>.5&&")
# --- speakers and telephones wait for the current
L='src/lore.js'
sub(L,"if(l.kind==='vault'&&l!==seenAt&&","if(l.kind==='vault'&&l!==seenAt&&Ruins.live(l)&&")
sub(L,"if(e.k!=='call'||over(e.id)||e.quiet)continue;","if(e.k!=='call'||over(e.id)||e.quiet||l.deep&&!Ruins.live(l))continue;")
# --- the script itself
sub('index.html',"<script src=src/vaults.js></script>","<script src=src/vaults.js></script><script src=src/ruins.js></script>")
print('faults',miss);sys.exit(miss>0)
