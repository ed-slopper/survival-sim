# The name: dark embroidered letters on a worn slab of canvas, and one tough plant. Five ways, the best goes to mix/title.png.
# Run: python3 logo.py [n]   (n = which one to install)
from fx import *
import sys
from PIL import Image,ImageDraw
from scipy.ndimage import label,shift
CAN=ramp('#3d2a28','#7a563c','#b28a58','#cdb088','#e3d2ac','#f2e3bf')
LF=ramp('#16210f','#27401a','#3d6123','#5b8430','#83a742','#b4c866')
DR=ramp('#2a160f','#52301a','#7d5226','#a97a35','#cba458')       # a leaf that has had enough
RT=ramp('#24140f','#472b1d','#6d4730','#956a45','#bd9365')       # roots and stem
SO=ramp('#1c1210','#33211b','#4c3328','#684937','#866349')
def curve(P,x0,y0,ang,L,bend,n=26):
    """points along a leaf or root: starts at ang (degrees, 90 is up), turns by bend as it goes"""
    o=[(x0,y0)];a=np.radians(ang);s=L/n
    for i in range(n):a+=np.radians(bend)/n;o.append((o[-1][0]+np.cos(a)*s,o[-1][1]-np.sin(a)*s))
    return o
def blade(p,x0,y0,ang,L,W,bend=0,z=20,t=0,R=LF,fold=0,nick=0):
    """one long pointed leaf with a keel down the middle: light on the upper side, dark on the lower"""
    pts=curve(p,x0,y0,ang,L,bend,40);X,Yy=p.X+.5,p.Y+.5;D=np.full(X.shape,99.);S=np.zeros(X.shape);Q=np.zeros(X.shape)
    for i in range(40):
        (ax,ay),(bx,by)=pts[i],pts[i+1];dx,dy=bx-ax,by-ay;q=np.clip(((X-ax)*dx+(Yy-ay)*dy)/(dx*dx+dy*dy),0,1);d=np.hypot(X-ax-q*dx,Yy-ay-q*dy)
        c=np.sign((X-ax)*dy-(Yy-ay)*dx);m=d<D;D[m]=d[m];S[m]=c[m]*(1 if dx>=0 else -1);Q[m]=(i+q[m])/40
    wd=W*np.minimum(1,(Q*3.2+.42))*np.clip(1-Q,0,1)**.62;m=(D<wd)&(Q<.995)
    if nick:m&=~((np.abs(Q-nick)<.035)&(S>0)&(D>wd*.35))
    tone=np.where(D<.55,-.9,np.where(S<0,.75,-.55))+t-.5*(Q<.12)
    p.solid(m,R,z,1.2,.5,t=tone);return pts[-1]
def cord(p,pts,r0,r1,R,z,t=0):
    n=len(pts)-1
    for i,(x,y) in enumerate(pts):
        r=r0+(r1-r0)*i/n
        if r<.75:p.solid(p.box(int(x),int(y),1,1),R,z,0,1,t=t)
        else:p.solid(p.disc(x,y,r),R,z,1,.7,t=t)
def lerp(P,n=8):
    o=[]
    for (a,b),(c,d) in zip(P,P[1:]):o+=[(a+(c-a)*i/n,b+(d-b)*i/n) for i in range(n)]
    return o+[P[-1]]
def lettering():
    """the embroidered letters the owner likes, lifted as they are out of the first name plate (letters.png)"""
    im=np.array(Image.open(HERE+'/letters.png').convert('RGBA')).astype(int);r,b,al=im[...,0],im[...,2],im[...,3];m=(al==255)&(r-b<38)
    out=~binary_erosion(al==255,np.ones((3,3)),border_value=0);l,k=label(m,np.ones((3,3)));o=np.zeros(m.shape,bool)
    for i in range(1,k+1):
        q=l==i
        if not(q&out).any() and q.sum()>25:o|=q
    im[~o]=0;return[im[:47,:64],im[42:,18:]]
ONE,PLANT=lettering()
def box(im):
    y,x=np.nonzero(im[...,3]);return im[y.min():y.max()+1,x.min():x.max()+1]
ONE,PLANT=box(ONE),box(PLANT)
_l,_k=label(PLANT[...,3]>0,np.ones((3,3)));_t=_l==_l[:,-6:].max()          # the last letter can stand apart
T_X=int(np.nonzero(_t)[1].min());T_Y=int(np.nonzero(_t)[0].min());LAST=box(np.where(_t[...,None],PLANT,0));PLAN=np.where(_t[...,None],0,PLANT)
def poly(p,pts):
    im=Image.new('L',(p.w*4,p.h*4));ImageDraw.Draw(im).polygon([(x*4+2,y*4+2) for x,y in pts],255);return np.array(im.resize((p.w,p.h),Image.BOX))>127
def worn(p,m,seed,k=1.):
    """a cut piece of old canvas: straight cuts, nicks and pulled corners"""
    d=edt(np.pad(m,1))[1:-1,1:-1]-edt(~m);n=pn(p.w,p.h,3,seed)*1.3*k+pn(p.w,p.h,.7,seed+1)*1.0*k
    m=(d+n)>.6;l,c=label(m)
    return binary_fill_holes(l==(1+np.argmax([np.sum(l==i+1) for i in range(c)])))
def cloth(p,m,seed=5,z=0):
    n=pn(p.w,p.h,4,seed);n2=pn(p.w,p.h,.9,seed+2);d=edt(np.pad(m,1))[1:-1,1:-1]
    p.solid(m,CAN,z,1,.6,None,1.75+(n>.35)*-.5-((p.X+p.Y)%4==0)*.75-(n2>.72)*.9-(d<3.2)*.9-((d<5.5)&((p.X+p.Y)%2==0))*.6,over=True)
def threads(p,m,seed,n=9,z=0):
    """loose threads along the cut edge"""
    r=np.random.default_rng(seed);e=m&~binary_erosion(m);ys,xs=np.nonzero(e)
    for i in r.choice(len(xs),n,replace=False):
        x,y=xs[i],ys[i];gx=int(m[y,min(x+2,p.w-1)])-int(m[y,x-2]);gy=int(m[min(y+2,p.h-1),x])-int(m[y-2,x])
        for q in range(1,int(r.integers(2,5))):
            a,b=int(round(x-np.sign(gx)*q)),int(round(y-np.sign(gy)*q+ (q>2)))
            if 0<=a<p.w and 0<=b<p.h and p.m[b,a]<0:p.ink(p.box(a,b,1,1),CAN,1.4+q%2,z)
class Pic:
    """what lies behind, the canvas, the letters on it, what lies in front"""
    def __init__(s,W,H):s.p=Pix(W,H,1);s.let=[]
    def word(s,im,x,y):s.let.append((im,x,y))
    def done(s,front=None):
        A=np.array(s.p.img(line=True,linek=.9,dith=.35))
        for im,x,y in s.let:
            h,w=im.shape[:2];m=im[...,3]>0;A[y:y+h,x:x+w][m]=im[m]
        if front:
            q=Pix(s.p.w,s.p.h,2);front(q);B=np.array(q.img(line=True,linek=.9,dith=.35));m=B[...,3]>0
            sh=np.zeros_like(m);sh[2:,1:]=m[:-2,:-1];sh&=~m&(A[...,3]==255);A[sh,:3]=(A[sh,:3]*.62).astype(np.uint8);A[m]=B[m]
        S=A[...,3]>0;o=np.zeros_like(A);
        for d in(3,2,1):q=np.zeros_like(S);q[d:]=S[:-d];o[q]=[22,12,20,140]
        o[S]=A[S];return Image.fromarray(o)
def weed(p,stem,leaves,z=16,r=(2.5,1.5)):
    """a kinked stem, a leaf at each knuckle. leaves: (where on the stem 0..1, angle, length, width, bend, tone, dry from here on)"""
    S=lerp(stem,10);cord(p,S,*r,RT,z)
    for i in range(1,len(stem)-1):p.solid(p.disc(*stem[i],r[0]*.95),RT,z+.4,1,.8,t=.4)
    for i,(k,an,l,w,b,t,dry) in enumerate(leaves):
        x,y=S[int(k*(len(S)-1))];blade(p,x,y,an,l,w,b,z+3+i*2,t)
        if dry:
            q=curve(p,x,y,an,l,b,40)[int(40*dry)];blade(p,*q,an+b*dry,l*(1-dry)+1,w*.75,b*(1-dry),z+3.5+i*2,0,DR)
def roots(p,x,y,L,z=14):
    for an,l,b,r in L:
        q=curve(p,x,y,an,l,b,26);cord(p,q,r,.5,RT,z,.4)
        cord(p,curve(p,*q[14],an+b*.5+(38 if b<0 else -38),l*.32,-b*.5,10),.6,.4,RT,z,.2)
def strips(c,o,pl,seed=4,k=1.):  # two torn strips, one lying over the other
    p=c.p;ox,oy=o;x,y=pl
    a=worn(p,poly(p,[(ox-8,oy-4),(ox+20,oy-8),(ox+62,oy-1),(ox+66,oy+20),(ox+60,oy+42),(ox-6,oy+45),(ox-10,oy+20)]),seed,k)
    b=worn(p,poly(p,[(x-9,y+5),(x+30,y+1),(x+62,y+3),(x+76,y-7),(x+92,y-7),(x+98,y+3),(x+111,y+8),(x+109,y+52),(x+60,y+50),(x-4,y+53),(x-8,y+30)]),seed+9,k)
    cloth(p,a,seed);threads(p,a,seed+2,7);p.m[b]=-1;p.z[b]=-99;p.z[binary_dilation(b,iterations=1)&~b&(p.m>=0)]-=2;cloth(p,b,seed+5,4);threads(p,b,seed+3,10,4)
    c.word(ONE,ox,oy);c.word(PLANT,x,y);return a,b
def one():    # 1 up from behind the strips, past the last letter
    c=Pic(170,134);p=c.p
    weed(p,[(112,86),(114,72),(108,60),(115,48),(111,34),(114,24)],[(.45,18,42,4.0,-46,0,0),(.55,152,36,4.2,34,-.3,.72),(.75,52,40,4.0,-58,.2,0),(.93,122,27,3.7,22,-.1,0),(.98,74,24,3.2,-20,.4,.7)],6)
    strips(c,(12,28),(22,72));return c.done()
def two():    # 2 pulled up by the roots and laid across the canvas
    c=Pic(166,124);strips(c,(12,16),(24,60),7)
    def f(p):
        x,y=99,50;roots(p,x,y,[(248,20,26,1.5),(286,21,-40,1.5),(216,17,-34,1.1),(318,15,30,1.1),(268,25,16,1.2)])
        p.solid(worn(p,poly(p,[(x-6,y-1),(x+1,y-4),(x+7,y),(x+4,y+4),(x-4,y+4)]),7,.6),SO,15,2,.8,pn(p.w,p.h,.8,2))
        weed(p,[(x,y),(x-3,y-8),(x+5,y-16),(x+3,y-25)],[(.3,8,34,3.9,-40,0,.74),(.5,160,30,4,40,-.2,0),(.75,38,38,4.1,-44,.2,0),(.95,112,27,3.9,26,-.2,.7),(1,72,21,3.3,-24,.45,0)],18)
    return c.done(f)
def three():  # 3 one solid slab, split; the plant has come up through the split and pushed the last letter aside
    c=Pic(166,130);p=c.p;x,y=100,62
    m=worn(p,poly(p,[(4,27),(40,22),(71,26),(77,52),(100,58),(112,55),(134,57),(146,69),(144,121),(70,118),(16,122),(13,74),(5,68)]),11,1.15);cloth(p,m,11);threads(p,m,13,12)
    # the split: a jagged break, wide at the top, gone to a hair at the foot, with a chip or two out of its edge
    P=[(x+1,y-7),(x-4,y+1),(x+5,y+9),(x+1,y+17),(x+8,y+25),(x+4,y+34),(x+12,y+43),(x+9,y+52),(x+13,y+62)];g=np.zeros(m.shape,bool);n=len(P)-1
    for i,(a,b) in enumerate(lerp(P,10)):
        w=4.2*max(0,1-i/(n*10))**.9+.35;g|=p.box(int(round(a-w)),int(b),max(1,int(round(2*w))),1)
    for t in([(x-4,y+1),(x-10,y+4),(x-17,y+2)],[(x+4,y+34),(x-1,y+38)],[(x+5,y+9),(x+10,y+8),(x+13,y+11)]):
        for a,b in lerp(t,12):g|=p.box(int(a),int(b),1,1)
    g&=m;lip=shift(g.astype(int),(0,1),order=0).astype(bool)&~g&m;dk=shift(g.astype(int),(0,-1),order=0).astype(bool)&~g&m
    p.ink(lip,CAN,4.6,1);p.ink(dk,CAN,1.4,1);p.ink(g,ramp('#120a10','#1d1118','#2b1a1e'),((p.X+p.Y)%5==0)*1.,1);p.ink(g&shift(g.astype(int),(0,-2),order=0).astype(bool),ramp('#120a10','#120a10'),0,1)
    c.word(ONE,12,30);c.word(PLAN,22,66);c.word(LAST,22+T_X+11,66+T_Y+3)
    def f(q):
        cord(q,curve(q,x+1,y+4,268,17,22,20),1.3,.5,RT,13,.2);cord(q,curve(q,x,y+3,205,14,40,20),1.,.5,RT,13,.2);cord(q,curve(q,x+1,y+3,325,15,-46,20),1.,.5,RT,13,.2)
        weed(q,[(x,y+5),(x-2,y-2),(x+4,y-10),(x-1,y-19),(x+2,y-27)],[(.35,12,40,4.1,-42,0,0),(.52,158,33,4.2,38,-.2,.75),(.74,48,37,4,-50,.2,.8),(.92,118,30,4,24,-.2,0),(1,80,20,3.3,-18,.45,0)],18)
    return c.done(f)
def four():   # 4 beside the first word, clod and roots hanging over the second
    c=Pic(160,134);strips(c,(44,20),(26,68),21)
    def f(p):
        x,y=25,60;roots(p,x,y+2,[(262,27,-22,1.6),(292,24,40,1.4),(236,18,-24,1.2),(322,20,-40,1.1)])
        p.solid(worn(p,poly(p,[(x-11,y-1),(x+3,y-4),(x+12,y),(x+9,y+5),(x+2,y+4),(x-7,y+7)]),3,.8),SO,15,2.4,.8,pn(p.w,p.h,.8,2))
        weed(p,[(x,y),(x+3,y-9),(x-3,y-18),(x+1,y-29)],[(.3,20,33,4,-50,0,.75),(.45,156,25,4.1,46,-.2,0),(.7,60,34,4.1,-38,.2,0),(.9,128,25,3.7,24,-.1,.7),(1,88,22,3.4,-14,.4,0)],18)
    return c.done(f)
def five():   # 5 a low weed in the gap, long leaves lying where they fell
    c=Pic(170,122);strips(c,(12,14),(28,60),31)
    def f(p):
        x,y=112,52;p.solid(worn(p,poly(p,[(x-14,y+3),(x-6,y-3),(x+7,y-2),(x+16,y+3),(x+10,y+8),(x-8,y+7)]),5,.8),SO,12,2.4,.8,pn(p.w,p.h,.8,2));roots(p,x,y+4,[(300,16,30,1.1),(238,18,-26,1.2),(268,14,14,1)],13)
        weed(p,[(x,y+1),(x+4,y-7),(x-1,y-14)],[(.1,4,36,3.9,-34,.1,.78),(.2,170,32,4,30,-.1,0),(.5,34,44,4.2,-64,0,0),(.7,138,31,4.1,34,-.2,.8),(.85,66,36,4,-46,.2,0),(1,102,27,3.6,12,-.1,0),(1,40,16,3,-10,.5,0)],17)
    return c.done(f)
ALL=[one,two,three,four,five]
def trim(im):
    b=im.getbbox();return im.crop(b)
if __name__=='__main__':
    out=UI+'/mix/title options/';os.makedirs(out,exist_ok=True);L=[trim(f()) for f in ALL]
    for i,im in enumerate(L):im.save(f'{out}{i+1}.png',optimize=True)
    if len(sys.argv)>1:L[int(sys.argv[1])-1].save(UI+'/mix/title.png',optimize=True);print(L[int(sys.argv[1])-1].size)
