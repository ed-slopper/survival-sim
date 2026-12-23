# clean talking sounds, all maths: a) round vowels, b) felt blips, c) small soft radio synth.
# One steady pitch per syllable. No vibrato, no detune, no noise bed, no smear. Files are single syllables;
# the sentence melody is made by the player (say() here, Sound.say in sound.js: keep them the same).
import numpy as np
SR=44100
BANK=(110,150,205,275,350)
VOW=dict(a=(760,1250,2500),o=(480,880,2400),u=(340,820,2250),e=(480,1650,2450),i=(330,1950,2600),A=(600,1350,2450))
VN=list('aouA')+['e','i']
def ed(t,d,at,rel):  # one smooth hump: cosine up, slow lean, cosine down
  up=.5-.5*np.cos(np.pi*np.clip(t/at,0,1));dn=.5+.5*np.cos(np.pi*np.clip((t-(d-rel))/rel,0,1));return up*dn*(1-.35*np.clip(t/d,0,1))
def vowel(v,f,d=.115,hold=0):
  T=d+hold;n=int(T*SR);t=np.arange(n)/SR;y=np.zeros(n);op=.5-.5*np.cos(np.pi*np.clip(t/.035,0,1));sc=1+.16*np.log2(f/150)
  for k in range(1,int(3300/f)+1):
    h=f*k;g=sum(a/(1+((h-F*sc)/b)**2) for F,b,a in zip(VOW[v],(110,150,230),(1,.5,.13)))+(.55 if k==1 else 0);g*=k**-.55/(1+(h/2100)**4)
    y+=g*np.sin(2*np.pi*h*t+k*k*.35)*(1 if h<500 else .35+.65*op)
  return y*ed(t,T,.018,.055)
def felt(i,f,d=.105,hold=0): # an octave up, or a phone speaker cannot play the deep people
  f=f*2
  T=d+hold;n=int(T*SR);t=np.arange(n)/SR;c=(3.0,3.9,2.0)[i];g=(.10,.07,.2)[i];dc=.05 if not hold else 9
  y=np.sin(2*np.pi*f*t)*np.exp(-t/dc)+g*np.sin(2*np.pi*f*c*t)*np.exp(-t/(.016 if not hold else 9));return y*ed(t,T,.006,.04)
def radio(i,f,d=.1,hold=0):
  T=d+hold;n=int(T*SR);t=np.arange(n)/SR;y=np.zeros(n);p=((650,1500),(900,1900),(480,1250))[i]
  for k in range(1,int(2900/f)+1):
    if i==2 and k%2==0:continue
    h=f*k;y+=np.sin(2*np.pi*h*t+k*.7)/k*(.35+1.1/(1+((h-p[0])/220)**2)+.7/(1+((h-p[1])/300)**2))/(1+(260/h)**2)/(1+(h/2300)**6)
  return y*ed(t,T,.010,.04)
KIND=dict(a=(vowel,VN),b=(felt,[0,1,2]),c=(radio,[0,1,2]))
def one(kind,i,f,hold=0):
  fn,vs=KIND[kind];y=fn(vs[i],f,hold=hold)
  from scipy.signal import butter,sosfilt
  w=np.sqrt((y**2).mean());return y/w*.12*min(1,(260/f)**.18)
class Rnd:
  def __init__(s,x):s.x=(x*2654435761+12345)&0xffffffff
  def __call__(s):
    s.x=(s.x+0x6D2B79F5)&0xffffffff;t=s.x;t=((t^t>>15)*(t|1))&0xffffffff;t^=(t+((t^t>>7)*(t|61)&0xffffffff))&0xffffffff;return ((t^t>>14)&0xffffffff)/2**32
def person(id,age,me,body):  # fixed voice: base Hz, brightness 0-1, speed, favourite vowels
  r=Rnd(id*7+3);m=dict(he=43.5,she=52.5).get(me,48.0)
  if age<13:m=62-age*.35
  elif age<18:m+=(18-age)*.9
  elif age>60:m-=1
  m+=(r()-.5)*5.5+dict(b0=.7,b2=-1.3,b3=-2,b4=1,b5=-1).get(f'b{body}',0);return dict(f=440*2**((m-69)/12)*1.0,br=r(),sp=(.88+r()*.3)*(1.08 if age<13 else .86 if age>60 else 1),v=int(r()*6),st=.8+r()*.7)
def plan(v,n,R,mood=0):  # list of (start s, semitones, syllable index, level)
  o=[];t=0;s=2.0*v['st'];left=2+int(R()*3);q=R()<.3
  for i in range(n):
    u=i/max(1,n-1);tgt=(2-4*u)*v['st'];s+=(tgt-s)*.45+(R()-.5)*3.2*v['st']
    if i==n-1:s=(3.2 if q else -3.4)*v['st']
    o.append((t,round(s*2)/2,int(R()*4)+v['v'],.8+.2*R() if i else 1));left-=1;g=.118+R()*.03
    if left<=0:g+=.075+R()*.05;left=2+int(R()*3)
    t+=g/v['sp']
  return o
def say(kind,v,n,R):
  P=plan(v,n,R);y=np.zeros(int((P[-1][0]+.4)*SR))
  for t,s,k,l in P:
    f=v['f']*2**(s/12);b=min(BANK,key=lambda B:abs(np.log(B/v['f'])));e=one(kind,k%len(KIND[kind][1]),b);r=f/b;x=np.arange(0,len(e)-1,r);z=np.interp(x,np.arange(len(e)),e)*l
    from scipy.signal import butter,sosfilt
    z=sosfilt(butter(1,1500+1900*v['br'],fs=SR,output='sos'),z);i=int(t*SR);y[i:i+len(z)]+=z
  return y
