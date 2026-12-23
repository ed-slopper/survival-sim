import sys;sys.path.insert(0,'.')
from ed import F
a=F('part1.js')
a.r("const T={rest:'Water is coming up.',deep:'A stone. Then nothing. Then water.',glow:'A cutting. It glows.',glowD:'It does not mind the dark.',names:['Wick','Low Wick','Sallowlamp']};","const T={names:['Wick','Low Wick','Sallowlamp']},PA=typeof Pale!=='undefined'?Pale:{shine:()=>0,lamp:()=>null,lighter:id=>id,init(){},morning(){},draw(){},em:()=>0};")
a.w()
b=F('part2.js')
b.r("if(!s.c.saw){s.c.saw=1;setTimeout(()=>say(T.deep),Game.manual?0:2300)}}}","s.c.saw=1}}")
b.r("Juice.sound('fill');if(!G.pitSaid){G.pitSaid=1;say(T.rest)}return}","Juice.sound('fill');return}")
b.r("Juice.sound('fill');if(!G.pitSaid){G.pitSaid=1;say(T.rest)}}Juice","Juice.sound('fill')}Juice")
b.r("const c=level(l,q.v,0);sprout(l,s,c);\n","const c=level(l,q.v,0);\n")
s=b.s if hasattr(b,'s') else None
b.w()
t=open('part2.js',encoding='utf8').read()
i=t.index(" // a clod of the home plant goes down");j=t.index("// walking in at the mouth")
t=t[:i]+t[j:]
t=t.replace("s.open=1;sprout(l,s,c);go(c","s.open=1;go(c")
i=t.index("// what the dark makes of it.");j=t.index("function night(l)")
t=t[:i]+"""// what the dark makes of it: every plant loses its green down here, night after night, and the palest begin to give light of their own. The child is one kind for each parent, so the same plant always learns the same thing
function wick(id){const s=SP(id);if(!s||isLit(s))return id;if(PA.shine(s)<.8){const q=PA.lighter(id,PA.shine(s)<.1?.4:.28);if(q!==id)return q}let c=G.species.find(q=>q.wick&&q.parent===id);if(c)return c.id;const n=G.species.filter(q=>q.wick).length,g=G.land.n%2?'moon':'glow',hue=[172,190,268,204,150][G.land.n%5];c=child_(id,g,{part:'leaves',bloom:hue,seed:G.land.seed+id*13,place:'dark',name:T.names[n]});c.wick=1;c.rar=2;c.look.glow=1;c.look.bloom=hue;if(!c.look.flowers)c.look.flowers=1;addSpecies(c);return c.id}
// three nights to settle, then a step lighter every second night. Where day still falls in nothing changes much
const fade=p=>{if(p.n<3){p.n++;if(p.n>=3){p.s=wick(p.s);p.b=0}else if(p.n===2&&PA.shine(SP(p.s))>.1)p.s=wick(p.s)}else if(!isLit(SP(p.s))&&(p.b=(p.b||0)+1)>1){p.b=0;p.s=wick(p.s)}};
"""+t[j:]
def r(o,n):
    global t
    assert t.count(o)==1,(t.count(o),o[:80]);t=t.replace(o,n)
r("for(const p of v.grow||[])if(p.n<3&&++p.n>=3)p.s=wick(p.s);","for(const p of v.grow||[])fade(p);")
r("if(p.n<3){const day=p.k===0&&(c.M?hy(p.x-c.M[0],p.y-c.M[1])<3.6:hy(p.x-c.E[0],p.y-c.E[1])<3);if(day&&!p.w){p.w=1}else p.n++;if(p.n>=3)p.s=wick(p.s)}","const day=p.k===0&&(c.M?hy(p.x-c.M[0],p.y-c.M[1])<3.6:hy(p.x-c.E[0],p.y-c.E[1])<3);if(day){if(p.n<3)p.n++}else fade(p);")
r("return s?{r:222*fire_(s),k:1.32,c:tint(s),s}:null};","if(s)return{r:222*fire_(s),k:1.32,c:tint(s),s};const p=palest();return p?{...PA.lamp(p),s:p,pale:1}:null};\n// the lightest of the cuttings you have with you. A green one shows nothing\nconst palest=()=>{let b=null,v=.1;for(const id of G.inv&&G.inv.trims||[]){const s=SP(id),q=s?isLit(s)?2:PA.shine(s):0;if(q>v){v=q;b=s}}return b&&PA.lamp(b)?b:null};")
r("(q.torch?10.5:6.2)","(q.torch?10.5:mn(6.2,q.r/20.6))")
# plants that only shimmer light less far
r("for(const p of plants(s))if(p.n>=3)b=mx(b,clamp(1.1-hy(x-p.x,(y-p.y)*1.2)/6));return b}","for(const p of plants(s)){const v=glim(p);if(v)b=mx(b,clamp(1.1-hy(x-p.x,(y-p.y)*1.2)/(6*v)))}return b}\n// how much light stands in a plant down here: 1 a lamp, less a shimmer, 0 nothing\nconst glim=p=>{const s=SP(p.s);return isLit(s)?1:PA.shine(s)>.1?.3+.5*PA.shine(s):0};")
r("for(const p of plants(s))if(p.n>=3)b=mx(b,clamp(1.1-hy(x-p.x,(y-p.y)*1.2)/9));return b}","for(const p of plants(s)){const v=glim(p);if(v)b=mx(b,clamp(1.1-hy(x-p.x,(y-p.y)*1.2)/(9*v)))}return b}")
open('part2.js','w',encoding='utf8').write(t)
c=open('part3.js',encoding='utf8').read()
i=c.index("function drawPlant(p,t,k=1)");j=c.index("// the ring you can just feel")
c=c[:i]+"""function drawPlant(p,t,k=1){const s=SP(p.s);if(!s)return;const X=p.x*TS,Y=p.y*TS+2,n=p.n,b=.5+.5*Math.sin(t*1.15+p.x*2),pop=clamp((t-(p.t||-9))*4),q=isLit(s),v=q?1:PA.shine(s),old=n>=3;
 // thinner and longer from night to night, looking for a day. What is pale shimmers, what is a lamp is a lamp
 GL.sprite(plantSprite(s,old||q?2:1,fl(p.x*7+p.y*3)%3),X,Y,{sink:2,sx:old||q?1:[1,.93,.88][n]||1,sy:(old||q?1:[1,1.08,1.18][n]||1)*(.6+.4*pop),em:q?.12+.05*b:v?(.12+.3*v)*k:0,flip:hash2(rd(p.x*9),rd(p.y*9))>.5,z:Y});
 if(!v)return;const c=q?tint(s):PA.lamp(s)?PA.lamp(s).c:null;if(!c)return;
 // round pools, one in the other, the widest the faintest: so the shape of the passage is never drawn by an edge of light. In a narrow place it keeps small. It opens a little more every day it stands
 const z=(q?fire_(s):.3+.55*v)*(1+.2*clamp((G.day-(p.d===undefined?G.day:p.d)-3)/12)),h=q?1:.5+.4*v;const lv=L(),o=lv.cave&&lv.at?clamp((-lv.at(p.x,p.y)-.7)/1.5):1;GL.light(X,Y-7,(lerp(118,250,o)+b*5)*z,c,lerp(.6,1.05,o)*k*h,0,30);GL.light(X,Y-7,(104+b*4)*mn(1,.4+.6*z),c,.55*k*h,0,20);GL.light(X,Y-7,38,c,.3*k,0,12);if(q&&rnd()<.05)Juice.bit({x:p.x+(rnd()-.5)*1.4,y:p.y,z:.4+rnd(),vx:(rnd()-.5)*.2,vy:0,vz:.18,g:-.02,c:'#b8ffe8',w:1,l:2.2,e:1})}
"""+c[j:]
def q(o,n):
    global c
    assert c.count(o)==1,(c.count(o),o[:80]);c=c.replace(o,n)
q("L=leafRamp(s),B=ramp(s.look.bloom,.6,.66);p.stroke([[8,18]","lit_=s.look.glow,L=lit_?leafRamp(s):PA.tones(s.look).L,B=lit_?ramp(s.look.bloom,.6,.66):PA.tones(s.look).B,v=lit_?1:PA.shine(s);p.stroke([[8,18]")
q("1.7,0,L,{leaf:1,z:12,e:.35})","1.7,0,L,{leaf:1,z:12,e:lit_?.35:v*.4})")
q("1.8,0,B,{leaf:1,z:14,t:.5,e:.9})","1.8,0,B,{leaf:1,z:14,t:.5,e:lit_?.9:v*.6})")
q("1.5,0,B,{leaf:1,z:16,t:.9,e:1})","1.5,0,B,{leaf:1,z:16,t:.9,e:lit_?1:v*.7})")
q("GL.light(hx,hy_-9,q.r*br,q.c,1.12*k*air,1,24);GL.light(hx,hy_-9,46,q.c,.45*k*air,0,12)}","GL.light(hx,hy_-9,q.r*br,q.c,1.12*k*air*(q.pale?q.k:1),1,24);GL.light(hx,hy_-9,q.pale?30:46,q.c,.45*k*air*(q.pale?q.k*.7:1),0,12)}")
q("function draw(l,w){const t=w.t;","function draw(l,w){const t=w.t;PA.draw(l,w);")
open('part3.js','w',encoding='utf8').write(c)
d=F('part4.js')
d.r("init(){tie();","init(){tie();PA.init();")
d.r("sapDay(l);heatDay(l);if(v3(l))night(l)}","sapDay(l);heatDay(l);PA.morning(l);if(v3(l))night(l)}")
d.r("for(const p of plants(l))if(p.n>=3&&hy(o.wx-p.x,o.wy-p.y+.5)<.8&&!(G.glow&&G.glow.n>=4))return","for(const p of plants(l))if((p.n>=3||isLit(SP(p.s))||PA.shine(SP(p.s))>.1&&G.day>p.d)&&hy(o.wx-p.x,o.wy-p.y+.5)<.8&&(isLit(SP(p.s))?!(G.glow&&G.glow.n>=4):G.inv.trims.length<G.pocket&&G.tool!=='trim'))return")
d.r("else if(X.t==='clamp'){const g=G.glow;G.glow=g","else if(X.t==='clamp'){if(!isLit(SP(X.p.s))){if(X.p.cut!==G.day){X.p.cut=G.day;G.inv.trims.push(X.p.s);Juice.sound('snip');Juice.leaves(X.p.x,X.p.y-.6,5,leafRamp(SP(X.p.s)));UI.sig='';UI.bar()}else Juice.sound('leaf');return}const g=G.glow;G.glow=g")
d.r("t:T.glow,n:g.n","t:'',n:g.n")
d.w()
