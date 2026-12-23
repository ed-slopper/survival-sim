# papers for things you read. Run: python3 make.py   (writes the png files beside it)
import numpy as np
from PIL import Image
def noise(w,h,s,seed):
    r=np.random.default_rng(seed);g=r.random((h//s+3,w//s+3));y,x=np.mgrid[0:h,0:w]/s;i=y.astype(int);j=x.astype(int);u=y-i;v=x-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
    return (g[i,j]*(1-v)+g[i,j+1]*v)*(1-u)+(g[i+1,j]*(1-v)+g[i+1,j+1]*v)*u
def fb(w,h,s,seed): return noise(w,h,s,seed)*.55+noise(w,h,max(2,s//2),seed+1)*.3+noise(w,h,max(1,s//4),seed+2)*.15
def hx(c): return np.array([int(c[i:i+2],16) for i in(1,3,5)],float)
def ramp(v,cols):  # v 0..1 to flat steps, no blending
    k=np.clip((v*len(cols)).astype(int),0,len(cols)-1);return np.array([hx(c) for c in cols])[k]
def edge(w,h,seed,rough=1.6,torn=()):
    """distance in from a slightly uneven edge. torn: sides that were ripped"""
    n=lambda L,s,q,a:(noise(L,1,s,q)[0]-.5)*2*a
    o=[n(w,23,seed,rough),n(w,23,seed+3,rough),n(h,23,seed+5,rough),n(h,23,seed+7,rough)]
    for i,s in enumerate('tblr'):
        if s in torn:
            L=w if i<2 else h;o[i]=o[i]*1.6+n(L,9,seed+i*9,2.2)+n(L,3,seed+i*9+1,1.5)
    y,x=np.mgrid[0:h,0:w].astype(float)
    return np.minimum.reduce([y-3-o[0][x.astype(int)],h-6-y-o[1][x.astype(int)],x-3-o[2][y.astype(int)],w-4-x-o[3][y.astype(int)]])
def sheet(name,w,h,cols,seed,line='#6e4a34',torn=(),folds=(),holes=(),stain=None,ink=None,rough=1.6,corner=None,wear=.35):
    d=edge(w,h,seed,rough,torn);y,x=np.mgrid[0:h,0:w]
    v=.62+(fb(w,h,46,seed+20)-.5)*.55+(noise(w,h,2,seed+31)-.5)*.10-np.clip((14-d)/14,0,1)*wear*(.4+fb(w,h,20,seed+5))
    for ax,p in folds:
        q=(x if ax=='x' else y)-p;v+=np.where(q==0,-.2,0)+np.where(q==1,.16,0)-np.clip(1-abs(q)/7,0,1)*.07
    if stain:
        cx,cy,r=stain;q=np.hypot((x-cx),(y-cy)*1.04)+(noise(w,h,9,seed+77)-.5)*3;v-=np.where(abs(q-r)<1.1,.17*(noise(w,h,12,seed+80)>.36),0)+np.where(q<r,.05,0)
    im=ramp(v,cols);a=np.where(d>=0,255,0)
    if ink: ink(im,x,y,d)
    lit=(d>=1)&(d<2.2);im[lit]=im[lit]*.6+hx(cols[-1])*.4
    im[(d>=0)&(d<1)]=hx(line)
    for cx,cy,r in holes:
        q=np.hypot(x-cx,y-cy);a=np.where(q<r,0,a);im[(q>=r)&(q<r+1)]=hx(line)*.7+hx(cols[1])*.3
    if corner:  # turned down corner, bottom right
        s=corner;q=(w-5-x)+(h-7-y);a=np.where(q<s,0,a);b=(q>=s)&(x>w-5-s)&(y>h-7-s);im[b]=hx(cols[1]);im[b&(q<s+1)]=hx(line);im[b&(x==w-4-s)]=hx(cols[0]);im[b&(y==h-6-s)]=hx(cols[0])
    # a hard little shadow under it
    out=np.zeros((h,w,4));sh=np.roll(a,(2,1),(0,1));sh[:2]=0;out[...,:3]=hx('#1f121a');out[...,3]=np.where(sh>0,96,0);m=a>0;out[m,:3]=im[m];out[m,3]=255
    Image.fromarray(out.clip(0,255).astype('uint8'),'RGBA').save(name+'.png',optimize=True);return out
CREAM=['#c9a877','#d9bd8c','#e6cd9f','#efdbb3','#f4e4c2','#f8ecd0'];WHITE=['#b9b4a4','#cfcab8','#dedaca','#e9e6d8','#f0eee2','#f7f5ec'];CARD=['#b89566','#cdab78','#dcbf8c','#e6cd9c','#ecd7aa','#f2e1ba'];BLUEP=['#93a3b3','#aab8c4','#bdc9d1','#ccd6da','#d8e0e2','#e4eaea']
W,H=208,232
sheet('letter',W,H,CREAM,11,folds=[('y',78),('y',154)],stain=(168,196,17),corner=11)
sheet('letter2',W,H,['#c4a884','#d6be98','#e2ceac','#ead9bb','#f0e2c8','#f5ebd6'],29,folds=[('x',104),('y',116)],torn='b')
def ruled(im,x,y,d):
    m=(y>30)&((y-31)%11==0)&(d>1);im[m]=im[m]*.72+hx('#5f86a8')*.28
    m=(x==27)&(d>1);im[m]=im[m]*.55+hx('#c0503e')*.45
sheet('exercise',W,H,WHITE[:],47,line='#7a7466',ink=ruled,holes=[(13,48,3),(13,112,3),(13,178,3)],torn='l',wear=.25)
def bars(im,x,y,d):
    g=((y-14)//11%2==0)&(y>14)&(y<H-16)&(x>17)&(x<W-18);im[g]=im[g]*.86+hx('#7fb08a')*.14
    for q in(16,W-17):
        m=(x==q)&(y%3!=0);im[m]=im[m]*.7+hx('#8a8474')*.3
sheet('log',W,H,WHITE,61,line='#7a7466',ink=bars,holes=[(9,k,2.6) for k in range(17,H-10,14)]+[(W-10,k,2.6) for k in range(17,H-10,14)],rough=.7,wear=.18)
def scratch(im,x,y,d):
    m=(noise(W,H,3,401)>.93)&((x+y*2)%7<2);im[m]=im[m]*.5+hx('#aab2b6')*.5
sheet('lead',W,H,['#3c4048','#454a52','#4e545c','#565d65','#5f676e','#69727a'],301,line='#23262c',ink=scratch,folds=[('x',70),('x',139)],rough=2.4,wear=.5)
CW,CH=208,148
def card(im,x,y,d):
    m=(y==27)&(d>1);im[m]=im[m]*.4+hx('#b3432c')*.6
    m=(y>36)&((y-38)%11==0)&(d>1);im[m]=im[m]*.74+hx('#7a86a0')*.26
    q=np.hypot(x-178,(y-122)*1.35);n=noise(CW,CH,3,5);t=(q<15)&(np.sin(q*2.1+n)>.25)&(noise(CW,CH,6,8)>.33);im[t]=im[t]*.8+hx('#4a3428')*.2   # a thumb with grease on it
sheet('card',CW,CH,CARD,83,ink=card,holes=[(104,10,3)],rough=.7,wear=.4)
sheet('note',168,132,CREAM,97,torn='tb',folds=[('x',84)],wear=.4)
sheet('slip',150,60,CREAM,103,torn='lr',wear=.3);sheet('slip2',150,60,['#c4a884','#d6be98','#e2ceac','#ead9bb','#f0e2c8','#f5ebd6'],131,torn='lb',wear=.3);sheet('slip3',150,60,WHITE,151,torn='rb',line='#7a7466',wear=.3)
sheet('bit',112,64,WHITE,171,rough=.9,line='#7a7466',wear=.25);sheet('bit2',112,64,CARD,181,rough=.9,wear=.3);sheet('bit3',112,64,BLUEP,191,rough=.9,line='#56646e',wear=.25)
# the table the board lies on: a big old map turned over, so you see its folds
def board():
    w,h=420,300;y,x=np.mgrid[0:h,0:w];v=.55+(fb(w,h,70,5)-.5)*.5+(noise(w,h,2,6)-.5)*.08
    for p in(105,210,315):
        q=x-p;v+=np.where(q==0,-.14,0)+np.where(q==1,.13,0)-np.clip(1-abs(q)/10,0,1)*.05
    for p in(100,200):
        q=y-p;v+=np.where(q==0,-.14,0)+np.where(q==1,.13,0)-np.clip(1-abs(q)/10,0,1)*.05
    im=ramp(v,['#b9986c','#c8a87a','#d3b588','#dcc196','#e3cba3','#ead5b0']);Image.fromarray(im.astype('uint8')).save('board.png',optimize=True)
board()
# plates and walls stretch, so they are cut in nine: 48 px, corners 14
def nine(name,cols,seed,screw=None,line='#2b1a1c',rim=None):
    n=48;y,x=np.mgrid[0:n,0:n];d=np.minimum.reduce([x,y,n-1-x,n-1-y]);v=.5+(fb(n,n,12,seed)-.5)*.5+(noise(n,n,2,seed+3)-.5)*.16;im=ramp(v,cols);im[(d==1)&((y<n/2)|(x==1))]=hx(rim or cols[-1]);im[(d==1)&((y>n/2)|(x==n-2))]=hx(cols[0]);im[d==0]=hx(line)
    if screw:
        for cx in(7,n-8):
            for cy in(7,n-8):
                q=np.hypot(x-cx,y-cy);im[q<3.2]=hx(line);im[q<2.4]=hx(screw);im[(q<2.4)&(x-cx==y-cy)]=hx(line);im[(abs(x-cx+1)<1)&(abs(y-cy+1)<1)]=hx(cols[-1])
    a=np.where((d==0)&(((x<1)&(y<1))|((x<1)&(y>n-2))|((x>n-2)&(y<1))|((x>n-2)&(y>n-2))),0,255);Image.fromarray(np.dstack([im,a]).astype('uint8'),'RGBA').save(name+'.png',optimize=True)
nine('plate',['#8a6428','#a67c34','#bd9242','#cda552','#e2c070'],3,'#e9d08a',rim='#f6e0a0')
nine('wall',['#5b5058','#6d6066','#7c6e72','#887a7c','#978a88'],9)
nine('screen',['#0c1a1c','#0e2022','#102426','#122a2a'],15,line='#07090e',rim='#2f5a52')
# the string and its pin
p=Image.new('RGBA',(9,11));D=['...rrr...','..rRRRr..','.rRwRRRr.','.rRRRRDr.','.rRRRDDr.','..rDDDr..','...rrr...','....g....','....g....','....g....','.........']
for j,r in enumerate(D):
    for i,c in enumerate(r):
        if c!='.':p.putpixel((i,j),{'r':(60,18,24,255),'R':(192,58,44,255),'w':(255,190,160,255),'D':(140,38,36,255),'g':(70,62,70,255)}[c])
p.save('pin.png')
