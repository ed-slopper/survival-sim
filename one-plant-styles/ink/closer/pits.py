# dug ground, seen from above at the slant of the land: 16 joining shapes x 3 depths
import numpy as np,os
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
O='/home/user/game-plan/one-plant-styles/ink/pieces/book/';S=3;T=96*S;M=16*S;C=T+2*M;rng=np.random.default_rng(3)
def noise(n,s):a=gf(rng.standard_normal((n,n)),s,mode='wrap');return a/a.std()
N=[noise(T,s*S) for s in(1,3.2,9)];yy,xx=np.mgrid[0:C,0:C]-M+0.;tl=lambda a:a[(np.arange(C)-M)%T][:,(np.arange(C)-M)%T]
g1,g2,g3=[tl(a) for a in N]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def edge(r):
    t=np.clip(np.arange(C)-M,0,T)/T;w=np.sin(np.pi*t)**.5;p=r.random(4)*6.3
    return S*w*(2.2*np.sin(t*7+p[0])+1.5*np.sin(t*15+p[1])+.8*np.sin(t*33+p[2]))
col=[(0,[.33,.24,.15]),(.17,[.62,.45,.27]),(.36,[.72,.47,.31]),(.62,[.60,.50,.42]),(.8,[.58,.36,.25])]
floor=[[.50,.35,.22],[.33,.225,.15],[.15,.105,.085]];HH=[.2,.42,.62];HS=[.05,.095,.14]
rows=[]
for d in range(3):
    row=[]
    for m in range(16):
        r=np.random.default_rng(m*7+d);big=1e4;ins=4*S
        nN,eN,sN,wN=[not m>>k&1 for k in range(4)]
        dn=(yy-ins-edge(r)[None]) if nN else np.full_like(yy,big);de=(T-ins-edge(r)[:,None]-xx) if eN else np.full_like(yy,big)
        ds=(T-ins-edge(r)[None]-yy) if sN else np.full_like(yy,big);dw=(xx-ins-edge(r)[:,None]) if wN else np.full_like(yy,big)
        R=20*S;di=np.minimum(np.minimum(dn,ds),np.minimum(de,dw))
        for a,b in((dn,de),(dn,dw),(ds,de),(ds,dw)):
            q=(a<R)&(b<R);di=np.where(q,np.minimum(di,R-np.hypot(np.maximum(R-a,0),np.maximum(R-b,0))),di)
        H,Q=HH[d]*T,HS[d]*T
        fn,fw,fe=dn/H,dw/Q,de/Q;fr=np.minimum(fn,np.minimum(fw,fe));fr=np.where(fr<big/T,fr,9)
        # keep the wall inside rounded corners
        fr=np.clip(np.minimum(fr,np.where(di<8*S,np.maximum(di,0)/(H if 0 else Q*1.6)+0,fr) if False else fr),0,9)
        s=fr+g2*.018+g3*.012;c=np.zeros((C,C,3));lim=[1.,1.,1.][d]
        for v,k in col:
            v2=v*(1.25 if d==0 else 1);c=np.where((s>=v2)[...,None]|(v==0),np.array(k),c)
        side=np.where(fn<=np.minimum(fw,fe),.88,np.where(fw<fe,.62,1.1));shade=side*(1-.55*np.clip(fr,0,1)*(.5+.25*d))
        c=c*shade[...,None]*(1+.05*g1+.06*g3)[...,None]
        ink=np.zeros((C,C))
        for v,_ in col[1:]:
            v2=v*(1.25 if d==0 else 1);w=np.abs(s-v2)*np.where(fn<=np.minimum(fw,fe),H,Q);ink=np.maximum(ink,ss(1.6*S*.8,.4*S,w)*(.55+.3*(g3>-.3))*(fr<1))
        fl=np.array(floor[d])*(1+.07*g2+.05*g1)[...,None]*(1-.35*np.exp(-np.clip(dn-H,0,big)/(14*S)))[...,None]
        c=np.where((fr<1)[...,None],c,fl);w=np.abs(fr-1)*np.where(fn<=np.minimum(fw,fe),H,Q);ink=np.maximum(ink,ss(2*S,.5*S,w)*.7)
        # clods on the floor, stones in the wall
        for _ in range(16):
            px,py,pr=r.uniform(8,88)*S,r.uniform(8,88)*S,r.uniform(1.2,3.6)*S;dd=np.hypot((xx-px),(yy-py)*1.4)+g2*.6*S;ok=di>pr+3*S;f=(dd<pr)&ok;k=np.array([.62,.48,.34])*(1.0 if fr[int(py)+M,int(px)+M]<1 else [.85,.55,.28][d])
            c=np.where(f[...,None],k*(1.1-.3*(xx-px+yy-py>0))[...,None],c);ink=np.where(ok,np.maximum(ink,ss(1.1*S,.3*S,np.abs(dd-pr))*.7),ink)
        # overhang shadow just under the rim, light lip on the near side
        c*=(1-.35*ss(5*S,0,np.where(nN,dn,big)))[...,None]
        c=np.where(((ds<3.2*S)&(di>0))[...,None],np.array([.78,.6,.4]),c)
        ink=np.maximum(ink,ss(1.7*S,.5*S,np.abs(di+g1*.25*S))*(.7+.25*(g3>-.5)))
        inside=di>0
        # thrown up soil round the rim, melting into the land
        o=-di;rim=ss((11+4*0)*S,1*S,o+g2*2.2*S+g3*1.5*S)*(~inside);rc=np.array([.60,.43,.28])*(1+.12*g2+.08*g1)[...,None]
        c=np.where(inside[...,None],c,rc);a=np.where(inside,1.,rim*.92)
        for _ in range(26):
            px,py,pr=r.uniform(-10,106)*S,r.uniform(-10,106)*S,r.uniform(.8,2.4)*S;ix,iy=int(px)+M,int(py)+M
            if not(0<=ix<C and 0<=iy<C) or not -13*S<di[iy,ix]<-3*S:continue
            dd=np.hypot(xx-px,(yy-py)*1.3)+g2*.4*S;f=dd<pr;c=np.where(f[...,None],np.array([.68,.5,.33])*(1.1-.35*(yy>py))[...,None],c);a=np.where(f,1,a);e=ss(1.0*S,.3*S,np.abs(dd-pr))*.8;ink=np.maximum(ink,e);a=np.maximum(a,e)
        a=np.maximum(a,ink*(o<2*S));k=np.array([.2,.125,.08]);c=c*(1-ink[...,None])+k*ink[...,None]
        # exact cut where the neighbour is dug too
        if not nN:a=a*(yy>=0)
        if not eN:a=a*(xx<T)
        if not sN:a=a*(yy<T)
        if not wN:a=a*(xx>=0)
        pm=np.concatenate([np.clip(c,0,1)*a[...,None],a[...,None]],2).reshape(C//S,S,C//S,S,4).mean((1,3));al=pm[...,3:];row.append(np.concatenate([pm[...,:3]/np.maximum(al,1e-3),al],2))
    rows.append(np.concatenate(row,1))
# little pieces that finish a corner where the land juts into the dug place
cr=np.zeros((C//S,16*(C//S),4))
for d in range(3):
    for q in range(4):
        r=np.random.default_rng(90+d*4+q);cx=(0,T,T,0)[q];cy=(0,0,T,T)[q];sx=(1,-1,-1,1)[q];sy=(1,1,-1,-1)[q]
        # soil on the jutting corner: the undug quarter lies toward (+sx,-sy) of the corner for the upper pair
        dd=np.hypot(xx-(cx+sx*1.5*S),yy-(cy+(1 if q<2 else -1)*1*S))+g2*1.2*S+g3*1.0*S;a=ss(9*S,4*S,dd)*.96;c=np.array([.60,.43,.28])*(1+.12*g2+.08*g1)[...,None];ink=ss(1.3*S,.3*S,np.abs(dd-7*S))*.55
        if q<2:
            H=HH[d]*T+4*S;ln=np.abs(xx-cx-sx*1.5*S-g3*.8*S-S*1.2*np.sin(yy/T*19));w=ss(1.9*S,.7*S,ln)*(yy>0)*ss(H+4*S,H-2*S,yy);sh=ss(9*S,0,(xx-cx)*sx)*((xx-cx)*sx>0)*(yy>0)*(yy<H)*.4;new=np.maximum(w,sh);c=np.where((new>a*.6)[...,None],np.array([.2,.125,.08]),c);a=np.maximum(a,new)
        c=c*(1-ink[...,None])+np.array([.2,.125,.08])*ink[...,None]
        pm=np.concatenate([np.clip(c,0,1)*a[...,None],a[...,None]],2).reshape(C//S,S,C//S,S,4).mean((1,3));al=pm[...,3:];k=d*4+q;cr[:,k*(C//S):(k+1)*(C//S)]=np.concatenate([pm[...,:3]/np.maximum(al,1e-3),al],2)
rows.append(cr)
im=Image.fromarray((np.clip(np.concatenate(rows,0),0,1)*255).round().astype('uint8'),'RGBA');im.save(O+'dug ground.webp',quality=70,alpha_quality=90,method=6);im.save('dug.png');print(im.size,os.path.getsize(O+'dug ground.webp')//1024,'KB')
