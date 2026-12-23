# batch: gen.py jobs.json ; job {out,prompt,sec,seed,model,neg,cfg,init,range,sigma,steps}
import sys,json,time,os
S='/tmp/claude-0/s/948338513693/scratchpad/SOUND';sys.path.insert(0,S+'/sa3/optimized/tflite');sys.path.insert(0,S+'/sa3/optimized/tflite/scripts')
import numpy as np,sa3_tflite as C
from rung_decoder import RungDecoder
from rung_encoder import RungEncoder
P=C.P;TH=2;PREC=os.environ.get('PREC','w8a8')
jobs=[j for j in json.load(open(sys.argv[1])) if not os.path.exists(j['out'])]
if len(sys.argv)>2:jobs=jobs[:int(sys.argv[2])]
if not jobs:print('nothing to do');sys.exit()
tok=P.Tokenizer(S+'/m/tokenizer.model');t5=P.T5GemmaTFLite(S+'/w/tflite/t5gemma/encoder_fp16.tflite',TH);cache={}
def enc(s):
  if s not in cache:
    i,m=tok(s);cache[s]=(t5(i,m),m.astype(np.float32))
  return cache[s]
for j in jobs:enc(j['prompt']);j.get('neg')and enc(j['neg'])
del t5
D=RungDecoder(S+'/w/tflite/same-s/dec_fp32.tflite',threads=TH,trim=16);E=None;B={}
jobs.sort(key=lambda j:(j['model'],-j['sec']))
for j in jobs:
  t0=time.time();sec=j['sec'];L=C.valid_T_lat(sec);L+=L%2;h,m=enc(j['prompt']);cfg=j.get('cfg',1.0)
  nh,nm=(enc(j['neg']) if j.get('neg') else (np.zeros((1,256,768),np.float32),np.zeros((1,256),np.float32))) if cfg!=1 else (None,None)
  lac=pb=lat=None
  if j.get('init'):
    if E is None:E=RungEncoder(S+'/w/tflite/same-s/enc_fp32.tflite',threads=TH,trim=16)
    a=C.read_wav(j['init']);n=L*4096;a=np.pad(a[:,:n],((0,0),(0,max(0,n-a.shape[1]))));lat=E.encode(a[None])[:,:,:L].astype(np.float32)
    if j.get('range'):
      k=np.ones((1,1,L),np.float32);s0,s1=[int(round(v*44100/4096)) for v in j['range']];k[:,:,s0:s1]=0;lac=np.concatenate([k,lat*k],1);pb=(lat,k)
  st=j.get('steps',8);sg=j.get('sigma',1.0);x0,sn=P.make_noise(L,st,j['seed'])
  if lat is not None and pb is None:x0=lat*(1-sg)+x0*sg
  path=f"{S}/w/tflite/sa3-{j['model']}/dit_{PREC}.tflite"
  if B.get('k')!=j['model']:
    B.clear();B['b']=C.make_dit_backend(path,L,h,m,j.get('csec',sec),TH,cfg=cfg,apg=1.0,null_hidden=nh,null_mask=nm,local_add_cond=lac,batched=False);B['k']=j['model']
  else:B['b'].set_conditioning(L,h,m,j.get('csec',sec),cfg=cfg,apg=1.0,null_hidden=nh,null_mask=nm,local_add_cond=lac)
  b=B['b']
  z=P.sample(b,x0,sn,P.build_pingpong_schedule(st,sg),None,None,paste_back=pb);del b;t1=time.time()
  a=D.decode(z)[0];a=a[:,:int(sec*44100)]
  pk=float(np.abs(a).max());a=a*min(1,.98/max(pk,1e-9))
  P.save_wav(j['out']+'.tmp',a);os.replace(j['out']+'.tmp',j['out']);print(f"{os.path.basename(j['out'])} {sec}s dit {t1-t0:.1f} dec {time.time()-t1:.1f} peak {pk:.2f} rms {20*np.log10(a.std()+1e-9):.1f}",flush=True)
