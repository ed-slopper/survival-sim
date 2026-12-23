import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, shift
src,dst=sys.argv[1:3]; mode=sys.argv[3] if len(sys.argv)>3 else ''
rs=np.random.RandomState(9)
im=Image.open(src).convert('RGB').resize((1920,1080),Image.LANCZOS)
a=np.asarray(im).astype(np.float32)/255
H,W,_=a.shape
soft=np.stack([gf(a[...,k],.8) for k in range(3)],-1); a=a*.5+soft*.5
a[...,0]=shift(a[...,0],(.35,.55),order=1,mode='nearest'); a[...,2]=shift(a[...,2],(-.3,-.5),order=1,mode='nearest')
l=a.mean(2); hi=np.clip((l-.62)/.38,0,1)[...,None]*a
gl=np.stack([gf(hi[...,k],s) for k,s in enumerate((34,28,20))],-1); a=1-(1-a)*(1-gl*np.array([.42,.33,.2]))
l=(a*[.35,.5,.15]).sum(2,keepdims=True)
sat=.86 if mode!='cave' else .92
a=l+(a-l)*sat
sh=np.clip(1-l*2.1,0,1);a=a+sh*np.array([.035,.012,.022])
a=a*np.array([1.02,.985,.93])*1.13
a=.5+(a-.5)*.97; a=np.clip(a,0,1); a=a*(1-.045)+.035*np.array([1.1,.9,.85])
lf=gf(rs.normal(size=(H//30,W//30)),4);lf/=lf.std();lf=np.asarray(Image.fromarray(lf.astype(np.float32)).resize((W,H),Image.BICUBIC))
a*=1+lf[...,None]*np.array([.010,.002,-.012])
y,x=np.mgrid[0:H,0:W];u=(x/W-.5)*2;v=(y/H-.5)*2;d=np.clip((np.abs(u)**2.8+np.abs(v)**2.8)*.55,0,1)[...,None]
a*=1-d*np.array([.26,.31,.34])
g=gf(rs.normal(size=(H,W)),.65);g/=g.std();g2=np.stack([gf(rs.normal(size=(H,W)),.7) for _ in range(3)],-1);g2/=g2.std()
l=a.mean(2,keepdims=True);a+=(g[...,None]*.0105+g2*.005)*(.45+2.2*l*(1-l))
for _ in range(16):
    cx,cy=rs.randint(20,W-20),rs.randint(20,H-20);r=rs.uniform(.7,1.7);w=np.exp(-((x[cy-8:cy+8,cx-8:cx+8]-cx)**2+(y[cy-8:cy+8,cx-8:cx+8]-cy)**2)/(r*r));c=rs.choice([.85,.12],p=[.65,.35]);a[cy-8:cy+8,cx-8:cx+8]+=(c-a[cy-8:cy+8,cx-8:cx+8])*w[...,None]*.5
Image.fromarray((np.clip(a,0,1)*255+rs.uniform(0,1,a.shape)).clip(0,255).astype('uint8')).save(dst,quality=90,subsampling=0)
