# the wide ground round the sleeping place looks different, so that you know when you have come back: packed smooth, a little paler, fine ripples of dust, few cracks. Right under the boulder it stays cracked rock
import sys
f=sys.argv[1]+'/src/gl.js';s=open(f,encoding='utf8',newline='').read()
a="float dry=max(smoothstep(.44,.56,fbm(t*.23+31.)),nest.z*(1.-smoothstep(5.,8.5,length((t-nest.xy)*vec2(1.,1.35))+(n-.5)*3.)));"
assert s.count(a)==1
s=s.replace(a,"float dry=fbm(t*.23+31.),nd9=length((t-nest.xy)*vec2(1.,1.2)),core=nest.z*(1.-smoothstep(5.,8.5,nd9+(n-.5)*3.)),camp=nest.z*(1.-smoothstep(27.,31.,nd9+(fbm(t*.16+3.)-.5)*16.+wob*3.))*(1.-core);dry=max(mix(smoothstep(.44,.56,dry),.7*smoothstep(.62,.72,dry),camp),core);l+=camp*(.7+(vn(vec2(p.x*.045+n*4.,p.y*.34))-.5)*.75);")
open(f,'w',encoding='utf8',newline='').write(s)
s=open(f,encoding='utf8',newline='').read()
for a,b in((",nd9=length(",",cn9=dry,nd9=length("),("if(crack<.05)c=pal(salt,1.);","if(crack<.05*(1.-camp*(1.-smoothstep(.6,.72,cn9))))c=pal(salt,1.);")):
    assert s.count(a)==1,a;s=s.replace(a,b)
open(f,'w',encoding='utf8',newline='').write(s)
f2=sys.argv[1]+'/src/soil.js';s=open(f2,encoding='utf8',newline='').read()
for a,b in(("vn(t*.45+70.)<.42)discard;","vn(t*.45+70.)<.42+.26*nest.z*(1.-smoothstep(27.,31.,length((t-nest.xy)*vec2(1.,1.2))+(fbm(t*.16+3.)-.5)*16.))*smoothstep(5.,8.5,length((t-nest.xy)*vec2(1.,1.2))))discard;"),
 ("void main(){\n" if "void main(){\n" in s else "void main(){\r\n","uniform vec3 nest;\nvoid main(){\n"),("gl.uniform2f(u.res,e.w,e.h);","gl.uniform2f(u.res,e.w,e.h);if(u.nest)gl.uniform3fv(u.nest,GL.nest||[0,0,0]);")):
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
open(f2,'w',encoding='utf8',newline='').write(s)
s=open(f,encoding='utf8',newline='').read()
a="GL.nest||[0,0,0]);GL.nest=null;";assert s.count(a)==1
s=s.replace(a,"GL.nest||[0,0,0]);")
a="list.length=0;pools.length=0}";assert s.count(a)==1;s=s.replace(a,"list.length=0;pools.length=0;GL.nest=null}")
open(f,'w',encoding='utf8',newline='').write(s)
