# movements: feet and hands are led to places, knees and elbows follow
from mathutils import Vector,Matrix,Euler,Quaternion
import numpy as np,math
class Rig:
    def __init__(s,bones):s.b=bones;s.i={b[0]:k for k,b in enumerate(bones)};s.at=[Vector(b[2])for b in bones];s.par=[b[1]for b in bones];s.reset()
    def reset(s):s.G={};s.off=Vector((0,0,0));s.L=[Quaternion()for _ in s.b]
    def e(s,n,x=0,y=0,z=0):s.L[s.i[n]]=Euler((x,y,z)).to_quaternion()
    def glob(s,k):
        q=s.L[k].copy();p=s.par[k]
        while p>=0:q=s.L[p]@q;p=s.par[p]
        return q
    def pos(s,k,pt=None):# where a point of bone k is now
        x=Vector(pt if pt is not None else s.at[k])
        while k>=0:x=s.L[k]@(x-s.at[k])+s.at[k];k=s.par[k]
        return x+s.off
    def ik(s,a,b,c,target,pole,end=None):
        """bones a (upper) b (lower) c (end, its pivot goes to target). end: turn of c in the land"""
        ia,ib,ic=s.i[a],s.i[b],s.i[c];A=s.pos(ia,s.at[ia]);A=s.pos(s.par[ia],s.at[ia]);T=Vector(target);l1=(s.at[ib]-s.at[ia]).length;l2=(s.at[ic]-s.at[ib]).length;d=T-A;D=max(abs(l1-l2)+.02,min(d.length,(l1+l2)*.995));d.normalize();x=(l1*l1-l2*l2+D*D)/(2*D);h=math.sqrt(max(0,l1*l1-x*x));p=Vector(pole);p=(p-d*p.dot(d)).normalized();K=A+d*x+p*h;E=A+d*D
        def look(r0,r1,p0,p1):# frame from direction and pole
            def F(d,p):d=d.normalized();p=(p-d*p.dot(d)).normalized();return Matrix((d,p,d.cross(p))).transposed()
            return(F(r1,p1)@F(r0,p0).transposed()).to_quaternion()
        rd=(s.at[ic]-s.at[ia]);rk=(s.at[ib]-s.at[ia]);rp=rk-rd*(rk.dot(rd)/rd.length_squared)
        if rp.length<1e-3:rp=Vector(pole)
        g1=look(s.at[ib]-s.at[ia],K-A,rp,p);g2=look(s.at[ic]-s.at[ib],E-K,rp,p);pg=s.glob(s.par[ia]);s.L[ia]=pg.inverted()@g1;s.L[ib]=g1.inverted()@g2
        s.L[ic]=(g2.inverted()@(end if end is not None else g2))
    def snap(s):return[(q.x,q.y,q.z,q.w)for q in s.L],tuple(s.off)
def record(rig,fn,n,length,loop=1,**k):
    Q=[];R=[]
    for i in range(n):rig.reset();fn(i/n if loop else i/(n-1));q,o=rig.snap();Q.append(q);R.append(o)
    Q=np.array(Q)
    for i in range(1,n):s=np.sign((Q[i]*Q[i-1]).sum(-1,keepdims=True));s[s==0]=1;Q[i]*=s
    return dict(Q=Q,R=np.array(R),len=length,loop=loop,keys=n,**k)
def sm(t):t=max(0,min(1,t));return t*t*(3-2*t)
def keyed(t,K):# K: (time, value) with soft steps between
    for i in range(len(K)-1):
        if t<=K[i+1][0]:a,b=K[i],K[i+1];u=sm((t-a[0])/max(1e-6,b[0]-a[0]));return a[1]+(b[1]-a[1])*u if not hasattr(a[1],'__len__')else Vector(a[1]).lerp(Vector(b[1]),u)
    return Vector(K[-1][1])if hasattr(K[-1][1],'__len__')else K[-1][1]
