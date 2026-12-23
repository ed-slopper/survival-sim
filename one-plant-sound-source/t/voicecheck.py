# how steady is a sound? pitch drift inside a syllable (cents) and loudness wobble at 4-30 Hz
import sys,glob,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,subprocess
from scipy.signal import hilbert,butter,sosfiltfilt
import voice2 as V
SR=44100
def track(y,lo=75,hi=480):
  n=int(.03*SR);h=int(.005*SR);r=[];pk=abs(y).max()
  for i in range(0,len(y)-2*n,h):
    s=y[i:i+2*n];
    if abs(s).max()<.25*pk:continue
    s=s*np.hanning(2*n);F=np.fft.rfft(s,1<<13);a=np.fft.irfft(abs(F)**2)[:2*n];w=np.fft.irfft(abs(np.fft.rfft(np.hanning(2*n),1<<13))**2)[:2*n];a=a/np.maximum(w,w[0]*.02);L,H=int(SR/hi),min(int(SR/lo),n);c=a[L:H];k=L+int(np.argmax(c>=.93*c.max()));
    while k+1<H and a[k+1]>a[k]:k+=1
    d=.5*(a[k-1]-a[k+1])/(a[k-1]-2*a[k]+a[k+1]+1e-12);
    if a[k]>.6*a[0]:r.append(SR/(k+d))
  return np.array(r)
def steady(y):
  f=track(y);c=1200*np.log2(f/np.median(f)) if len(f)>1 else np.array([0]);e=abs(hilbert(y));e=sosfiltfilt(butter(4,45,fs=SR,output='sos'),e);e/=e.max()
  # humps: how many times loudness turns round by more than 1 dB; a clean syllable has one hump
  d=20*np.log10(np.maximum(e,.05));k=0;ref=d[0];up=True;top=d[0]
  for v in d[::60]:
    if up:
      top=max(top,v)
      if v<top-1:up=False;k+=1;low=v
    else:
      low=min(low,v)
      if v>low+1:up=True;top=v
  return float(np.percentile(c,95)-np.percentile(c,5)),k
def load(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ar','44100','-ac','1','-'],capture_output=True).stdout,np.float32)
def flutter(y): # sustained sound: 4-30 Hz loudness movement, percent
  e=abs(hilbert(y))[4000:-4000];e=sosfiltfilt(butter(4,45,fs=SR,output='sos'),e);x=np.arange(len(e));e=e/np.polyval(np.polyfit(x,e,2),x);b=sosfiltfilt(butter(2,[4,30],'band',fs=SR,output='sos'),e-e.mean())[2000:-2000];return 100*b.std()
if __name__=='__main__':
  for k,(fn,vs) in V.KIND.items():
    r=[steady(V.one(k,i,f)) for i in range(len(vs)) for f in V.BANK];h=[flutter(V.one(k,i,f,hold=1.2)) for i in range(len(vs)) for f in V.BANK]
    print('new',k,'pitch spread cents max %.1f'%max(a for a,b in r),'humps max',max(b for a,b in r),'held loudness wobble 4-30Hz max %.2f%%'%max(h))
  for n in('talk_low','talk_mid','talk_high','laugh','baby','cry','kiss','eat','hurt'):
    r=[steady(load(p)) for p in sorted(glob.glob(f'/home/user/game-plan/one-plant/audio/fx/{n}_*.ogg'))]
    if r:print('old',n,'pitch spread cents median %.0f'%np.median([a for a,b in r]),'humps median',np.median([b for a,b in r]),'max',max(b for a,b in r))
