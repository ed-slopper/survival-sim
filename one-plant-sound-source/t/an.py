import sys,os,json,numpy as np,subprocess
S='/tmp/claude-0/s/948338513693/scratchpad/SOUND'
SR=44100
def load(p,sr=SR,ch=2):
  r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ar',str(sr),'-ac',str(ch),'-'],capture_output=True,check=True).stdout
  return np.frombuffer(r,np.float32).reshape(-1,ch).T.copy()
from scipy.signal import lfilter,stft
def kw(a):
  a=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],a);return lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],a)
def lufs(a):  # integrated, gated (coefs for 48k, close enough at 44.1k)
  k=kw(a);n=int(.4*SR);h=n//4
  if k.shape[1]<n:return -.691+10*np.log10((k**2).mean(1).sum()*k.shape[1]/n+1e-12)
  c=np.cumsum(np.pad((k**2).sum(0),(1,0)));b=(c[n::h]-c[:-n:h][:len(c[n::h])])/n;l=-.691+10*np.log10(b+1e-12);b=b[l>-70]
  if not len(b):return -99
  g=-.691+10*np.log10(b.mean())-10;l=-.691+10*np.log10(b+1e-12);return -.691+10*np.log10(b[l>g].mean()+1e-12)
def spec(a):  # energy shares: <120, 120-400, 400-2k, 2-6k, >6k and centroid
  x=a.mean(0);f,t,Z=stft(x,SR,nperseg=2048);p=(abs(Z)**2).mean(1);T=p.sum()+1e-20;e=[0,120,400,2000,6000,23000];return [round(float(p[(f>=e[i])&(f<e[i+1])].sum()/T),3) for i in range(5)],int((f*p).sum()/T)
def attack(a):
  x=abs(a).max(0);w=int(.002*SR);e=np.convolve(x,np.ones(w)/w,'same');pk=e.max();on=np.argmax(e>.05*pk);hi=np.argmax(e>.5*pk);return round((on/SR)*1000,1),round((hi-on)/SR*1000,1)
KM=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]);Km=np.array([6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]);NN='C C# D D# E F F# G G# A A# B'.split()
def chroma(a,hop=4096):
  x=a.mean(0);f,t,Z=stft(x,SR,nperseg=8192,noverlap=8192-hop);m=(f>80)&(f<2000);p=np.round(12*np.log2(f[m]/440)+69).astype(int)%12;A=abs(Z[m]);return np.stack([A[p==i].sum(0) for i in range(12)])
def key(a):
  c=chroma(a).sum(1);r=[(np.corrcoef(np.roll(K,i),c)[0,1],NN[i]+n) for i in range(12) for K,n in((KM,''),(Km,'m'))];r.sort(reverse=True);return [f'{k}:{v:.2f}' for v,k in r[:3]]
def tempo(a):
  x=a.mean(0);f,t,Z=stft(x,SR,nperseg=1024,noverlap=1024-441);o=np.maximum(0,np.diff(np.log1p(100*abs(Z)),axis=1)).sum(0);o-=o.mean();ac=np.correlate(o,o,'full')[len(o)-1:];L=np.arange(30,min(160,len(ac)));b=ac[L]/ac[0];i=np.argsort(-b)[:1][0];return round(60/(L[i]/100),1),round(float(b[i]),2)
_mb=None
def melf(g):
  global _mb
  from transformers.audio_utils import mel_filter_bank,spectrogram,window_function
  if _mb is None:_mb=mel_filter_bank(513,64,50,14000,48000,norm='slaney',mel_scale='slaney')
  if len(g)<480000:
    n=480000//len(g);g=np.tile(g,n);g=np.pad(g,(0,480000-len(g)))
  g=g[:480000];return spectrogram(g.astype(np.float64),window_function(1024,'hann'),frame_length=1024,hop_length=480,power=2.0,mel_filters=_mb,log_mel='dB').T[None,None].astype(np.float32)
_c=None
def clap(paths,texts):  # cosine table paths x texts
  global _c
  import onnxruntime as ort
  if _c is None:
    from tokenizers import Tokenizer
    so=ort.SessionOptions();so.intra_op_num_threads=2;_c=(ort.InferenceSession(S+'/clap/model.onnx',so),melf,Tokenizer.from_file(S+'/clap/tokenizer.json'))
  s,fe,tk=_c;tk.enable_padding(pad_id=1,pad_token='<pad>');e=tk.encode_batch(texts);ids=np.array([x.ids for x in e]);am=np.array([x.attention_mask for x in e]);out=[]
  names=[i.name for i in s.get_inputs()]
  for p in paths:
    a=(load(p,48000,1)[0] if isinstance(p,str) else p);segs=[a] if len(a)<480000 else [a[i:i+480000] for i in range(0,len(a)-240000,480000)][:6];v=[]
    for g in segs:
      if len(g)<4800:g=np.pad(g,(0,4800-len(g)))
      F=fe(g);d={'input_features':F.astype(np.float32),'input_ids':ids,'attention_mask':am};r=s.run(None,{k:d[k] for k in names});o={q.name:z for q,z in zip(s.get_outputs(),r)};v.append(o['audio_embeds'][0]);T=o['text_embeds']
    v=np.mean(v,0);out.append((v/np.linalg.norm(v))@(T/np.linalg.norm(T,axis=1,keepdims=True)).T)
  return np.array(out)
def png(paths,out,cols=4):
  import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
  r=-(-len(paths)//cols);fg,ax=plt.subplots(r*2,cols,figsize=(cols*4.2,r*3.3),squeeze=False,gridspec_kw=dict(height_ratios=[1,2]*r))
  for q in ax.flat:q.axis('off')
  for i,p in enumerate(paths):
    a=load(p) if isinstance(p,str) else p[1];x=a.mean(0);w=ax[i//cols*2][i%cols];s=ax[i//cols*2+1][i%cols];st=max(1,len(x)//4000);w.plot(np.arange(len(x))[::st]/SR,x[::st],lw=.5);w.set_ylim(-1,1);w.set_title(os.path.basename(p if isinstance(p,str) else p[0])[:44],fontsize=7);w.set_xlim(0,len(x)/SR)
    s.axis('on');s.specgram(x+1e-9,NFFT=1024,Fs=SR,noverlap=512,vmin=-140,vmax=-40);s.set_yscale('symlog',linthresh=500);s.set_ylim(40,20000);s.tick_params(labelsize=6)
  plt.tight_layout();plt.savefig(out,dpi=70);plt.close()
if __name__=='__main__':
  for p in sys.argv[1:]:
    a=load(p);print(os.path.basename(p),f'{a.shape[1]/SR:.2f}s LUFS {lufs(a):.1f} pk {abs(a).max():.2f}',*spec(a),'att',attack(a),key(a),tempo(a))
