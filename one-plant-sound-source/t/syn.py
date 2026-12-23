# own instruments: felt piano, nylon guitar, kalimba, low strings, choir pad, wood; and a room
import numpy as np
from scipy.signal import lfilter,butter,fftconvolve,sosfilt
SR=44100;R=np.random.default_rng(7)
f0=lambda m:440*2**((m-69)/12)
def lp(x,f,o=2):return sosfilt(butter(o,min(f,20000),'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def piano(m,d,v=.7):
  f=f0(m);T=min(d+1.6,7);n=int(T*SR);t=np.arange(n)/SR;y=np.zeros(n);B=.00035*2**((m-60)/14);tau=3.2*2**(-(m-60)/18)
  for k in range(1,16):
    fk=f*k*np.sqrt(1+B*k*k)
    if fk>7000:break
    a=np.exp(-k*(.62-.22*v))*abs(np.sin(np.pi*k*.12))*3.2
    for det in(-.35,.4):y+=a*.5*np.sin(2*np.pi*(fk+det*.6)*t+R.uniform(0,6))*(.7*np.exp(-t/(tau*.22/(1+.25*k)))+.5*np.exp(-t/(tau/(1+.35*k))))
  th=bp(R.standard_normal(int(.09*SR)),90,700)*np.exp(-np.arange(int(.09*SR))/SR/.014)*.35;y[:len(th)]+=th*v
  e=np.minimum(1,t/.006)*np.where(t<d,1,np.exp(-(t-d)/.28));e[-400:]*=np.linspace(1,0,400);return y*e*v*.5
def pluck(m,d,v=.7,bright=.45,dec=.9965):
  f=f0(m);n=int(min(d+1.2,5)*SR);N=SR/f;I=int(N-.5);fr=N-.5-I;x=R.uniform(-1,1,I+1);x=lfilter([bright],[1,bright-1],x);x-=np.roll(x,int(.13*I))*.8
  e=np.zeros(n);e[:len(x)]=x;g=dec**(f/220) if f>60 else dec;b=.5
  # loop filter: averaging with fractional delay
  a=np.zeros(I+3);a[0]=1;c=np.array([(1-fr)*b,(1-fr)*b+fr*b,fr*b])*g;a[I:I+3]-=c
  y=lfilter([1],a,e);t=np.arange(n)/SR;y=y+.5*bp(y,90,240);y*=np.where(t<d,1,np.exp(-(t-d)/.12));y[-400:]*=np.linspace(1,0,400);return y/max(abs(y).max(),1e-6)*v*.5
def kalimba(m,d=1.2,v=.7):
  f=f0(m);n=int(d*SR);t=np.arange(n)/SR;y=np.sin(2*np.pi*f*t)*np.exp(-t/(.55*(440/f)**.35))+.16*np.sin(2*np.pi*f*2.0*t)*np.exp(-t/.2)+.22*np.sin(2*np.pi*f*5.42*t)*np.exp(-t/.035)+.06*np.sin(2*np.pi*f*9.1*t)*np.exp(-t/.02)
  k=int(.012*SR);y[:k]+=bp(R.standard_normal(k),500,3500)*np.linspace(1,0,k)**2*.25;y*=np.minimum(1,t/.002);y[-900:]*=np.linspace(1,0,900);return y*v*.6
def strings(m,d,v=.5,cut=1500):
  T=d+1.2;n=int(T*SR);t=np.arange(n)/SR;y=np.zeros(n)
  for i in range(5):
    f=f0(m)*(1+R.normal(0,.0022));vib=.0035*np.sin(2*np.pi*(4.6+R.uniform(0,.9))*t+R.uniform(0,6))*np.minimum(1,t/1.2);ph=2*np.pi*np.cumsum(f*(1+vib))/SR
    for k in range(1,min(18,int(6000/f))+1):y+=np.sin(k*ph+R.uniform(0,6))/k**1.15
  y=lp(y,cut)+.12*bp(y,1800,3000);a=.5;return y*np.minimum(1,t/a)**1.5*np.where(t<d,1,np.exp(-(t-d)/.35))*v*.07
def choir(m,d,v=.5):
  T=d+1.8;n=int(T*SR);t=np.arange(n)/SR;y=np.zeros(n)
  for i in range(6):
    f=f0(m)*(1+R.normal(0,.003));ph=2*np.pi*np.cumsum(f*(1+.004*np.sin(2*np.pi*R.uniform(4.5,5.7)*t+R.uniform(0,6))))/SR
    for k in range(1,int(3800/f)+1):y+=np.sin(k*ph+R.uniform(0,6))/k
  y=bp(y,300,560)*1.2+bp(y,750,1000)*.6+bp(y,2300,2900)*.12+lp(y,300)*.3;return y*np.minimum(1,t/1.1)**1.5*np.where(t<d,1,np.exp(-(t-d)/.6))*v*.09
def wood(m,d=.2,v=.6):
  n=int(.35*SR);t=np.arange(n)/SR;f=f0(m);y=np.sin(2*np.pi*f*t)*np.exp(-t/.045)+.5*np.sin(2*np.pi*f*2.71*t)*np.exp(-t/.02);y[:200]+=R.standard_normal(200)*np.linspace(.6,0,200);return y*v*.6
def frame(m,d=.6,v=.7):
  n=int(.9*SR);t=np.arange(n)/SR;f=f0(m);y=np.sin(2*np.pi*(f*t+f*.02*(1-np.exp(-t/.03))))*np.exp(-t/.22);k=int(.05*SR);y[:k]+=lp(R.standard_normal(k),900)*np.exp(-np.arange(k)/SR/.012)*.8;y[-900:]*=np.linspace(1,0,900);return y*v*.8
def shaker(m,d=.1,v=.3):
  n=int(.12*SR);t=np.arange(n)/SR;return bp(R.standard_normal(n),3500,9000)*np.minimum(1,t/.02)*np.exp(-t/.03)*v*.35
INS=dict(piano=piano,guitar=pluck,kalimba=kalimba,strings=strings,choir=choir,wood=wood,frame=frame,shaker=shaker)
def room(sec=2.2,bright=4500,pre=.018,seed=3):
  r=np.random.default_rng(seed);n=int(sec*SR);t=np.arange(n)/SR;out=[]
  for c in range(2):
    h=np.zeros(n)
    for lo,hi,k in((60,300,1.0),(300,1200,.9),(1200,bright,.6),(bright,min(bright*2,18000),.3)):h+=bp(r.standard_normal(n),lo,hi)*np.exp(-6.9*t/(sec*k))
    h*=np.minimum(1,t/.01);e=np.zeros(n+int(pre*SR));e[int(pre*SR):]=h
    for q in range(8):e[int(r.uniform(.006,.05)*SR)]+=r.uniform(-1,1)*6
    out.append(e)
  h=np.array(out);return h/np.sqrt((h**2).sum(1,keepdims=True))
def render(notes,sec,wet=.22,rm=None,hum=1):  # notes: (inst,start s,dur s,midi,vel,pan)
  y=np.zeros((2,int((sec+8)*SR)))
  for ins,s,d,m,v,p in notes:
    s=max(0,s+R.normal(0,.007)*hum);v=np.clip(v*(1+R.normal(0,.07)*hum),.05,1);a=INS[ins](m,d,v);i=int(s*SR);a=a[:max(0,y.shape[1]-i)];th=(p+1)*np.pi/4;y[0,i:i+len(a)]+=a*np.cos(th);y[1,i:i+len(a)]+=a*np.sin(th)
  h=room() if rm is None else rm;w=np.stack([fftconvolve(y[c],h[c])[:y.shape[1]] for c in(0,1)]);return y+w*wet
