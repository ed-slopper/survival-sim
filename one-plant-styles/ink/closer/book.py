import sys,json,os,subprocess,numpy as np
from PIL import Image
O='/home/user/game-plan/one-plant-styles/ink/pieces/book/';os.makedirs(O,exist_ok=True)
names=sys.argv[1:]
if names==['b2']:names=[n for n in subprocess.check_output(['node','book.js','list'],text=True).strip().split('\n') if n.split()[0] in('grass','patch','icon','earth','reed','toadstools')]
subprocess.check_call(['node','book.js']+names)
for n in names:
    A,B=[np.asarray(Image.open('bk/%s.%s.png'%(n,m)).convert('RGB')).astype(float)/255 for m in 'wb'];W,K=round(.95*255-.5)/255,round(.35*255-.5)/255
    t=np.clip((A-B)/(W-K),0,1);al=1-t.min(2,keepdims=True);al[al<.03]=0
    c=np.clip(np.where(al>0,(A-(1-al)*W)/np.maximum(al,.02),0),0,1);l=(c*[.35,.5,.15]).sum(2,keepdims=True);c=(l+(c-l)*.86)*[1.1,1.07,1.0]
    im=Image.fromarray((np.clip(np.concatenate([c,al],2),0,1)*255).round().astype('uint8'),'RGBA')
    if n.startswith('patch'):
        g=A[:480,:480];o,z=96,384;r=(np.arange(o)+.5)/o;r=r*r*(3-2*r);q=g[:,:z].copy();q[:,:o]=g[:,:o]*r[None,:,None]+g[:,z:]*(1-r)[None,:,None];g=q[:z].copy();g[:o]=q[:o]*r[:,None,None]+q[z:]*(1-r)[:,None,None]
        l=(g*[.35,.5,.15]).sum(2,keepdims=True);g=(l+(g-l)*.86)*[1.1,1.07,1.0];im=Image.fromarray((np.clip(g,0,1)*255).astype('uint8'));im.save(O+n+'.webp',quality=72,method=6);print(n,im.size,os.path.getsize(O+n+'.webp')//1024,'KB');json.dump({'size':im.size,'pxPerTile':128,'flat':True,'repeats':True},open('bk/%s.meta'%n,'w'));continue
    b=im.getchannel('A').point(lambda v:255*(v>8)).getbbox();j=json.load(open('bk/%s.json'%n));im=im.crop(b);e=[n,im.size]
    if b[0]==0 or b[1]==0 or b[2]==A.shape[1] or b[3]==A.shape[0]:e.append('TOUCHES '+str(b)+str(A.shape))
    f=[j['foot'][0]-b[0],j['foot'][1]-b[1]];im.save(O+n+'.webp',quality=84,alpha_quality=85,method=6);print(*e,os.path.getsize(O+n+'.webp')//1024,'KB')
    json.dump({'size':im.size,'foot':f,'pxPerTile':j['ppt'],'flat':bool(j.get('flat'))},open('bk/%s.meta'%n,'w'))
m={}
for f in sorted(os.listdir('bk')):
    if f.endswith('.meta') and os.path.exists(O+f[:-5]+'.webp'):m[f[:-5]]=json.load(open('bk/'+f))
json.dump(m,open(O+'book.json','w'),indent=0)
