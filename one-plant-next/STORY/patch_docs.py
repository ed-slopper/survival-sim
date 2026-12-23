# two corrections in the plan files. python3 patch_docs.py /home/user/game-plan   (not applied by STORY)
import sys
g=sys.argv[1]+'/'
R=[('STORY-main-thread.md','| 5 | early-1 | Supermarket telephone, second land |','| 5 (after the radio in the third land) | early-1 | Supermarket telephone, second land, dead until then |'),
('STORY.md','She kept the plant alive. One line down from her is you.','She kept the plant alive. You are on none of the lines under her (see STORY-why-you.md).')]
T={}
for f,a,b in R:
    T.setdefault(f,open(g+f,encoding='utf8').read())
    if T[f].count(a)!=1:sys.exit('nothing written: %d times in %s: %s'%(T[f].count(a),f,a[:50]))
    T[f]=T[f].replace(a,b)
for f in T:open(g+f,'w',encoding='utf8').write(T[f])
print(len(R),'corrections')
