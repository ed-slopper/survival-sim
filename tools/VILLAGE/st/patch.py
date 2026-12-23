# STORY: eight small stories, the lives of the village, and three things the story as built did too early.
# python3 patch.py <copy of the game>. Every text must be there exactly as often as it says, else nothing is written
import sys,os
g=sys.argv[1]+'/';d=os.path.dirname(os.path.abspath(__file__))+'/'
R=[
('index.html','<script src=data/lore/why-talk.js></script>','<script src=data/lore/why-talk.js></script><script src=data/lore/tales.js></script><script src=data/lore/village.js></script>'),
('index.html','<script src=src/lore.js></script>','<script src=src/lore.js></script><script src=src/tales.js></script>'),
('src/main.js',"typeof Works!=='undefined'&&Works].filter(Boolean)","typeof Works!=='undefined'&&Works,typeof Tales!=='undefined'&&Tales].filter(Boolean)"),
# nobody speaks before the radio in the third land has been mended; in the first land no written word before the screen
('src/lore.js',"const HOLD={'orla-9':'end'};","const HOLD={'orla-9':'end','early-1':'radio-on','early-2':'radio-on','early-3':'radio-on','a2_m_tannoy':'radio-on','a2_s_tannoy':'radio-on'};\nconst held=e=>(!HOLD[e.id]||has(HOLD[e.id]))&&(e.act!==1||e.th!=='baths'||has('screen-seen'))&&(typeof Tales==='undefined'||Tales.held(e.id));"),
('src/lore.js',"const openIn=(e,set)=>(!HOLD[e.id]||has(HOLD[e.id]))&&","const openIn=(e,set)=>held(e)&&"),
('data/lore/act4.js','The arcade already has. */','The Picture House already has. */'),
# people: their own line in place of a common one
('src/family.js',"doing=this.fill(doing,away);return{name:this.full(p)","doing=this.fill(doing,away);if(!ai&&typeof Tales!=='undefined')doing=Tales.line(p,doing);return{name:this.full(p)"),
]
N=['data/lore/tales.js','data/lore/village.js','src/tales.js'];T={};bad=0
for f in N:
    if os.path.exists(g+f):bad+=1;print('FAULT exists already',f)
for f,a,b in R:
    if f not in T:T[f]=open(g+f,encoding='utf8',newline='').read()
    c=T[f].count(a)
    if c!=1:bad+=1;print('FAULT',c,f,a[:80]);continue
    T[f]=T[f].replace(a,b)
if bad:sys.exit('nothing written, faults: %d'%bad)
for f in N:T[f]=open(d+f,encoding='utf8').read()
for f in T:open(g+f,'w',encoding='utf8',newline='').write(T[f])
print(len(R),'replacements,',len(N),'new files, 0 faults')
