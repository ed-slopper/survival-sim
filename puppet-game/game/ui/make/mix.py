# The talk sheet and the green ring of the clock. The knitted frames, slots and dial are made by knit.py, buttons by cloth.py, the name by logo.py.
from PIL import Image
import os,random
U=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';O=U+'mix/';os.makedirs(O,exist_ok=True)
H=lambda c:tuple(int(c[i:i+2],16) for i in(1,3,5))+(255,)
OUT,LD,LM,LH=map(H,('#2b1420','#6a3626','#8e4f30','#b5713f'));ST,STD=H('#f3dcae'),H('#c39a66');GO,GH,GD=map(H,('#d8973a','#f8d06a','#8c4c26'));IN,IN2,IN3=map(H,('#221a34','#2b2140','#150f22'));LE,LL=H('#4a8f38'),H('#8fd05a');PA,PD=H('#f7ebc8'),H('#e2c894')
# the talk sheet keeps its torn paper and gains brass corners and one unbroken pressed line
t=Image.open(U+'notebook/sheet.png').convert('RGBA');p=t.load();w,h=128,128
for i in range(11,w-11):
    for a,b,c in((i,6,'#d3b483'),(i,7,'#fff6dc'),(i,h-8,'#d3b483'),(i,h-7,'#fff6dc'),(6,i,'#d3b483'),(7,i,'#fff6dc'),(w-7,i,'#d3b483'),(w-6,i,'#fff6dc')):
        if p[a,b][3]==255:p[a,b]=H(c)
for y in range(9):
    for x in range(9):
        if x+y<9:
            c=OUT if x+y==8 or x==0 or y==0 else GH if x+y<4 else GO if x+y<7 else GD
            for a,b in((x+2,y+2),(w-3-x,y+2),(x+2,h-4-y),(w-3-x,h-4-y)): p[a,b]=c
for a,b in((4,4),(w-5,4),(4,h-6),(w-5,h-6)): p[a,b]=OUT
t.save(O+'sheet.png')
# the clock face goes from sea green to the same dark cloth
def warm(src,dst):
    im=Image.open(src).convert('RGBA');p=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=p[x,y]
            if a and g>r and b>=r and r<60 and g<80: k=(g+b)/2/45;p[x,y]=(min(255,int(34*k)),min(255,int(26*k)),min(255,int(52*k)),a)
    im.save(dst)
warm(U+'dug/ring.png',O+'ring.png')  # the dial, slots and frames are made by knit.py
# the photograph frame: its worn edge read as a dashed line, so the edge is made whole
t=Image.open(U+'notebook/port.png').convert('RGBA');p=t.load()
for y in range(14,70):p[4,y]=p[77,y]=H('#a37a52');p[5,y]=H('#f7ebc8');p[74,y]=H('#e2c894')
for x in range(12,70):p[x,74]=H('#e2c894')
t.save(O+'port.png')
