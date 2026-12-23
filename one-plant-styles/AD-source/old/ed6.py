from edlib import ed
ed('AD.people.js',[
("squeezed to 8 x 8,","squeezed to 8 x 9,"),
("qy=y=>y<0?1.6+y*.8:y<3?1.6+y*.467:y<=6?y:y>=7?y-1:6;","qy=y=>y<0?1.2+y*.85:y<3?1.2+y*.6:y;"),
("Y=s.head[1]-9,t=s.t","Y=s.head[1]-10,t=s.t"),("Y:Y+1.6}","Y:Y+1.2}"),("Y=s.head[1]-9,nk","Y=s.head[1]-10,nk"),("+back,Y+7]","+back,Y+8]"),
("f.paint(f.soft(pt(jaw)),sk,{t:3.5,c:.55,cast:1});","f.paint(f.soft(pt(jaw)),sk,{t:3.3,c:.4,cast:1});px('7,8,2 6,9,2 7,7,2.6 5,9,2.4');"),
("px('5,5,5 6,5,3.6 5,6,2'","px('5,5,4.6 5,6,5 6,6,2 '"),("' 6,6,2 4,6,4'","'4,6,4'"),
("const m=q=>","const m=q=>q;const m0=q=>"),
("px(m('4,8,1 5,8,1 6,8,1.4'))","px(m('4,8,1 6,8,1'))"),("if(e.smile)px(m('3,7,2.2 7,7,2'))","if(e.smile)px('3,7,2.4 7,7,1.6')"),
("'4,8,2.6 5,8,2.6 6,8,2.2'","'4,8,2.4 6,8,2.2'"),
])
ed('AD.cast.js',[("hR:[8.4,-20],tS:.04","hR:[8,-19.4],tS:.04")])
s=open('AD.people.js').read()
import re
i=s.index("const m=q=>q;");j=s.index("if(e.lip)",i);s=s[:i]+s[j:];s=s.replace("px(m('4,8,2.4 6,8,2.2')","px('4,8,2.4 6,8,2.2'").replace("px(m('4,8,1 6,8,1'))","px('4,8,1 6,8,1')").replace("const my=0;","")
open('AD.people.js','w').write(s)
