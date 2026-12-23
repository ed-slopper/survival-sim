import sys;sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t')
import an,glob,os,numpy as np,wave
from scipy.signal import resample
from cut import segs,finish
SR=44100;R={}
def f0(y):
  x=an.lfilter([1],[1],y);n=int(.05*SR);r=[]
  for i in range(0,len(x)-2*n,n):
    s=x[i:i+2*n]*np.hanning(2*n)
    if s.std()<.15*abs(x).max()*.5:continue
    a=np.correlate(s,s,'full')[2*n-1:];lo,hi=int(SR/480),int(SR/70);k=lo+int(np.argmax(a[lo:hi]));
    if a[k]>.55*a[0]:
      # avoid picking a multiple of the period
      for q in(3,2):
        if a[max(lo,k//q)]>.86*a[k] and k//q>lo:k=k//q;break
      r.append(SR/k)
  return (np.median(r),len(r)) if len(r)>3 else (0,0)
for f in glob.glob('fxo/talk_*'):os.remove(f)
for z,t in(('low',118),('mid',200),('high',290)):
  C=[]
  for p in sorted(glob.glob(f'fx/talk_{z}.*.wav')):
    for s,y,snr in segs(an.load(p),'phrase',1.15):
      if snr>.09:continue
      f,k=f0(y)
      if not f or not .66<t/f<1.55:continue
      y=resample(y,int(len(y)*f/t));C.append((abs(np.log(t/f))+snr,y,p,f))
  C.sort(key=lambda c:c[0]);per={};n=0
  for sc,y,p,f in C:
    if per.get(p,0)>=3 or n>=9:continue
    per[p]=per.get(p,0)+1;y=finish(y,'talk_'+z);w=wave.open(f'fxo/talk_{z}_{n}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype(np.int16).tobytes());w.close();n+=1
  print(z,len(C),n,[round(float(c[3])) for c in C][:9])
