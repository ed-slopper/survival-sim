# the band: recorded instruments and warm analog-style synths, played by hand (late, early, soft, loud), in one room.
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
import samp
from samp import SR,nm
hz=lambda m:440*2**((m-69)/12)
def lp(x,f,o=2):return sosfilt(butter(o,min(f,20000),fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def rel(x,d,r): # let go after d seconds, over r seconds
  n=x.shape[-1];i=min(n,int(d*SR));k=min(n-i,int(r*SR));y=x[...,:i+k].copy();y[...,i:]*=(.5+.5*np.cos(np.pi*np.arange(k)/max(1,k)))**1.5;return y
class Band:
  def __init__(s,sec,seed=1):s.n=int(sec*SR);s.bus={};s.R=np.random.default_rng(seed);s.C={};s.ev=[]
  def put(s,bus,t,y,v=1,pan=0):
    B=s.bus.setdefault(bus,np.zeros((2,s.n),np.float32));i=int(max(0,t)*SR);y=np.atleast_2d(y);k=min(y.shape[1],s.n-i)
    if k<=0:return
    a=np.cos((pan+1)*np.pi/4)*1.414;b=np.sin((pan+1)*np.pi/4)*1.414;B[0,i:i+k]+=y[0,:k]*v*a;B[1,i:i+k]+=y[-1,:k]*v*b
  def memo(s,k,f):
    if k not in s.C:s.C[k]=f()
    return s.C[k]
  def nrm(s,ins,m,layer,dur,w=(.03,.5)):
    def f():
      x=samp.raw(ins,m,layer,dur);q=x[:,int(w[0]*SR):int(w[1]*SR)];return x/(np.sqrt((q**2).mean())+1e-9)*.1
    return s.memo((ins,m,round(layer,1),round(dur,1)),f)
  def log(s,part,t,d,m,v):s.ev.append((part,t,d,m,v))
  # --- keys
  def piano(s,t,m,d,v=.5,pan=None,bus='piano',ins='piano',felt=1): # felt between hammer and string: soft edge, dark when quiet, a little hammer and key noise
    x=s.nrm(ins,m,.05 if v<.75 else .4,min(9,d+1.2));x=rel(x,d,.45)*np.minimum(1,np.arange(min(x.shape[1],int((d+.45)*SR)+1))[:rel(x,d,.45).shape[1]]/(SR*(.007*felt+.0005)))
    x=lp(x,(1500+5200*v+hz(m)*1.8)*(1 if felt else 2.4),1);x=lp(x,6000+7000*v,1);s.put(bus,t,x,(v**1.35)*2.1,(m-62)/70 if pan is None else pan)
    k=s.nrm('key',min(91,max(49,m)),0,.3,(0,.3));s.put(bus,t+d+.02,lp(k,1800,1),.035+.03*v,(m-62)/70);s.log('piano',t,d,m,v)
  def rhodes(s,t,m,d,v=.5,pan=0,bus='ep'):
    x=rel(s.nrm('rhodes',m,max(0,min(.7,v-.25)),min(7,d+.5)),d,.22);x=lp(x,1500+4200*v+hz(m),1);x=np.tanh(x*3.2)/3.2;s.put(bus,t,x,v**1.2*1.5,pan);s.log('ep',t,d,m,v)
  # --- blown and bowed. long notes swell, neighbours overlap
  def blow(s,ins,t,m,d,v=.5,pan=0,a=.07,bus='lead',r=.16,soft=1,swell=.25):
    x=s.nrm(ins,m,.0,min(9,d+r+.1),(.25,1.2));x=rel(x,d,r);n=x.shape[1];u=np.arange(n)/SR;e=np.minimum(1,u/a);e=e*e*(3-2*e)*(1-swell+swell*np.sin(np.pi*np.clip(u/max(d,.3),0,1)*.75+.35))
    s.put(bus,t,lp(x*e,(3400+5200*v+hz(m))*soft,1),v*1.5,pan);s.log(bus,t,d,m,v)
  def strings(s,t,m,d,v=.4,pan=None,a=.55,bus='str'):
    i='vc' if m<57 else 'vla' if m<69 else 'vln';s.blow(i,t,m,min(d,8),v,(m-64)/40*.8 if pan is None else pan,a,bus,.7,.75,.5)
  def pluckbass(s,t,m,d,v=.6): # round: recorded string for the front, a soft sine for the body
    x=rel(s.nrm('bass',m,0,min(2.4,d+.3)),d,.12);s.put('bass',t,lp(x,900,1),v*1.0,0);u=np.arange(int((d+.12)*SR))/SR;f=hz(m);y=(np.sin(2*np.pi*f*u)+.28*np.sin(4*np.pi*f*u)+.1*np.sin(6*np.pi*f*u))*np.minimum(1,u/.012)*(.35+.65*np.exp(-u*1.5));s.put('bass',t,rel(y,d,.12),v*.115);s.log('bass',t,d,m,v)
  # --- synths
  def pad(s,t,m,d,v=.4,a=1.6,r=2.2,br=900,pan=0,bus='pad'): # three slow oscillators, filter opens and shuts with the swell. Drift under 4 cents, slower than a breath: warm, not wobbly
    n=int((d+r)*SR);u=np.arange(n)/SR;out=np.zeros((2,n));e=np.minimum(1,u/a);e=e*e*(3-2*e)*np.where(u<d,1,.5+.5*np.cos(np.pi*np.clip((u-d)/r,0,1)));op=.35+.65*np.sin(np.pi*np.clip(u/(d+r*.5),0,1))**.8
    for c,(cent,pl) in enumerate(((-4.5,.95),(0,.5),(4.5,.05))):
      p=np.cumsum(hz(m)*2**((cent+2.2*np.sin(2*np.pi*(.05+.017*c)*u+s.R.uniform(0,6)))/1200))/SR+s.R.uniform();lo=np.zeros(n);hi=np.zeros(n)
      for k in range(1,int(min(5000,br*5)/hz(m))+1):
        w=np.sin(2*np.pi*k*p)/k;h=hz(m)*k;lo+=w/(1+(h/(br*.55))**2);hi+=w/(1+(h/(br*1.7))**2.4)
      y=lo*(1-op)+hi*op;out[0]+=y*np.cos(pl*np.pi/2);out[1]+=y*np.sin(pl*np.pi/2)
    s.put(bus,t,out*e,v*.085,pan);s.log('pad',t,d,m,v)
  def lead(s,notes,v=.5,pan=0,br=1700,bus='lead',gl=.045): # one-voice synth lead: soft saw and square, slides a little between joined notes, breath at the front
    t0=notes[0][0];end=notes[-1][0]+notes[-1][1]+.5;n=int((end-t0)*SR);u=np.arange(n)/SR;f=np.full(n,float(notes[0][2]));e=np.zeros(n);b=np.zeros(n);g=0
    for i,(t,d,m,vv) in enumerate(notes):
      a=int((t-t0)*SR);f[a:]=m;z=min(n,a+int((d+.3)*SR));w=np.arange(z-a)/SR;q=vv*np.minimum(1,w/.045)*(.82+.18*np.exp(-w*2.5))*np.where(w<d,1,.5+.5*np.cos(np.pi*np.clip((w-d)/.3,0,1)));e[a:z]=np.maximum(e[a:z],q);b[a:z]=np.maximum(b[a:z],vv*np.exp(-w*5));s.log(bus,t,d,m,vv*v)
    k=int(gl*SR);f=np.convolve(np.pad(f,(k,0),'edge'),np.hanning(k)/np.hanning(k).sum(),'full')[k:k+n];p=np.cumsum(hz(f))/SR;p2=np.cumsum(hz(f)*2**(5/1200))/SR;y=np.zeros((2,n));F=hz(f)
    for h in range(1,13):
      c=br*(.75+1.1*b);g=1/h/(1+(F*h/c)**2.2);o=.9 if h%2 else .45;y[0]+=np.sin(2*np.pi*h*p)*g*o;y[1]+=np.sin(2*np.pi*h*p2+.6)*g*o
    m=y.mean(0);y=y*.45+m*.55;br_=lp(hp(s.R.standard_normal(n),900,1),3800,1)*b*.02;s.put(bus,t0,(y+br_)*e,v*.24,pan)
  # --- soft drums
  def kick(s,t,v=.6):u=np.arange(int(.35*SR))/SR;s.put('drum',t,lp(np.sin(2*np.pi*(47*u+1.5*(1-np.exp(-u/.03))))*np.exp(-u/.12)*np.minimum(1,u/.003)*np.minimum(1,(.35-u)/.05),600,1),v*.5);s.log('drum',t,.1,36,v)
  def snare(s,t,v=.4): # brushed, papery
    n=int(.3*SR);u=np.arange(n)/SR;x=lp(hp(s.R.standard_normal(n),500,1),3300,1)*(np.exp(-u/.07)*.8+.2*np.exp(-u/.16))*np.minimum(1,u/.006)*np.minimum(1,(.3-u)/.05);s.put('drum',t,x+.5*np.sin(2*np.pi*172*u)*np.exp(-u/.05)*np.minimum(1,u/.004),v*.17,.08);s.log('drum',t,.1,38,v)
  def shake(s,t,v=.3):
    x=samp.bank('shaker')[1][int(s.R.integers(4))];x=x/(abs(x).max()+1e-9);s.put('drum',t,lp(x,8000,1),v*.13,.3);s.log('drum',t,.05,70,v)
  # --- around it
  def hum(s,v=1,root=43): # the ship, far away, and the room
    n=s.n;u=np.arange(n)/SR;w=np.cumsum(s.R.standard_normal(n));w=lp(hp(w,60,2),380,2);w/=w.std();y=.0028*w*(.7+.3*np.sin(2*np.pi*u/37));y=y+.0035*np.sin(2*np.pi*hz(root)*u)*(.5-.5*np.cos(2*np.pi*u/23));z=lp(hp(s.R.standard_normal(n),900,1),3000,1);z/=z.std();y=y+z*.0011;s.put('air',0,y,v)
  def signal(s,t,v=1): # an old transmitter still sending, very faint: narrow noise with a slow gate, no beeps
    n=int(3.2*SR);u=np.arange(n)/SR;x=sosfilt(butter(2,[700,1500],'band',fs=SR,output='sos'),s.R.standard_normal(n));x/=x.std();g=np.convolve(np.repeat((s.R.random(40)>.45)*s.R.uniform(.4,1,40),int(.08*SR))[:n],np.hanning(900)/450,'same');g=np.pad(g,(0,n-len(g)));s.put('air',t,x*g*np.sin(np.pi*u/3.2)**2,.0045*v,-.5)
def room(x,T,seed=5,lo=180,hi=4200,pre=.025,dark=1):
  R=np.random.default_rng(seed);n=int(T*1.25*SR);u=np.arange(n)/SR;out=np.zeros_like(x)
  for c in(0,1):
    a=R.standard_normal(n);h=lp(a,hi,1)*.5*np.exp(-6.9*u/(T*.5))+lp(a,hi*.35,1)*np.exp(-6.9*u/T);h=hp(h,lo,1)*(1-np.exp(-u/.02));h/=np.sqrt((h**2).sum());p=int(pre*SR);y=fftconvolve(x[c],h)[:x.shape[1]-p];out[c,p:]=y
  return out
def delay(x,sec,fb=.35,k=4):
  o=np.zeros_like(x);y=x
  for i in range(1,k+1):
    y=lp(hp(y,250,1),2200,1)*fb;y=y[::-1];j=int(i*sec*SR)
    if j<x.shape[1]:o[:,j:]+=y[:,:-j]
  return o
def mix(b,lv,send,T=2.8,dly=None,dl=0.45,drive=.8):
  d=np.zeros((2,b.n));r=np.zeros((2,b.n))
  for k,x in b.bus.items():
    x=x*lv.get(k,1);d+=x;r+=x*send.get(k,.2)
    if dly and k in dly:e=delay(x*dly[k],dl);d+=e;r+=e*.4
  y=d+room(r,T);y=hp(y,34,2);F=np.fft.rfft(y,axis=1);f=np.log2(np.maximum(np.fft.rfftfreq(b.n,1/SR),1));F*=10**((-1.8*np.exp(-((f-np.log2(270))/.6)**2)+3.6/(1+np.exp(-(f-np.log2(1500))/.35))+1.2*np.exp(-((f-np.log2(900))/.8)**2)-3*np.clip(f-13.3,0,2))/20);y=np.fft.irfft(F,n=b.n,axis=1)
  y=y/np.percentile(abs(y),99.9)*drive*.75;return np.tanh(y)
