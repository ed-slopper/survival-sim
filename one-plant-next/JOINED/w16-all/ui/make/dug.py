# "Dug up": carved stone casing, brass and enamel from under the mud
from fx import *
import sys
T=Theme('dug')
ST=ramp('#24192b','#43323f','#6b5460','#947a7e','#bb9f91','#dcc4a2','#f3e3bd');BR=ramp('#2b1420','#552a22','#8c4c26','#bd7c30','#e3ae48','#f8d97c','#fff6c0')
EN=ramp('#0c191f','#10232a','#152d34','#1b3a40','#25504f','#3a7268');RE=ramp('#2a0d1a','#551524','#8c2430','#bd3f38','#df6a4c','#f7a77a');GR=ramp('#1c2b1c','#2f4a26','#4a7030','#74a03e','#a8cc5a');AM=ramp('#4a1f1c','#8e4420','#d07c28','#f2b244','#ffdf80','#fff8cc')
def chips(p,n,x0,x1,far,seed,r=(1.2,2.8)):
    g=np.random.default_rng(seed)
    for side in range(4):
        for i in range(n):
            c=g.uniform(x0,x1);q=g.uniform(*r);x,y=[(c,0),(c,far),(0,c),(far,c)][side];p.cut(p.disc(x,y,q,q*.8 if side<2 else q))
def moss(p,x,y,r,seed):
    g=np.random.default_rng(seed)
    for i in range(int(r*3)):
        a,b=x+g.normal(0,r*.55),y+g.normal(0,r*.35)
        if 0<=int(b)<p.h and 0<=int(a)<p.w and p.m[int(b),int(a)]>=0:p.dome(a,b,g.uniform(1,1.9),GR,p.z[int(b),int(a)]+.3,g.uniform(-.6,.8))
def rosette(p,cx,cy,r,z):
    p.solid(p.disc(cx,cy,r),BR,z,1.5,1.1);p.carve(p.disc(cx,cy,r-1.7),1.4)
    for i in range(8):
        a=i*np.pi/4;p.dome(cx+np.cos(a)*(r-3.3),cy+np.sin(a)*(r-3.3),1.35,BR,z+.6,.3)
    p.dome(cx,cy,1.9,RE,z+1.6,.6)
def frame(C=20,L=64,seed=3):
    N=2*C+L;p=Pix(N,N+4,seed);h=N;ns=np.pad(pn(L,L,1.3,seed),((0,h),(0,h)),mode='wrap')
    ns=np.roll(ns[:h,:N],(C,C),(0,1));ns=np.vstack([ns,ns[:4]])
    b=p.box(0,0,N,h);w=13
    p.solid(b,ST,0,2,1.3,ns*.75);inn=p.box(w,w,N-2*w,h-2*w)
    # two flutes run round the casing
    for a in(4,8):
        q=p.box(a,a,N-2*a,h-2*a)&~p.box(a+2,a+2,N-2*a-4,h-2*a-4);p.carve(q,1.7);p.tone(q,-.9)
    # cracks
    for cx,cy,dx,dy,n in((C+19,1,.35,1,10),(C+50,h-12,-.3,1,10),(1,C+40,1,.4,10),(N-12,C+12,1,-.3,9)):
        for i in range(n):p.tone(p.box(int(cx+dx*i+(i*7%3)/2),int(cy+dy*i),1,1),-2.2)
    # corner blocks with a brass rosette, like old door casings
    for x in(0,N-C+3):
        for y in(0,h-C+3):
            q=p.rbox(x,y,C-3,C-3,1);p.solid(q,ST,3.2,2,1.1,ns*.6,.35);p.carve(p.box(x+3,y+3,C-9,C-9),1.1);rosette(p,x+(C-3)/2,y+(C-3)/2,5.3,4.2)
    cor=np.zeros_like(b)
    for x in(0,N-C+3):
        for y in(0,h-C+3):cor|=p.rbox(x,y,C-3,C-3,1)
    # brass bead, then the enamel
    p.solid(p.box(w,w,N-2*w,h-2*w)&~p.box(w+2,w+2,N-2*w-4,h-2*w-4)&~cor,BR,.6,0,1,None,0,over=True)
    a=p.box(w,w,N-2*w,h-2*w)&~cor
    for x0,y0,W,H,t in((w,w,N-2*w,1,1.4),(w,w,1,h-2*w,1.),(w+1,w+1,N-2*w-2,1,-1.2),(w+1,w+1,1,h-2*w-2,-1),(w,h-w-1,N-2*w,1,-1.2),(N-w-1,w,1,h-2*w,-1),(w+1,h-w-2,N-2*w-2,1,1.6),(N-w-2,w+1,1,h-2*w-2,1.1)):p.tone(p.box(x0,y0,W,H)&a,t)
    f=p.box(w+2,w+2,N-2*w-4,h-2*w-4)&~cor
    d=np.minimum(np.minimum(p.X-w-2,N-w-3-p.X),np.minimum(p.Y-w-2,h-w-3-p.Y))
    p.ink(f,EN,np.clip(d*.7,0,2)+0,0);
    # shadow of the corner blocks and casing on the enamel comes free from the light
    chips(p,4,C+4,N-C-4,N,seed+5);chips(p,1,2,4,N,seed+9,(1.5,2.5));chips(p,1,N-5,N-1,N,seed+1,(1.2,2.2));p.cut(p.box(0,h,N,4))
    for x,y,r,k in((6,2,3,1),(N-8,h-5,4,2),(C+30,h-3,4,5),(3,C+22,3,8),(N-4,C+40,3,6),(C+44,2,3,9)):moss(p,x,y,r,k)
    p.cut(p.box(0,h,N,4));p.sh=(0,4,95,'#1a0f22');return p.img()
T.save('frame',frame())
def lintel(C=9,L=64,seed=8,w=6,field=True):
    N=2*C+L;p=Pix(N,N+3,seed);h=N;ns=np.pad(pn(L,L,1.2,seed),((0,h),(0,h)),mode='wrap')[:h+3,:N]
    p.solid(p.rbox(0,0,N,h,2),ST,0,2,1.2,ns*.7);q=p.box(3,3,N-6,h-6)&~p.box(4,4,N-8,h-8);p.carve(q,1.4);p.tone(q,-.8)
    a=p.box(w-1,w-1,N-2*w+2,h-2*w+2);p.ink(a,BR,1,0)
    p.ink(p.box(w-1,w-1,N-2*w+2,1),BR,1,0);p.ink(p.box(w-1,h-w,N-2*w+2,1),BR,4,0);p.ink(p.box(N-w,w-1,1,h-2*w+2),BR,4,0);p.ink(p.box(w-1,w-1,1,h-2*w+2),BR,2,0)
    d=np.minimum(np.minimum(p.X-w,N-w-1-p.X),np.minimum(p.Y-w,h-w-1-p.Y));p.ink(p.box(w,w,N-2*w,h-2*w),EN,np.clip(d,0,2),0)
    chips(p,4,C+3,N-C-3,N,seed+2,(1.,2.3))
    for x in(1,N-6):
        for y in(1,h-6):p.solid(p.rbox(x,y,5,5,1),BR,2,1,1);p.dome(x+2.5,y+2.5,1.2,BR,3,.5)
    moss(p,C+14,1,3,3);moss(p,C+52,h-2,3,4);p.cut(p.box(0,h,N,3));p.sh=(0,3,95,'#1a0f22');return p.img()
T.save('small',lintel())
def slot(on=0,n=22):
    p=Pix(n,n,4);ns=pn(n,n,1.1,5)
    if on:
        p.solid(p.rbox(0,0,n,n,2),BR,1,1,1.3);p.carve(p.rbox(2,2,n-4,n-4,1),2.4);d=np.hypot(p.X-n/2+.5,p.Y-n/2+.5)
        p.ink(p.rbox(3,3,n-6,n-6,1),AM,4.3-d*.33+np.tile(BAY,(6,6))[:n,:n]*.9,0)
        p.ink(p.box(4,4,5,1)|p.box(4,4,1,4),AM,5,0)
        for x in(0,n-4):
            for y in(0,n-4):p.solid(p.rbox(x,y,4,4,1),BR,3,1,1,t=.6)
    else:
        p.solid(p.box(0,0,n,n),ST,0,1,-1.2,ns*.5,-.6);p.carve(p.box(2,2,n-4,n-4),1.8);q=p.box(3,3,n-6,n-6)
        p.ink(q,EN,np.clip((p.X+p.Y-8)*.12+ns*.5,0,3),-2);p.ink(p.box(3,3,n-6,2)|p.box(3,3,1,n-6),EN,0,-2);p.ink(p.box(4,n-4,n-7,1),EN,4,-2)
    return p.img(line=on)
T.save('slot',slot());T.save('slot_on',slot(1))
def plate(r,edge,C=6,L=32,seed=1,t=0,deep=0,edge2=None):  # an enamel or brass plate held by a rim
    N=2*C+L;h=20;p=Pix(N,h+2,seed);ns=np.pad(pn(L,h+2,1.5,seed),((0,0),(C,C)),mode='wrap')
    p.solid(p.rbox(0,0,N,h,2),edge,0,1,1.4);p.carve(p.rbox(2,2,N-4,h-4,1),1.2);g=np.where(p.Y<h*.3,.55,np.where(p.Y>h*.72,-.55,0));p.solid(p.rbox(3,3,N-6,h-6,1),r,.2,1,.8,None,t+g)
    for x in(4,N-5):
        for y in(4,h-5):p.ink(p.box(x,y,1,1),edge,1,2);p.ink(p.box(x,y+1,1,1),edge,len(edge)-1,2)
    p.sh=(0,2,110,'#1a0f22');return p.img(dith=.12)
T.save('btn',plate(BR,BR,t=-.1));T.save('btn_h',plate(BR,BR,t=.9));T.save('btn_on',plate(RE,BR,t=-.55));T.save('go',plate(RE,BR,t=.42,seed=4));T.save('go_h',plate(RE,BR,t=1.42,seed=4))
def tab(on,C=8,L=48):
    N=2*C+L;h=26;p=Pix(N,h,4);ns=np.pad(pn(L,h,1.3,6),((0,0),(C,C)),mode='wrap');m=p.box(0,0,N,h+4)&(np.minimum(p.X,N-1-p.X)+p.Y>=4)
    p.solid(np.pad(m,((0,3),(0,0)),mode='edge')[:h]&True,ST,0,2,1.2,ns*.7,0 if on else -.9);i=p.box(4,4,N-8,h)&(np.minimum(p.X-4,N-5-p.X)+p.Y-4>=2);p.ink(i,BR,4 if on else 2,0);i=p.box(5,5,N-10,h)&(np.minimum(p.X-5,N-6-p.X)+p.Y-5>=2);p.ink(i,EN,2 if on else 1,0)
    if on:p.dome(N/2,2.6,2.4,BR,4,.6)
    else:p.tone(p.box(0,h-3,N,3),-1.2)
    return p.img()
T.save('tab',tab(0));T.save('tab_on',tab(1))
def port(C=12,L=52):
    N=2*C+L;p=Pix(N,N,2);p.solid(p.rbox(0,0,N,N,3),BR,0,2,1.1);p.carve(p.box(3,3,N-6,N-6),1.5);p.solid(p.box(4,4,N-8,N-8),BR,.4,0,1,t=.3);p.ink(p.box(5,5,N-10,N-10),EN,0,0);p.cut(p.box(6,6,N-12,N-12))
    for i in range(C,N-C,4):
        for m in(p.box(i,1,1,2),p.box(i,N-3,1,2),p.box(1,i,2,1),p.box(N-3,i,2,1)):p.tone(m,-1.3)
    for x in(0,N-9):
        for y in(0,N-9):p.solid(p.rbox(x,y,9,9,2),BR,2,1,1.1);p.dome(x+4.5,y+4.5,2.6,RE,3,.4);p.ink(p.box(x+3,y+3,1,1),RE,5,9)
    return p.img()
T.save('port',port())
def small_port(n=36):  # round thumbnails in the tree sit in a thin brass square
    p=Pix(n,n,2);p.solid(p.rbox(0,0,n,n,1),BR,0,1,1.2);p.ink(p.box(2,2,n-4,n-4),EN,3,0);return p.img()
T.save('cell',small_port());
def cell_on(n=36):
    p=Pix(n,n,2);p.solid(p.rbox(0,0,n,n,1),AM,0,1,1.2,t=.4);p.ink(p.box(2,2,n-4,n-4),AM,1,0);p.ink(p.box(3,3,n-6,n-6),EN,4,0);return p.img()
T.save('cell_on',cell_on())
def field(w=160,h=120):
    a=pn(w,h,7,1)*.7+pn(w,h,1,2)*.35;p=Pix(w,h);p.ink(p.X>=0,EN,2+a+np.tile(BAY,(h//4,w//4))*.5,0)
    g=np.random.default_rng(5)  # fine craze lines in the enamel
    for k in range(7):
        x,y,an=g.uniform(0,w),g.uniform(0,h),g.uniform(0,6.3)
        for i in range(int(g.uniform(14,40))):
            p.ink((p.X==int(x)%w)&(p.Y==int(y)%h),EN,1 if i%5 else 3);an+=g.normal(0,.35);x+=np.cos(an);y+=np.sin(an)
    return p.img(line=False)
T.save('field',field())
def dial(n=32,frames=24):
    o=Image.new('RGBA',(n*frames,n))
    for f in range(frames):
        p=Pix(n,n,3);c=n/2;p.solid(p.disc(c,c,c),BR,0,1.5,1.2);p.carve(p.disc(c,c,c-2.4),1.6);p.ink(p.disc(c,c,c-3),EN,1,0)
        day=6<=f<20;d=np.hypot(p.X+.5-c,p.Y+.5-c);p.ink(p.disc(c,c,8.6),BR,2,0);p.ink(p.disc(c,c,7.8),AM if day else ramp('#141a3a','#1f2a58','#33467f','#5a74b4','#9fb7e4','#eef4ff'),(3.9-d*.32 if day else 2.4-d*.22)+np.tile(BAY,(8,8))[:n,:n],0)
        for i in range(12):
            a=i*np.pi/6
            if i%3==0:continue
            p.ink(p.box(int(c+np.cos(a)*7),int(c+np.sin(a)*7),1,1),BR,1,1)
        a=f/24*2*np.pi+np.pi/2   # noon at the top
        for r in np.arange(0,8.2,.4):
            x,y=c+np.cos(a)*r,c+np.sin(a)*r;p.ink(p.box(int(x-.5),int(y-.5),2,2),BR if day else ramp('#ffffff','#ffffff'),0,3)
        p.dome(c,c,1.7,BR,4,.5);o.paste(p.img(),(f*n,0))
    return o
T.save('dial',dial())
def ring(n=32,steps=17,cols=('#8fd04e','#d9ff8a')):
    o=Image.new('RGBA',(n*steps,n))
    for f in range(steps):
        a=np.zeros((n,n,4),np.uint8);Y,X=np.mgrid[0:n,0:n]+.5-n/2;d=np.hypot(X,Y);an=(np.arctan2(X,-Y)%(2*np.pi))/(2*np.pi);m=(d<=12.1)&(d>=9.1)&(an<=f/(steps-1)+1e-6)
        a[m]=[*hexs(cols[0]),255];a[m&(d>11)]=[*hexs('#4d8a35'),255];a[m&(d<10.2)&(Y<0)]=[*hexs(cols[1]),255];o.paste(Image.fromarray(a),(f*n,0))
    return o
T.save('ring',ring())
def tag(r,n=9,w=13):
    p=Pix(w,n,1);p.solid(p.rbox(0,0,w,n,1),r,0,1,1);return p.img()
T.save('tag',tag(BR));T.save('tag2',tag(EN))
def rule(w=120,h=7):
    p=Pix(w,h,1);c=w/2
    for x in range(w):
        t=abs(x+.5-c)/c
        if t<.97:p.ink(p.box(x,3,1,1),BR,4 if t<.6 else 3 if t<.85 else 2,1);p.ink(p.box(x,4,1,1),BR,1,1)
    p.solid(np.abs(p.X+.5-c)+np.abs(p.Y+.5-3.5)<=3.6,BR,3,2,1);p.dome(c,3.5,1.4,RE,5,.7)
    for q in(-12,12):p.solid(np.abs(p.X+.5-c-q)+np.abs(p.Y+.5-3.5)<=2,BR,3,2,1)
    return p.img(line=False)
T.save('rule',rule())
def thumb(w=8,h=24):
    p=Pix(w,h,1);p.solid(p.rbox(1,0,w-2,h,1),BR,0,1,1.2,t=-.1)
    for y in(4,h-6):p.tone(p.box(2,y,w-4,1),-1.7);p.tone(p.box(2,y+1,w-4,1),1.2)
    return p.img(dith=0)
T.save('thumb',thumb());
def knob(n=11):
    p=Pix(n,n,1);p.solid(p.disc(n/2,n/2,n/2),BR,0,1.5,1.2);p.dome(n/2,n/2,2.8,RE,2,.5);return p.img()
T.save('knob',knob())
def track(C=4,L=16,h=7):
    N=2*C+L;p=Pix(N,h,1);p.solid(p.rbox(0,0,N,h,1),ST,0,1,-1,t=-.3);p.ink(p.box(2,2,N-4,h-4),EN,0,0);p.ink(p.box(2,h-3,N-4,1),EN,3,0);return p.img(line=False)
T.save('track',track())
def arrow(h,n=13):
    p=Pix(n,n-1,1);p.solid(p.rbox(0,0,n,n-1,2),BR,0,1,1.3,t=h*.9);p.tone(p.box(1,n-2,n-2,1),-1)
    for i in range(4):p.ink(p.box(4+i,5-i,2,1)|p.box(4+i,5+i,2,1),BR,0,9)
    return p.img(dith=.1)
T.save('arrow',arrow(0));T.save('arrow_h',arrow(1))
def title():
    f='grenze-gotisch-latin-600-normal';m,(sx,sy)=two('One Plant',f,46,60,0,2);w,h=m.shape[1]+16,m.shape[0]+20;p=Pix(w,h,1);a=put(p,m,7,8);ns=pn(w,h,1.1,4)
    b=binary_dilation(a,iterations=2);p.solid(np.roll(b,3,0)|b|np.roll(b,1,0)|np.roll(b,2,0),ST,0,1.5,1,ns*.5,-.9);yy=(p.Y%46)/46;p.solid(a,BR,2,2.6,1.15,ns*.15,.55-yy*.5)
    g=np.random.default_rng(3);e=np.argwhere(a&~binary_erosion(a))
    for i in range(13):
        y,x=e[g.integers(0,len(e))];moss(p,x,y+1,2.4,i)
    sprout(p,sx+16,sy+13,34,ramp('#2f4a26','#4a7030','#74a03e','#a8cc5a','#d8f08a'),20,1.25,.6);p.sh=(0,3,130,'#1a0f22');return p.img()
T.save('title',title())
if len(sys.argv)>1:T.sheet(sys.argv[1])
