# "Picture House": the cinema under the mud. That carpet, gold trim, marquee bulbs, ticket stubs, letter boards
from fx import *
import sys
T=Theme('picture')
GO=ramp('#2a1220','#5e2c1e','#a05c22','#d8973a','#f4c95e','#fff0a8');LA=ramp('#0e0914','#1a1020','#2a182e','#43263f','#6a3a55','#a06a80');RE=ramp('#25091a','#4a0f22','#76182c','#a32636','#cc4142','#ee7a5c');BU=ramp('#7a3c18','#c8742a','#f6b848','#ffe48a','#fffbe0');CR=ramp('#6a4a44','#b08e6e','#dcc296','#f3e0b4','#fdf3d4');NV=ramp('#0f0b1c','#171127','#1f1833','#2a2142','#3a2f58')
CP=[ramp(*[c]*2) for c in('#1a1030','#2fa39a','#d8456e','#e9943a','#efd05a','#6a4bb8','#3a2766')]
def bulb(p,x,y,on=1,z=5):
    p.ink(p.disc(x,y,2.1),GO,1,z-1);p.ink(p.disc(x,y,1.55),BU if on else GO,2.6 if on else 1.6,z);p.ink(p.box(int(x-1),int(y-1),1,1),BU if on else GO,4 if on else 3,z+1)
def carpet(L=64,seed=5):  # a tile of the good stuff: swirls, comets, planets, confetti
    a=np.zeros((L,L),int);Y,X=np.mgrid[0:L,0:L]
    def dot(x,y,c):a[int(np.floor(y))%L,int(np.floor(x))%L]=c
    def D(cx,cy):return np.hypot((X-cx+L/2)%L-L/2,(Y-cy+L/2)%L-L/2)
    for cx,cy,r in((14,16,15),(46,44,17),(50,8,9),(12,52,10)):a[D(cx,cy)+pn(L,L,2.4,int(cx))*7<r-1]=6
    def swirl(cx,cy,r,turn,s,c,th=2):
        for t in np.arange(0,1,.004):
            q=s+t*turn*6.283;R=r*(1-t)**.8+1
            for i in range(th):dot(cx+np.cos(q)*(R-i),cy+np.sin(q)*(R-i),c)
    swirl(14,16,11,1.8,.6,1);swirl(46,44,12,-1.9,2.4,2);swirl(14,16,11,.5,3.6,4,1)
    def wave(x,y,an,l,c,A=3):
        for t in np.arange(0,l,.3):
            o=np.sin(t*.55)*A
            for q in(0,1):dot(x+np.cos(an)*t-np.sin(an)*o,y+np.sin(an)*t+np.cos(an)*o+q,c)
    wave(28,34,-.5,22,3);wave(4,40,.6,18,1);wave(30,58,.1,20,5,2.5)
    def star(cx,cy,r,c):
        for t in range(-r,r+1):
            dot(cx+t,cy,c);dot(cx,cy+t,c)
            if abs(t)<r-1:dot(cx+t,cy+(t>0)-(t<0),c);dot(cx+t,cy-(t>0)+(t<0),c)
    star(36,14,4,4);star(28,48,3,1);star(60,26,3,2);star(6,62,3,3)
    a[D(52,9)<4.2]=3;a[(D(52,9)<4.2)&(D(50.5,7.5)<2)]=4  # planet
    for t in np.arange(-7,7.1,.4):dot(52+t,9-t*.35,4) if abs(t)>3.4 else 0
    a[D(13,53)<3.6]=5;a[(D(13,53)<3.6)&(D(11.5,51.5)<1.8)]=2
    g=np.random.default_rng(seed)
    for i in range(34):
        x,y=g.integers(0,L,2)
        if a[y,x] in(0,6):a[y,x]=g.integers(1,6);
        if i%3==0 and a[y,(x+1)%L] in(0,6):a[y,(x+1)%L]=a[y,x]
    return a
CA=carpet()
def lay(p,mask,ox=0,oy=0,shade=None):
    a=CA[(p.Y-oy)%64,(p.X-ox)%64];wool=np.tile(np.array([[0,.5],[.5,0]]),(p.h//2+1,p.w//2+1))[:p.h,:p.w]
    for i,r in enumerate(CP):p.ink(mask&(a==i),r,0,0)
    p.wool=mask&(wool>0);return p
def woolly(im,mask,k=.86,sh=None):
    a=np.array(im).astype(float);a[mask,:3]*=k
    if sh is not None:a[...,:3]*=sh[...,None]
    return Image.fromarray(a.clip(0,255).astype(np.uint8))
im=Pix(64,64);lay(im,im.X>=0);T.save('carpet',woolly(im.img(line=False),im.wool))
def trim(p,x,y,w,h,hh=None):  # a bar of gold two pixels thick around a box
    q=p.box(x,y,w,h)&~p.box(x+2,y+2,w-4,h-4);p.ink(q,GO,3,6);p.ink(p.box(x,y,w,1)|p.box(x,y,1,h),GO,4,6);p.ink(p.box(x+1,y+1,w-2,1)|p.box(x+1,y+1,1,h-2),GO,2,6);p.ink(p.box(x+1,y+h-1,w-1,1)|p.box(x+w-1,y+1,1,h-1),GO,2,6);p.ink(p.box(x+1,y+h-2,w-2,1)|p.box(x+w-2,y+1,1,h-2),GO,4,6)
def frame(C=24,L=64):
    N=2*C+L;p=Pix(N,N+4);p.solid(p.rbox(0,0,N,N,1),LA,0,1,1);w=17;lay(p,p.box(3,3,N-6,N-6),C,C);trim(p,1,1,N-2,N-2);p.ink(p.box(w+2,w+2,N-2*w-4,N-2*w-4),NV,1,0);trim(p,w,w,N-2*w,N-2*w)
    d=np.minimum(np.minimum(p.X-w-2,N-w-3-p.X),np.minimum(p.Y-w-2,N-w-3-p.Y));f=p.box(w+2,w+2,N-2*w-4,N-2*w-4);p.t[f]=np.clip(d*.5,0,2)[f]
    # stepped corner blocks with a sunburst
    for sx in(0,1):
        for sy in(0,1):
            X=p.X if sx==0 else N-1-p.X;Y=p.Y if sy==0 else N-1-p.Y;b=(X<20)&(Y<20)&(X+Y<34)&~((X>=17)&(Y>=17));p.solid(b,LA,1,1,1,t=-.3);p.ink(b&((X==19)|(Y==19)|(X+Y==33)|(X==0)|(Y==0)),GO,3,8);p.ink(b&((X==1)|(Y==1)),GO,1,8)
            r=np.hypot(X-2,Y-2);an=np.arctan2(Y-2,X-2);k=(np.floor(an/(np.pi/2)*9)%2==0);p.ink(b&(X>1)&(Y>1)&(r<15)&(r>6.5)&k,GO,3.4-(r-6)*.12,8);p.ink(b&(X>1)&(Y>1)&(r<=5.5),RE,4-r*.3,8);p.ink(b&(X>1)&(Y>1)&(r>5.5)&(r<=6.5),GO,4,8)
    m=p.box(3,3,N-6,N-6)&~p.box(w,w,N-2*w,N-2*w);wo=p.wool&m;s=np.ones((p.h,p.w));s[m&((p.Y<6)|(p.X<6))]=.62;p.cut(p.box(0,N,N,4));p.sh=(0,4,120,'#0e0914');return woolly(p.img(line=False),wo&~(p.z>1),.84,s)
T.save('frame',frame())
def lac(C=8,L=48,h=None,seed=2):  # black lacquer with a gold line
    N=2*C+L;h=h or N;p=Pix(N,h+3,seed);p.solid(p.rbox(0,0,N,h,2),LA,0,1,1.1);p.ink(p.rbox(2,2,N-4,h-4,1),GO,3,1);p.ink((p.rbox(2,2,N-4,h-4,1))&((p.Y==2)|(p.X==2)),GO,4,1);p.ink(p.rbox(3,3,N-6,h-6,1),LA,0,0);i=p.box(4,4,N-8,h-8);d=np.minimum(p.X-4,p.Y-4);p.ink(i,NV,np.clip(d*.7,0,1.6),0)
    p.ink(p.box(3,1,N-6,1),LA,4,1);p.cut(p.box(0,h,N,3));p.sh=(0,3,115,'#0e0914');return p.img(line=False)
T.save('small',lac())
def bar(C=17,L=48):
    N=2*C+L;h=38;p=Pix(N,h+4,2);p.solid(p.rbox(0,0,N,h,3),RE,0,2,1,t=-.6);trim(p,0,3,N,h-6);p.ink(p.box(2,5,N-4,h-10),LA,1.2,0);p.ink(p.box(2,5,N-4,1),LA,0,0);p.ink(p.box(C-4,h-7,N-2*C+8,1),LA,2,0)
    for x in(0,N-13):  # bulb pillars at both ends
        p.solid(p.rbox(x,0,13,h,2),RE,3,2,1,t=-.2);p.ink(p.rbox(x+2,2,9,h-4,2),GO,3.4,8);p.ink(p.rbox(x+3,3,7,h-6,2),RE,1,8)
        for i in range(5):bulb(p,x+6.5,6+i*6.5,1,12)
    p.sh=(0,4,120,'#0e0914');return p.img(line=False)
T.save('bar',bar())
def slot(on=0,n=22):
    p=Pix(n,n,4);p.ink(p.rbox(0,0,n,n,1),GO,2,0);p.ink(p.box(1,1,n-2,n-2),LA,0,0);p.ink(p.box(2,2,n-4,n-4),NV,np.clip(2.8-(p.Y-2)*.1,0,4),0);X=p.X-p.Y
    if not on:p.ink(p.box(2,2,n-4,n-4)&((X>5)&(X<9)|(X==11)),NV,4,0);p.ink(p.box(2,n-3,n-4,1),LA,3,0)
    else:
        d=np.hypot(p.X-n/2+.5,p.Y-n/2+.5);p.ink(p.box(0,0,n,n),GO,3,0);p.ink(p.box(4,4,n-8,n-8),RE,4.4-d*.32+np.tile(BAY,(6,6))[:n,:n]*.8,0);q=p.box(0,0,n,n)&~p.box(4,4,n-8,n-8);p.ink(q,RE,1,0);p.ink(p.box(0,0,n,1)|p.box(0,0,1,n)|p.box(n-1,0,1,n)|p.box(0,n-1,n,1),GO,3,0)
        for i in range(5):
            for x,y in((1+i*4,1),(n-3,1+i*4),(n-3-i*4,n-3),(1,n-3-i*4)):p.ink(p.box(x,y,2,2),BU,2,5);p.ink(p.box(x,y,1,1),BU,4,6)
    return p.img(line=False)
T.save('slot',slot());T.save('slot_on',slot(1))
def ticket(r,ink,C=8,L=32,h=21,t=0):
    N=2*C+L;p=Pix(N,h+2,3);m=p.box(0,0,N,h)
    for x in(0,N):
        m&=~p.disc(x,h/2,3.2)
        for y in(1.5,5,h-5,h-1.5):m&=~((np.abs(p.X+.5-x)<1)&(np.abs(p.Y+.5-y)<1))
    ns=np.pad(pn(L,h+2,1.4,6),((0,0),(C,C)),mode='wrap');p.solid(m,r,0,1,.8,None,.75+t+ns*.18);X=np.minimum(p.X,N-1-p.X)
    q=(X>=5)&(p.Y>=2)&(p.Y<h-2)&~((X>=6)&(p.Y>=3)&(p.Y<h-3));p.ink(q,ink[0],ink[1],1);p.cut(p.box(0,h,N,2));p.sh=(0,2,130,'#0e0914');return p.img(dith=.12,linek=.75)
T.save('btn',ticket(CR,(RE,3)));T.save('btn_h',ticket(CR,(RE,4),t=.9));T.save('btn_on',ticket(RE,(GO,4),t=.35));T.save('go',ticket(RE,(GO,4),t=.35));T.save('go_h',ticket(RE,(GO,5),t=1.2))
def tab(on,C=7,L=48,h=26):
    N=2*C+L;p=Pix(N,h,4);m=p.box(0,0,N,h+3)&(np.minimum(p.X,N-1-p.X)+p.Y>=3);p.ink(m,GO,3 if on else 1.6,1);i=p.box(2,2,N-4,h)&(np.minimum(p.X-2,N-3-p.X)+p.Y-2>=2);g=np.tile(BAY,(8,20))[:h,:N]
    if on:p.ink(i,CR,3.7-np.abs(p.Y-12)*.05+g*.5,1);p.ink(p.box(3,7,N-6,1)|p.box(3,21,N-6,1),CR,2,1)
    else:p.ink(i,LA,2.4-(p.Y*.05),1);p.ink(i&(p.Y==2),LA,4,1)
    return p.img(line=False)
T.save('tab',tab(0));T.save('tab_on',tab(1))
def port(C=12,L=60):
    N=2*C+L;p=Pix(N,N,2);p.solid(p.rbox(0,0,N,N,2),LA,0,1,1);trim(p,1,1,N-2,N-2);p.ink(p.box(3,3,N-6,N-6),RE,1.6,0);
    for i in range(N//6+1):
        c=C+i*6-9
        if C-3<c<N-C+3:
            for x,y in((c,5.5),(c,N-5.5),(5.5,c),(N-5.5,c)):bulb(p,x+.5 if x==c else x,y+.5 if y==c else y,1,5)
    for x in(5.5,N-5.5):
        for y in(5.5,N-5.5):bulb(p,x,y,1,5)
    trim(p,8,8,N-16,N-16);p.cut(p.box(10,10,N-20,N-20));return p.img(line=False)
T.save('port',port())
def cell(on,n=36):
    p=Pix(n,n);p.ink(p.X>=0,GO,4 if on else 2,0);p.ink(p.box(1,1,n-2,n-2),BU if on else LA,2 if on else 1,0);p.ink(p.box(2,2,n-4,n-4),NV,4 if on else 3,0);return p.img(line=False)
T.save('cell',cell(0));T.save('cell_on',cell(1))
def field(w=128,h=128):
    p=Pix(w,h);p.ink(p.X>=0,NV,2+pn(w,h,5,3)*.55+np.tile(BAY,(32,32))*.35,0)
    lines=((p.X+p.Y)%32==0)|((p.X-p.Y)%32==0);p.ink(lines&((p.X+p.Y)%2==0),NV,2.8,0);return p.img(line=False)
T.save('field',field())
def dial(n=32,frames=24):  # a film reel with a pointer
    o=Image.new('RGBA',(n*frames,n))
    for f in range(frames):
        p=Pix(n,n,3);c=n/2;p.solid(p.disc(c,c,c),GO,0,1,1.2);p.ink(p.disc(c,c,c-1.4),LA,.6,0);day=6<=f<20;p.ink(p.disc(c,c,8.7),GO,2,0);d=np.hypot(p.X+.5-c,p.Y+.5-c)
        p.ink(p.disc(c,c,7.9),BU if day else ramp('#141a3a','#22306a','#3f5aa0','#7fa0dc','#eef4ff'),(3.6-d*.25 if day else 2.6-d*.22)+np.tile(BAY,(8,8))[:n,:n]*.8,0)
        for i in range(8):
            a=i*np.pi/4;p.ink(p.box(int(c+np.cos(a)*6.7),int(c+np.sin(a)*6.7),1,1),BU if day else GO,0 if day else 3,0)
        a=f/24*2*np.pi+np.pi/2
        for r in np.arange(0,7.2,.4):p.ink(p.box(int(c+np.cos(a)*r-.5),int(c+np.sin(a)*r-.5),2,2),RE if day else BU,1 if day else 4,1)
        p.ink(p.disc(c,c,1.6),GO,1,2);p.ink(p.box(int(c)-1,int(c)-1,1,1),GO,5,2);o.paste(p.img(line=False),(f*n,0))
    return o
T.save('dial',dial())
def ring(n=32,steps=17):  # sixteen little green bulbs come on one by one
    o=Image.new('RGBA',(n*steps,n))
    for f in range(steps):
        p=Pix(n,n)
        for i in range(16):
            a=i/16*2*np.pi-np.pi/2+.2;x,y=int(n/2+np.cos(a)*11.4),int(n/2+np.sin(a)*11.4);on=i<f;r=ramp('#2c5a34','#5aa04a','#a8e86a','#f0ffc0') if on else LA;p.ink(p.box(x-1,y-1,2,2),r,2 if on else 3,1);p.ink(p.box(x-1,y-1,1,1),r,3 if on else 3,2)
        o.paste(p.img(line=False),(f*n,0))
    return o
T.save('ring',ring())
def rule(w=130,h=7):
    p=Pix(w,h);c=w/2;t=np.abs(p.X+.5-c)/c;p.ink((p.Y==3)&(t<.98),GO,4-t*2.4,0)
    p.ink((p.Y==1)&(t<.5)|(p.Y==5)&(t<.5),GO,3-t*3,0);p.ink(p.box(int(c)-9,0,18,7),NV,2,1)
    for i,x in enumerate((-6,0,6)):bulb(p,c+x+.5,3.5,1,5)
    return p.img(line=False)
T.save('rule',rule())
def thumb(w=8,h=24):p=Pix(w,h);p.solid(p.rbox(1,0,w-2,h,2),RE,0,1,1.2);p.ink(p.box(2,3,w-4,1)|p.box(2,h-4,w-4,1),GO,4,3);return p.img()
T.save('thumb',thumb())
def knob(n=11):p=Pix(n,n);p.solid(p.disc(n/2,n/2,n/2),GO,0,1,1.2);p.ink(p.disc(n/2,n/2,3.3),BU,2.6,3);p.ink(p.box(3,3,2,2),BU,4,4);return p.img()
T.save('knob',knob())
def track(C=4,L=16,h=7):N=2*C+L;p=Pix(N,h);p.ink(p.rbox(0,0,N,h,1),GO,2,0);p.ink(p.box(1,1,N-2,h-2),LA,0,0);p.ink(p.box(1,h-3,N-2,1),LA,2,0);return p.img(line=False)
T.save('track',track())
def tag(n=9,w=13):p=Pix(w,n);p.ink(p.rbox(0,0,w,n,1),CR,3,0);p.ink(p.box(1,n-1,w-2,1),CR,1,0);return p.img(line=False)
T.save('tag',tag())
def curtain(w=36,h=130,flip=0):  # red velvet, gathered by a gold cord
    p=Pix(w,h);y=p.Y/h;tie=.62;k=np.where(y<tie,1-.48*np.clip(y/tie,0,1)**2.2,.52+.3*np.clip((y-tie)/(1-tie),0,1)**.7);W=w*k;u=(p.X+.5)/W;m=u<1;fold=np.sin(u*2*np.pi*4+.6)*1.25+np.sin(u*2*np.pi*9+1)*.3;p.ink(m,RE,1.45+fold*.8-y*.5-(u>.95)*.9+np.tile(BAY,(h//4+1,w//4))[:h,:w]*.6-(np.abs(y-tie)<.02)*.8,0)
    q=m&(np.abs(p.Y-h*tie-np.sin(u*3)*1.5)<2.2);p.ink(q,GO,2.6+((p.X+p.Y)%3==0)*1.6,1);p.ink(m&(p.Y>=h-3),GO,2+((p.X%3)==0)*2,1)
    i=p.img(line=False);return i.transpose(0) if flip else i
T.save('curtain_l',curtain());T.save('curtain_r',curtain(flip=1))
def swag(L=40,h=26):  # the pelmet along the top; tiles sideways
    p=Pix(L,h);t=(p.X+.5)/L*2-1;b=h-4-9*np.abs(t)**2.2;m=p.Y<b;p.ink(m,RE,2.6+np.sin((p.Y+t*t*9)*.95)*1.1-(1-np.abs(t))*-.3-(p.Y/h)*.5+np.tile(BAY,(7,10))[:h,:L]*.5,0);p.ink((p.Y>=b-.5)&(p.Y<b+2),GO,2+((p.X%2)==0)*2,1);p.ink(p.Y<2,GO,4-p.Y*1.5,2);p.ink((p.X<3)&(p.Y<17)|(p.X>=L-2)&(p.Y<17),RE,1.6+(p.X%2)*2,1);p.ink(((p.X<3)|(p.X>=L-2))&(p.Y>=17)&(p.Y<20),GO,3,1);p.ink(((p.X<3)|(p.X>=L-2))&(p.Y>=2)&(p.Y<4),GO,2,1);return p.img(line=False)
T.save('swag',swag())
def stage(w=136,h=130):  # a spotlight on boards
    p=Pix(w,h);c=w/2;f=h-38;g=np.tile(BAY,(h//4+1,w//4))[:h,:w];NVb=ramp('#0f0b1c','#1a1330','#2c2046','#4a3560','#7a567a','#b8887c','#f0c890')
    cone=1-np.abs(p.X+.5-c)/(16+p.Y*.36);p.ink(p.Y<f,NVb,.7+np.clip(cone*3,0,2.0)*(1.1-p.Y/h*.3)+g*.9,0);W=ramp('#2a1420','#4a2428','#74402e','#a4683c','#d29a54','#f6d68a');e=1-np.hypot((p.X+.5-c)/58,(p.Y-h+24)/14)
    p.ink(p.Y>=f,W,1.2+np.clip(e*4,0,2.7)+g*.8-((p.Y-f)%7==0)*1.1,0);p.ink(p.Y==f,GO,2,1);return p.img(line=False)
T.save('stage',stage())
def arrow(h,n=13):
    p=Pix(n,n-1,1);p.solid(p.rbox(0,0,n,n-1,1),CR,0,1,.8,t=.55+h*.8);p.ink((p.rbox(1,1,n-2,n-3,0))&~p.box(2,2,n-4,n-5),RE,3,2);p.cut(p.box(0,5,1,2)|p.box(n-1,5,1,2))
    for i in range(4):p.ink(p.box(4+i,5-i,2,1)|p.box(4+i,5+i,2,1),RE,2,9)
    return p.img(dith=.1)
T.save('arrow',arrow(0));T.save('arrow_h',arrow(1))
def title():
    m,(sx,sy)=two('One Plant','limelight-latin-400-normal',38,40,0,3,120);w,h=m.shape[1]+18,m.shape[0]+22;p=Pix(w,h);a=put(p,m,8,7)
    for i in range(5,0,-1):p.ink(np.roll(a,(i,i//2),(0,1)),RE,2 if i>2 else 3,0)
    b=binary_dilation(a,iterations=1);p.ink(b,LA,0,1);p.solid(a,GO,3,1,1.2,None,.1);d=edt(a);p.ink(a&(d>=2),RE,3.4,5)
    core=(d>=3)
    ys,xs=np.where(core);used=np.zeros_like(a)
    for y,x in sorted(zip(ys,xs),key=lambda q:(-round(d[q[0],q[1]]),q[1]*1000+q[0])):
        if used[max(0,y-4):y+5,max(0,x-4):x+5].any():continue
        used[y,x]=1;p.ink(p.box(x-1,y-1,2,2),BU,3,7);p.ink(p.box(x-1,y-1,1,1),BU,4,8)
    sprout(p,sx+19,sy+7,23,ramp('#143028','#1f5a3a','#3f9a4a','#8ad85a','#e0ff9a'),20,1.2);p.sh=(0,3,140,'#0e0914');return p.img(line=True,linek=.5)
T.save('title',title())
if len(sys.argv)>1:T.sheet(sys.argv[1])
