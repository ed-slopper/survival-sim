import subprocess,sys,os,numpy as np
from PIL import Image
O='/home/user/game-plan/one-plant-styles/ink/pieces/';os.makedirs(O,exist_ok=True)
names=sys.argv[1:] or subprocess.check_output(['node','pieces.js','list'],text=True).strip().split('\n')
for n in names:
    w,b='/tmp/pw%d.png'%os.getpid(),'/tmp/pb%d.png'%os.getpid()
    for m,f in(('w',w),('b',b)):subprocess.check_call(['node','pieces.js',n,m,f])
    A=np.asarray(Image.open(w).convert('RGB')).astype(float)/255;B=np.asarray(Image.open(b).convert('RGB')).astype(float)/255
    W,K=round(.95*255-.5)/255,round(.35*255-.5)/255
    t=np.clip((A-B)/(W-K),0,1);al=1-t.min(2,keepdims=True);al[al<.02]=0
    c=np.where(al>0,(A-(1-al)*W)/np.maximum(al,.02),0);c=np.clip(c,0,1)
    if n.startswith(('under','fern','near','dry')):
        # close pin holes between leaflets, colour taken from the nearest solid leaf
        from scipy import ndimage as nd
        a0=al[...,0];a1=np.maximum(a0,nd.grey_closing(a0,footprint=np.array([[0,1,0],[1,1,1],[0,1,0]])));m=(a1>a0+.03)
        ix=nd.distance_transform_edt(a0<.9,return_distances=False,return_indices=True);f=c[ix[0],ix[1]];k=np.where(m,(a1-a0)/np.maximum(a1,.02),0)[...,None]
        c=c*(1-k)+f*k;al=a1[...,None]
    l=(c*[.35,.5,.15]).sum(2,keepdims=True);c=(l+(c-l)*.86)*[1.1,1.07,1.0]
    im=Image.fromarray((np.clip(np.concatenate([c,al],2),0,1)*255).round().astype('uint8'),'RGBA');im.save(O+n+'.png',optimize=True)
