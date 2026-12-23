D='/home/user/game-plan/one-plant-next/PLACES/'
def ed(f,subs):
    t=open(D+f).read()
    for a,b in subs:
        assert t.count(a)==1,(f,t.count(a),a[:90]);t=t.replace(a,b)
    open(D+f,'w').write(t)
ed('places.js',[
 ("for(const c in pl)at(c).pl=pl[c];\n  const b=at('P').dress;","for(const c in pl){at(c).pl=pl[c];at(c).dress=()=>{}}\n  const b=at('P').dress;"),
 ("for(const c in pl)at(c).pl=pl[c];return P}}","for(const c in pl)at(c).pl=pl[c];for(const c of'GC')at(c).dress=()=>{};return P}}"),
 ("if(q.t==='r4_wet')return false;","if(/^(r4_wet|seatsf|r_plank)$/.test(q.t))return false;if(q.t==='chand'&&(s.lamp_=s.lamp_||s.ob.find(o=>o.t==='p_lamp'))&&(Math.abs(q.x-s.lamp_.x)<9||r.chance(.3)))return false;if(q.t==='crate'&&R.c==='G'){for(const i of q.solid||[])s.solid[i]=0;return false}"),
])
ed('places-draw.js',[
 ("const m=vnoise(x/40+ru.sd*3,y/22+ru.sd);if(m>.86){o.m=C.navy;o.nx=o.ny=0;o.e=0;o.l=m>.9?1:1.7;if(m>.88&&((x+(y>>1)*7)%83<17)&&y%6===0)o.l=3.2}}","}"),
 (" // earth in layers, where"," // steps: each tread with a worn light edge, a little mud on them\n step(o,x,y,S_,sd){const f=y&7,st=y>>3;o.m=S_.w[0]===C.char?M.stone2:S_.w[0];o.l=2+(hash2(st,x>>4)-.5)*.5+(f<2?1.1:f>6?-1.2:0)+(vnoise(x/4,y)-.5)*.5;o.ny=f<2?-.4:0;if(vnoise(x/9+sd,y/7)>.72){o.m=M.mud;o.l=1.7+(f<2?.6:0)}return .95},\n // earth in layers, where"),
 ("o.l=(f===4?.5:1.9","o.l=(f===4?0:1.35"),
 ("return .92-f*.03}","return .8-f*.03}"),
])
ed('patch.py',[
 ('sub(V,"else if(q===4){let up=0;"','sub(V,"q===1||q===3){if(q===3){","q===1||q===3){if(q===3&&J.bd)mul=Places.px.step(o,x,y,S_,sd);else if(q===3){") if 0 else None\nsub(V,"else if(q===4){let up=0;"'),
 ('else if(q===1||q===3){if(q===3){")','else if(q===1||q===3){if(q===3&&J.bd)mul=Places.px.step(o,x,y,S_,sd);else if(q===3){")'),
 ("sub('src/dress.js',\"F=new","sub('src/dress.js',\"if(sw>.35&&sw<.62&&ru.lv\",\"if(!s.bk&&sw>.35&&sw<.62&&ru.lv\")\nsub('src/dress.js',\"F=new"),
])
t=open(D+'patch.py').read()
import re
t=re.sub(r'sub\(V,"q===1\|\|q===3\)\{if\(q===3\)\{".*? if 0 else None\n','',t);open(D+'patch.py','w').write(t)
