# pick the best take of each piece, close the loop, balance, set loudness, encode
import sys;sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t')
import numpy as np,glob,os,json,subprocess,an,syn,mus,cmpm
from scipy.signal import resample_poly
SR=44100;OUT='/home/user/game-plan/one-plant/audio'
def loop(y,L,pre):
  a=int((pre-.07)*SR);n=int(L*SR);x=int(pre*.4*SR);o=y[:,a:a+n].copy();u=np.linspace(0,1,x);A=y[:,a+n-x:a+n];B=y[:,a-x:a]
  r=float(np.corrcoef(A.ravel(),B.ravel())[0,1]);r=max(0,r);k=1/np.sqrt((1-u)**2+u**2+2*r*u*(1-u));o[:,-x:]=(A*(1-u)+B*u)*k;return o,r
def circ(y,f): # filter/reverb that wraps round the loop
  n=y.shape[1];Y=np.fft.rfft(y,axis=1);return np.fft.irfft(Y*f(np.fft.rfftfreq(n,1/SR)),n=n,axis=1)
def eq(y,id):
  def g(f):
    d=np.zeros_like(f);lf=np.log2(np.maximum(f,1))
    d-=24*np.clip((np.log2(38)-lf),0,2)            # rumble
    d-=2.0*np.exp(-((lf-np.log2(230))/.7)**2)       # mud
    if id=='hunt':d-=7*(1/(1+(f/120.)**2))
    if id=='temple':d-=3*(1/(1+(f/110.)**2))
    d+=1.5*np.exp(-((lf-np.log2(5500))/1.0)**2)     # a little air
    d-=6*np.clip(lf-np.log2(13500),0,2);return 10**(d/20)
  return circ(y,g)
def verb(y,sec,wet,br):
  h=syn.room(sec,br,.03,9);n=y.shape[1];H=np.fft.rfft(h,n=n,axis=1);return y+wet*np.fft.irfft(np.fft.rfft(y,axis=1)*H,n=n,axis=1)
def worn(y):
  n=y.shape[1];t=np.arange(n)/n;R=np.random.default_rng(4)
  w=sum(a*np.sin(2*np.pi*(k*t+R.uniform())) for k,a in((31,.0011),(47,.0008),(190,.00011),(5,.004)))*SR*.35;i=(np.arange(n)+w)%n;j=i.astype(int);fr=i-j
  y=y[:,j]*(1-fr)+y[:,(j+1)%n]*fr;y=np.stack([y.mean(0)]*2);y=circ(y,lambda f:1/(1+(300/np.maximum(f,1))**4)**.5/(1+(f/3000)**4)**.5)
  dr=np.ones(n)
  for c in R.uniform(.05,.93,7):
    a=int(c*n);L=int(R.uniform(.05,.28)*SR);dr[a:a+L]=R.uniform(.05,.35)
  dr=np.convolve(dr,np.hanning(900)/np.hanning(900).sum(),'same');y=y*dr;return verb(y,2.8,.55,2200)
def limit(y,ceil=.80):
  p=abs(y).max(0);w=int(.004*SR);from_=np.minimum(1,ceil/np.maximum(p,1e-9))
  from scipy.ndimage import minimum_filter1d,uniform_filter1d
  g=uniform_filter1d(minimum_filter1d(from_,w*2+1,mode='wrap'),w*2+1,mode='wrap');return y*g,float(20*np.log10(g.min()))
def save(y,path,q):
  os.makedirs(os.path.dirname(path),exist_ok=True);y=np.atleast_2d(y);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(len(y)),'-i','-','-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact','-c:a','libvorbis','-q:a',str(q),path],input=y.astype(np.float32).T.tobytes(),check=True)
Q=['warm beautiful professional acoustic recording','cheap midi synthesizer music','distorted noisy low quality audio']
def judge(id):
  G=an.load(f'guide/{id}.wav');r=[]
  bpm,L,pre=mus.meta(id)
  for p in sorted(glob.glob(f'raw/{id}_*.wav')):
    y=an.load(p);c=an.clap([p],[mus.P[id]]+Q)[0];cc=cmpm.cc(y,G);o,sim=loop(y,L,pre);e=[float(20*np.log10(np.sqrt((o[:,int(i*o.shape[1]/8):int((i+1)*o.shape[1]/8)]**2).mean())+1e-9)) for i in range(8)]
    hf=an.spec(y)[0][4]
    s=c[0]+.6*c[1]-.5*max(0,c[2])-.5*max(0,c[3])+.35*min(cc,.92)-.02*max(0,max(e)-min(e)-9)-(.5 if min(e)<-45 else 0);r.append((float(s),p,dict(own=round(float(c[0]),2),warm=round(float(c[1]),2),midi=round(float(c[2]),2),noisy=round(float(c[3]),2),tune=round(cc,2),range=round(max(e)-min(e),1))))
  return sorted(r,reverse=True)
def make(id,p):
  bpm,L,pre=mus.meta(id);y,r=loop(an.load(p),L,pre);y=eq(y,id)
  if id=='mall':y=worn(y)
  if id=='temple':y=verb(y,3.6,.35,3000)
  if id in('night','frost'):y=verb(y,2.6,.14,5000)
  y*=10**((-20-an.lufs(y))/20);y,red=limit(y);y*=10**((-20-an.lufs(y))/20);save(y,f'{OUT}/music/{id}.ogg',4)
  z=an.load(f'{OUT}/music/{id}.ogg');m=z.mean(0);n=int(.02*SR);sm=np.concatenate([m[-n*20:],m[:n*20]]);d=abs(np.diff(sm));seam=float(d[n*20-60:n*20+60].max()/np.percentile(d,99.5));ref=np.sqrt((m[-n*10:]**2).mean());ref2=np.sqrt((m[:n*10]**2).mean())
  return dict(id=id,take=os.path.basename(p),sec=round(z.shape[1]/SR,2),lufs=round(float(an.lufs(z)),1),peak=round(float(abs(z).max()),2),limiter=round(red,1),seam=round(seam,2),step_dB=round(float(20*np.log10((ref2+1e-6)/(ref+1e-6))),1),key=an.key(z)[:2],bpm=(bpm,an.tempo(z)[0]),bands=an.spec(z)[0],hz=an.spec(z)[1],kb=os.path.getsize(f'{OUT}/music/{id}.ogg')//1024)
if __name__=='__main__':
  rep={}
  for id in sys.argv[1:] or mus.P:
    J=judge(id)
    for s,p,d in J:print(f'  {s:.2f}',os.path.basename(p),d)
    if J:rep[id]=make(id,J[0][1]);print(json.dumps(rep[id]),flush=True)
