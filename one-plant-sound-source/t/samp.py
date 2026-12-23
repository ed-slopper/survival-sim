# real recorded instruments, free to use: upright piano, strings, flute, clarinet, horn, plucked bass, shaker (VCSL + VSCO 2 CE, CC0), electric piano (jRhodes3d, CC BY 4.0).
# build: measure every sample's true pitch, cut the silence before it, store it. Then note() plays any key at any strength.
import sys,glob,os,re,subprocess;import numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
SR=44100;B='/tmp/claude-0/s/948338513693/scratchpad/SOUND/';P=B+'smp/'
SRC=dict(
 piano=('VCSL/Chordophones/Zithers/Upright Piano, Yamaha/Sustains/*_rr1.wav',r'_([A-G]#?-?\d)_vl(\d)',12,9),
 knight=('VCSL/Chordophones/Zithers/Upright Piano, Knight/Sustains/*_vl1_*.wav',r'vl(1)_rr1_([A-G]#?-?\d)',12,9),
 key=('VCSL/Chordophones/Zithers/Upright Piano, Knight/Releases/*[2345].wav',r'rr(1)_([A-G]#?-?\d)',0,.6),
 rhodes=('jlearman.jRhodes3d/jRhodes3d-mono/*.flac',r'__([A-G]#?-?\d)_(\d)',12,7),
 vln=('VSCO-2-CE/Strings/Violin Section/susVib/*.wav',r'_([A-G]#?-?\d)_v(\d)',12,9),vla=('VSCO-2-CE/Strings/Viola Section/susvib/*.wav',r'_([A-G]#?-?\d)_v(\d)',12,9),
 vc=('VSCO-2-CE/Strings/Cello Section/susvib/*_1.wav',r'_([A-G]#?-?\d)_v(\d)',12,9),bass=('VSCO-2-CE/Strings/Solo Contrabass/Pizz/*rr1.wav',r'_([A-G]#?-?\d)_v(\d)',12,3),
 flute=('VSCO-2-CE/Woodwinds/Flute/susNV/*.wav',r'_([A-G]#?-?\d)_v(\d)',12,9),clar=('VSCO-2-CE/Woodwinds/Clarinet/susLong/*.wav',r'_([A-G]#?-?\d)_v(\d)',12,9),horn=('VSCO-2-CE/Brass/F Horn/sus/*.wav',r'_([A-G]#?-?\d)_v(\d)',12,7),
 shaker=("VCSL/Idiophones/Struck Idiophones/Shaker, Small/*Double*.wav",None,0,.5))
N=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def nm(s):m=re.match(r'([A-G])(#?)(b?)(-?\d)',s);return 12*(int(m[4])+1)+N[m[1]]+len(m[2])-len(m[3])
def rd(p,ch=2):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ar',str(SR),'-ac',str(ch),'-'],capture_output=True).stdout,np.float32).reshape(-1,ch).T
def pitch(x,pc): # best match among the octaves of the named note: summed harmonics, then fine tuning in cents
  n=1<<17;s=x[int(.12*SR):int(.12*SR)+int(1.2*SR)];S=np.abs(np.fft.rfft(s*np.hanning(len(s)),n));r=SR/n;best=(-1,0)
  def at(f):i=int(f/r);w=max(2,int(f*.008/r));return S[max(1,i-w):i+w+1].max()
  E=[]
  for o in range(0,8):
    f=440*2**((pc+12*o+12-69)/12)
    if f>25 and f<4500:
      h=sum(at(f*k)*k**-.3 for k in range(1,9) if f*k<9000);odd=sum(at(f*k) for k in(1,3,5) if f*k<9000);ev=sum(at(f*k) for k in(2,4,6) if f*k<9000);E.append((h*(.25 if odd<.12*ev else 1),pc+12*o+12))
  m=max(E)[1];f=440*2**((m-69)/12);k=1 if m>45 else 2;c=np.linspace(-60,60,241);v=[S[int(round(f*k*2**(x/1200)/r))] for x in c];return m,float(c[int(np.argmax(v))])
def build(only=None):
  for ins,(g,rx,_,mx) in SRC.items():
    if only and ins not in only:continue
    out=[]
    for p in sorted(glob.glob(P+g.replace('[2345]','*') if ins!='key' else P+g)):
      x=rd(p);m=x.mean(0);pk=abs(m).max();i0=max(0,int(np.argmax(abs(m)>pk*.03))-int(.004*SR))
      x=x[:,i0:i0+int(mx*SR)].copy();e=min(3000,x.shape[1]//4);x[:,-e:]*=np.linspace(1,0,e)
      if rx:
        a,b=re.search(rx,os.path.basename(p)).groups();nmn,vl=(b,a) if ins in('knight','key') else (a,b);pc=nm(nmn)%12
        if ins=='key':mid,ct=nm(nmn)+12,0
        else:mid,ct=pitch(x.mean(0),pc);w=nm(nmn)+(0 if ins=='rhodes' else 12);mid,ct=(mid,ct) if mid==w else (w,0)  # a wrong octave is put right by the file's name
        out.append((mid+ct/100,int(vl),nmn,x))
      else:out.append((60,1,'x',x))
    np.savez(B+f'bank/{ins}.npz',meta=np.array([(a,b) for a,b,_,_ in out]),**{f's{i}':o[3].astype(np.float16) if 0 else o[3] for i,o in enumerate(out)})
    print(ins,len(out),'names>keys',' '.join(f'{o[2]}>{o[0]:.2f}' for o in out if o[1]==min(q[1] for q in out)),'len',round(np.median([o[3].shape[1] for o in out])/SR,1),flush=True)
_L={}
def bank(i):
  if i not in _L:z=np.load(B+f'bank/{i}.npz');_L[i]=(z['meta'],[z[f's{k}'] for k in range(len(z['meta']))])
  return _L[i]
def raw(ins,m,layer,dur): # nearest recorded key, moved to exact pitch
  M,X=bank(ins);ls=sorted(set(M[:,1]));L=ls[min(len(ls)-1,int(layer*len(ls)))]
  c=[(abs(a-m)+3*abs(l-L),i) for i,(a,l) in enumerate(M)];i=min(c)[1];x=X[i];r=2**((m-M[i,0])/12);n=int(min(dur*SR,(x.shape[1]-2)/r));t=np.arange(n)*r;j=t.astype(int);f=(t-j).astype(np.float32);return x[:,j]*(1-f)+x[:,j+1]*f
if __name__=='__main__':build(sys.argv[1:])
