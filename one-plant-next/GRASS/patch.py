#!/usr/bin/env python3
"""patch.py <game folder> [herd.js]   puts the grass into a COPY of the big game. Exact replacements, each counted; writes nothing if one does not fit.
src/gl.js and src/main.js are changed by patch.json; the herd.js rows go to the given herd.js (default <game>/src/herd.js) and are skipped with a note if there is none.
Also copies grass.js and tapgo.js to src/ . Loading order: grass.js after herd.js and before main.js; tapgo.js after main.js."""
import json,os,shutil,sys
if len(sys.argv)<2: sys.exit(__doc__)
D=os.path.dirname(os.path.abspath(__file__)); game=os.path.abspath(sys.argv[1]); herd=sys.argv[2] if len(sys.argv)>2 else os.path.join(game,'src/herd.js')
if os.path.basename(game)=='one-plant': sys.exit('one-plant is live: give a copy')
text={}; bad=0; skipped=0
for r in json.load(open(os.path.join(D,'patch.json'))):
    p=herd if r['file']=='herd.js' else os.path.join(game,r['file'])
    if not os.path.exists(p):
        if p==herd: skipped+=1; continue
        print('missing file',p); bad+=1; continue
    t=text.setdefault(p,open(p,encoding='utf8').read())
    if r['new'] in t: print('already in',r['file'],r['old'][:60]); bad+=1; continue
    n=t.count(r['old'])
    if n!=r['count']: print('does not fit',r['file'],'found',n,'wanted',r['count'],':',r['old'][:80]); bad+=1; continue
    text[p]=t.replace(r['old'],r['new'])
if bad: sys.exit(f'{bad} faults, nothing written')
for p,t in text.items(): open(p,'w',encoding='utf8').write(t); print('changed',p)
for f in('grass.js','tapgo.js'): shutil.copy(os.path.join(D,f),os.path.join(game,'src',f)); print('copied',f)
if skipped: print(skipped,'herd.js rows skipped: no herd.js here')
