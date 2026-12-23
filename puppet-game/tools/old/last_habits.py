# last_habits.py <folder that contains src>: guards worth planting, recoil and runner dodgeable. Stops without writing if anything is not found
import sys
p=sys.argv[1]+'/src/habits.js';s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]);s=s.replace(a,b)
# how far each kind really reaches a mud creature: noticed at once inside it, never a swing at nothing
r(" find(a,to,d,c,k){"," reach(d,k){return({whip:1.7+k*.45,'bite and spit':1.6+k*.3,recoil:2+k*.3,steam:2.3+k*.6,'freezing breath':2.3+k*.6,'dizzy pollen':2.3+k*.6,'raise a wall':3.4,'swell and slump':1.4+k*.25,explode:1.4+k*.4,'burst roots':6.5,'grab and drag':6.5}[d])||(ARM[d]?7.5:5.6)},\n find(a,to,d,c,k){".replace("},\n","}\n"))
r("if(q<rg+1.5)o.push({k:'m',m,o:m.o,x:m.o.x,y:m.o.y,d:q})}return o.sort((p,q)=>p.d-q.d).slice(0,1)}\n  if(to==='where you point')","if(q<(m.k==='foe'?(c&&c.me?9:this.reach(d,k)+.4):rg+1.5))o.push({k:'m',m,o:m.o,x:m.o.x,y:m.o.y,d:q})}return o.sort((p,q)=>p.d-q.d).slice(0,1)}\n  if(to==='where you point')")
r("Math.hypot(m.o.x-a.x,m.o.y-a.y)<5.6);if(m){go=true","Math.hypot(m.o.x-a.x,m.o.y-a.y)<this.reach(h.do,h.amt||1));if(m){go=true")
# a guard is quick to be ready again
r("REST*.42:REST","REST*(h.on==='mud near'?.26:.42):REST")
r("(.55+a.tire*.45)*(h.cost==='slow'?1.8:1)","(.55+(h.on==='mud near'?Math.min(1.6,a.tire):a.tire)*.45)*(h.cost==='slow'?h.on==='mud near'?1.35:1.8:1)")
r("wait*(h.cost==='slow'?4:1)","wait*(h.cost==='slow'?h.on==='mud near'?2:4:1)")
# mud is hurt by whatever a plant does to it: cold cracks it, pollen dries it
r("m.k==='foe'){if(!d){o.hit=G.time;return true}Foes.hurt(o,d*1.5,x,y);return true}","m.k==='foe'){Foes.hurt(o,Math.max(1.5,d*1.5),x,y);return true}")
r("R.breath(c,q,'pollen',m=>{R.K.daze(m,2+c.k);","R.breath(c,q,'pollen',m=>{if(m.k==='foe')R.harm(m,1,c,c.a.x,c.a.y);R.K.daze(m,2+c.k);")
# what a vine has caught is held for a breath
r("R.kick(q.m,a.x-q.o.x,a.y-q.o.y,10,Math.max(.05,(T-.9)/10));","R.kick(q.m,a.x-q.o.x,a.y-q.o.y,10,Math.max(.05,(T-.9)/10));if(q.m.k==='foe'&&!q.m.big)R.K.root(q.m,1.6);")
# briars scratch mud that pushes against them
r("if(d<.5&&!m.kid)this.K.go(m,","if(d<.7&&m.k==='foe'&&!m.o.dead&&this.t>(m.o.bri||0)){m.o.bri=this.t+.9;this.harm(m,1,{a:{i:w.i,x:w.x,y:w.y,s:this.K.sp(w.i)||{}},k:1,dep:6},w.x,w.y)}if(d<.5&&!m.kid)this.K.go(m,")
# recoil hurts a person only on its own tile; everyone else in front is only blown back. The runner turns slowly after people
r(">(m.k==='me'?.88:.7)){R.harm(m,1,c,a.x,a.y);R.kick",">(m.k==='me'?.88:.7)){if(m.k!=='me'||e<.75)R.harm(m,1,c,a.x,a.y);R.kick")
r("u=Math.min(1,dt*3.2);","u=Math.min(1,dt*(p.tg.m&&p.tg.m.k==='foe'?6:.3));")
r("p={k,x,y,z,vx:dx/d*v","p={k,x,y,z,vx:dx/d*v") if 0 else None
r("if(k==='runner')p.z=.2;","if(k==='runner'){p.z=.2;if(o.tg&&o.tg.m&&o.tg.m.k==='me')p.life=Math.min(p.life,d/v+.12)}")
open(p,'w').write(s);print('ok')
