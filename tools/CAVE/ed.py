import sys
class F:
    def __init__(s,f): s.f=f; s.t=open(f).read()
    def r(s,a,b):
        c=s.t.count(a)
        if c!=1: print('!!',s.f,c,a[:90]); return
        s.t=s.t.replace(a,b)
    def w(s): open(s.f,'w').write(s.t)
