# builds JOIN3/game from the live folder. WHY=1 adds why.js and its lines
import re,shutil,os,sys,subprocess
S='/tmp/claude-0/s/948338513693/scratchpad/';p=S+'GUILD/plain/'
shutil.rmtree(p,ignore_errors=True);shutil.copytree('/home/user/game-plan/one-plant',p)
bad=0
def rep(f,a,b,many=0):
    global bad
    s=open(p+f).read();n=s.count(a)
    if n<1 or (n>1 and not many): print('!!',f,n,repr(a[:80]));bad+=1;return
    open(p+f,'w').write(s.replace(a,b))
def pairs(md,skip=()):
    for m in re.finditer(r"## (\d+)\. ([\w/.-]+):[^\n]*\nOLD:\n```\n(.*?)\n```\nNEW:\n```\n(.*?)\n```",open(md).read(),re.S):
        if int(m[1]) in skip: continue
        rep(m[2],m[3],'' if m[4]=='(nothing)' else m[4],1)
    return
t=open(S+'ROOMW/changes.md').read()
pairs(S+'ROOMW/changes.md',(7,))
pairs(S+'ROOMW/changes2.md',(20,))
if os.path.exists(S+'ROOMW/changes3.md'): pairs(S+'ROOMW/changes3.md')
if os.path.exists(S+'ROOMW/changes4.md'): pairs(S+'ROOMW/changes4.md')
if os.path.exists(S+'ROOMW/changes5.md'): pairs(S+'ROOMW/changes5.md')
if os.path.exists(S+'ROOMW/changes6.md'): pairs(S+'ROOMW/changes6.md')
ans=re.search(r"## 9\..*?```\n(.*?)\n```",t,re.S)[1]
rep('src/lore.js',"const ANS={","const ANS={"+ans+",")
rep('src/lore.js',"purpose:['rm4-odd','rm4-clerk','rm5-tally']}","purpose:['rm4-odd','rm4-clerk','rm5-tally'],whose:['wy2-boat'],dish:['wy2-gus','wy5-oil'],numbers:['wy5-ink']}")
T=lambda f:'<script src=%s></script>'%f
rep('index.html',T('data/lore/_index.js'),T('data/beliefs.js')+T('data/lore/_index.js'))
rep('index.html',T('data/lore/people.js'),''.join(T('data/lore/'+f+'.js') for f in['people','room','room-talk','why','why-talk']))
rep('index.html',T('src/lore.js'),T('src/lore.js')+T('src/sitters.js'))
rep('index.html',T('src/main.js'),T('src/belief.js')+(T('src/why.js') if os.environ.get('WHY') else '')+T('src/trip.js')+T('src/main.js'))
rep('src/main.js',"typeof Family!=='undefined'&&Family,typeof Lore!=='undefined'&&Lore,","typeof Sitters!=='undefined'&&Sitters,typeof Family!=='undefined'&&Family,typeof Lore!=='undefined'&&Lore,typeof Belief!=='undefined'&&Belief,"+("typeof Why!=='undefined'&&Why," if os.environ.get('WHY') else ''))
src=open(S+'SIT/lead.py').read().split('\n')
for l in src:
    if l.startswith("rep('src/lore.js',") and 'const ANS' not in l: exec(l)
print('faults',bad);sys.exit(bad>0)
