import sys;sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t')
import numpy as np,glob,os,json,wave,an,syn
from fxlist import F
from scipy.signal import resample_poly
SR=44100
F=dict(F);V='a person mumbling softly'
for z in('low','mid','high','old'):F['talk_'+z]=('',V if z!='high' else 'a small child talking softly',7,5,'phrase',1.15,7,-7,1)
def env(x,ms=4):
  w=int(ms/1000*SR);return np.sqrt(np.convolve(x*x,np.ones(w)/w,'same')+1e-12)
FAST='crumble pour fill door eat trap bite reel cook'.split()
def segs(a,mode,mx,fast=0):
  x=syn.hp(a.mean(0),45 if mode!='multi' else 60);e=env(x,6);pk=np.percentile(e,99.9);fl=np.percentile(e,15);out=[]
  if mode=='one':
    on=int(np.argmax(e>max((.34 if fast else .12)*pk,fl*3)));on=max(0,on-int(.006*SR));L=int(mx*SR);y=x[on:on+L]
    if len(y)<L*.45:return out
    out.append((on,y,fl/pk));
    i=on+int(1.1*SR)
    if len(x)-i>L*1.05 and mx<2.7: # a second start later in the same take
      e2=e[i:];o2=i+int(np.argmax(e2>.3*pk));y=x[max(0,o2-180):o2+L]
      if len(y)>=L*.8:out.append((o2,y,fl/pk))
    return out
  hi=.17 if mode=='multi' else .16;lo=.07 if mode=='multi' else .06;es=env(x,8 if mode=='multi' else 45);pk=np.percentile(es,99.93 if mode=='multi' else 99.7);i=0
  while i<len(es):
    if es[i]>hi*pk:
      s=i
      while s>0 and es[s]>lo*pk and i-s<int((.02 if mode=='multi' else .09)*SR):s-=1
      j=i;q=0;loc=es[i:i+int(.03*SR)].max()
      while j<len(es) and j-s<int(mx*SR) and q<int((.05 if mode=='multi' else .1)*SR):
        q=q+1 if es[j]<max(.022*loc,fl*1.5) else 0
        if mode=='multi' and j-i>int(.12*SR) and es[j]>.55*loc and es[j]>2.2*es[j-int(.03*SR)]:break # the next hit starts
        j+=1
      if j-s>int((.03 if mode=='multi' else .28)*SR) and s>100 and j<len(x)-50:out.append((s,x[max(0,s-90):j],fl/pk))
      i=j+int(.05*SR)
      while i<len(es) and es[i]>hi*pk and mode=='multi' and i-j<int(.2*SR):i+=1
    else:i+=100
  return out
def finish(y,name):
  y=y.copy()
  if F[name][8] and F[name][4] in('multi','splash'): # must feel instant: at most 11 ms from the start to the hit
    e=env(y,3);h=int(np.argmax(e>.5*e.max()));y=y[max(0,h-int(.011*SR)):]
  n=len(y);f=min(int(.0015*SR),n//8);y[:f]*=np.linspace(0,1,f);o=min(int(.35*n),int(.35*SR));y[-o:]*=np.cos(np.linspace(0,np.pi/2,o))**1.5
  a=y[None];L=an.lufs(np.pad(y,(0,max(0,int(.4*SR)-n)))[None]);y=y*10**((-15-L)/20);pk=abs(y).max()
  if pk>.8:y=np.tanh(y/pk*min(pk,1.9)/.95)*.82 if pk>1.2 else y*.8/pk   # rounded peaks, never clipped
  return y
def main(names):
  rep=json.load(open('t/cut.json')) if os.path.exists('t/cut.json') else {}
  for n in names:
    _,q,_,_,mode,mx,cnt,_,inst=F[n];C=[]
    for p in sorted(glob.glob(f'fx/{n}.*.wav')):
      a=an.load(p)
      for s,y,snr in segs(a,mode,mx,n in FAST):C.append((p,s,y,snr))
    if not C:print(n,'NOTHING');continue
    if len(C)>14: # loudest, longest-ringing and cleanest first, spread over the takes
      C.sort(key=lambda c:-(np.log(np.abs(c[2]).max()+1e-6)*.5+np.log(len(c[2]))-2*c[3]));k={};D=[]
      for c in C:
        k[c[0]]=k.get(c[0],0)+1
        if k[c[0]]<=4:D.append(c)
      C=D[:14]
    cl=an.clap([resample_poly(y,160,147).astype(np.float32) for _,_,y,_ in C],[q,'static noise, hiss','music playing','electronic beep'])
    S=[]
    for (p,s,y,snr),c in zip(C,cl):
      on,at=an.attack(y[None]);S.append(c[0]-.5*max(0,c[1]-c[0])-.6*max(0,c[2]-c[0])-.6*max(0,c[3]-c[0])-.8*min(snr,.4)-.004*max(0,at-12)*(1 if inst and mode=='multi' else 0)-(.15 if mode=='one' and at>.45*len(y)/SR*1000 and n not in('fall','creak') else 0))
    o=np.argsort(S)[::-1];ch=[];per={}
    for i in o:
      p=C[i][0]
      if per.get(p,0)>=max(2,-(-cnt//2)):continue
      per[p]=per.get(p,0)+1;ch.append(i)
      if len(ch)==cnt:break
    for f in glob.glob(f'fxo/{n}_*.wav'):os.remove(f)
    for k,i in enumerate(ch):
      y=finish(C[i][2],n);w=wave.open(f'fxo/{n}_{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
    rep[n]=[round(float(cl[i][0]),2) for i in ch];print(n,len(C),'clap',rep[n],'best other',[round(float(cl[i][1:].max()),2) for i in ch],'att',[float(an.attack(finish(C[i][2],n)[None])[1]) for i in ch],'len',[round(len(C[i][2])/SR,2) for i in ch],flush=True)
  json.dump(rep,open('t/cut.json','w'))
if __name__=='__main__':main(sys.argv[1:])
