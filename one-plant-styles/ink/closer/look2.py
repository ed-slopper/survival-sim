from PIL import Image
import json
B='/home/user/game-plan/one-plant-styles/ink/pieces/book/';W=1700;s=Image.new('RGB',(W,2300),(160,146,92))
def put(n,x,y,k=1):
    i=Image.open(B+n+'.webp').convert('RGBA');i=i.resize((int(i.width*k),int(i.height*k)),1);s.paste(i,(x,y-i.height),i)
for r,k in enumerate(['meadow','blue','clover','gold','silver']):
    x=(r%5)*340
    p=Image.open(B+'patch %s.webp'%k).resize((165,165));[s.paste(p,(x+a*165,190+b*165)) for a in(0,1) for b in(0,1)]
    put('grass %s low'%k,x+5,170);put('grass %s tall'%k,x+110,170);put('grass %s eaten'%k,x+240,60)
x=0
for n in['spade','cutting','seed','water','hand','grass seed','axe']:put('icon '+n,x+10,650,1);put('icon '+n,x+110,650,.45);x+=160
put('earth heap',1150,650);put('earth heap small',1320,650);put('toadstools',1430,650);put('reed plumes',1500,540)
d=Image.open('dug.png');C=128
# a dug shape, three depths, squashed as the land does
shape=["1101","1111","0110"]
for D in range(3):
    o=Image.new('RGBA',(5*96,4*96),(0,0,0,0))
    for b,row in enumerate(shape):
        for a,v in enumerate(row):
            if v=='0':continue
            g=lambda q,w:0<=q<3 and 0<=w<4 and shape[q][w]=='1'
            m=g(b-1,a)|g(b,a+1)<<1|g(b+1,a)<<2|g(b,a-1)<<3
            t=d.crop((m*C,D*C,m*C+C,D*C+C));o.alpha_composite(t,(40+a*96-16,40+b*96-16))
    for b in range(3):
        for a in range(4):
            if shape[b][a]=='0':continue
            for q,(dx,dy) in enumerate(((-1,-1),(1,-1),(1,1),(-1,1))):
                if g(b,a+dx) and g(b+dy,a) and not g(b+dy,a+dx):
                    pass
            # the wall tile's own test: open beside, open beside-above, wall above
            for q,(dx,dy) in enumerate(((-1,-1),(1,-1),(1,1),(-1,1))):
                if not g(b+dy,a) and g(b,a+dx) and g(b+dy,a+dx):
                    k=D*4+q;t=d.crop((k*C,3*C,k*C+C,4*C));o.alpha_composite(t,(40+a*96-16,40+b*96-16))
    f=o;s.paste(f,(10+D*560,700),f);f=o.resize((480,230),1);s.paste(f,(10+D*560,1070),f)
s.crop((0,0,W,1320)).save('v.png')
