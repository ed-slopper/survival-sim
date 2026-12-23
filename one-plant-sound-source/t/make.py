import sys,os,time,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t')
import numpy as np,subprocess,tunes,an
W='/tmp/claude-0/s/948338513693/scratchpad/SOUND/new/';os.makedirs(W,exist_ok=True);SR=44100
for k in sys.argv[1:]:
  t=time.time();B,y,L=tunes.TUNES[k]();n=y.shape[1];f=int(3.5*SR);y[:,-f:]*=(.5+.5*np.cos(np.pi*np.arange(f)/f));y[:,:800]*=np.linspace(0,1,800)
  g=10**((L-an.lufs(y))/20);y=y*g;pk=abs(y).max()
  if pk>.86:y=np.where(abs(y)>.6,np.sign(y)*(.6+.26*np.tanh((abs(y)-.6)/.26)),y)
  subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','44100','-ac','2','-i','-','-c:a','pcm_s24le',W+k+'.wav'],input=y.astype(np.float32).T.tobytes(),check=True);json.dump(B.ev,open(W+k+'.json','w'),default=float)
  print(k,round(n/SR,1),'s peak before/after',round(pk,2),round(float(abs(y).max()),2),'lufs',round(an.lufs(y),1),'made in',round(time.time()-t),{b:round(float(20*np.log10(np.sqrt((x**2).mean())+1e-9)),1) for b,x in B.bus.items()},flush=True)
