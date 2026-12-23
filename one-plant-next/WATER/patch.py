# WATER's lines. Run last, after JOIN3/join.py (WHY=1), WHY/patch.py and START/patch.py:  python3 patch.py <game folder>
# Copies src/water.js in as well. Every change is exact text, counted.
import sys,shutil,os
g=sys.argv[1];miss=0
def sub(f,a,b,n=1):
    global miss
    p=g+'/'+f;t=open(p).read();c=t.count(a)
    if c!=n: print('!!',f,c,'instead of',n,a[:80]);miss+=1;return
    open(p,'w').write(t.replace(a,b))
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'water.js'),g+'/src/water.js')
sub('index.html','<script src=src/main.js></script>','<script src=src/water.js></script><script src=src/main.js></script>')
sub('src/main.js','typeof Soil!==\'undefined\'&&Soil,typeof Odd','typeof Soil!==\'undefined\'&&Soil,typeof Water!==\'undefined\'&&Water,typeof Odd')
# clouds over dry land bring nothing down until enough is growing
sub('src/season.js','for(const f of s.f){const a=T-f.t,S=SHAPE[f.k];if(a<-f.p','for(let f of s.f){if(typeof Water!==\'undefined\')f=Water.front(l,f);const a=T-f.t,S=SHAPE[f.k];if(a<-f.p')
print('WATER faults',miss);sys.exit(miss>0)
