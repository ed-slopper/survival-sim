# Small pixel-art workshop. Every piece is a height map plus materials, lit from the top left like the sprites in src/art.js.
# To redraw a look: python3 dug.py  (or notebook.py, picture.py). Needs numpy, scipy, pillow. The game itself only needs the PNGs.
import numpy as np, os
from PIL import Image, ImageFont, ImageDraw
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gauss, binary_dilation, binary_erosion, binary_fill_holes
HERE=os.path.dirname(os.path.abspath(__file__));UI=os.path.dirname(HERE)
BAY=np.array([0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]).reshape(4,4)/16+1/32-.5
hexs=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def ramp(*c):return np.array([hexs(x) for x in c])
def pn(w,h,s,seed):  # noise that tiles, -1..1
    a=gauss(np.random.default_rng(seed).random((h,w)),s,mode='wrap');a-=a.mean();return a/(np.abs(a).max()+1e-9)
class Pix:
    def __init__(s,w,h,seed=1):
        s.w,s.h=w,h;s.z=np.full((h,w),-99.);s.m=np.full((h,w),-1);s.t=np.zeros((h,w));s.f=np.zeros((h,w),bool);s.R=[];s.r=np.random.default_rng(seed);s.Y,s.X=np.mgrid[0:h,0:w];s.sh=None
    def ri(s,r):
        for i,q in enumerate(s.R):
            if q is r:return i
        s.R.append(r);return len(s.R)-1
    def box(s,x,y,w,h):return(s.X>=x)&(s.X<x+w)&(s.Y>=y)&(s.Y<y+h)
    def disc(s,cx,cy,r,ry=None):return((s.X+.5-cx)/r)**2+((s.Y+.5-cy)/(ry or r))**2<=1
    def rbox(s,x,y,w,h,k):  # cut corners, k steps
        a=s.box(x,y,w,h);X,Y=np.minimum(s.X-x,x+w-1-s.X),np.minimum(s.Y-y,y+h-1-s.Y);return a&(X+Y>=k)
    def solid(s,mask,r,z=0,bev=2,slope=1,noise=None,t=0,flat=False,over=False):
        d=edt(np.pad(mask,1))[1:-1,1:-1];hh=z+np.minimum(d-1,bev)*slope+(0 if noise is None else noise)
        a=mask&(np.ones_like(mask) if over else hh>=s.z);s.z[a]=hh[a] if hh.shape else hh;s.m[a]=s.ri(r);s.t[a]=(t[a] if isinstance(t,np.ndarray) else t);s.f[a]=flat;return s
    def dome(s,cx,cy,r,rp,z=0,t=0,k=1.):
        m=s.disc(cx,cy,r);d=np.sqrt(np.maximum(0,1-(((s.X+.5-cx)/r)**2+((s.Y+.5-cy)/r)**2)))*r*k+z;a=m;s.z[a]=d[a];s.m[a]=s.ri(rp);s.t[a]=t;s.f[a]=False;return s
    def ink(s,mask,r,i,z=None):  # flat paint on what is there
        a=mask;s.m[a]=s.ri(r);s.t[a]=(i[a] if isinstance(i,np.ndarray) else i);s.f[a]=True
        if z is not None:s.z[a]=z
        else:s.z[a]=np.maximum(s.z[a],0)
        return s
    def tone(s,mask,t):s.t=s.t+mask*t;return s
    def carve(s,mask,d):s.z[mask]-=d;return s
    def cut(s,mask):s.z[mask]=-99;s.m[mask]=-1;return s
    def img(s,mid=None,k=1.1,line=True,dith=.55,cast=.55,linek=1):
        z=np.where(s.m<0,np.nan,s.z);p=np.pad(z,1,mode='edge')
        def dif(a,b):
            v=a-b;return np.clip(np.nan_to_num(v),-2.2,2.2)
        gx=(dif(p[1:-1,2:],p[1:-1,1:-1])+dif(p[1:-1,1:-1],p[1:-1,:-2]))/2;gy=(dif(p[2:,1:-1],p[1:-1,1:-1])+dif(p[1:-1,1:-1],p[:-2,1:-1]))/2
        l=(gx*.5+gy*.75)*k
        pz=np.pad(np.where(s.m<0,-99,s.z),3,constant_values=-99)
        for dx,dy,q in((-1,-1,1),(0,-1,1),(-1,0,.7),(-2,-2,.6),(0,-2,.5)):
            v=pz[3+dy:3+dy+s.h,3+dx:3+dx+s.w]-s.z;l-=np.clip(v-.8,0,2)/2*q*cast*(s.m>=0)
        out=np.zeros((s.h,s.w,4),np.uint8);e=np.pad(s.m>=0,1)
        edge=(s.m>=0)&~(e[1:-1,2:]&e[1:-1,:-2]&e[2:,1:-1]&e[:-2,1:-1])
        b=np.tile(BAY,(s.h//4+1,s.w//4+1))[:s.h,:s.w]
        for i,r in enumerate(s.R):
            n=len(r);v=np.where(s.f,s.t,(n-1)*.52+l+s.t+b*dith)
            if line:v=np.where(edge&~s.f,np.minimum(v-1.5*linek,1.),v)
            ix=np.clip(np.rint(v),0,n-1).astype(int);a=s.m==i;out[a,:3]=r[ix[a]];out[a,3]=255
        if s.sh is not None:
            dx,dy,al,c=s.sh;m=np.zeros((s.h,s.w),bool);src=s.m>=0
            for q in range(1,dy+1):
                m[q:,min(dx,q):]|=src[:s.h-q,:s.w-min(dx,q)]
            m&=~binary_fill_holes(src);out[m]=[*hexs(c),al]
        return Image.fromarray(out)
class Theme:
    def __init__(s,n):s.n=n;s.all=[]
    def save(s,name,im):im.save(f'{UI}/{s.n}/{name}.png',optimize=True);s.all.append((name,im));return im
    def sheet(s,path,k=4,W=1500,bg=(74,120,60)):
        x=y=0;row=0;pos=[]
        for n,i in s.all:
            w,h=i.width*k+12,i.height*k+12
            if x+w>W:x=0;y+=row;row=0
            pos.append((x,y,i));x+=w;row=max(row,h)
        o=Image.new('RGB',(W,y+row),bg)
        for x,y,i in pos:
            i=i.convert('RGBA').resize((i.width*k,i.height*k),0);o.paste(i,(x+4,y+4),i)
        o.save(path)
def font(f,sz):return ImageFont.truetype(f'{UI}/fonts/{f}.woff2',sz)
def glyphs(text,f,sz,gap=0,thr=110,up=4):  # a word as a mask, drawn big then shrunk so edges stay clean
    F=font(f,sz*up);x0,y0,x1,y1=F.getbbox(text);im=Image.new('L',(x1-x0+up*2,y1-y0+up*2));ImageDraw.Draw(im).text((up-x0,up-y0),text,255,F)
    im=im.resize((im.width//up,im.height//up),Image.BOX);return np.array(im)>thr
def put(P,m,x,y):a=np.zeros((P.h,P.w),bool);a[y:y+m.shape[0],x:x+m.shape[1]]=m;return a
def two(text,f,a,b,dx=0,gap=-6,thr=110):  # two words, one over the other, with room for the sprout beside the first
    A,B=[glyphs(t,f,z,thr=thr) for t,z in zip(text.split(),(a,b))];w=max(A.shape[1]+dx,B.shape[1]);h=A.shape[0]+B.shape[0]+gap;m=np.zeros((h,w),bool);m[:A.shape[0],dx:dx+A.shape[1]]|=A;m[h-B.shape[0]:,:B.shape[1]]|=B
    return m,(dx+A.shape[1],A.shape[0])
def sprout(P,x,y,h,GR,z=20,s=1.,st=-.4):  # the one plant: a bent stem and two broad leaves
    def lf(ax,ay,a,l,W,t):
        dx,dy=np.cos(a),np.sin(a);u=(P.X+.5-ax)*dx+(P.Y+.5-ay)*dy;v=-(P.X+.5-ax)*dy+(P.Y+.5-ay)*dx;k=u/l;v=v-np.sin(np.pi*np.clip(k,0,1))*l*.12*np.sign(dx);m=(k>0)&(k<1)&(np.abs(v)<np.sin(np.pi*np.clip(k,0,1)**.8)*W)
        P.solid(m,GR,z,1.5,1,t=t-(np.abs(v)<.6)*1.2+np.where(v*np.sign(dx)<0,.7,-.4))
    for i in range(int(h)):
        q=i/h;P.solid(P.box(int(x+np.sin(q*2.6)*3*s),int(y-i),2,1),GR,z-1,0,1,t=st)
    ex=x+np.sin(2.6)*3*s;lf(ex+1,y-h+1,-.42,15*s,4.6*s,.5);lf(ex+1,y-h+1,-2.5,12*s,4*s,0);lf(x+3,y-h*.45,-.1,7*s,2.4*s,-.2)
