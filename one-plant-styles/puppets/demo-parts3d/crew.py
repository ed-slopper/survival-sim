# who wears what; the same sums as folk.js in the page. person(look) -> pieces with colour and place, bones
import json,os
LOOKN=json.load(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/crew.json'))
UNT={'boots':'boot','hands':'skin','glasses':None,'bibdet':None,'apron':None,'hat4':None}
def wear(L):
    h=L['head'];t=L.get('top',0);hat=L.get('hat');W=[('boots',L.get('bootC','#6b4630')),('pants',L['pantC']),('hands',L['skin']),('head%d'%h,L['skin']),('head%di'%h,L['eyeC']),('brow%d'%h,L.get('browC',L['hairC']))]
    if t!=5:W.append(('top%d'%t,L['topC']))
    else:W.append(('top5',L.get('shirtC','#e8dcc4')))
    if t in(0,2,4,5,6):W.append(('trim%d'%t,L.get('trimC',L['topC'])))
    if t in(0,2,3,4,5):W.append(('det%d'%t,None))
    hr=L.get('hair')
    if hr is not None:
        W.append(('hair%d'%hr,L['hairC']))
        if hat is None:W.append(('hair%dt'%hr,L['hairC']))
        if hr in(4,6,9):W.append(('hair%db'%hr,L.get('bandC','#b8463a')))
    for b in L.get('beard',[]):W.append((b,L['hairC']))
    if hat is not None:
        W.append(('hat%d'%hat,L.get('hatC')if hat!=4 else None))
        if hat in(0,4):W.append(('hat%db'%hat,L.get('bandC','#5a4030')))
    for k,c in(('skirt0','skirtC'),('skirt1','skirtC'),('scarf','scarfC'),('shawl','shawlC'),('bib','pantC'),('bibdet',None),('apron',None),('glasses',None)):
        if k in L.get('add',()):W.append((k,L.get(c)if c else None))
    return W
