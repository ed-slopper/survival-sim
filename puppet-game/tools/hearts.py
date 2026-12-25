import numpy as np
from PIL import Image
S=384;y,x=np.mgrid[0:S,0:S];X=(x-S/2)/(S*.40);Y=(S*.47-y)/(S*.40);rng=np.random.default_rng(4)
def noise(k):
    a=Image.fromarray((rng.random((k,k))*255).astype(np.uint8)).resize((S,S),Image.BICUBIC);return np.asarray(a)/255.-.5
def make(flat):
    X2=X*1.0;Y2=Y*1.02+.02
    f=(X2**2+Y2**2-.62)**3-X2**2*Y2**3*1.15          # heart
    d=np.clip(-f/ (np.hypot(*np.gradient(f))+1e-6)/(S*.40),0,1) # rough distance inside
    e=np.clip(d/.34,0,1);h=np.sqrt(1-(1-e)**2)*(.10 if flat else .42)
    fl=noise(90)*.012+noise(30)*.015+noise(8)*.03*(1.8 if flat else 1);h=h+fl
    # seam round the edge
    st=np.exp(-((d-.075)/.014)**2);h-=st*.03
    gy,gx=np.gradient(h*S*.40);n=np.dstack([-gx,gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    L=np.array([-.5,.62,.6]);L/=np.linalg.norm(L);l=.46+.72*np.clip(n@L,0,1)
    c=np.array([.46,.36,.33] if flat else [.74,.13,.11])[None,None]*(1+noise(120)[...,None]*.5+noise(12)[...,None]*.18)
    ang=np.arctan2(Y2,X2);dash=(np.exp(-((d-.075)/.016)**2)*(np.sin(ang*34)>0))[...,None]
    c=c*(1-dash)+np.array([.93,.83,.66])*dash
    im=np.clip(c*l[...,None],0,1);a=(f<0).astype(float)
    return Image.fromarray((np.dstack([im,a])*255).astype(np.uint8)).resize((96,96),Image.LANCZOS)
o=Image.open('/home/user/game-plan/puppet-game/ic.webp').convert('RGBA').crop((0,0,12*96,96));s=Image.new('RGBA',(14*96,96));s.paste(o,(0,0));s.paste(make(0),(12*96,0));s.paste(make(1),(13*96,0))
s.save('/home/user/game-plan/puppet-game/ic.webp',quality=82,method=6)
v=Image.new('RGB',s.size,(120,150,120));v.paste(s,(0,0),s);v.save('/tmp/claude-0/s/948338513693/scratchpad/ROLL/sh/ich.jpg')
