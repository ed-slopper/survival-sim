# encode effects, ambience; make the packs for file://; write counts into sound.js
import sys;sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t')
import glob,os,re,json,base64,an,numpy as np
from master import save,OUT
from cut import F
S='/tmp/claude-0/s/948338513693/scratchpad/SOUND'
os.makedirs(OUT+'/fx',exist_ok=True)
for f in glob.glob(OUT+'/fx/*.ogg'):os.remove(f)
N={};LV={}
for p in sorted(glob.glob(S+'/fxo/*.wav')):
  b=os.path.basename(p)[:-4];b=b.replace('capsule_1','n_capsule_0')
  if b=='n_swell':b='n_swell_0'
  if re.match(r'n_(kal|pia|gui)_\d+$',b):b+='_0'
  n=b.rsplit('_',1)[0];a=an.load(p);st=n in('birth','goodbye','sad','sleep','morning','n_swell','n_capsule') or n.startswith('n_');a=a if n in('birth','goodbye','n_swell','n_capsule') else a.mean(0,keepdims=True)
  if n.startswith('n_') or n in('birth','goodbye','sad','sleep','morning'):
    L=an.lufs(np.repeat(a,2//len(a),0)) if len(a)==1 else an.lufs(a);t=-17 if n.startswith('n_') else -16;a=a*10**((t-L)/20);a[:,:50]*=np.linspace(0,1,50);pk=abs(a).max();a=a*min(1,.85/pk)
  e=np.convolve(abs(a).max(0),np.ones(400)/400,'same');k=min(a.shape[1],int(np.nonzero(e>e.max()*.004)[0][-1])+900);q=min(1200,k//6);a=a[:,:k]*np.minimum(1,np.arange(k,0,-1)/q)
  save(a,f'{OUT}/fx/{b}.ogg',4 if n not in('capsule','birth','goodbye') else 3);N[n]=N.get(n,0)+1
for k in N:
  if k in F:LV[k]=F[k][7]
LV.update(cry=-10,wind=-10,roar=0,talk_low=-9,talk_mid=-9,talk_high=-10,door=-5,trap=-1,shake=-2,pick=-3,squish=0,eat=-3,reel=-4,birth=-2,goodbye=-3,sad=-6,sleep=-6,morning=-6,n_swell=-2)
LV={k:v for k,v in LV.items() if v}
M=sorted(os.path.basename(f)[:-4] for f in glob.glob(OUT+'/music/*.ogg'))
for nm,d,pre in(('fx','fx',''),('amb','amb','amb_')):
  o={pre+os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(f'{OUT}/{d}/*.ogg'))}
  open(f'{OUT}/pack-{nm}.js','w').write('// the same sounds as in audio/'+d+', for when the game is opened straight from the folder\nwindow.SOUND_PACK=Object.assign(window.SOUND_PACK||{},'+json.dumps(o,separators=(',',':'))+');\n')
p='/home/user/game-plan/one-plant/src/sound.js';s=open(p).read();js=lambda o:re.sub(r'"(\w+)":',r'\1:',json.dumps(o,separators=(',',':'))).replace('"',"'")
for t,o in(('N',N),('M',M),('L',LV)):s=re.sub(r'/\*%s\*/.*?/\*%s\*/'%(t,t),lambda m:f'/*{t}*/{js(o)}/*{t}*/',s,count=1)
open(p,'w').write(s);print(js(N),M);os.system(f'du -sh {OUT} {OUT}/*')
