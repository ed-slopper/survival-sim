# One recipe for every small thing on screen: leather edge, cream stitching, brass corners, a gold line, dark cloth inside.
from PIL import Image
import os,random
U=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';O=U+'mix/';os.makedirs(O,exist_ok=True)
H=lambda c:tuple(int(c[i:i+2],16) for i in(1,3,5))+(255,)
OUT,LD,LM,LH=map(H,('#2b1420','#6a3626','#8e4f30','#b5713f'));ST,STD=H('#f3dcae'),H('#c39a66');GO,GH,GD=map(H,('#d8973a','#f8d06a','#8c4c26'));IN,IN2,IN3=map(H,('#221a34','#2b2140','#150f22'));LE,LL=H('#4a8f38'),H('#8fd05a');PA,PD=H('#f7ebc8'),H('#e2c894')
def panel(w,h,sh=3,inside=(IN,IN2,IN3),gold=1,rim=4,leaf=0,gap=0):
    im=Image.new('RGBA',(w,h+sh),(0,0,0,0));p=im.load()
    for y in range(h):          # soft shadow under it
        for x in range(w):
            if not((x in(0,w-1))and(y in(0,h-1))): p[x,y+sh]=(24,12,30,110)
    for y in range(h):
        for x in range(w):
            d=min(x,y,w-1-x,h-1-y)
            if (x in(0,w-1))and(y in(0,h-1)): p[x,y]=(0,0,0,0) if sh==0 or y==0 else (24,12,30,110);continue
            lit=min(x,y)==d
            if d==0:c=OUT
            elif d<rim:
                c=LH if d==1 and lit else LD if d==rim-1 or (d==1 and not lit) else LM
            elif d==rim:c=OUT
            elif gold and d==rim+1:c=GH if lit else GO
            else:
                if inside is None: c=(0,0,0,0)
                else:
                    c=inside[0]
                    if lit and d==rim+1+gold:c=inside[2]
                    elif (x+y)%4==0:c=inside[1]
            p[x,y]=c
    # running stitch along the middle of the leather
    if rim>=3:
        m=rim//2
        def line(n,f):
            for i in range(rim+2,n-rim-2):
                if (i-rim)%5<3: f(i,ST if (i-rim)%5<2 else STD)
        line(w,lambda i,c:(p.__setitem__((i,m),c),p.__setitem__((i,h-1-m),c)));line(h,lambda i,c:(p.__setitem__((m,i),c),p.__setitem__((w-1-m,i),c)))
        # brass on the corners
        k=rim+2
        for y in range(k):
            for x in range(k-0):
                if 0<x+y<k+1:
                    c=GH if x+y<3 else GO if x+y<k else GD
                    for a,b,f in((x,y,0),(w-1-x,y,0),(x,h-1-y,1),(w-1-x,h-1-y,1)): p[a,b]=c if x and y else OUT
        for a,b in((2,2),(w-3,2),(2,h-3),(w-3,h-3)): p[a,b]=OUT
    if leaf:
        for a,b,c in((0,1,LE),(1,0,LL),(1,1,LE),(2,0,LL),(2,1,LE),(3,1,LL),(1,2,LE),(4,0,LL),(4,1,LE),(5,0,LL),(5,1,LE),(4,2,LE),(3,2,LE)):
            x=w-15+a;y=h-2+b
            if y<h+sh:p[x,y]=c
    return im
panel(82,82,leaf=0).save(O+'small.png')
s=panel(22,22,0,rim=2,gold=0);s.save(O+'slot.png')
# the tool in your hand sits on lit cloth
on=panel(22,22,0,(H('#e8a03c'),H('#f2b654'),H('#b8642c')),rim=2,gold=1);q=on.load()
for y in range(5,17):
    for x in range(5,17):
        r=(x-10.5)**2+(y-10.5)**2
        if r<12 or (r<22 and (x+y)%2): q[x,y]=H('#ffe08a')
on.save(O+'slot_on.png')
# the talk sheet keeps its torn paper and gains the same stitching and brass
t=Image.open(U+'notebook/sheet.png').convert('RGBA');p=t.load();w,h=128,128
for i in range(12,w-12):
    if i%5<3:
        c=H('#a8683e') if i%5<2 else H('#c98f5a')
        for a,b in((i,6),(i,h-8),(6,i),(w-7,i)):
            if p[a,b][3]==255:p[a,b]=c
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
warm(U+'dug/dial.png',O+'dial.png');warm(U+'dug/ring.png',O+'ring.png')
