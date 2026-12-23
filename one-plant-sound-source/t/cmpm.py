import sys;sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t');import an,numpy as np,os
Q=['professional studio recording of felt piano and nylon guitar, warm, beautiful','cinematic soundtrack, tender','cheap midi synthesizer music','distorted noisy low quality audio']
def cc(a,b):
  a=an.chroma(a);b=an.chroma(b);n=min(a.shape[1],b.shape[1]);a=a[:,:n]/(np.linalg.norm(a[:,:n],axis=0)+1e-9);b=b[:,:n]/(np.linalg.norm(b[:,:n],axis=0)+1e-9);return float((a*b).sum(0).mean())
if __name__=='__main__':
  g=sys.argv[1];G=an.load(g);ps=[g]+sys.argv[2:];C=an.clap(ps,Q)
  for p,c in zip(ps,C):
    a=an.load(p);print(os.path.basename(p),'chroma',round(cc(a,G),3),'clap',c.round(2),'lufs',round(float(an.lufs(a)),1),*an.spec(a),an.key(a)[:2],an.tempo(a)[0])
