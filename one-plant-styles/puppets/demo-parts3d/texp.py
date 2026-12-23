# solids and locks on one picture
import sys,json,numpy as np
from PIL import Image,ImageFilter
O='/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/out/'
def bleed(a):# colour carried out past the edge of a lock, so that no dark rim shows
    c=a[...,:3].astype(float);al=a[...,3].astype(float);known=al>170;k=known.astype(float);c=c*k[...,None]
    def box(x,r):
        for ax in(0,1):p=np.pad(x,[(r+1,r)if i==ax else(0,0)for i in range(x.ndim)],mode='edge');s=np.cumsum(p,ax);n=x.shape[ax];x=(np.take(s,range(2*r+1,2*r+1+n),ax)-np.take(s,range(0,n),ax))/(2*r+1)
        return x
    out=c.copy();done=known.copy()
    for r in(1,2,4,8,16,40):
        W=box(k,r);C=box(c,r);m=(~done)&(W>.004);out[m]=C[m]/W[m][:,None];done|=m
    o=a.copy();o[...,:3]=np.clip(out,0,255);return o
def calm(i,k):a=np.asarray(i).astype(float);l=a[...,:3].mean(-1,keepdims=True);a[...,:3]=l+(a[...,:3]-l)*k;return Image.fromarray(a.clip(0,255).astype(np.uint8))
def tint(i,m):# gw@5a3a26: the white wool dyed
    if'@'not in m:return i
    a=np.asarray(i).astype(float);c=np.array([int(m.split('@')[1][k:k+2],16)for k in(0,2,4)]);l=a[...,:3].mean(-1,keepdims=True);r=l[a[...,3]>170].mean();a[...,:3]=c*(l/r)**1.5;return Image.fromarray(a.clip(0,255).astype(np.uint8))
def make(n):
    z=np.load(O+n+'.npz');t=json.loads(str(z['meta']))['tex'];im=Image.new('RGBA',(t['w'],t['h']),(120,90,70,255));b=Image.fromarray(bleed(np.load(O+n+'_b.npy'))[...,:3]);im.paste(b,(0,0))
    for m,R in t['locks'].items():
        for i,(x,y,w,h)in enumerate(R):l=tint(calm(Image.open(O+'lock_%s_%d.png'%(m.split('@')[0],i)).convert('RGBA').resize((w,h),3),.88 if m[:3]=='moh'else 1.),m);im.paste(Image.fromarray(bleed(np.asarray(l))),(x,y))
    im.save(O+n+'_t.png');print(n,im.size)
for n in sys.argv[1:]:make(n)
