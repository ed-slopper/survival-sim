# stand-in solids in the same file form, only until the real ones are there. usage: gen.py folder
import numpy as np,json,struct,sys,math
from PIL import Image
out=sys.argv[1]
PAL=dict(skin=(232,176,150),blue=(70,110,190),green=(40,130,60),hat=(150,130,200),beard=(190,70,30),boot=(90,45,25),red=(210,40,40),white=(245,245,248),wool=(225,215,200),dark=(50,40,40),wood=(120,75,45),teal=(40,140,150),snow=(240,244,252),fir=(60,100,80),rock=(170,150,150),straw=(200,165,95),leaf=(80,150,70),yellow=(245,190,90))
im=Image.new('RGBA',(256,256),(128,128,128,255));px=im.load();UV={}
for i,(k,c) in enumerate(PAL.items()):
    x,y=(i%8)*16,(i//8)*16
    for a in range(16):
        for b in range(16):px[x+a,y+b]=c+(255,)
    UV[k]=((x+8)/256,(y+8)/256)
# strands
for a in range(128):
    for b in range(128):
        w=.5+.5*math.sin(a*.8+math.sin(b*.07+a//8)*2);k=b/128;al=255 if w>.25+.7*k**2 else 0
        px[128+a,128+b]=(255,255,255,al)
im.save(out+'/m0.webp',lossless=True)
data=bytearray();models={}
class B:
    def __init__(s):s.v=[];s.i=[];s.c=[]
    def ball(s,c,r,col,bone=0,gl=0,sp=0,so=0,n=14):
        k=len(s.v);m=n*2
        for j in range(n+1):
            t=math.pi*j/n
            for i in range(m+1):
                p=2*math.pi*i/m;d=np.array([math.sin(t)*math.cos(p),math.sin(t)*math.sin(p),math.cos(t)]);q=np.array(c)+d*np.array(r);nn=d/np.array(r);nn/=np.linalg.norm(nn);s.v.append((q,bone,nn,UV[col],255,gl,sp,so))
        for j in range(n):
            for i in range(m):
                a=k+j*(m+1)+i;s.i+=[a,a+m+1,a+1,a+1,a+m+1,a+m+2]
    def box(s,lo,hi,col,bone=0,gl=0):
        for ax in range(3):
            for sg in(0,1):
                k=len(s.v);n=np.zeros(3);n[ax]=1 if sg else -1;u,v=(ax+1)%3,(ax+2)%3
                for a,b in((0,0),(1,0),(1,1),(0,1)):
                    q=np.zeros(3);q[ax]=(lo,hi)[sg][ax];q[u]=(lo,hi)[a][u];q[v]=(lo,hi)[b][v];s.v.append((q,bone,n,UV[col],255,gl,0,0))
                s.i+=[k,k+1,k+2,k,k+2,k+3] if sg else [k,k+2,k+1,k,k+3,k+2]
    def cone(s,c,r,h,col,bone=0,n=20):
        k=len(s.v)
        for i in range(n+1):
            p=2*math.pi*i/n;d=np.array([math.cos(p),math.sin(p),r/h]);d/=np.linalg.norm(d);s.v.append((np.array(c)+[r*math.cos(p),r*math.sin(p),0],bone,d,UV[col],255,0,0,0));s.v.append((np.array(c)+[0,0,h],bone,d,UV[col],255,0,0,0))
        for i in range(n):s.i+=[k+2*i,k+2*i+2,k+2*i+1]
    def card(s,p,d,w,l,bone=0):
        p,d=np.array(p,float),np.array(d,float);d/=np.linalg.norm(d);r=np.cross(d,[0,0,1]);r=r/(np.linalg.norm(r)+1e-6);k=len(s.v);n=np.cross(r,d)
        for a,b in((-1,0),(1,0),(1,1),(-1,1)):s.v.append((p+r*w*a*.5+d*l*b,bone,n,(.505+.49*(a+1)/2,.505+.49*b),255,0,0,0))
        s.c+=[k,k+1,k+2,k,k+2,k+3]
def q(ax,a):
    s=math.sin(a/2);return(ax[0]*s,ax[1]*s,ax[2]*s,math.cos(a/2))
def put(name,b,lit,bones=None,moves=None):
    P=np.array([v[0] for v in b.v]);lo,hi=P.min(0),P.max(0);off=(lo+hi)/2;sc=(hi-lo)/2+1e-6;vo=len(data)
    for p,bo,n,uv,oc,gl,sp,so in b.v:
        e=np.round((p-off)/sc*32767).astype(int);n=np.round(np.array(n)/np.linalg.norm(n)*127).astype(int);data.extend(struct.pack('<3h2B3bB2H4B',*e,bo,0,*n,0,round(uv[0]*65535),round(uv[1]*65535),oc,gl,sp,so))
    while len(data)%4:data.append(0)
    io=len(data);data.extend(struct.pack('<%dH'%(len(b.i)+len(b.c)),*b.i,*b.c))
    while len(data)%4:data.append(0)
    m=dict(tex=0,v=vo,nv=len(b.v),i=io,solid=[0,len(b.i)],cards=[len(b.i),len(b.c)],scale=sc.tolist(),off=off.tolist(),lit=lit,box=[lo.tolist(),hi.tolist()],bones=[],moves={})
    if bones:
        m['bones']=[dict(n=n,p=p,at=a) for n,p,a in bones];ix={x[0]:i for i,x in enumerate(bones)}
        for mv,(ln,loop,K,f) in moves.items():
            qo=len(data);roots=[]
            for k in range(K):
                t=k/(K if loop else K-1);d,r=f(t);roots.append(r)
                for bn,_,_ in bones:data.extend(struct.pack('<4h',*[round(x*32767) for x in d.get(bn,(0,0,0,1))]))
            ro=len(data)
            for r in roots:data.extend(struct.pack('<3h',*[round(x*8192) for x in r]))
            while len(data)%4:data.append(0)
            m['moves'][mv]=dict(len=ln,keys=K,q=qo,root=ro,loop=loop)
            if mv=='walk':m['moves'][mv]['dist']=.98
    models[name]=m
S=math.sin;pi=math.pi;X=(1,0,0);Y=(0,1,0);Z=(0,0,1)
b=B()
b.ball((0,0,.72),(.30,.26,.34),'blue',0);b.ball((0,0,.98),(.24,.21,.2),'green',0,sp=200)
b.ball((0,0,1.4),(.27,.25,.3),'skin',1,so=200);b.ball((0,-.27,1.42),(.07,.07,.065),'red',1,gl=230,so=120)
for x in(-.1,.1):b.ball((x,-.22,1.55),(.07,.06,.07),'white',1,gl=200);b.ball((x+.02,-.275,1.55),(.03,.02,.035),'dark',1,gl=255)
b.ball((0,.02,1.72),(.5,.46,.04),'hat',1);b.ball((0,.02,1.82),(.28,.27,.22),'hat',1)
for sd,arm,hand,leg in((-1,2,3,6),(1,4,5,7)):
    b.ball((sd*.33,0,.92),(.09,.09,.2),'green',arm,sp=200);b.ball((sd*.36,-.02,.66),(.07,.06,.09),'skin',hand,so=200)
    b.ball((sd*.13,0,.32),(.11,.11,.24),'blue',leg);b.ball((sd*.13,-.06,.09),(.12,.17,.09),'boot',leg,gl=190)
import random;random.seed(1)
for i in range(90):
    a=random.uniform(0,2*pi);h=random.uniform(-.25,.28);c=math.cos(a);s=math.sin(a)
    if s<-.55 and h>-.05:continue
    b.card((c*.24,s*.22,1.42+h),(c*.8,s*.8,-.75),.22,.34,1)
for i in range(4*len(b.c)//6):pass
bones=[('body',-1,[0,0,.55]),('head',0,[0,0,1.12]),('armR',0,[-.27,0,1.05]),('handR',2,[-.36,-.02,.7]),('armL',0,[.27,0,1.05]),('handL',4,[.36,-.02,.7]),('legR',-1,[-.13,0,.5]),('legL',-1,[.13,0,.5])]
def walk(t):
    s=S(2*pi*t);return dict(legR=q(X,.6*s),legL=q(X,-.6*s),armR=q(X,-.6*s),armL=q(X,.6*s),body=q(Z,.1*s),head=q(Y,.05*s)),(0,0,.03*abs(math.cos(2*pi*t)))
def stand(t):return dict(head=q(Z,.35*S(2*pi*t)),body=q(X,.02*S(4*pi*t)),armR=q(Y,.15),armL=q(Y,-.15)),(0,0,0)
def dig(t):a=S(pi*t);return dict(body=q(X,.5*a),armR=q(X,-1.4*(1-t)*a-.4*a),armL=q(X,-1.1*a)),(0,0,-.05*a)
put('player',b,1,bones,dict(stand=(4,1,16,stand),walk=(.5,1,12,walk),dig=(.6,0,10,dig),plant=(.6,0,10,dig),water=(.6,0,10,dig),pick=(.6,0,10,dig),pat=(.6,0,10,dig)))
b=B();b.ball((0,.1,.55),(.28,.5,.28),'wool');b.ball((0,-.5,.95),(.16,.22,.17),'white',1);b.ball((0,-.7,.93),(.05,.04,.04),'dark',1,gl=230);b.ball((0,-.35,.75),(.14,.15,.25),'wool',1)
for i,(x,y) in enumerate(((-.15,-.25),(.15,-.25),(-.15,.42),(.15,.42))):b.ball((x,y,.2),(.055,.055,.22),'white',2+i);b.ball((x,y,.05),(.06,.07,.05),'dark',2+i,gl=200)
for i in range(120):
    a=random.uniform(0,2*pi);y=random.uniform(-.38,.55);b.card((math.cos(a)*.27,y,.6+.2*S(a)),(math.cos(a)*.7,.1,-1),.2,.3,0)
gb=[('body',-1,[0,0,.5]),('head',0,[0,-.3,.75])]+[('l%d'%i,-1,[x,y,.38]) for i,(x,y) in enumerate(((-.15,-.25),(.15,-.25),(-.15,.42),(.15,.42)))]
put('goat',b,1,gb,dict(stand=(4,1,12,lambda t:(dict(head=q(Z,.3*S(2*pi*t))),(0,0,0))),walk=(.6,1,12,lambda t:({'l0':q(X,.5*S(2*pi*t)),'l3':q(X,.5*S(2*pi*t)),'l1':q(X,-.5*S(2*pi*t)),'l2':q(X,-.5*S(2*pi*t))},(0,0,0))),eat=(1,1,8,lambda t:(dict(head=q(X,1.1+.1*S(2*pi*t))),(0,0,0)))))
b=B();b.box((-4.1,0,0),(4.1,3.2,2.2),'white');b.ball((0,1.5,2.3),(4.7,2.2,1.),'snow');b.box((-3,-.06,0),(-1,.1,2),'teal');b.box((1.4,-.05,1),(2.6,.1,1.9),'yellow');put('home',b,0)
b=B();b.box((-.12,-.12,0),(.12,.12,.8),'wood')
for i in range(5):b.cone((0,0,.4+i*.75),1.35-.24*i,1.3,'fir' if i%2 else 'snow')
put('green',b,0);put('grey',b,0)
b=B()
for j in range(5):
    for i in range(6):b.ball((-4.2+i*1.7+(j%2)*.4,.3,.4+j*.85),(1.,.55,.5),'rock',n=8)
put('wall0',b,0);put('wall1',b,0)
b=B();b.ball((0,0,.3),(.75,.5,.55),'rock',n=9);b.ball((0,.05,.62),(.5,.35,.28),'snow',n=8);put('rock0',b,0);put('rock1',b,0)
b=B()
for i in range(9):a=i*.7;b.card((0,0,0),(math.cos(a)*.6,S(a)*.6,1),.3,.6)
put('tuftA',b,0);put('tuftB',b,0);put('tuftC',b,0)
b=B();b.box((-.02,-.02,-.6),(.02,.02,.4),'wood');b.box((-.09,-.02,-.85),(.09,.02,-.55),'rock',gl=200);put('spade',b,1)
j=json.dumps(dict(tex=['m0.webp'],models=models)).encode();j+=b' '*((-4-len(j))%4)
open(out+'/models.bin','wb').write(struct.pack('<I',len(j))+j+bytes(data));print(len(data),{k:(m['solid'][1]+m['cards'][1])//3 for k,m in models.items()})
