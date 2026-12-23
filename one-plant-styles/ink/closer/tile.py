import subprocess,numpy as np
from PIL import Image
O='/home/user/game-plan/one-plant-styles/ink/pieces/'
for k,n in(('grass','ground grass, repeats'),('clay','ground clay, repeats')):
    subprocess.check_call(['node','tile.js',k]);a=np.asarray(Image.open('tile.png').convert('RGB').resize((1280,1280),1)).astype(float)
    o=256;s=1024;r=(np.arange(o)+.5)/o;r=r*r*(3-2*r)
    # fold the overhang back over the start so opposite edges meet
    b=a[:,:s].copy();b[:,:o]=a[:,:o]*r[None,:,None]+a[:,s:s+o]*(1-r)[None,:,None]
    c=b[:s].copy();c[:o]=b[:o]*r[:,None,None]+b[s:s+o]*(1-r)[:,None,None]
    c=c/255;l=(c*[.35,.5,.15]).sum(2,keepdims=True);c=(l+(c-l)*.86)*[1.1,1.07,1.0]
    Image.fromarray((np.clip(c,0,1)*255).round().astype('uint8')).save(O+n+'.png',optimize=True)
