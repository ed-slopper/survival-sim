#!/usr/bin/env python3
"""patch.py <game folder>   puts family work and swaps into a COPY of the game. Exact replacements, each counted; writes nothing if one does not fit.
Run it after FOOD/patch.py and WORKS/patch.py (it also works without them, then there is no table and the family has little to do)."""
import os,shutil,sys
if len(sys.argv)<2: sys.exit(__doc__)
D=os.path.dirname(os.path.abspath(__file__)); game=os.path.abspath(sys.argv[1])
if os.path.basename(game)=='one-plant': sys.exit('one-plant is live: give a copy')
ROWS=[
 ('index.html','<script src=src/main.js>','<script src=src/village.js></script><script src=src/village-draw.js></script><script src=src/main.js>',1),
 ('src/main.js',"typeof Family!=='undefined'&&Family,","typeof Village!=='undefined'&&Village,typeof Family!=='undefined'&&Family,typeof VillageDraw!=='undefined'&&VillageDraw,",1),
 # two poses: on the knees with the hands on the ground, and both hands held out
 ('src/figures.js',"'lift','swing','shake'].includes(act)","'lift','swing','shake','low','give'].includes(act)",1),
 ('src/figures.js'," if(act==='sit'){p.seat="," if(act==='low'){p.dy=b.leg*.42;p.lean=side?1.6:0;if(side){p.hL=[9.5*kh,-3];p.hR=[11*kh,-4];p.fL=[-4,0];p.fR=[4,0]}else{p.hL=[-3,-5];p.hR=[3.4,-5];p.fL=[-4,0];p.fR=[4,0];if(back)hn.L=hn.R='none'}}\n if(act==='give'){p.lean=side?.8:0;if(side){p.aL=[9,5.5];p.aR=[10,5];hn.L='flat'}else{p.hL=[-3.6,-(b.leg+b.tor)+11*ka];p.hR=[3.8,-(b.leg+b.tor)+11*ka];hn.L=hn.R=back?'none':'flat'}}\n if(act==='sit'){p.seat=",1),
]
text={}; bad=0
for f,old,new,count in ROWS:
    p=os.path.join(game,f)
    if not os.path.exists(p): print('missing file',p); bad+=1; continue
    t=text.setdefault(p,open(p,encoding='utf8',newline='').read())
    if new in t: print('already in',f,old[:60]); bad+=1; continue
    n=t.count(old)
    if n!=count: print('does not fit',f,'found',n,'wanted',count,':',old[:80]); bad+=1; continue
    text[p]=t.replace(old,new)
if bad: sys.exit(f'{bad} faults, nothing written')
for p,t in text.items(): open(p,'w',encoding='utf8',newline='').write(t); print('changed',p)
for f in('village.js','village-draw.js'): shutil.copy(os.path.join(D,f),os.path.join(game,'src',f)); print('copied',f)
