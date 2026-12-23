# FOOD: edible plants, eating, eggs and milk, the family table, what food turns into.
# python3 patch.py <copy of the game>. Every text must be there exactly once, else nothing is written
import sys,os
g=sys.argv[1]+'/';d=os.path.dirname(os.path.abspath(__file__))+'/'
R=[
('index.html','<script src=src/pale.js></script>','<script src=src/pale.js></script><script src=src/food.js></script>'),
('index.html','<script src=src/homes.js></script>','<script src=src/homes.js></script><script src=src/food-draw.js></script>'),
('src/main.js',"typeof Family!=='undefined'&&Family,","typeof Food!=='undefined'&&Food,typeof Family!=='undefined'&&Family,"),
('src/bag.js',"d:'Cook it at the fire.'+(G.hp<G.maxHp?' Or eat it now, and mend a heart.':''),eat:G.hp<G.maxHp?()=>Wild.eat(id):null})","d:Food.say(id),eat:()=>Wild.eat(id)})"),
('src/family.js','*1.7*(1-Math.max(fill,total/(this.MAX-10)))','*1.7*Food.plenty(n)*(1-Math.max(fill,total/(this.MAX-10)))'),
('src/family.js','chance(.1+S.charm*.015)','chance((.1+S.charm*.015)*Food.plenty(n))'),
('src/family.js','p=Math.min(.55,few+(lonely.get(k)||0)*.05)','p=Math.min(.55,few+(lonely.get(k)||0)*.05)*Food.welcome(k)'),
('src/mutate.js',"+(s.id===G.seedSel?60:0);if(v<bv)","+(s.id===G.seedSel?60:0)+(s.look.eat?60:0);if(v<bv)"),
]
T={};bad=0
for f in('food.js','food-draw.js'):
    if os.path.exists(g+'src/'+f):bad+=1;print('FAULT exists already',f)
for f,a,b in R:
    if f not in T:T[f]=open(g+f,encoding='utf8',newline='').read()
    c=T[f].count(a)
    if c!=1:bad+=1;print('FAULT',c,f,a[:80]);continue
    T[f]=T[f].replace(a,b)
if bad:sys.exit('nothing written, faults: %d'%bad)
for f in('food.js','food-draw.js'):T['src/'+f]=open(d+f,encoding='utf8').read()
for f in T:open(g+f,'w',encoding='utf8',newline='').write(T[f])
print(len(R),'replacements, 2 new files, 0 faults')
