import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from band import *
def mel(s):
  o=[];t=0
  for w in s.replace('|',' ').split():
    p,d=w.split(':');d=float(d)
    if p!='r':o.append((t,d,nm(p)))
    t+=d
  return o
def ph(s):return[nm(x) for x in s.split()]
class Hand: # turns written beats into played seconds: the bar leans, phrases swell and fall, no two notes alike
  def __init__(h,b,bpm,seed=3,sw=0,loose=.014,off=0):
    h.b=b;h.q=60/bpm;h.R=np.random.default_rng(seed);h.sw=sw;h.lo=loose;h.off=off;h.lean=[0];x=0
    for i in range(400):x=x*.8+h.R.normal(0,.007);h.lean.append(x)
  def t(h,beat,lo=1):
    f=beat%1
    if h.sw and .4<f<.6:beat+=h.sw
    return h.off+beat*h.q+h.lean[int(beat)]*lo+float(np.clip(h.R.normal(0,h.lo),-.034,.034))*lo
  def line(h,M,at,play,v,arc=4,late=.012,leg=1.02,oct=0): # arc = beats per phrase
    for i,(t,d,m) in enumerate(M):
      u=(t%(arc*4))/(arc*4);nx=M[i+1][0]-t if i+1<len(M) else d;vv=v*(.78+.34*np.sin(np.pi*min(1,u*1.05+.12)))*(1.06 if t%4 in(0,2) else .93)*(1+h.R.normal(0,.05))*(1+(m-67)*.008);play(h.t(at+t)+late,m+oct,min(d,nx)*h.q*leg,vv)
  def syn(h,M,at,v,pan=0,br=1700,oct=0,leg=.97):
    g=[]
    for i,(t,d,m) in enumerate(M):
      x=(h.t(at+t)+.012,d*h.q*leg,m+oct,.8+.28*np.sin(np.pi*min(1,(t%16)/16+.1))+h.R.normal(0,.04))
      if g and at+t-(g[-1][4])>.3:h.b.lead([k[:4] for k in g],v,pan,br);g=[]
      g.append(x+(at+t+d,))
    if g:h.b.lead([k[:4] for k in g],v,pan,br)
def chords(h,cs,at,play,v,shapes,roll=.018,pan=.2): # shapes: a few different rhythms, chosen so that neighbours differ
  k=-1
  for i,c in enumerate(cs):
    if not c:continue
    k=(k+1+int(h.R.integers(len(shapes)-1)))%len(shapes)
    for t,d,a in shapes[k]:
      base=h.t(at+i*4+t)
      for j,m in enumerate(ph(c)):
        if a<.8 and j==0 and h.R.random()<.5:continue
        play(base+j*roll*h.R.uniform(.5,1.5),m,d*h.q,v*a*h.R.uniform(.88,1.1),pan=(j-1.5)*pan)
def pads(h,cs,at,v,br=900,a=1.4,r=2,span=4):
  i=0
  while i<len(cs):
    n=1
    while i+n<len(cs) and cs[i+n]==cs[i]:n+=1
    if cs[i]:
      for j,m in enumerate(ph(cs[i])):h.b.pad(h.t(at+i*span)-.12+h.R.uniform(0,.2),m,n*span*h.q,v*h.R.uniform(.85,1.1),a,r,br,(j-1.5)*.15)
    i+=n
def bassline(h,s,at,v):
  for t,d,m in mel(s):h.b.pluckbass(h.t(at+t,.7)+.004,m,d*h.q*.96,v*(1 if t%4==0 else .82)*h.R.uniform(.92,1.06))
def soft_drums(h,b0,b1,v=1,k=((0,1),(2.5,.7)),s=(1,3),sh=True,alt=((0,1),(1.5,.5),(2.5,.75))):
  for b in range(b0,b1):
    last=(b-b0)%8==7
    for t,a in(alt if b%2 else k):h.b.kick(h.t(b*4+t,.6),.62*v*a)
    for t in s:h.b.snare(h.t(b*4+t,.6)+.012,.42*v*h.R.uniform(.85,1.1))
    if last:h.b.snare(h.t(b*4+3.75,.6),.2*v)
    if sh:
      for i in range(8):
        if h.R.random()<(.93 if i%2 else .8):h.b.shake(h.t(b*4+i*.5,.6),(.42 if i%2 else .22)*v*h.R.uniform(.7,1.2))

# ---------------------------------------------------------------- title. G major, 100 beats a minute. Up a fourth, climb, fall home: the game's own tune, new clothes
def title():
  B=Band(136,11);h=Hand(B,100,5,loose=.013,off=.4)
  TA=mel('r:.5 D4:.5 G4:.5 A4:.5 B4:2 | A4:1 G4:.5 E4:.5 D4:2 | r:.5 E4:.5 G4:1 D4:2 | A4:3 r:1 | r:.5 D4:.5 G4:.5 A4:.5 B4:1 D5:1 | C5:1 B4:.5 A4:.5 G4:2 | A4:1 B4:.5 A4:.5 E4:1 F#4:1 | G4:2.5 r:1.5')
  TB=mel('r:.5 D4:.5 G4:.5 A4:.5 B4:2 | A4:1 G4:.5 E4:.5 D4:2 | r:.5 E4:.5 G4:1 D4:1.5 E4:.5 | A4:2.5 r:.5 A4:1 | B4:1.5 A4:.5 B4:1 D5:1 | E5:1.5 D5:.5 B4:2 | C5:1 B4:.5 A4:1 G4:.5 F#4:1 | G4:3 r:1')
  M1=mel('E4:2 B4:1.5 A4:.5 | G4:2.5 r:1.5 | C4:1 E4:1 G4:1 A4:1 | F#4:3 r:1 | E4:2 B4:1.5 D5:.5 | C5:2 G4:2 | A4:1.5 G4:.5 E4:1 G4:1 | F#4:1 A4:2 r:1')
  CA=['G3 B3 D4 A4','G3 B3 D4 F#4','E3 G3 B3 D4','G3 C4 D4 A4','G3 B3 D4 A4','E3 G3 C4 D4','G3 A3 C4 E4','G3 B3 D4 A4']
  CB=CA[:4]+['F#3 B3 D4 E4','G3 B3 D4 F#4','G3 A3 C4 E4','G3 B3 D4 A4'];CM=['G3 B3 D4 F#4','E3 G3 B3 D4','G3 A3 C4 E4','F#3 A3 C4 E4','G3 B3 D4 F#4','E3 G3 C4 D4','G3 A3 C#4 E4','F#3 A3 C4 E4']
  b1='G1:2.5 D2:.5 F#2:1 | E2:2.5 B1:1 D2:.5 | C2:2.5 G1:.5 B1:1 | D2:2 C2:1 D2:1 | B1:2.5 D2:.5 G2:1 | C2:2.5 E2:.5 G1:1 | A1:2 D2:1.5 F#2:.5 | G1:2.5 r:.5 D2:1'
  b2='G1:1.5 G2:.5 D2:1 F#2:1 | E2:2.5 G2:.5 D2:1 | C2:1.5 E2:.5 G2:1 C2:1 | D2:2.5 A1:.5 C2:1 | B1:2 F#2:1 D2:1 | E2:1.5 B1:.5 E2:1 D2:1 | A1:2 D2:1.5 C2:.5 | G1:3 r:1'
  bm='E2:3 D2:1 | C2:2.5 E2:.5 G2:1 | A1:3 C2:1 | D2:2.5 F#2:1 D2:.5 | E2:2.5 B1:.5 D2:1 | C2:2 G2:1 E2:1 | A1:2.5 C#2:.5 E2:1 | D2:2 C2:1 D2:1'
  P=lambda t,m,d,v,pan=None:B.piano(t,m,d,v,pan);E=lambda t,m,d,v,pan=0:B.rhodes(t,m,d,v,pan);X=(((0,3.6,1),),((0,1.4,1),(1.5,2.2,.7)),((0,2.4,1),(2.5,1.3,.75)),((.5,1.2,.75),(2,1.8,.9)))
  F=lambda t,m,d,v,pan=.12:B.blow('flute',t,m,d,v,pan)
  # three bars of morning haze and a hand finding the keys, then the tune
  pads(h,['G2 D3 B3 A4']*2+['C3 G3 B3 E4'],0,.62,800,2.2);B.signal(1.2)
  for t,d,m,v in((2,2.5,'D3',.4),(2.6,2,'B3',.36),(6,2.5,'E3',.4),(6.55,2.2,'D4',.38),(9,3,'G3',.36)):P(h.t(t),nm(m),d*h.q,v)
  a=12;pads(h,CA,a,.36,800);h.line(TA,a,P,.66,leg=1.5);chords(h,CA,a,P,.34,X[:3],.02)                                  # piano alone with it
  bassline(h,b1.split('|',4)[4],a+16,.42)
  a+=32;pads(h,CB,a,.34,1000);h.syn(TB,a,.5,.05,1500);h.line(TB,a,F,.3,leg=1);chords(h,CB,a,E,.44,X);bassline(h,b2,a,.55);soft_drums(h,a//4,a//4+8,.75)
  for t,s in((14.5,'D4:.5 F#4:.5 A4:1'),(30,'B4:.5 A4:.5 D4:1.5')):h.line(mel(s),a+t,P,.42,leg=2)                       # piano answers in the gaps
  a+=32;pads(h,CM,a,.4,1100);bassline(h,bm,a,.55);chords(h,CM,a,E,.36,X);soft_drums(h,a//4,a//4+8,.62,sh=False)          # middle: strings ask, piano answers
  h.line(M1,a,lambda t,m,d,v:B.strings(t,m,d+.15,v,.1,.22),.62,leg=1.02)
  for t,s in((6,'D4:.5 F#4:.5 B4:1.5'),(15,'C4:.5 E4:.5'),(22,'D4:.5 E4:.5 G4:1'),(30.5,'A4:.5 C5:.5 D5:1.5')):h.line(mel(s),a+t,P,.44,leg=1.8)
  a+=32;pads(h,CB,a,.4,1500);h.syn(TB,a,.56,-.05,2000);h.line(TB,a,lambda t,m,d,v:B.strings(t,m-12,d+.2,v,-.25,.2),.4);chords(h,CB,a,E,.44,X);bassline(h,b2,a,.62);soft_drums(h,a//4,a//4+8,.95) # everyone
  h.line(mel('B3:4 | D4:4 | E4:2 D4:2 | C4:2 D4:2 | F#4:4 | F#4:3 E4:1 | E4:4 | D4:4'),a,lambda t,m,d,v:B.strings(t,m,d+.3,v,.4,.5),.34)
  a+=32;CR=['E3 G3 B3 D4','E3 G3 B3 D4','Eb3 G3 C4 D4','D3 G3 B3 E4'];pads(h,CR,a,.5,750,2);h.line(mel('r:1 E4:1 G4:1 D4:1.5 | r:1.5 B3:1 D4:2 | r:1.5 G4:1 Eb4:.5 D4:2'),a,P,.46,leg=2.2,late=.05)   # nearly nothing: C, then C minor
  for t,m in((0,'C2'),(8,'C2'),(12,'G1')):P(h.t(a+t),nm(m)+12,3.5*h.q,.36)
  a+=16;CZ=CA[4:7]+['G3 B3 D4 E4'];pads(h,CZ,a,.4,900);h.line(TA[17:],a-16,P,.6,leg=1.6,late=.02);chords(h,CZ,a,E,.36,X[:3]);bassline(h,'B1:3 D2:1 | C2:3 E2:1 | A1:2 D2:2 | G1:4',a,.5)
  h.line(mel('r:4 | r:2 E5:1 D5:1 | C5:2 A4:2 | B4:4'),a,F,.26);a+=16
  pads(h,['C3 G3 B3 D4','C3 G3 B3 D4','G2 D3 B3 A4','G2 D3 B3 A4'],a,.5,700,2,5);h.line(mel('r:1 D4:1 G4:1 A4:3 r:2 E4:1 D4:3'),a,P,.4,leg=2.5,late=.06);P(h.t(a+13),nm('A4'),5,.26);P(h.t(a+13.2),nm('G2'),6,.3);B.signal(h.t(a+4))
  B.hum(.8,43);end=h.t(a+16)+5.5
  return B,mix(B,dict(piano=1.12,ep=.62,pad=.6,lead=.85,str=.62,bass=.85,drum=1.25),dict(piano=.24,ep=.18,pad=.35,lead=.3,str=.4,bass=.03,drum=.1,air=.2),2.7,dict(lead=.3,piano=.12),.45,.85)[:,:int(end*SR)],-19.5

# ---------------------------------------------------------------- green. C major, 88, a slight lilt inside straight fours. Things are growing and nobody is in a hurry
def green():
  B=Band(140,21);h=Hand(B,88,9,sw=.07,loose=.012,off=.3)
  A1=mel('E4:1 G4:.5 A4:1 G4:.5 D4:1 | E4:2.5 r:.5 C4:.5 D4:.5 | A4:1 C5:.5 B4:1 A4:.5 G4:1 | D4:2.5 r:1.5 | G4:1 B4:.5 D5:1 B4:.5 G4:1 | E5:1.5 C#5:.5 A4:2 | F4:.5 A4:.5 E5:1 D5:.5 C5:1 A4:.5 | B4:1.5 A4:.5 G4:1 r:1')
  A2=mel('E4:1 G4:.5 A4:1 G4:.5 D4:1 | E4:2.5 r:.5 C4:.5 D4:.5 | A4:1 C5:.5 B4:1 A4:.5 G4:1 | D4:1.5 E4:.5 F4:1 A4:1 | G4:1 B4:.5 D5:1 B4:.5 G4:1 | E5:1.5 C#5:.5 A4:1 G4:1 | F4:1 A4:.5 D5:1 C5:.5 A4:1 | G4:3 r:1')
  M1=mel('C5:2 A4:1 G4:1 | Ab4:1.5 G4:.5 F4:1.5 r:.5 | r:1 G4:.5 B4:.5 D5:1.5 B4:.5 | C#5:2.5 r:1.5 | F4:1 A4:.5 C5:1 E5:1.5 | D5:1 C5:.5 Bb4:2 r:.5 | A4:1 B4:.5 C5:1 A4:.5 E4:1 | D4:1 F4:1 G4:1.5 r:.5')
  CA=['G3 B3 D4 E4','G3 C4 D4 E4','E3 A3 C4 G4','F3 A3 C4 D4','E3 G3 B3 D4','G3 B3 C#4 E4','F3 A3 C4 D4','F3 A3 B3 E4'];C2=CA[:3]+['F3 A3 B3 D4']+CA[4:7]+['G3 B3 D4 E4']
  CM=['G3 A3 C4 E4','F3 Ab3 C4 D4','G3 B3 D4 E4','G3 B3 C#4 E4','F3 A3 C4 E4','F3 Bb3 D4 G4','G3 A3 C4 E4','F3 A3 B3 D4']
  b1='C2:1.5 G2:.5 E2:1 B1:1 | A1:1.5 E2:.5 G2:1.5 A2:.5 | F2:1.5 C2:.5 A2:1 G2:1 | G1:2 D2:1 F2:1 | E2:1.5 B1:.5 D2:1 E2:1 | A1:1.5 E2:.5 A2:1 G2:1 | D2:1.5 A2:.5 F2:1 D2:1 | G1:1.5 D2:.5 G2:1 B1:1'
  b2='C2:1 E2:.5 G2:1 E2:.5 B1:1 | A1:1.5 C2:.5 E2:1 G2:1 | F2:1.5 A2:.5 C2:1 E2:1 | G1:1.5 B1:.5 D2:1 G2:1 | E2:1 G2:.5 B2:1 G2:.5 E2:1 | A1:1.5 C#2:.5 E2:1 A2:1 | D2:1.5 F2:.5 G2:1 G1:1 | C2:2.5 r:.5 G1:1'
  bm='F2:2 C2:1 E2:1 | F2:1.5 Ab2:.5 C2:1 D2:1 | E2:2 B1:1 D2:1 | A1:2 E2:1 C#2:1 | D2:1.5 F2:.5 A2:1 C2:1 | Bb1:2 F2:1 D2:1 | A1:2 E2:1 C2:1 | G1:2 A1:1 B1:1'
  P=lambda t,m,d,v,pan=None:B.piano(t,m,d,v,pan);E=lambda t,m,d,v,pan=0:B.rhodes(t,m,d,v,pan);F=lambda t,m,d,v:B.blow('flute',t,m,d,v,.08,.05);K=lambda t,m,d,v:B.blow('clar',t,m,d,v,-.3,.06,'reed')
  X=(((0,.9,1),(1.5,.4,.6),(2.5,1.2,.8)),((0,1.4,1),(2,.4,.55),(3,.8,.7)),((0,2.2,1),(2.5,.4,.6),(3.5,.4,.5)),((.5,.8,.7),(1.5,1.6,.9)),((0,3.4,.95),))
  chords(h,['G3 B3 D4 E4','F3 A3 C4 E4'],0,E,.5,X[2:]);h.line(mel('r:5.5 D4:.5 E4:1 G4:1'),0,P,.42,leg=1.6)
  a=8;h.line(A1,a,P,.64,leg=1.15);chords(h,CA,a,E,.42,X);pads(h,CA,a,.22,750);bassline(h,b1,a,.55);soft_drums(h,a//4+4,a//4+8,.55)
  a+=32;h.line(A2,a,F,.62);h.syn(A2,a,.2,.08,1300);chords(h,C2,a,E,.46,X);pads(h,C2,a,.24,800);bassline(h,b2,a,.62);soft_drums(h,a//4,a//4+8,.8)
  for t,s in((6.5,'G3:.5 A3:.5 C4:.5'),(14.5,'B3:.5 D4:.5 E4:.5'),(29.5,'E4:.5 G4:.5 E4:1')):h.line(mel(s),a+t,K,.42)
  a+=32;U=[x for x in M1 if x[0]<8];V=[x for x in M1 if 8<=x[0]<16];W=[x for x in M1 if x[0]>=16]
  h.line(U,a,K,.62);h.line(V,a,P,.6,leg=1.3);h.line(W,a,K,.56);h.line(W,a,lambda t,m,d,v:B.strings(t,m-12,d+.15,v,.2,.18),.42)
  chords(h,CM,a,E,.38,X[2:]);pads(h,CM,a,.36,1000);bassline(h,bm,a,.55);soft_drums(h,a//4,a//4+8,.55,sh=False);h.line(mel('A3:4 | Ab3:4 | G3:4 | E3:2 G3:2 | A3:4 | Bb3:4 | C4:4 | B3:4'),a,lambda t,m,d,v:B.strings(t,m,d,v,.35,.6),.36)
  a+=32;h.line(A2,a,F,.6);h.syn(A2,a,.42,-.1,1700,-12);chords(h,C2,a,E,.48,X);pads(h,C2,a,.3,1100);bassline(h,b2,a,.66);soft_drums(h,a//4,a//4+8,.92)
  h.line(mel('r:2 B3:1 G3:1 | C4:3 r:1 | r:2 E4:1 C4:1 | B3:3 r:1 | r:2 D4:1 B3:1 | C#4:3 r:1 | A3:2 F3:2 | E3:4'),a,K,.36)
  for t,s in((10.5,'C4:.5 E4:.5 A4:1'),(30,'G4:.5 E4:.5 D4:1')):h.line(mel(s),a+t,P,.42,leg=1.8)
  a+=32;CO=['F3 A3 C4 E4','F3 Ab3 C4 D4','G3 B3 D4 E4','G3 A3 B3 E4'];h.line(mel('A4:1 C5:.5 B4:1 A4:.5 G4:1 | Ab4:1.5 G4:.5 F4:1 D4:1 | E4:3 r:2 D4:.5 E4:.5 G4:3'),a,P,.5,leg=1.7,late=.03);chords(h,CO,a,E,.34,X[4:]+X[2:3]);pads(h,CO,a,.38,800,1.5,3);bassline(h,'F2:3 C2:1 | F2:2 G2:2 | C2:4 | C2:4',a,.48)
  B.hum(.5,43);end=h.t(a+16)+4.5
  return B,mix(B,dict(piano=1.08,ep=.72,pad=.58,lead=.78,reed=.72,str=.6,bass=.85,drum=1.25),dict(piano=.16,ep=.13,pad=.3,lead=.22,reed=.22,str=.35,bass=.02,drum=.08,air=.2),1.9,dict(lead=.14),.51,.85)[:,:int(end*SR)],-19.5

# ---------------------------------------------------------------- dust. No beat at all: written in seconds, by hand. One piano in a very large empty place
def dust():
  B=Band(150,31);R=np.random.default_rng(8)
  def say(t,s,v,hold=4.5,sl=1): # 'note gap note gap ...' gap = seconds to the next key
    w=s.split();n=len(w)//2+len(w)%2
    for i in range(n):
      m=nm(w[2*i]);u=i/max(1,n-1);B.piano(t+float(R.normal(0,.012)),m,hold+float(R.uniform(-.4,.9)),v*(.82+.3*np.sin(np.pi*(u*.8+.15)))*float(R.uniform(.9,1.08)))
      if 2*i+1<len(w):t+=float(w[2*i+1])*sl*float(R.uniform(.95,1.07))
    return t
  def pad(t,d,c,v,br=600,a=3.5,r=5):
    for j,m in enumerate(ph(c)):B.pad(t+j*.35,m,d,v,a,r,br,(j-1.5)*.18)
  def st(t,d,c,v,a=2.2):
    for j,m in enumerate(ph(c)):B.strings(t+j*.25,m,d,v,None,a)
  say(1.2,'B2 .5 F#3 1.0 D4 2.2 A3',.5,6);say(9.4,'G2 .6 D3 1.2 B3 .7 F#4',.44,6);say(16.6,'E4 1.5 D4',.3,5)
  say(22.5,'B2 .5 F#3 1.0 D4 .7 E4 .9 F#4 1.9 A3',.52,6);pad(24,9,'B1 F#2 D3',.3,420,5)
  say(32.2,'G2 .5 D3 .9 B3 .8 A3 1.1 E4',.46,6);pad(34,10,'G2 D3 F#3',.34,480);say(41.3,'D4 .9 B3',.28,5)
  # warmth comes in. the first four notes of the game's tune, slower than anyone would hum it
  pad(47.5,8.5,'D2 A2 E3 F#3',.5,700);say(49.4,'D2 .35 A2 1.1 A3 .8 D4 .8 E4 .95 F#4',.56,6.5);say(56.6,'E4 .9 D4 .7 B3 1.6 A3',.46,5)
  pad(57,8,'G2 D3 B3 F#4',.52,760);say(61,'G2 .5 D3',.38,6);say(65.4,'B3 .8 D4 .95 A3',.44,5.5)
  pad(66,8.5,'E2 B2 G3 D4',.5,720);st(66.5,7,'E3 B3 G4',.24);say(67.3,'E2 .4 B2',.4,6.5);say(70.6,'G3 .7 B3 .8 D4 .9 F#4 2 E4',.52,6)
  pad(75.5,8,'A1 E2 G3 B3',.46,640,3,6);say(77.8,'A2 .5 E3 1.3 C#4 1.1 B3',.42,6)
  # nothing for a while. then lower, and stranger: a chord that does not belong
  pad(91,9,'Bb1 F2 D3 A3',.42,460,4.5,5);say(93.2,'Bb2 .6 F3 1.4 D4 .8 A3',.42,6.5);say(100.4,'C4 1.0 D4 1.6 F4',.34,6);B.signal(98.5,.9)
  pad(105.8,7.5,'G1 D2 B2 F#3',.46,560,3.5,6);say(105.6,'G2 .55 D3 1.1 B3 .8 D4 .9 E4 1.1 F#4',.5,7);say(114.2,'A4 1.5 F#4 1.2 E4',.34,6)
  pad(116,9,'D2 A2 E3 F#3',.44,520,4,8);say(120.8,'D2 .5 A2 1.4 A3 .9 D4 1.0 E4',.42,8);say(130.5,'B3',.22,7)
  B.hum(1.5,38);y=mix(B,dict(piano=1.4,pad=.72,str=.6),dict(piano=.42,pad=.4,str=.5,air=.15),5.2,dict(piano=.10),.9,.8);n=int(139*SR);y=y[:,:n];return B,y,-24
TUNES=dict(title=title,green=green,dust=dust)
