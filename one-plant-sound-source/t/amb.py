import sys;sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t')
import an,glob,numpy as np,os
from master import save,OUT,loop,limit,circ
from fxlist import AMB
SR=44100
for k,(pr,q) in AMB.items():
  ps=sorted(glob.glob(f'fx/amb_{k}.*.wav'));B=[]
  for p,c in zip(ps,an.clap(ps,[q,'music','static electronic noise','people talking'])):
    y=an.load(p)[:,int(1.5*SR):int(43.5*SR)];e=[20*np.log10(y[:,i:i+SR*3].std()+1e-9) for i in range(0,y.shape[1]-SR*3,SR*3)]
    s=c[0]-.5*max(0,c[1])-.3*max(0,c[2])-.02*(max(e)-min(e));B.append((float(s),p,y,c.round(2),round(max(e)-min(e),1)))
  B.sort(key=lambda b:-b[0]);print(k,[(os.path.basename(b[1]),round(b[0],2),b[3].tolist(),float(b[4])) for b in B])
  y=B[0][2];o,r=loop(y,34,7.5);o=circ(o,lambda f:np.where(f<45,0,1.0)) 
  o*=10**((-26-an.lufs(o))/20);o,g=limit(o,.6);save(o,f'{OUT}/amb/{k}.ogg',3);z=an.load(f'{OUT}/amb/{k}.ogg');print('  ',round(z.shape[1]/SR,1),'lufs',round(float(an.lufs(z)),1),'pk',round(float(abs(z).max()),2),*an.spec(z),os.path.getsize(f'{OUT}/amb/{k}.ogg')//1024,'KB',flush=True)
