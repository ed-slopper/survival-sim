import sys
p=sys.argv[1]+'/src/figures.js';s=open(p,encoding='utf8',newline='').read()
def e(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
if "act==='rest'" not in s:
    e("else if(act==='cup')o={...o,cup:n};else fr=n;","else if(act==='cup')o={...o,cup:n};else if(act==='rest'){act='sit';fr=null;o={...o,seat:[7,3.4,.6][n],ground:n+1}}else fr=n;")
# down on the earth: from the front and back the legs are crossed, from the side the knees are up
e("knee=V(GX+sd*(hs+1.1),hip[1]+(back?1:2.4))}}","knee=V(GX+sd*(hs+1.1),hip[1]+(back?1:2.4));if(p.cross){const c=p.cross*ks;knee=V(GX+sd*(hs+4.6*c),GY-2.8-seat*.5);ft=V(GX-sd*(back?-1.5:2.4)*c,GY+(back?-1:i?.2:-.6))}}}")
e("jobs.push([side?'L':'L',s=>PROP[k](f,s.armL.H)]);if(!side)p.hL=[-2.6,-p.seat-6]}}","jobs.push([side?'L':'L',s=>PROP[k](f,s.armL.H)]);if(!side)p.hL=[-2.6,-p.seat-6]}\n  if(o.ground>1){const q=b.leg/21;if(side){p.fL=[5.4*q,0];p.fR=[6.6*q,0];p.lean=-.9;p.aL=[8.4,7];p.aR=[9.2,6.8]}else{p.cross=1;if(!back){p.hL=[-7*q-.6,-p.seat-4];p.hR=[7*q+.6,-p.seat-4]}else{p.aL=[-3,8.6];p.aR=[3,8.6]}}}}")
open(p,'w',encoding='utf8',newline='').write(s)
