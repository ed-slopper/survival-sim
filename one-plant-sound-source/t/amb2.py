import sys;sys.path.insert(0,'t');import an,os,numpy as np
from master import save,OUT,loop,limit,circ
SR=44100
for k,i,hp,tl in(('dust',0,90,0),('green',2,420,0),('night',1,200,-3),('cave',0,70,0),('rain',0,70,-2),('house',0,190,0)):
  y=an.load(f'fx/amb_{k}.{i}.wav')[:,int(1.5*SR):int(43.5*SR)];o,r=loop(y,34,7.5)
  o=circ(o,lambda f:1/(1+(hp/np.maximum(f,1))**6)**.5*10**(tl*np.clip(np.log2(np.maximum(f,1)/3000),0,2)/20))
  o*=10**((-26-an.lufs(o))/20);o,g=limit(o,.45);p=f'{OUT}/amb/{k}.ogg';save(o,p,3);z=an.load(p);m=z.mean(0);d=abs(np.diff(np.r_[m[-2000:],m[:2000]]));print(k,'lufs',round(float(an.lufs(z)),1),'pk',round(float(abs(z).max()),2),'seam',round(float(d[1950:2050].max()/np.percentile(d,99.5)),2),*an.spec(z),os.path.getsize(p)//1024,'KB')
