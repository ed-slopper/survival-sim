import re
exec(open('up.py').read().replace("open('v2.js','w').write(s)",''))
# dog on longer legs, chest deeper
i=s.index("dog:[[-9.6");j=s.index("pig:[[-14",i)
s=s[:i]+"""dog:[[-9.8,-15,-12,-7.8,-17.4,-7.4,-4,-17.4,-6.4,1.6,-16.2,-9.4,5.6,-16.6,-11.8,8.6,-15.8,-11.4,9.8,-14,-12.6],16,[-5.4,7,-10.4,2,1,.75,3.8,3.8],[-6,-14.2,-9.6,-19.4,3.4,2.2],[7,2.9,1.2,2.8],[-11.8,-5.4],8.2],
"""+s[j:]
r("Z>.6)d(x+o/Z,y-1/Z,'#fff4d8')};","Z>.6)d(x+o/Z,y-1/Z,'#fff4d8')},")if 0 else None
r("eye=(x,y,shut,o)=>{d(x,y);if(!shut&&Z>.6)d(x+o/Z,y-1/Z,'#fff4d8')}","eye=(x,y,shut,o,m)=>{d(x,y,m===DARK&&!shut?'#ffc860':INK);if(!shut&&Z>.6)d(x+o/Z,y-1/Z,m===DARK?INK:'#fff4d8')}")
r(",slp,1);if(hs&&old)",",slp,1,face);if(hs&&old)")
r("slp||sm,0)}","slp||sm&&!sh,0,face)}")
r("l([X,T,X+.8,T+4],1.1,.3,PALE,17,-.6)","l([X,T,X+1,T+4.6],1.2,.3,PALE,17,-1)")
r("g.x?-11.4:-9.8]","g.x?-11:-8.8]")
r("[-12,-28,-20,-41,7.4,3.6]","[-12,-28,-20,-41,7.4,4]")
# bytes
r("""// The herd: animals that come by themselves when the land can feed them. Saved in land.ex.herd = {a animals, d dung, s scuffs, n who came when}, G.ride, G.muck (dung in hand).
// Joins by wrapping Season's hooks: first in the list, so an animal is found before the plants behind it
""","""// The herd. Saved in land.ex.herd = {a animals, d dung, s scuffs, n who came when}, G.ride, G.muck (dung in hand)
// Joins by wrapping Season's hooks: first in the list, so an animal is found before the plants behind it
""")
r("// markings recolour coat pixels: u along the body, v up from the feet\n","// markings: u along the body, v up from the feet\n")
r("// front (dir 0) or behind (dir 1); part 1 is what is nearer than the rider. Body width, height, leg, depth, neck width, top, head length, width, muzzle, leg width","// front (dir 0), behind (dir 1); part 1 is nearer than the rider. Width, height, leg, depth, neck width, top, head length, width, muzzle, leg width")
r("// height of the two lines at x, one smooth curve through the points; and the body between them\n","// both lines at x, a smooth curve; and the body between\n")
r("// back and belly line (x, top, bottom), height, leg (front x, hind x, top, widths at body, joint, foot, step, lift), neck, head (length, widths, angle), head when eating, drop lying down","// back and belly line (x, top, bottom), height, leg (front x, hind x, top, 3 widths, step, lift), neck, head (length, widths, angle), eating, lying down")
r("// voices: pitch, wave, loudness, length, count, gap, bend in, bend out\n","")
r(" // where next\n","");r("  // jump\n","");r("// small ones carry only a child\n","")
r(",come,mixOf,land:X,up,down,",",come,land:X,up,down,")
s=s.replace("'sawtooth'","SW");r("const SAY={","const SW='sawtooth',SAY={")
r("Object.entries({init,morning,tick,draw})","Object.entries({init,morning,tick,draw})")
s=s.replace("g.q=='leaf'","g.q==='leaf'").replace("===","==")

r("const g=s.g={k:a.k,c:a.c,c2:a.c2,p:a.p,m:a.m,sd:a.sd,q:a.q||'',x:a.sex,z:a.z};","const{k,c,c2,p,m,sd,z}=a,g=s.g={k,c,c2,p,m,sd,q:a.q||'',x:a.sex,z};")
s=s.replace("(rnd()-.5)","jit()");r("let P,CX,BY,Z;","let P,CX,BY,Z;const jit=()=>rnd()-.5;")
s=s.replace("Juice.sound(","snd(");r("const jit=()=>rnd()-.5;","const jit=()=>rnd()-.5,snd=(...a)=>Juice.sound(...a);")
r("const SW='sawtooth',SAY","const SAY");s=s.replace(",SW,",",").replace(",'triangle',",",");r("[f,t,v,len,","[f,v,len,");r("{t,v:v*k","{t:a.k=='horse'?'triangle':'sawtooth',v:v*k")
r("// ---- 1 kinds: walk, run, seat, reach, trust to ride (0 never), food (best first), green needed, days to birth, litter, days to grow, colours, patterns, width, height, dung, breath","// ---- 1 kinds: walk, run, seat, reach, trust to ride (0 never), food, green needed, birth, litter, growing, colours, patterns, w, h, dung, breath")
r("// back and belly line (x, top, bottom), height, leg (front x, hind x, top, 3 widths, step, lift), neck, head (length, widths, angle), eating, lying down","// back and belly line (x, top, bottom), height, leg (2 x, top, 3 widths, step, lift), neck, head, eating, lying down")
r(" Width, height, leg, depth, neck width, top, head length, width, muzzle, leg width"," Width, height, leg, depth, neck, top, head, width, muzzle, leg width")
r("// both lines at x, a smooth curve; and the body between\n","// both lines at x; the body between\n")
r("// sitting astride, from the sitting pose: longer shins, and from the front the legs go apart","// sitting astride, made from the sitting pose")
r("// Joins by wrapping Season's hooks: first in the list, so an animal is found before the plants behind it","// Joins by wrapping Season's hooks, so an animal is found before the plants behind it")
r(" // you stay in the middle, however high you sit\n","");r("// from mutated plants its parents ate\n","")
r(" S(a) need not last; look(a) is what drawing needs (g.x is the sex)"," S(a) need not last; look(a) is for drawing")
r(" The pen measures from the feet; animals look left. b ball, l stroke, d dot"," b ball, l stroke, d dot, measured from the feet, looking left")
r("S(a).hit=G.time;","");r(",flash:t-(s.hit||-9)<.08?.4:0","")
s=s.replace("// ---- ","// ");r("// markings: u along the body, v up from the feet\n","")
r("// Joins by wrapping Season's hooks, so an animal is found before the plants behind it\n","// Wraps Season's hooks, to come before the plants\n")
r("// both lines at x; the body between\n","");r(",COAT,bakeOf",",bakeOf")
r("// side view. g looks, q pose, y youth 0..1\n","");r("dog:[4.2,14.6,8,4.4,2.6,-16.6,","dog:[4,16.6,10,4.4,2.6,-18.6,");r("// 8 on its back","// 8 riding")
r("vz:1.2+rnd()*2.6","vz:1.8+far*.5+rnd()");r("vx:k*(1.4+rnd()*far)","vx:k*(1+rnd()*far)");r("// 3 state. S(a) need not last; look(a) is for drawing","// 3 state. S(a) need not last")
r("rnd()<.45?l.L.grass","rnd()<.2?l.L.grass")
i=s.index("while(n--)Juice.bit(");j=s.index("const scuff=",i)
s=s[:i]+"""while(n--){const u=rnd()*.35,v=k*(.5+far*.5+rnd()),w=1.8+far*.5+rnd()*.6;Juice.bit({x:x+v*u,y:a.y+jit()*.12,z:.06+w*u-4.5*u*u,vx:v,vy:jit()*.7,vz:w-9*u,g:9,c:(g&&rnd()<.2?l.L.grass:l.L.dirt)[1+R.int(3)],w:rnd()<.4?3:2,l:.5+rnd()*.5})}};
"""+s[j:]
r("// 5 dung: x, y, kind, day, seed inside. Soil gains most on days 3 and 4","// 5 dung: x, y, kind, day, seed inside")
open('v2.js','w').write(s)
