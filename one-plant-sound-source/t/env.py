import sys,glob,os;sys.path.insert(0,'t');import an,numpy as np
SR=44100
for p in sorted(glob.glob('/home/user/game-plan/one-plant/audio/music/*.ogg')):
  a=an.load(p);w=SR//2;r=[20*np.log10(a[:,i:i+w].std()+1e-6) for i in range(0,a.shape[1]-w,w)];m=np.median(r);r=np.round(np.array(r)-m).astype(int);print(os.path.basename(p),'end',r[-12:].tolist(),'| start',r[:8].tolist(),'min',r.min())
