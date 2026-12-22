# Buttons, tabs and arrows as sewn felt patches: dark edge, felt with a soft weave, cream running stitch, a thick lower lip.
# The middle is drawn so it tiles every 5 px, so stitches stay even at any width. Run: python3 cloth.py
from PIL import Image
import os
O=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/mix/'
H=lambda c:tuple(int(c[i:i+2],16) for i in(1,3,5))+(255,)
mix=lambda a,b,t:tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))+(255,)
W,K=(255,244,214,255),(24,12,32,255)
SOFT=.3
OUT=H('#2b1420');SH=(24,12,30,95)
def corner(x,y,w,h,k):return min(x,w-1-x)+min(y,h-1-y)<k
def patch(col,stitch,hi=0,w=36,h=26,lip=3,k=3,tab=0,sew=1):
    """w,h without shadow; corner cells are 8 px, the middle is 20 px wide"""
    c=H(col);c=mix(c,W,.12*hi);top,dk,dk2=mix(c,W,.24),mix(c,K,.22),mix(c,K,.46);st=mix(c,H(stitch),SOFT);std=mix(c,st,.6)  # thread close to the felt's own colour, so the words stand out
    sh=0 if tab else 2;im=Image.new('RGBA',(w,h+sh),(0,0,0,0));p=im.load();H0=h+40 if tab else h
    solid=lambda x,y:0<=x<w and 0<=y<H0 and not corner(x,y,w,H0,k)
    if sh:
        for y in range(h):
            for x in range(w):
                if solid(x,y):p[x,y+sh]=SH
    for y in range(h):
        for x in range(w):
            if not solid(x,y):continue
            edge=not(solid(x-1,y) and solid(x+1,y) and solid(x,y-1) and solid(x,y+1))
            if edge:p[x,y]=OUT;continue
            v=c
            if (x*3+y*2)%5==0:v=mix(c,W,.055)           # weave
            elif (x+y*2)%5==0:v=mix(c,K,.05)
            if not solid(x,y-2) or not solid(x-1,y-1):v=top
            if not tab and y>=h-1-lip:v=dk2 if y>h-1-lip else dk
            p[x,y]=v
    # stitches: 3 on, 2 off, with a shaded end and a small dent under each
    a=3;b=h-lip-4
    if not sew:return im
    for x in range(5,w-5):
        if (x-8)%5<3:
            for y in((a,) if tab else (a,b)):p[x,y]=st if (x-8)%5<2 else std;p[x,y+1]=mix(p[x,y+1],K,.1)
    for y in range(a+2,h if tab else b-1):
        if (y-a)%5 in(2,3,4):
            for x in(3,w-4):p[x,y]=st if (y-a)%5<4 else std
    return im
P={'btn':('#3b3560','#e9c98a'),'btn_on':('#a63a2c','#ffe2a0'),'go':('#a63a2c','#ffe2a0')}
for n,(c,s) in P.items():patch(c,s).save(O+n+'.png')
patch('#3b3560','#ffe2a0',1.6).save(O+'btn_h.png');patch('#a63a2c','#fff0c0',1.4).save(O+'go_h.png')
# small buttons are too low for stitches
for n,c,g in(('mini','#3b3560',0),('mini_h','#3b3560',1.6),('mini_on','#a63a2c',0)):patch(c,c,g,24,20,2,3,0,0).save(O+n+'.png')
for i,c in enumerate(['#4d7a3c','#b0532e','#b98a2a','#6b4a86','#2f7480','#8a3b4c','#4a4258']):patch(c,'#f3dcae',h=24,tab=1).save(O+f'tab{i+1}.png')
patch('#f7ebc8','#b9502f',h=24,tab=1).save(O+'tab_on.png')
# small square arrow button
for n,hi in(('arrow',0),('arrow_h',1.6)):
    im=patch('#3b3560','#3b3560',hi,13,12,2,2).crop((0,0,13,12)).copy()
    q=Image.new('RGBA',(13,12),(0,0,0,0));p=q.load();c=mix(H('#3b3560'),W,.12*hi)
    for y in range(12):
        for x in range(13):
            if corner(x,y,13,12,2):continue
            e=x in(0,12) or y in(0,11) or corner(x,y,13,12,3)
            p[x,y]=OUT if e else mix(c,W,.24) if y==1 else mix(c,K,.46) if y==10 else c
    for x,y in((7,2),(6,3),(5,4),(4,5),(5,6),(6,7),(7,8)):
        p[x,y]=p[x+1,y]=H('#ffe2a0')
        if y<9:p[x+1,y+1]=mix(c,K,.4) if p[x+1,y+1]==c else p[x+1,y+1]
    q.save(O+n+'.png')
