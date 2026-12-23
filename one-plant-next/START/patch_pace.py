#!/usr/bin/env python3
"""The pace of the first weeks. python3 patch_pace.py <game folder>, on a copy of the live game. Exact texts, each must be there exactly as often as said; nothing is written unless all fit."""
import sys
F=[]
def r(f,a,b,n=1):F.append((f,a,b,n))
# ---- what sows itself: seldom, seldomer in poor or dry ground, hardly at all in the shade of others. The first few find open ground and room. A land with many has more wind-blown seed, bees and shelter, so it speeds up again later
r('src/soil.js'," mood(l){"," WILD:.011,LONE:.3,CROWD:8,\n holds(l,i){if(!l.v3)return 1;const W=l.W;let n=-1;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const j=i+a+b*W;if(j>=0&&j<l.N&&l.live[j])n++}const s=l.soil[i];const p=l.pop||0;return Math.max(this.WILD*(1+Math.min(25,Math.max(0,p-60)/100)),this.LONE/(1+p/4))*(s>=this.RICH?1:s>=this.CRUMB?.5:.2)*(l.wet[i]>.3?1.4:1)*Math.max(.03,1-n/this.CROWD)},\n mood(l){")
# of what does not hold, now and then a blade of grass comes instead
r('src/grass.js',"P=Land.prototype,TH=.5;","P=Land.prototype,TH=.5,BLADE=.06;")
r('src/grass.js',"i!==l.homeI&&!l.plots.has(i)&&rnd()<(l.gk[i]","i!==l.homeI&&!l.plots.has(i)&&rnd()>Soil.holds(l,i)){l.live[i]=0;if(rnd()<BLADE&&!l.gk[i]&&open(l,i)){l.gk[i]=native(l,i);l.gh[i]=8}}else if(l.live[i]&&!w[i]&&l.age[i]<10&&l.root[i]<21&&i!==l.homeI&&!l.plots.has(i)&&rnd()<(l.gk[i]")
r('src/grass.js',"i!==this.homeI&&!this.plots.has(i)&&rnd()<(this.gk[i]","i!==this.homeI&&!this.plots.has(i)&&rnd()>Soil.holds(this,i)){this.live[i]=0;if(rnd()<BLADE&&!this.gk[i]&&open(this,i)){this.gk[i]=native(this,i);this.gh[i]=8}}else if(this.live[i]&&!w[i]&&this.age[i]<10&&this.root[i]<21&&i!==this.homeI&&!this.plots.has(i)&&rnd()<(this.gk[i]")
# ---- seeds: a young plant bears one at a time, and they take days. Old plants bear as before, only slower. The first has two on the first morning
r('src/systems.js',"cap(l,i,s){return Math.min(5,","cap(l,i,s){const y=l.v3&&!this.lucky(l,i)&&l.age[i]<(i===l.homeI?40:60);return y?(i===l.homeI?2:1):Math.min(5,")
r('src/systems.js',"p0=1-Math.exp(-h/Math.max(2,cap*24/this.rate(l,i,s)-11))","p0=1-Math.exp(-h/Math.max(2,cap*24/this.rate(l,i,s)*(l.v3?SLOW:1)-11))")
r('src/systems.js',"const Seeds={","const SLOW=13;\nconst Seeds={")
r('src/start.js',"Seeds.of(l)[l.homeI]=3|3<<3|3<<6|3<<9;G.tip=0","Seeds.of(l)[l.homeI]=3|3<<3;G.tip=0")
# a new plant has a seed of its own beside it only every second time
r('src/mutate.js',"for(let n=0;n<3;n++)Drops.add('seed',x,y-.5,{id:q.id})","for(let n=l.v3?rnd()<.5?2:3:0;n<3;n++)Drops.add('seed',x,y-.5,{id:q.id})")
# a seed lies in the ground two days for the first two, then four, and five where the earth is not dark yet. A cutting takes three to root
r('src/systems.js',"need:kind==='seed'&&!MU?3:2,","need:kind==='seed'&&!MU?3:kind==='seed'&&l.v3&&(G.stat.mut||0)+l.plots.size>1?l.soil[i]<Soil.RICH?5:4:kind==='trim'&&l.v3?3:2,")
r('src/mutate.js',"if(p.days>=Math.min(2,p.need))turn(l,p,T)","if(p.days>=(l.v3?p.need:Math.min(2,p.need)))turn(l,p,T)")
# a seed that nobody took and that lay two days comes up where it lies, as long as there are fewer than four plants; later only one in ten does
r('src/systems.js',"l.lie=l.lie.filter(q=>G.day-q[3]<2||!old.push([q[1],q[2]]))","l.lie=l.lie.filter(q=>G.day-q[3]<2||!old.push([q[1],q[2],q[0]]))")
r('src/systems.js',"d.dead=1;old.push([d.x,d.y])}","d.dead=1;old.push([d.x,d.y,d.id])}if(l.v3&&!l.deep)for(const[x,y,id]of old){const s=SP(id);if(!s||rnd()>(l.pop<4?1:.1))continue;let b=-1,m=.42;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const X=(x|0)+u,Y=(y|0)+v;if(!l.in(X,Y))continue;const j=l.I(X,Y);if(l.live[j]||l.can[j]||l.plots.has(j)||!l.canGrow(j,s)||!Plant.soil(l,j,s))continue;const q=l.miss(j,s)+(u||v?.05:0);if(q<m){m=q;b=j}}if(b<0)continue;l.live[b]=id;l.age[b]=0;l.root[b]=60;l.dirtyCount=1;l.pop++;if(l.pop<5)break}")
# where fewer than four stand, ripe ones fall within a day instead of two and a half
r('src/systems.js',"p2=p(6),p3=p(60);","p2=p(6),p3=l.v3&&G.day<3?0:p(l.v3&&l.pop<4?22:60);")
# ---- cuttings: a plant that gave one stands short for three days before it can give another. A big old one hardly shows it, and still needs the days
r('src/start.js',"if(!S.cut||S.cut.d!==G.day)S.cut={d:G.day};if(!S.cut[i]){S.cut[i]=1;const a=l.age[i];this.trim(i);l.age[i]=mx(l.age[i],a-6);return true}}return was(i)});",
"if(cutAt(l,i)){const a=l.age[i];this.trim(i);l.age[i]=a>36?a-6:4;return true}}return was(i)});")
r('src/start.js',"stepG,ways,heaps,heapAt,","stepG,cutAt,ways,heaps,heapAt,")
r('src/start.js',"function tendDay(l){","""// st.ct=[[tile, day it was cut]]. cutAt: may this one be cut today? Not before it is four days old. If so it is noted
const REGROW=3,OLD=22;
function cutAt(l,i){if(l.age[i]<OLD&&i!==l.homeI)return false;const x=st(l);x.ct=(Array.isArray(x.ct)?x.ct:[]).filter(q=>Array.isArray(q)&&G.day-q[1]<REGROW&&l.live[q[0]]);if(x.ct.some(q=>q[0]===i))return false;x.ct.push([i,G.day]);return true}
function cutDay(l){const x=st(l);if(x.ct)for(const[i,d]of x.ct)if(l.live[i]&&l.age[i]<=22&&G.day-d<REGROW)l.age[i]=mn(l.age[i],4+2*(G.day-d))}
function tendDay(l){cutDay(l);""")
# tending a plant at a wall takes hold a little sooner, since there are fewer hands' work to give
r('src/start.js',"g=(.3+.1*mn(n,3)","g=(.42+.1*mn(n,3)")
# one that has had all the care there is holds up a little higher, so a low kind also gets one over the last wall
r('src/start.js',"Flora.tier(s.look)<STEM)return 0;return Flora.height(s.look)}","Flora.tier(s.look)<STEM)return 0;const c=l._tn&&l._tn.get(i);return Flora.height(s.look)*(c&&c[1]>=12&&c[2]===id?1.12:1)}")
# with fewer cuttings each does more: a heap at a wall rises twice as much from each, still only half a tile a day. Up to a knee's height it can yet be planted
r('src/start.js',"mn(HEAP,n*.1)","mn(HEAP,n*.2)")
r('src/start.js',"if(q&&q[1]>.3||wall&&s","if(q&&q[1]>.9||wall&&s")
# ---- what a land answers to. It was green by the thousand; now a few hundred plants are much, so the share counts as its root: 0.4% reads 11, 2% 25, 8% 50.
# A land that was already full when it was saved (st.pc 0) goes on being measured as before
r('src/soil.js',"const Soil={","const Soil={life(l,v){if(!l.v3||l.deep)return v;const x=Start.stOf(l);if(x.pc===undefined)x.pc=l.pop<60?1:0;return x.pc?Math.max(v,Math.min(1,1.75*Math.sqrt(v))):v},")
r('src/grass.js',"this.part=(this.pop+c)/this.ok;","this.part=Soil.life(this,(this.pop+c)/this.ok);")
r('src/start.js',"l.pop>=MANY)){","l.pop>=MANY||l.pop>3&&G.day>11)){")
# places that waited for a crowd of plants wait for a handful
r('src/start.js',"WHEN=.45,MANY=250;","WHEN=.45,MANY=8;")
r('src/start.js',"!x.at.timber&&l.pop>180)","!x.at.timber&&l.pop>14)")
# what comes by itself keeps a day clear of the last thing that came. st.nw: the day of that
r('src/start.js',"function tendDay(l){cutDay(l);","const oneNew=l=>{if(!l.v3||!l.ex)return true;const x=st(l);if(G.day-(x.nw||0)<2)return false;x.nw=G.day;return true};\nfunction tendDay(l){cutDay(l);")
r('src/start.js',"if(a&&Math.hypot(a[0]-G.me.x,a[1]-G.me.y)>20){x.at.timber","if(a&&Math.hypot(a[0]-G.me.x,a[1]-G.me.y)>20&&oneNew(l)){x.at.timber")
r('src/start.js',"stepG,cutAt,","stepG,cutAt,oneNew,")
r('src/start.js',"if(a&&Math.hypot(a[0]-G.me.x,a[1]-G.me.y)>22){","if(a&&Math.hypot(a[0]-G.me.x,a[1]-G.me.y)>22&&oneNew(l)){")
r('src/systems.js',"if(l.part>=at*tr&&!l.has(k)){","if(l.part>=at*tr&&!l.has(k)&&Start.oneNew(l)){")
r('src/herd.js',"if(k&&come(l,k))h.last=G.day","if(k&&Start.oneNew(l)&&come(l,k))h.last=G.day")
r('src/pale.js',"if(to===id)return;x.pale=0;","if(to===id||!Start.oneNew(l))return;x.pale=0;")
r('src/water.js',"grown>=K.rainPop&&s.n>=K.rainPop*.8)","grown>=(l.v3?26:K.rainPop)&&s.n>=(l.v3?26:K.rainPop)*.8&&Start.oneNew(l))")
r('src/water.js',"clamp((s.n-6000)/16000)","clamp((s.n-(l.v3?900:6000))/(l.v3?2500:16000))")
# ---- never two new things on one day: seeds 2, leaves on the wind 3, the first plant of one's own 4 to 5, the hare 5, the old blade 6, the runner sets off 7, a pale one from 8
r('src/start.js',"const RUN=4,","const RUN=7,")
r('src/start.js',"!G.tools.shovel&&G.day>=4&&!G.sprig","!G.tools.shovel&&G.day>=6&&!G.sprig")
r('src/pale.js',"if(l.day<2)return;let have=0","if(l.day<(l.v3?7:2))return;let have=0")
# ---- nobody is told what to do. After the first planting no goal line comes any more; G.hint and G.tip go on counting, so saves and the first days are as before
import re
HINTS=re.compile(r"const HINTS=\[null,\[.*?\]\];")
r('src/ui.js',HINTS,"const HINTS=[null];")
r('src/start.js',"if(G.tip){const ev=G.hour>17.5||G.hour<5;return put(G.tip==='hold'&&!(G.tipT>16)||G.tip==='bed'&&!ev?null:TIP[G.tip])}if(G.hint===3||G.hint===4)G.hint=5;if(!G.tools)return was();const q=HINTS[G.hint];if(G.hint===6&&!G.tools.snips||G.hint===5&&![...l.plots.values()].some(p=>p&&p.ready))return put();if(G.hint===1&&!Seeds.ripe(l,l.homeI))return put('It has put out a new shoot','click the plant');put(q&&q[0],q&&G.hint===3?'':q&&this.slotKey(q[1]))});",
"put(G.sprig&&G.tip==='hold'&&G.tipT>16?TIP.hold:null)});")
r('src/start.js',"const TIP={hold:'Click soft ground to plant it.',water:'It is dry. Your hands hold a little water.',bed:'It is getting cold. It is out of the wind under the ledge.'};","const TIP={hold:'Click soft ground to plant it.'};")
r('src/main.js',"say('No seeds in your pocket. The coloured ones on the plants are ripe')","say('No seeds in your pocket')")
# ripe seeds show themselves: they sway a little, glint now and then, rattle when somebody walks by, and one comes loose when brushed past
r('src/systems.js',"gl:st===3&&(t<.45||(G.time/13+u)%1<.014)","gl:st===3&&(t<.45||(G.time/6+u)%1<.04)")
r('src/systems.js'," tick(l,dt){const a=this.cur,b=a+l.N*dt*HPD;"," sway(i,k){const t=G.time,r=this.by&&this.by.get(i),q=r===undefined?9:t-r;return Math.sin(t*1.8+i*.7+k*1.9)*.8+(q<1.2?Math.sin(t*24+k*2)*1.5*Math.exp(-q*3):0)},\n brush(l){const m=G.me;if(l!==G.land||G.deep||G.ride||Game.busy||G.sprig)return;const w=Math.hypot(m.x-(this.bx||0),m.y-(this.bz||0));if(w<.25)return;this.bx=m.x;this.bz=m.y;if(w>2)return;const B=this.by||(this.by=new Map()),X=m.x|0,Y=m.y|0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){if(!l.in(X+a,Y+b))continue;const i=l.I(X+a,Y+b);if(!this.ripe(l,i))continue;const f=this.foot(i,l),d=Math.hypot(f.x-m.x,f.y-m.y),q=G.time-(B.has(i)?B.get(i):-9);if(d<.75&&q>.5){B.set(i,G.time);for(let k=0;k<5;k++)if((l.sd[i]>>k*3&7)===3){l.sd[i]&=~(7<<k*3);Juice.rustle(i,m.x<f.x?1:-1);Juice.sound('pods');this.drop(l,i,k,SP(l.live[i]));break}}else if(d<1.9&&q>2.4){B.set(i,G.time);Juice.sound('pods')}}if(B.size>60)B.clear()},\n tick(l,dt){this.brush(l);const a=this.cur,b=a+l.N*dt*HPD;")
r('src/main.js',"const sx=X+q.dx+(Juice.jolt?Juice.jolt(i):0)","const sx=X+q.dx+(q.st>2?Seeds.sway(i,q.k):0)+(Juice.jolt?Juice.jolt(i):0)")
# while few stand they are drawn larger, and the glint is a small star
r('src/main.js',"z:Y+1,s:q.st>2?.9:1});if(q.gl)GL.sprite(Atlas.get('seedgl',()=>{const p=new Sculpt(2,2);p.rect(0,0,2,2,'#fffbe8',{flat:1,e:1});return p.bake({line:0})}),sx-1,sy-1,{s:.5,","z:Y+1,s:q.st>2?(l.pop<14?1.5:1):1});if(q.gl)GL.sprite(Atlas.get('seedgl5',()=>{const p=new Sculpt(7,7);p.rect(3,0,1,7,'#fff3c4',{flat:1,e:1});p.rect(0,3,7,1,'#fff3c4',{flat:1,e:1});p.rect(2,2,3,3,'#fffbe8',{flat:1,e:1});return p.bake({line:0})}),sx-1,sy+1,{s:1,")
r('src/sound.js',"  pick(S,k,p){return","  pods(S,k,p){return S.f('shake',p,{v:.2,rate:1.9,d:.18})},\n  pick(S,k,p){return")
if __name__=='__main__':
    g=sys.argv[1].rstrip('/');T={};bad=0
    for f,a,b,n in F:
        t=T.setdefault(f,open(g+'/'+f,encoding='utf-8').read());c=t.count(a)if isinstance(a,str)else len(a.findall(t))
        if c!=n:print('NOT FOUND' if not c else 'COUNT',f,c,'for',n,str(a)[:90]);bad+=1
        T[f]=t.replace(a,b)if isinstance(a,str)else a.sub(lambda m:b,t)
    if bad:sys.exit('nothing written')
    for f,t in T.items():open(g+'/'+f,'w',encoding='utf-8').write(t)
    print('patch_pace:',len(F),'places')
