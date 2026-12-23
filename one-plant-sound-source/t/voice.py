# mumbled syllables: pulse source, moving formants, breath. No words.
import sys;sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t')
import numpy as np,os
from syn import SR,lp,hp,bp
from scipy.signal import lfilter
R=np.random.default_rng(5)
V=dict(a=(700,1180,2500),o=(480,850,2450),u=(340,780,2300),e=(480,1750,2500),i=(330,2050,2750),A=(620,1500,2450),m=(250,1000,2200))
SY=['ma','mo','he','bA','no','wa','lu','ha','de','mm','yo','nA']
def syl(s,f,tr,dur):
  n=int(dur*SR);t=np.arange(n)/SR;u=t/dur
  f0=f*(1+.05*np.sin(np.pi*u)-.05*u+R.uniform(-.02,.02))*(1+.007*np.cumsum(R.normal(0,1,n))/np.sqrt(np.arange(1,n+1))*1.0)
  f0*=1+.012*np.sin(2*np.pi*5.2*t+R.uniform(0,6));ph=np.cumsum(f0)/SR;p=ph%1
  g=np.where(p<.6,.5*(1-np.cos(np.pi*p/.42))*(p<.42)+np.cos(np.pi*(p-.42)/.36)*((p>=.42)&(p<.6)),0);g=np.diff(g,prepend=0)*SR/f/6;g=lp(g,2600,1)
  br=bp(R.standard_normal(n),500,3500)*(.05+.10*(s[0]=='h')*np.exp(-t/.05));x=g+br
  v0=V['m'] if s[0] in'mnbdl' or s=='mm' else V['u'] if s[0]=='w' else V['i'] if s[0]=='y' else V[s[1]];v1=V[s[1]];w=np.clip((t-.045)/.055,0,1);w=w*w*(3-2*w);out=np.zeros(n);H=256
  # overlap-add with changing formants
  win=np.hanning(H*2)
  for i in range(0,n-H*2,H):
    q=w[i+H];y=np.zeros(H*2);seg=x[max(0,i-1500):i+H*2]
    for j,(bw,gn) in enumerate(((75,1),(95,.62),(140,.22))):
      F=(v0[j]*(1-q)+v1[j]*q)*tr;r=np.exp(-np.pi*bw/SR);th=2*np.pi*F/SR;y+=lfilter([(1-r)*np.sqrt(1-2*r*np.cos(2*th)+r*r)],[1,-2*r*np.cos(th),r*r],seg)[-H*2:]*gn
    out[i:i+H*2]+=y*win
  env=np.minimum(1,t/.012)*np.minimum(1,(dur-t)/.07)**1.2*(.75+.25*np.sin(np.pi*u));nas=np.where(w<1,.55+.45*w,1) if s[0] in'mnbdl' else 1
  y=hp(lp(out,3200,2),90)*env*nas;return y/np.sqrt((y**2).mean()+1e-12)*.12
if __name__=='__main__':
  import wave
  os.makedirs('vo',exist_ok=True)
  for z,(f,tr) in dict(low=(108,.98),mid=(172,1.1),high=(238,1.2)).items():
    for i,s in enumerate(SY):
      y=syl(s,f,tr,R.uniform(.15,.24));y=np.clip(y,-1,1);w=wave.open(f'vo/talk_{z}_{i}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
