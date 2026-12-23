import json,random
from PIL import Image,ImageDraw
d=json.load(open('pic/holes.json'));D=d['D'];h=lambda c:tuple(int(c[i:i+2],16) for i in(1,3,5))
rows={}
for r,w,hh,p in d['out']:rows.setdefault(r,[]).append(Image.frombytes('RGBA',(w,hh),bytes(p)))
def sheet(names,out,k=3):
    W=5*110;H=sum(max(i.height for i in rows[n])+6 for n in names);im=Image.new('RGB',(W,H),h(D[2]));px=im.load();random.seed(1)
    for _ in range(W*H//9):px[random.randrange(W),random.randrange(H)]=h(D[random.choice([1,2,2,3])])
    y=3
    for n in names:
        for i,s in enumerate(rows[n]):im.paste(s,(i*110+(110-s.width)//2,y),s)
        y+=max(i.height for i in rows[n])+6
    im.resize((W*k,H*k),0).save(out)
sheet(['hole2','hole5','pit9','dug0','dug1','dug2','wet1','wet2'],'pic/_h1.png')
sheet(['sag0','sag1','sag2','pit1','pit3','pit5','heap','strands'],'pic/_h2.png')
