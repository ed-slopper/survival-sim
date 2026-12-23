# the family theme and every piece's arrangement. times in beats. Theme: up a fourth, climb, then fall home.
import numpy as np
N=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def n(s):
  o=int(s[-1]);k=N[s[0]]+(1 if '#' in s else -1 if 'b' in s[1:] else 0);return 12*(o+1)+k
def mel(s):
  out=[];t=0
  for w in s.split():
    p,d=w.split(':');d=float(d)
    if p!='r':out.append((t,d,n(p)))
    t+=d
  return out
A=mel("A4:1 D5:.5 E5:.5 F#5:2 E5:1 D5:.5 B4:.5 A4:2 B4:1.5 D5:.5 A4:2 E5:3 r:1 A4:1 D5:.5 E5:.5 F#5:1 A5:1 G5:1 F#5:.5 E5:.5 D5:2 E5:1 F#5:.5 E5:.5 B4:1 C#5:1 D5:3 r:1")
Bt=mel("B4:2 F#5:1.5 E5:.5 D5:3 r:1 G4:1 B4:1 D5:1 E5:1 C#5:3 r:1 B4:2 F#5:1.5 A5:.5 G5:2 D5:2 E5:1.5 D5:.5 C#5:1 B4:1 A4:3 r:1")
CH={'D':'D2 A2 D3 F#3 A3','Dm':'D2 A2 D3 F3 A3','D/F#':'F#2 A2 D3 F#3 A3','Bm':'B1 F#2 B2 D3 F#3','G':'G1 D2 B2 D3 G3','Gm':'G1 D2 Bb2 D3 G3','A':'A1 E2 A2 C#3 E3','Asus':'A1 E2 A2 D3 E3','Em':'E2 B2 E3 G3 B3','F#m':'F#1 C#2 A2 C#3 F#3','F#':'F#1 C#2 A#2 C#3 F#3','A/C#':'C#2 A2 C#3 E3 A3','C':'C2 G2 C3 E3 G3','Bb':'Bb1 F2 Bb2 D3 F3','Gmaj':'G1 D2 B2 D3 F#3','E':'E2 B2 E3 G#3 B3','Esus':'E2 B2 E3 A3 B3','Am':'A1 E2 A2 C3 E3','Dsus':'D2 A2 D3 G3 A3','F':'F1 C2 A2 C3 F3','Cm':'C2 G2 C3 Eb3 G3'}
ch=lambda c:[n(x) for x in CH[c].split()]
MAJ='D Bm G A D/F# G A D'.split();BRI='Bm G Em A Bm G Asus A'.split();MIN='Bm G D A Bm G F#m Bm'.split();MINB='Bm Bm Em A G Em Em F#m'.split();GM='G Em C D G C D G'.split();GB='Em C Am D Em C Dsus D'.split();AM='A F#m D E A D E A'.split();AB='F#m D Bm E F#m D Esus E'.split()
def acc(ev,cs,st,t0,ins,v,pan,oct=0):
  for b,c in enumerate(cs):
    p=[x+oct for x in ch(c)];t=t0+b*4
    if st=='arp':  # finger picking
      for i,k in enumerate((0,2,3,4,1,3,4,3)):ev.append((ins,t+i*.5,1.4,p[k],v*(1 if i%4==0 else .72),pan))
    elif st=='slow':
      for i,k in((0,0),(1,2),(2,3),(3,4)):ev.append((ins,t+i,3.5-i*.6,p[k],v*(1 if i==0 else .7),pan))
    elif st=='block':
      for k in(0,2,3,4):ev.append((ins,t+k*.02,3.8,p[k],v*(.9 if k==0 else .6),pan))
    elif st=='low':ev.append((ins,t,3.9,p[0]+12,v,pan))
    elif st=='pad':
      for k in(1,2,3):ev.append((ins,t,3.9,p[k],v*(.9),pan+(k-2)*.3))
    elif st=='bossa':
      for i,k in((0,0),(1.5,0),(2,1),(3.5,1)):ev.append((ins,t+i,.9,p[k],v,pan))
      for i in(.5,1,2.5,3):
        for k in(2,3,4):ev.append((ins,t+i,.4,p[k],v*.6,-pan))
    elif st=='pulse':
      for i in range(8):ev.append((ins,t+i*.5,.4,p[0 if i%4 in(0,3) else 1]+12,v*(1 if i%4==0 else .6),pan))
def tune(ev,M,t0,ins,v,pan,tr=0,mino=False,stretch=1,keep=lambda i:True):
  for i,(t,d,m) in enumerate(M):
    if keep(i):ev.append((ins,t0+t*stretch,d*stretch*.98,m+tr,v,pan))
def drum(ev,bars,t0,pat,ins,v,pan,m):
  for b in range(bars):
    for x in pat:ev.append((ins,t0+b*4+x,.4,m,v*(1 if x==0 else .7),pan))
def piece(id):
  ev=[];E=ev
  if id=='title':
    bpm,bars=72,24;acc(E,MAJ,'slow',0,'piano',.45,-.1);tune(E,A,0,'piano',.7,.1);acc(E,BRI+MAJ,'arp',32,'guitar',.45,-.3);tune(E,Bt,32,'piano',.65,.1);tune(E,A,64,'piano',.7,.1);acc(E,BRI+MAJ,'pad',32,'strings',.5,0);acc(E,MAJ,'low',64,'strings',.6,.1);tune(E,A,64,'choir',.3,-.1)
  elif id=='dust':
    bpm,bars=60,16;acc(E,MIN,'block',0,'piano',.35,-.1);tune(E,A,0,'piano',.55,.1,keep=lambda i:i%7!=5);acc(E,MINB,'slow',32,'guitar',.4,-.25);tune(E,Bt,32,'guitar',.55,.2);acc(E,MIN+MINB,'low',0,'strings',.45,0)
  elif id=='morning':
    bpm,bars=84,24;q=GM;acc(E,GM+GB+GM,'arp',0,'guitar',.55,-.25);tune(E,A,0,'piano',.6,.2,5);tune(E,A,64,'kalimba',.6,.2,5);tune(E,A,64,'piano',.5,.1,5);tune(E,mel("E5:1 G5:1 B5:2 C6:1.5 B5:.5 G5:2 E5:1 A5:1 C6:1 B5:1 A5:2 F#5:2 G5:1 B5:1 E5:2 E5:1 G5:1 C6:2 A5:1.5 G5:.5 D5:2 F#5:3 r:1"),32,'piano',.55,.2);drum(E,16,32,(0,1.5,2,3),'wood',.22,.4,79);acc(E,q,'pad',64,'strings',.4,0)
  elif id=='evening':
    bpm,bars=66,20;q=MAJ+BRI;acc(E,q+MAJ[4:],'arp',0,'guitar',.6,-.1);tune(E,A,0,'guitar',.75,.2);tune(E,Bt,32,'guitar',.7,.2);acc(E,BRI+MAJ[4:],'low',32,'strings',.5,0);tune(E,[(t-16,d,m) for t,d,m in A if t>=16],64,'piano',.5,.3)
  elif id=='night':
    bpm,bars=56,16;q='D Gmaj D Gmaj Bm G A D'.split();acc(E,q+BRI,'slow',0,'piano',.35,-.1);tune(E,A,0,'kalimba',.4,.3,0,keep=lambda i:i%3!=1);acc(E,q+BRI,'pad',0,'strings',.35,0);tune(E,Bt,32,'piano',.5,.15);acc(E,BRI,'pad',32,'choir',.35,0)
  elif id=='frost':
    bpm,bars=63,16;q='Em C G D Em C Bm Em'.split();acc(E,q+GB,'arp',0,'kalimba',.3,-.3,12);tune(E,A,0,'piano',.6,.1,5-12);acc(E,q+GB,'pad',0,'strings',.45,0);tune(E,Bt,32,'piano',.55,.1,5-12)
  elif id=='salt':
    bpm,bars=69,16;q=AB;acc(E,AM+AB,'arp',0,'guitar',.5,-.3);tune(E,A,0,'piano',.5,.2,-5+0);tune(E,Bt,32,'guitar',.6,.25,-5);acc(E,AM+AB,'low',0,'strings',.5,0);acc(E,q,'pad',32,'choir',.35,0)
  elif id=='orchard':
    bpm,bars=58,16;q='Bm C Bm C Em Bm C Bm'.split();acc(E,q*2,'slow',0,'guitar',.45,-.25);tune(E,mel("B4:1 E5:.5 F#5:.5 G5:2 F#5:1 E5:.5 C5:.5 B4:2 r:4 F#4:1.5 G4:.5 E4:2 B4:1 E5:.5 F#5:.5 G5:1 B5:1 F#5:3 r:1 G5:1 E5:1 C5:2 B4:3 r:1"),0,'piano',.5,.2);acc(E,q*2,'pad',0,'strings',.5,0);tune(E,mel("B4:4 C5:4 r:8 G4:4 F#4:4 E4:4 F#4:4"),32,'choir',.6,0);drum(E,16,0,(0,2.5),'wood',.25,.4,67)
  elif id=='temple':
    bpm,bars=50,16;q=MIN+MINB;acc(E,q,'low',0,'strings',.8,0);acc(E,q,'pad',0,'choir',.6,0,-0);tune(E,A,0,'piano',.4,.1,-12,stretch=1,keep=lambda i:i%2==0);drum(E,16,0,(0,),'frame',.7,0,38);drum(E,16,0,(2.5,3.25),'wood',.3,.5,62);tune(E,Bt,32,'choir',.6,0,-12)
  elif id=='mall':
    bpm,bars=100,24;acc(E,MAJ+BRI+MAJ,'bossa',0,'guitar',.55,-.2);tune(E,A,0,'kalimba',.6,.2);tune(E,Bt,32,'piano',.6,.2);tune(E,A,64,'piano',.6,.2);drum(E,24,0,(0,1,2,3,.5,1.5,2.5,3.5),'shaker',.5,.3,60);drum(E,24,0,(1,2.5),'wood',.3,.3,76)
  elif id=='hunt':
    bpm,bars=112,32;q=MIN*2+MINB*2;acc(E,q,'pulse',0,'guitar',.6,-.2);drum(E,32,0,(0,1.5,2.5),'frame',.8,0,40);drum(E,32,0,(.5,1,2,3,3.5),'wood',.35,.4,70);drum(E,32,0,(0,.5,1,1.5,2,2.5,3,3.5),'shaker',.5,-.4,60);acc(E,MINB*2,'low',64,'strings',.7,0);tune(E,A,32,'guitar',.6,.2,-12);tune(E,Bt,96,'strings',.7,.1,-12)
  elif id=='love':
    bpm,bars=64,20;q=GM;acc(E,q,'slow',0,'piano',.45,-.1);tune(E,A,0,'piano',.65,.1,5-12);acc(E,GB+GM[4:],'arp',32,'guitar',.45,-.3);acc(E,GB+GM[4:],'pad',32,'strings',.55,0);tune(E,mel("B4:2 G5:1.5 F#5:.5 E5:3 r:1 C5:1 E5:1 A5:1 G5:1 F#5:3 r:1 B4:2 G5:1.5 B5:.5 C6:2 G5:2 A5:1.5 G5:.5 F#5:1 E5:1 D5:3 r:1"),32,'piano',.65,.15);tune(E,[(t-16,d,m) for t,d,m in A if t>=16],64,'strings',.7,.1,5)
  elif id=='birth':
    bpm,bars=70,16;acc(E,MAJ+MAJ,'arp',0,'kalimba',.35,-.3,12);tune(E,A,0,'piano',.6,.1);tune(E,A,32,'piano',.6,.1);tune(E,A,32,'choir',.4,0);acc(E,MAJ,'pad',32,'strings',.55,0)
  elif id=='goodbye':
    bpm,bars=54,16;acc(E,'Bm G D A Bm G Em D'.split(),'block',0,'piano',.45,-.1);tune(E,A,0,'piano',.6,.1);acc(E,MAJ,'slow',32,'piano',.4,-.1);tune(E,A,32,'strings',.75,.1);acc(E,MAJ,'pad',32,'strings',.45,0);tune(E,A,32,'piano',.35,.1)
  elif id=='green':
    bpm,bars=88,32;acc(E,MAJ+BRI+MAJ+MAJ,'arp',0,'guitar',.6,-.25);tune(E,A,0,'piano',.65,.1);tune(E,Bt,32,'piano',.65,.1);acc(E,BRI+MAJ+MAJ,'pad',32,'strings',.55,0);tune(E,A,64,'strings',.7,.1);tune(E,A,64,'kalimba',.5,.3);tune(E,A,96,'choir',.6,0);tune(E,A,96,'piano',.6,.1);drum(E,24,32,(0,1.5,2,3),'wood',.3,.4,74);drum(E,16,64,(0,2.5),'frame',.6,0,43);drum(E,16,64,(.5,1,1.5,2.5,3,3.5),'shaker',.35,-.4,60)
  else:raise KeyError(id)
  return bpm,bars,ev
IDS='title dust morning evening night frost salt orchard temple mall hunt love birth goodbye green'.split()
if __name__=='__main__':
  import sys;sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t');import syn,json,os
  S='/tmp/claude-0/s/948338513693/scratchpad/SOUND';os.makedirs(S+'/guide',exist_ok=True)
  for id in sys.argv[1:] or IDS:
    bpm,bars,ev=piece(id);b=60/bpm;L=bars*4;P=8  # two extra bars before and after, wrapped around
    x=[(i,(t+P)*b,d*b,m,v,p) for i,t,d,m,v,p in ev]+[(i,(t+P-L)*b,d*b,m,v,p) for i,t,d,m,v,p in ev if t>=L-P]+[(i,(t+P+L)*b,d*b,m,v,p) for i,t,d,m,v,p in ev if t<P]
    sec=(L+2*P)*b;y=syn.render(x,sec);y=y[:,:int(sec*44100)];y*=.7/abs(y).max()
    import wave;w=wave.open(f'{S}/guide/{id}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(44100);w.writeframes((y*32767).astype(np.int16).T.tobytes());w.close();print(id,bpm,bars,round(L*b,1),round(sec,1),flush=True)
