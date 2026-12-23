s=open('light.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r("float mg=min(gi.r,min(gi.g,gi.b));gi=gi-mg*.8;L+=gi*.85*(isSp>.5?.7:1.);","gi=max(gi-lum9(gi)*.88,vec3(0.));float hv=lum9(am+su*(1.-sh)*lit9+L);L+=gi*.8/(1.+hv*1.1)*(isSp>.5?.6:1.);")
r("(th*low*(.45+.8*vq)+rm*(.25+low*.6)*(.4+.6*vq))","(th*low*(.32+.62*vq)+rm*(.1+low*.45)*(.3+.6*vq))")
r("v('moon')?1+.55*nt","v('moon')?1+.3*nt")
r("c+=am*vec3(.5,.75,1.)*.16*dp*","c+=mix(vec3(lum9(am)),am,.5)*vec3(.7,.85,1.)*.14*dp*")
r("*lit,.5*(1.-dp)*(1.-dp*.4));","*lit,.5*(1.-dp)*(1.-dp*.4));if(lB.z>0.)c=mix(c,vec3(lum9(c))*vec3(.8,1.,1.3),.4*lB.z);")
open('light.js','w').write(s)
