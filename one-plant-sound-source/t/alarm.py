# how much does a tune behave like a phone alarm? same measures for every file
import sys;sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t')
import numpy as np,an
from scipy.signal import stft
SR=44100
def m(p):
  y=an.load(p);x=y.mean(0);r={}
  F=np.abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/SR);T=F.sum();r['>2k%']=100*F[f>2000].sum()/T;b=(f>240)&(f<4000);r['C5+ share%']=100*F[(f>515)&(f<4200)].sum()/F[(f>60)&(f<4200)].sum()
  ff,t,Z=stft(x,SR,nperseg=2048,noverlap=2048-512);A=np.abs(Z);h=512/SR
  M=[];e=np.geomspace(60,5000,61)
  for a,c in zip(e[:-1],e[1:]):
    k=(ff>=a)&(ff<c)
    M.append(A[k].mean(0) if k.any() else A[int(np.argmin(abs(ff-a)))])
  M=np.array(M);L=20*np.log10(M/M.max()+1e-4);Q=(M/M.max())**.75;Q=np.maximum(0,Q[:,3:]-Q[:,:-3]);o=Q.mean(0);o/=np.percentile(o,99)
  pk=[i for i in range(4,len(o)-4) if o[i]==o[i-4:i+5].max() and o[i]>.2 and o[i]>2.2*np.median(o[max(0,i-60):i+60])];d=np.diff(pk)*h;d=d[d>.05]
  r['notes/s']=len(pk)/(len(x)/SR);r['gap spread']=float(d.std()/d.mean());s=np.sort(d);r['same-gap%']=100*max(((s>=v*.95)&(s<=v*1.05)).mean() for v in s)
  st=o[[i for i in pk]];r['hit spread dB']=float(np.std(20*np.log10([abs(x[int((i+3)*h*SR):int((i+3)*h*SR)+4000]).max()+1e-5 for i in pk])))
  n=int(.4*SR);q=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n//2)]);D=20*np.log10(q+1e-6);r['loud range dB']=float(np.percentile(D,95)-np.percentile(D,10));r['near-silent%']=100*float((D<np.percentile(D,95)-22).mean())
  # repeated cell: same notes at the same moments one lag later, how many times in a row
  C=np.array([np.convolve(v,np.hanning(12),'same')[::4] for v in Q]);C=C-C.mean(1,keepdims=True);H=h*4;best=(1,0)
  for lag in range(int(1/H),int(6/H)):
    a=C[:,:-lag];c=C[:,lag:];k=np.ones(max(lag,int(1.5/H)));nu=np.convolve((a*c).sum(0),k,'valid');de=np.sqrt(np.convolve((a*a).sum(0),k,'valid')*np.convolve((c*c).sum(0),k,'valid'))+1e-9;z=nu/de>.62;run=mx=0
    for v in z:run=run+1 if v else 0;mx=max(mx,run)
    if mx:best=max(best,((mx+len(k))/lag+1,lag*H))
  r['cell repeats']=best[0];r['cell s']=best[1];return r
if __name__=='__main__':
  ps=sys.argv[1:];R=[(p.split('/')[-2]+'/'+p.split('/')[-1],m(p)) for p in ps];print('%-24s'%''+' '.join('%13s'%k for k in R[0][1]))
  for n,r in R:print('%-24s'%n+' '.join('%13.2f'%v for v in r.values()))
