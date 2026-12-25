# "Field notebook": a leather tool roll, thick stained paper, tape, ink and pressed plants
from fx import *
import sys
T=Theme('notebook')
LE=ramp('#1f0f14','#3a1d1a','#5a2f20','#7c4529','#9c6036','#bd8350','#dcab74');PA=ramp('#6e4a34','#a37a52','#cdaa78','#e2c896','#efdcb0','#f7ebc8','#fdf6de');BR=ramp('#2b1a14','#5a3d22','#8f6a34','#bf9648','#e4c878','#fbeeb4')
IN=ramp('#2a2233','#453849','#6b5a62');TA=ramp('#a98a4e','#cdb272','#e3cf96','#f2e4b8');GR=ramp('#1f2b20','#33472c','#55683a','#7c8a4a','#a3a95e');RU=ramp('#4a1a18','#7c2c22','#a8432f','#c9674a');CA=ramp('#5a4632','#87694a','#b08c62','#cfae80','#e3c89c');TW=ramp('#4a3a2a','#8a7048','#b89a64','#dcc490')
def leather(w,h,seed):return pn(w,h,.9,seed)*.75+pn(w,h,3,seed+1)*.6
def stitches(p,x,y,n,dx,dy,step=5,l=3):
    for i in range(n):
        a,b=x+dx*i*step,y+dy*i*step;m=p.box(a,b,l if dx else 1,l if dy else 1);p.tone(p.box(a-(1 if dx else 0),b-(1 if dy else 0),(l+2)if dx else 1,(l+2)if dy else 1),-1.3);p.ink(m,TW,2,1);p.ink(p.box(a+(0 if dx else 1),b+(1 if dx else 0),l if dx else 1,l if dy else 1),LE,1,-1)
def edgeline(L,seed,amp):  # a wandering edge that tiles
    a=gauss(np.random.default_rng(seed).random(L),1.6,mode='wrap');a-=a.min();a/=a.max();return np.rint(a*amp).astype(int)
def sheet_mask(p,x,y,w,h,C,L,seed,amp=2,chamfer=0):
    t=[np.pad(edgeline(L,seed+i,amp),(C,C),mode='wrap') for i in range(4)];f=lambda q,n:q[np.clip(n,0,len(q)-1)];return(p.Y>=y+f(t[0],p.X))&(p.Y<y+h-f(t[1],p.X))&(p.X>=x+f(t[2],p.Y))&(p.X<x+w-f(t[3],p.Y))
def paint_paper(p,m,seed,t=0,brown=1.6,N=None):
    d=edt(np.pad(m,1))[1:-1,1:-1];p.solid(m,PA,1,1,.5,None,1.35+t-np.maximum(0,brown-d*.5)*.55+(np.resize(pn(64,64,2,seed),(p.h,p.w)))*.25)
def book(C=20,L=64,seed=3):
    N=2*C+L;p=Pix(N,N+4,seed);n=np.pad(leather(L,L,seed),((0,N+4-L),(0,N-L)),mode='wrap');n=np.roll(n,(C,C),(0,1));w=9
    b=p.rbox(0,0,N,N,3);p.solid(b,LE,0,2,1.1,n*.6);d=np.minimum(np.minimum(p.X,N-1-p.X),np.minimum(p.Y,N-1-p.Y));p.tone(b&(d<2),.7)
    g=np.random.default_rng(4)
    for i in range(16):  # scuffs along the worn rim
        x,y=[(g.uniform(0,N),g.uniform(0,3)),(g.uniform(0,N),N-g.uniform(1,3)),(g.uniform(0,3),g.uniform(0,N)),(N-g.uniform(1,3),g.uniform(0,N))][i%4];p.tone(p.disc(x,y,g.uniform(1,3),1.4),1.1)
    k=(N-2*C+10)//5
    for y in(4,N-6):stitches(p,C-4,y,k,1,0)
    for x in(4,N-6):stitches(p,x,C-4,k,0,1)
    # the block of pages, seen from the edge
    for i,c in enumerate((1,4,2,4,3)):
        q=p.box(w-2+i,w-2+i,N-2*(w-2+i),N-2*(w-2+i));p.ink(q,PA,c,1)
    q=p.box(w+3,w+3,N-2*w-6,N-2*w-6);p.cut(p.box(w+6,w+6,N-2*w-12,N-2*w-12));dd=np.minimum(np.minimum(p.X-w-3,N-w-4-p.X),np.minimum(p.Y-w-3,N-w-4-p.Y));q&=~p.box(w+6,w+6,N-2*w-12,N-2*w-12);p.ink(q,PA,np.clip(3.4+dd*.45+np.resize(BAY,(1,1))*0,3,5)+np.tile(BAY,(40,40))[:p.h,:p.w]*.5,1)
    for x in(0,1):  # brass corners, rubbed
        for y in(0,1):
            X=p.X if x==0 else N-1-p.X;Y=p.Y if y==0 else N-1-p.Y;m=b&(X+Y<18)&(X<15)&(Y<15);p.solid(m,BR,2.5,1.5,1.1,n*.35,.1);cx,cy=(5.5 if x==0 else N-5.5),(5.5 if y==0 else N-5.5);p.dome(cx,cy,1.7,BR,5,.6);r=(X+Y==14)&m;p.tone(r,-1.6);p.tone((X+Y==13)&m,1)
    p.cut(p.box(0,N,N,4));p.sh=(0,4,100,'#1a0f22');return p.img()
T.save('frame',book())
def paper(w=360,h=230):
    p=Pix(w,h);a=pn(w,h,14,1)*.8+pn(w,h,4,2)*.35+pn(w,h,.7,3)*.3;g=np.random.default_rng(9);s=np.zeros((h,w))
    for i in range(13):  # foxing
        x,y,r=g.uniform(0,w),g.uniform(0,h),g.uniform(2,7);s-=np.clip(1.5-np.hypot(p.X-x,p.Y-y)/r*1.3+pn(w,h,2,20+i%3)*.5,0,.8)*g.uniform(.4,.9)
    d=np.hypot(p.X-62,p.Y-h+34)+pn(w,h,5,7)*2;s-=np.where(np.abs(d-23)<1.3,1.05,np.where(np.abs(d-22)<3,.45,np.where(d<22,.12,0)))*(1-.55*(np.sin(np.arctan2(p.Y-h+34,p.X-62)*1.5+1)>0.3))
    d=np.hypot(p.X-w+42,p.Y-38)+pn(w,h,6,8)*5;s-=np.where(np.abs(d-19)<1.2,.6,np.where(d<19,.28,0))
    p.ink(p.X>=0,PA,4.75+a*.45+s*.95+np.tile(BAY,(h//4+1,w//4+1))[:h,:w]*.5,0)
    for i in range(150):  # fibres
        x,y=g.integers(2,w-6),g.integers(2,h-3);l=g.integers(2,5);p.tone(p.box(x,y,l,1),-.6);
    return p.img(line=False)
T.save('field',paper())
def torn(C=12,L=96,seed=20,amp=2,tape=0):
    N=2*C+L;p=Pix(N,N+4,seed);m=sheet_mask(p,0,0,N,N,C,L,seed,amp);paint_paper(p,m,seed);p.cut(p.box(0,N,N,4));p.sh=(0,4,95,'#1a0f22');return p.img(k=.8,dith=.45,linek=.75)
T.save('small',torn(9,64,31,1));
def tornbig():
    C,L=16,96;N=2*C+L;p=Pix(N,N+4,2);m2=sheet_mask(p,2,3,N-2,N-3,C,L,50,2);paint_paper(p,m2,7,-1.2);m=sheet_mask(p,0,0,N-2,N-3,C,L,20,2);p.solid(m,PA,3,1,.4,None,0);d=edt(np.pad(m,1))[1:-1,1:-1];p.t[m]=(1.55-np.maximum(0,1.9-d*.42)*.55+np.resize(pn(64,64,2,3),(p.h,p.w))*.25)[m]
    p.cut(p.box(0,N,N,4));p.sh=(0,4,95,'#1a0f22');return p.img(k=.8,dith=.45,linek=.75)
T.save('sheet',tornbig())
def label(C=14,L=64):
    N=2*C+L;p=Pix(N,N+4,3);b=p.rbox(0,0,N,N,7);p.solid(b,CA,1,1,.6,np.resize(pn(64,64,1.5,3),(p.h,p.w))*.15,1);X,Y=np.minimum(p.X,N-1-p.X),np.minimum(p.Y,N-1-p.Y)
    def ring(k,c,r=RU):
        a=(X>=k)&(Y>=k)&(X+Y>=c+k)&(p.Y<N);q=(X>=k+1)&(Y>=k+1)&(X+Y>=c+k+1);p.ink(a&~q&b,r,1,2)
    ring(4,8,IN);g=np.random.default_rng(3);ring(6,8,IN);w=(g.random((p.h,p.w))<.1)&(p.f);p.t[w]=2.4
    i=(X>=7)&(Y>=7)&(X+Y>=15)&(p.Y<N);p.ink(i,PA,np.full((p.h,p.w),4.6)+np.resize(pn(64,64,2,3),(p.h,p.w))*.6,1)
    p.cut(p.box(0,N,N,4));p.sh=(0,4,95,'#1a0f22');return p.img()
T.save('label',label())
def roll(C=16,L=60):
    N=2*C+L;H=38;p=Pix(N,H+4,3);n=np.pad(leather(L,H+4,3),((0,0),(C,C)),mode='wrap');b=p.box(0,2,N,H-4)|p.box(3,1,N-6,H-2);p.solid(b,LE,0,2,1,n*.55,-.1)
    for y in(4,H-6):stitches(p,C,y,(N-2*C)//5,1,0)
    for x in(3,N-9):  # rolled ends with a strap
        p.solid(p.box(x-2 if x<9 else x-1,0,9,H),LE,1.5,4,.75,n*.5,.35);p.solid(p.box(x,0,6,H),LE,4,1,1,n*.3,-1.1);p.solid(p.box(x-1,13,8,11),BR,5,1,1);p.carve(p.box(x+1,15,4,7),1.5);p.ink(p.box(x+1,15,4,7),LE,1,5);p.solid(p.box(x+2,14,1,9),BR,6,0,1,None,1)
    p.cut(p.box(0,H,N,4));p.sh=(0,4,95,'#1a0f22');return p.img()
T.save('roll',roll())
def slot(on=0,n=22):
    p=Pix(n,n,4);ns=leather(n,n,6);p.solid(p.rbox(1,0,n-2,n,2),LE,0,1,-1.2,ns*.4,-1.9);p.ink(p.rbox(2,1,n-4,n-2,1),LE,(.4 if not on else 1.4)+np.clip((p.Y-3)*.05,0,1.2)+ns*.4,-2)
    if on:p.ink(p.rbox(3,2,n-6,n-3,1),PA,4.6+ns*.4-(p.Y<4)*.6,-1);p.ink((p.rbox(2,1,n-4,n-2,1)&~p.rbox(3,2,n-6,n-3,1)),PA,1,-1)
    return p.img(line=False)
T.save('slot',slot());T.save('slot_on',slot(1))
def lip(n=22,h=9):  # the front of the pocket, drawn over the tool
    p=Pix(n,h,4);ns=leather(n,h,9);m=p.box(0,2,n,h)&((np.abs(p.X+.5-n/2)<8)|(p.Y>2));m&=~((np.abs(p.X+.5-n/2)<5)&(p.Y<3));p.solid(p.box(0,2,n,h),LE,0,1,1.1,ns*.45,.15);p.cut((np.abs(p.X+.5-n/2)<6)&(p.Y<3))
    p.tone(p.box(0,h-2,n,2),-.7)
    for x in range(2,n-3,4):p.ink(p.box(x,4,2,1),TW,2,1);p.ink(p.box(x,5,2,1),LE,1,1)
    return p.img(line=True,linek=.8)
T.save('lip',lip())
def wob(n,seed,a=.8):
    q=gauss(np.random.default_rng(seed).random(n),2.2,mode='wrap');q-=q.mean();return np.rint(q/np.abs(q).max()*a).astype(int)
def btn(kind,C=6,L=48,h=22):
    N=2*C+L;p=Pix(N,h+2,3);m=p.rbox(0,0,N,h,2);X=np.minimum(p.X,N-1-p.X)
    if kind=='on' or kind=='go':p.solid(m,RU,1,1,.8,None,.35+np.resize(pn(32,32,1.6,2),(p.h,p.w))*.5);ink,c=PA,4
    elif kind=='go_h':p.solid(m,RU,1,1,.8,None,1.25+np.resize(pn(32,32,1.6,2),(p.h,p.w))*.4);ink,c=PA,5
    else:p.solid(m,CA if kind=='btn' else PA,1,1,.7,None,(.7 if kind=='btn' else .9)+np.resize(pn(32,32,1.6,2),(p.h,p.w))*.3);ink,c=IN,1
    b=np.zeros(N,int);b[C+9:C+27]=1
    for x in range(3,N-3):p.ink(p.box(x,2+(b[x]>0),1,1),ink,c,2);p.ink(p.box(x,h-3-b[N-1-x],1,1),ink,c,2)
    for y in range(3,h-3):p.ink(p.box(2,y,1,1),ink,c,2);p.ink(p.box(N-3,y,1,1),ink,c,2)
    p.cut(p.box(0,h,N,2));p.sh=(0,2,100,'#1a0f22');return p.img(dith=.3,linek=.7)
for k in('btn','btn_h','btn_on','go','go_h'):T.save(k,btn({'btn_on':'on','btn_h':'h'}.get(k,k)))
def tab(on,C=6,L=48,h=26):
    N=2*C+L;p=Pix(N,h,4);m=p.box(0,0,N,h)&(np.minimum(p.X,N-1-p.X)+p.Y>=3);p.solid(np.pad(m,((0,3),(0,0)),mode='edge')[:h],PA if on else CA,0,1,.8,None,(1.5 if on else .4)+np.resize(pn(32,32,1.6,2),(p.h,p.w))*.25)
    if not on:p.tone(p.box(0,h-4,N,4),-.9);p.tone(p.box(0,h-2,N,4),-.9)
    return p.img(dith=.3,linek=.8)
T.save('tab',tab(0));T.save('tab_on',tab(1))
def port(C=14,L=54):  # a photograph, taped in
    N=2*C+L;p=Pix(N,N+2,2);x0=4;m=p.box(x0,x0,N-8,N-8);p.solid(m,PA,1,1,.6,None,1.2);p.ink(p.box(x0+4,x0+4,N-16,N-16),IN,1,1);p.cut(p.box(x0+5,x0+5,N-18,N-18))
    for y in range(x0,N-4,3):p.ink(p.box(x0,y,1,1)|p.box(N-5,y+1,1,1),PA,3,1)
    for sx in(0,1):
        for sy in(0,1):
            X=p.X if sx==0 else N-1-p.X;Y=p.Y if sy==0 else N-1-p.Y;q=(X+Y>=7)&(X+Y<=14)&(np.abs(X-Y)<=9+((X+Y)%2));r=q&(p.Y<N)&(X>=0)&(Y>=0);p.ink(r,TA,2+((X-Y)%5==0)*-.7+((X+Y)<=8)*.8-((X+Y)>=14)*1.2,6)
    p.cut(p.box(0,N,N,2));p.sh=(0,2,90,'#1a0f22');return p.img(dith=.2,linek=.8)
T.save('port',port())
def cell(on,n=36):
    p=Pix(n,n);p.solid(p.X>=0,PA,1,1,.6,None,1.2);p.ink(p.box(1,1,n-2,n-2),RU if on else IN,2 if on else 1.4,1);p.ink(p.box(2,2,n-4,n-4),PA if on else CA,3 if on else 3,0)
    if on:p.ink(p.box(0,0,n,1)|p.box(0,0,1,n)|p.box(n-1,0,1,n)|p.box(0,n-1,n,1),RU,2,1)
    return p.img(line=False)
T.save('cell',cell(0));T.save('cell_on',cell(1))
def dial(n=32,frames=24):  # an inked sundial, coloured in with crayon
    o=Image.new('RGBA',(n*frames,n));NI=ramp('#2a3358','#3e4d7c','#6474a4','#9aa8c8');SU=ramp('#c9782a','#e6a13c','#f4c45e','#fbe08c')
    for f in range(frames):
        p=Pix(n,n,3);c=n/2;p.ink(p.disc(c,c,c-.4),PA,5,0);d=np.hypot(p.X+.5-c,p.Y+.5-c);day=6<=f<20;h=((p.X+p.Y)%3==0)
        p.ink(p.disc(c,c,8.4),IN,.6,0);p.ink(p.disc(c,c,7.5),SU if day else NI,np.where(h,1.,2.),0);p.ink((d>c-1.6)&(d<c-.4),IN,.6,0)
        for i in range(12):
            a=i*np.pi/6;p.ink(p.box(int(c+np.cos(a)*9.3),int(c+np.sin(a)*9.3),1,1),IN,1,0)
        a=f/24*2*np.pi+np.pi/2
        for r in np.arange(0,7.6,.4):
            for q in((0,0),(1,0)) if r<4 else((0,0),):p.ink(p.box(int(c+np.cos(a)*r)+q[0],int(c+np.sin(a)*r)+q[1],1,1),IN if day else PA,0 if day else 5,1)
        o.paste(p.img(line=False),(f*n,0))
    return o
T.save('dial',dial())
def ring(n=32,steps=17):
    o=Image.new('RGBA',(n*steps,n))
    for f in range(steps):
        a=np.zeros((n,n,4),np.uint8);Y,X=np.mgrid[0:n,0:n];Yc,Xc=Y+.5-n/2,X+.5-n/2;d=np.hypot(Xc,Yc);an=(np.arctan2(Xc,-Yc)%(2*np.pi))/(2*np.pi);m=(d<=13.3)&(d>=9)&(an<=f/(steps-1)+1e-6)&((X-Y)%4!=0);a[m]=[*hexs('#5f8a3c'),255];a[m&((X-Y)%4==2)]=[*hexs('#86ad55'),255];o.paste(Image.fromarray(a),(f*n,0))
    return o
T.save('ring',ring())
def rule(w=150,h=6):  # two passes of the pen that nearly meet
    p=Pix(w,h)
    for x in range(w):
        a=1+(x>w*.55);p.ink(p.box(x,a,1,1),IN,1+(x%23==3 or x<2 or x>w-3)*1.,0)
        if 12<x<w-20:p.ink(p.box(x,4-(x<w*.3),1,1),IN,1.6,0)
    return p.img(line=False)
T.save('rule',rule())
def thumb(w=8,h=24):
    p=Pix(w,h);p.solid(p.rbox(1,0,w-2,h,1),LE,0,1,1.1,None,.4)
    for y in range(3,h-3,4):p.ink(p.box(3,y,1,2),TW,2,3)
    return p.img()
T.save('thumb',thumb())
def knob(n=11):
    p=Pix(n,n);p.dome(n/2,n/2,n/2,RU,0,.3,.7);p.ink(p.box(4,3,2,1)|p.box(3,4,1,1),PA,5,9);return p.img()
T.save('knob',knob())
def track(C=4,L=24,h=7):
    N=2*C+L;p=Pix(N,h)
    for x in range(N):p.ink(p.box(x,3+(x%11==4),1,1),IN,.8,0)
    for x in(0,N-1):p.ink(p.box(x,1,1,5),IN,.8,0)
    return p.img(line=False)
T.save('track',track())
def tag(n=9,w=13):p=Pix(w,n);p.solid(p.rbox(0,0,w,n,1),PA,0,1,.7,None,1);return p.img(linek=.8)
T.save('tag',tag())
# pressed plants
def tape(p,x,y,w,h):
    m=p.box(x,y,w,h)&~(((p.X==x)|(p.X==x+w-1))&(p.Y%2==0));p.ink(m,TA,2.1-((p.X-x)%5==2)*.6+(p.Y==y)*.7-(p.Y==y+h-1)*1.2,30)
def fern(w=70,h=112,tp=1):
    p=Pix(w,h,3);X=lambda t:35+np.sin(t*2.4)*8*t
    def lf(x,y,a,l,W,t):  # one leaflet
        dx,dy=np.cos(a),np.sin(a);u=(p.X+.5-x)*dx+(p.Y+.5-y)*dy;v=-(p.X+.5-x)*dy+(p.Y+.5-y)*dx;k=u/l;m=(k>0)&(k<1)&(np.abs(v)<np.sin(np.pi*np.clip(k,0,1)**.7)*W);p.ink(m,GR,np.where(np.abs(v)<.55,1.,np.where(v*np.sign(dx)<0,3.1,2.2))+t,3)
    N=13
    for i in range(N):
        t=.16+.8*i/N;y=h-4-t*(h-14);l=(1-t)**.7*27+4
        for s in(-1,1):lf(X(t)+s*.5,y-(s>0)*2,-np.pi/2+s*(1.18-t*.35),l,2.5-t*.9,(t>.7)*.7-(s>0)*.3)
    lf(X(.97),h-4-.95*(h-14),-1.4,8,1.6,.8)
    for i in range(int(h-14)):p.ink(p.box(int(X(i/(h-14))),h-4-i,1,1),GR,.6,5)
    if tp:tape(p,24,h-17,21,7)
    p.sh=(1,1,70,'#7a5030') if tp else (0,2,110,'#1a0f22');return p.img(line=False)
T.save('fern_out',fern(tp=0))
def leaf(w=54,h=74):
    p=Pix(w,h,5);OA=ramp('#5a2a1a','#8a4a24','#b0682e','#cf8e42','#e2b566')
    for i in range(h-8):
        t=i/(h-9);y=4+i;W=(np.sin(np.pi*min(1,t*1.12)**.8)*17+abs(np.sin(t*15))*5.5*(np.sin(np.pi*t)))if t<.88 else 0;c=w/2+np.sin(t*3)*2.5
        d=p.X+.5-c;m=(p.Y==y)&(np.abs(d)<W);v=(np.abs(d)+i)%8<1;p.ink(m,OA,np.where(v,1.2,2.6)-(d>0)*.6+(np.abs(d)>W-1.5)*-.7,2);p.ink((p.Y==y)&(np.abs(d)<.9),OA,.6 if t>.3 else 1,3)
    tape(p,16,h-16,22,7);p.sh=(1,1,70,'#7a5030');return p.img(line=False)
T.save('leaf',leaf())
def pin(n=12):
    p=Pix(n,n);p.ink(p.disc(7,8,4),ramp('#6e4a34','#6e4a34'),0,0);p.dome(5.5,5.5,4.8,RU,2,.2,.6);p.dome(5,5,2.6,RU,6,.6);p.ink(p.box(3,3,2,1)|p.box(3,4,1,1),PA,5,20);return p.img(linek=.8)
T.save('pin',pin())
def arrow(h,n=13):
    p=Pix(n,n-1,1);p.solid(p.rbox(0,0,n,n-1,2),PA if h else CA,0,1,.8,t=.6);p.ink(p.box(2,1,n-4,1)|p.box(2,n-3,n-4,1)|p.box(1,2,1,n-5)|p.box(n-2,2,1,n-5),IN,1.6,2)
    for i in range(4):p.ink(p.box(4+i,5-i,2,1)|p.box(4+i,5+i,2,1),RU if h else IN,1,9)
    return p.img(dith=.1)
T.save('arrow',arrow(0));T.save('arrow_h',arrow(1))
def title():
    m,(sx,sy)=two('One Plant','covered-by-your-grace-latin-400-normal',48,64,2,0,95);w,h=m.shape[1]+24,m.shape[0]+24;p=Pix(w,h,1);a=put(p,m,11,10);b=binary_dilation(a,iterations=1);X=ramp('#1f2b20','#3b5a2a','#5f8a34','#8ab548','#bcd66a')
    q=Pix(w,h);sprout(q,sx+20,sy+12,30,X,20,1.2);u=binary_dilation(a|(q.m>=0),iterations=5);p.solid(u,PA,0,1,.6,None,1.2);n=pn(w,h,1.4,3);p.ink(b,IN,.2+(n>.35)*.6,2)
    p.ink(a,IN,.9+n*.9-(np.roll(a,1,0)==0)*0+((p.X-p.Y)%6==0)*.6,3);sprout(p,sx+20,sy+12,30,X,20,1.2);p.sh=(0,3,120,'#1a0f22');return p.img(line=True,linek=.8)
T.save('title',title())
if len(sys.argv)>1:T.sheet(sys.argv[1])
