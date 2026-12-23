#!/usr/bin/env python3
"""patch.py <game folder>   puts the vessels into a COPY of the game. Exact replacements, each counted; writes nothing if one does not fit.
Copies works.js and works-draw.js to src/ . Loading order: both right before main.js (food.js, if there is one, somewhere before them)."""
import os,shutil,sys
if len(sys.argv)<2: sys.exit(__doc__)
D=os.path.dirname(os.path.abspath(__file__)); game=os.path.abspath(sys.argv[1])
if os.path.basename(game)=='one-plant': sys.exit('one-plant is live: give a copy')
ROWS=[
 ('index.html','<script src=src/main.js>','<script src=src/works.js></script><script src=src/works-draw.js></script><script src=src/main.js>',1),
 ('src/main.js',"typeof Haunt!=='undefined'&&Haunt].filter(Boolean)","typeof Haunt!=='undefined'&&Haunt,typeof Works!=='undefined'&&Works].filter(Boolean)",1),
 ('src/systems.js',"if(m&&!G.known[m]){G.known[m]=1;G.newPart=m;setTimeout(()=>UI.card({kind:'part',part:m}),1500)}","if(m&&!G.known[m]&&!Works.old(m)){G.known[m]=1;G.newPart=m;UI.sig=''}",1),
 ('src/systems.js',"say('That takes '+cl+' clay. Break rocks, or dig');","",1),
 ('src/systems.js',"say('That takes '+PART[t][2]+' seeds');","",1),
]
text={}; bad=0
for f,old,new,count in ROWS:
    p=os.path.join(game,f)
    if not os.path.exists(p): print('missing file',p); bad+=1; continue
    t=text.setdefault(p,open(p,encoding='utf8').read())
    if new and new in t: print('already in',f,old[:60]); bad+=1; continue
    n=t.count(old)
    if n!=count: print('does not fit',f,'found',n,'wanted',count,':',old[:80]); bad+=1; continue
    text[p]=t.replace(old,new)
if bad: sys.exit(f'{bad} faults, nothing written')
for p,t in text.items(): open(p,'w',encoding='utf8').write(t); print('changed',p)
for f in('works.js','works-draw.js'): shutil.copy(os.path.join(D,f),os.path.join(game,'src',f)); print('copied',f)
