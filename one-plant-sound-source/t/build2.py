# second build: put the clean voices in (all three kinds), take the old talking out, swap in finished new tunes, remake the packs and tables
import sys,glob,os,re,json,base64;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t')
import numpy as np,an,voice2 as V
from master import save,OUT
for n in('talk_low','talk_mid','talk_high','laugh','baby','cry'):
  for f in glob.glob(f'{OUT}/fx/{n}_*.ogg'):os.remove(f)
for k,(fn,vs) in V.KIND.items():
  for i in range(len(vs)):
    for j,f in enumerate(V.BANK):save(V.one(k,i,f)[None]*2.2,f'{OUT}/fx/v{k}_{i*5+j}.ogg',5)
for t in sys.argv[1:]:save(an.load(f'/tmp/claude-0/s/948338513693/scratchpad/SOUND/new/{t}.wav'),f'{OUT}/music/{t}.ogg',4)
N={}
for f in glob.glob(OUT+'/fx/*.ogg'):n=os.path.basename(f)[:-4].rsplit('_',1)[0];N[n]=N.get(n,0)+1
o={os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(OUT+'/fx/*.ogg'))}
open(OUT+'/pack-fx.js','w').write('// the same sounds as in audio/fx, for when the game is opened straight from the folder\nwindow.SOUND_PACK=Object.assign(window.SOUND_PACK||{},'+json.dumps(o,separators=(',',':'))+');\n')
p='/home/user/game-plan/one-plant/src/sound.js';s=open(p).read();N=dict(sorted(N.items()));s=re.sub(r'/\*N\*/.*?/\*N\*/',lambda m:'/*N*/'+json.dumps(N,separators=(',',':')).replace('"','')+'/*N*/',s,count=1)
for n in('talk_low','talk_mid','talk_high','laugh','baby','cry'):s=re.sub(r'(?<=[{,])%s:-?\d+,'%n,'',s,count=1) if n not in N else s
open(p,'w').write(s);print(N);os.system(f'du -sh {OUT}')
