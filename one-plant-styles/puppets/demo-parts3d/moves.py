# the movements of the player: poses held and eased by hand, feet and hands led to places. runs without rendering, a few seconds
import bpy,sys,json,math,os,numpy as np
from mathutils import Vector,Matrix,Euler,Quaternion
HERE='/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/';OUT3=HERE+'out/'
exec(open(HERE+'anim.py').read());exec(open(HERE+'hand3.py').read())
RG=json.load(open(OUT3+'player_rig.json'));BON=[(a,b,tuple(c))for a,b,c in RG['bones']];U=RG['U'];IX={b[0]:i for i,b in enumerate(BON)};s_=dict(R=-1,L=1);tau=2*math.pi
MH={sd:np.array(RG['hands'][i]['M'])for i,sd in enumerate('RL')}
FJ=['thA','thB','ixA','ixB','fgA','fgB'];FA=finger_axis();GF=OUT3+'grips.json';GR={'spade':.028,'can':.022,'stem':.012,'rope':.024}
if not os.path.exists(GF)or'new'in sys.argv:
    V,F,B,wt,N=hand_shape(.30);json.dump({k:(lambda q:[{a:float(b)for a,b in q[0].items()},q[1].tolist()])(grip(V,B,wt,r))for k,r in GR.items()},open(GF,'w'))
GP=json.load(open(GF));POSE.update({k:v[0]for k,v in GP.items()});FV=lambda n:np.array([POSE[n].get(j,0)for j in FJ],float)
POSE['ledge']=dict(ixA=.75,ixB=.55,fgA=.75,fgB=.55,thA=0,thB=.1);POSE['relaxed2']=dict(ixA=.22,ixB=.35,fgA=.50,fgB=.66,thA=.2,thB=.2)
SOLE=[Vector((0,.13,-.105)),Vector((0,.0,-.112)),Vector((0,-.235,-.112)),Vector((0,-.32,-.085))]
def gz(p):R=Matrix.Rotation(p,3,'X');return -.112-min((R@k).z for k in SOLE)# how far a tilted boot must rise to rest on the ground
rig=Rig(BON);FT=Vector(BON[IX['ftL']][2]);HEEL=Vector((0,.085,-.112));BALL=Vector((0,-.235,-.112))
def unit(v):v=Vector(v);return v.normalized()
def frame(d,n):d=unit(d);n=Vector(n);n=(n-d*n.dot(d)).normalized();return Matrix((d,n,d.cross(n))).transposed()
def turnto(sd,d,n):# fingers point along d, the palm looks along n (x counts outward)
    s=s_[sd];d,n=Vector((s*d[0],d[1],d[2])),Vector((s*n[0],n[1],n[2]));M=MH[sd];return(frame(d,n)@frame(M@np.array([0,0,-1.]),M@np.array([1.,0,0])).transposed()).to_quaternion()
def fingers(sd,a):
    d=1 if sd=='R'else -1
    for j,v in zip(FJ,a):ax=Vector((d*(MH[sd]@FA[j])).tolist());rig.L[IX[j+sd]]=Quaternion(ax,(-1 if j[:2]!='th'else 1)*float(v))
def arm(sd,p,d,n,pole=(.75,.75,-.55)):
    s=s_[sd];rig.ik('up'+sd,'lo'+sd,'hand'+sd,(s*p[0],p[1],p[2]),(s*pole[0],pole[1],pole[2]),turnto(sd,d,n))
def bar(sd,c,a,d,kind,pole=(.75,.75,-.55)):
    """the hand closes round a bar that goes through c; a: along the bar to the side of the thumb; d: where the fingers point (land axes)"""
    a=unit(a);d=Vector(d);d=(d-a*d.dot(a)).normalized();n=a.cross(d)*(1 if sd=='R'else -1);s=s_[sd];q=turnto(sd,(s*d.x,d.y,d.z),(s*n.x,n.y,n.z));w=Vector(c)-q@Vector((MH[sd]@np.array(GP[kind][1])).tolist());rig.ik('up'+sd,'lo'+sd,'hand'+sd,w,(s*pole[0],pole[1],pole[2]),q);fingers(sd,FV(kind))
def foot(sd,x=0,y=0,z=0,p=0,yaw=0,pole=(.12,-1,.05)):s=s_[sd];rig.ik('th'+sd,'sh'+sd,'ft'+sd,(s*(FT.x+x),FT.y+y,FT.z+z),(s*(pole[0]+yaw),pole[1],pole[2]),Euler((p,0,s*yaw)).to_quaternion())
# ---- a pose is a set of numbers; what is not named stays as in the resting pose
REST=dict(o=(0,0,-.012),h=(0,0,0),c=(0,0,0),n=(0,0,0),e=(0,0),lid=0,RF=(0,0,0,0,.10),LF=(0,0,0,0,.10),RP=(.12,-1,.05),LP=(.12,-1,.05),
 R=(.44,-.06,.66),Rd=(.10,-.18,-1),Rn=(-1,-.35,-.1),Re=(.75,.75,-.55),L=(.44,-.06,.66),Ld=(.10,-.18,-1),Ln=(-1,-.35,-.1),Le=(.75,.75,-.55),Rf='relaxed',Lf='relaxed2')
def P(base=None,**k):q=dict(base or REST);q.update(k);return q
def two(p,d,n,e=None,f=None):# both hands alike
    q={}
    for s in'RL':q.update({s:p,s+'d':d,s+'n':n});e and q.update({s+'e':e});f and q.update({s+'f':f})
    return q
num=lambda v:FV(v)if isinstance(v,str)else np.atleast_1d(np.array(v,float))
def mix(a,b,u):
    q={}
    for k in{**a,**b}:q[k]=num(a[k])*(1-u)+num(b[k])*u if k in a and k in b else num(a.get(k,b.get(k)))
    return q
def setp(q,extra=None,gnd=False):
    q={k:num(v)for k,v in q.items()};
    if gnd:
        for sd in'RL':f=q[sd+'F'].copy();f[2]=max(f[2],f[2]*0+gz(float(f[3])))if f[2]<.5 else f[2];q[sd+'F']=f
    rig.reset();rig.off=Vector(q['o']);rig.e('body',*q['h']);rig.e('chest',*q['c']);rig.e('head',*q['n'])
    for sd in'RL':rig.e('eye'+sd,q['e'][1],0,q['e'][0]);rig.e('lid'+sd,float(q['lid'][0]))
    for sd in'RL':foot(sd,*q[sd+'F'][:5],pole=q[sd+'P']);arm(sd,q[sd],q[sd+'d'],q[sd+'n'],q[sd+'e']);fingers(sd,q[sd+'f'])
    if extra:extra(q)
    if'carry'in IX:rig.L[IX['carry']]=rig.glob(IX['handR']).inverted()
def ease(u,k=None):# leaves slowly, arrives with a little too much and settles
    u=max(0,min(1,u));s=u*u*(3-2*u)
    if k=='snap':return 1-(1-u)**3+.10*math.sin(math.pi*u)*u
    if k=='over':return s+.12*math.sin(math.pi*u)*u
    return s
MV={}
def lagged(Qs,R,fps,loop):# hat, beard and scarf come a little after the head
    n=len(Qs);eul=lambda k,i:np.array(Quaternion((Qs[i][k][3],*Qs[i][k][:3])).to_euler());H=np.array([sum(eul(IX[k],i)for k in('head','chest','body'))for i in range(n)]);A=np.zeros((n,3));v=H[0].copy();a_=1-math.exp(-1/(fps*.11))
    for rnd in range(3 if loop else 1):
        for i in range(n):v=v+(H[i]-v)*a_;A[i]=v-H[i]
    dz=np.gradient(np.array([o[2]for o in R]))*fps if n>2 else np.zeros(n);m=lambda e:(lambda q:(q.x,q.y,q.z,q.w))(Euler(e).to_quaternion())
    for i in range(n):d=np.clip(A[i],-.5,.5);w=np.clip(dz[i],-1,1);Qs[i][IX['hat']]=m((d[0]*.30-w*.03,d[1]*.25,d[2]*.35));Qs[i][IX['beard']]=m((d[0]*.45+w*.05,0,d[2]*.40));Qs[i][IX['scarf']]=m((d[0]*.6-np.clip(H[i][0],-.3,.9)*.55+w*.08,0,0))
def rec(name,fn,n,length,loop,mask=None,**k):
    Q=[];R=[]
    for i in range(n):fn(i/n if loop else i/max(1,n-1));q,o=rig.snap();Q.append([list(x)for x in q]);R.append(o)
    if not mask and n>1:lagged(Q,R,n/length,loop)
    Q=np.array(Q)
    for i in range(1,n):s=np.sign((Q[i]*Q[i-1]).sum(-1,keepdims=True));s[s==0]=1;Q[i]*=s
    MV[name]=dict(Q=Q,R=np.array(R),len=length,loop=loop,keys=n,**({'mask':mask}if mask else{}),**k)
def act(name,K,loop=0,fps=12,extra=None,alive=None,**k):# K: (second, pose, how)
    T=K[-1][0];n=max(2,int(round(T*fps))+(0 if loop else 1))
    def fn(t):
        x=t*T
        for i in range(len(K)-1):
            if x<=K[i+1][0]+1e-6 or i==len(K)-2:a,b=K[i],K[i+1];q=mix(a[1],b[1],ease((x-a[0])/max(1e-6,b[0]-a[0]),b[2]if len(b)>2 else None));break
        if alive:alive(q,x)
        setp(q,extra,name not in('ledge','slide','sleep','riding'))
    rec(name,fn,n,T,loop,**k)
def blink(q,x,*at):
    for a in at:
        d=x-a
        if 0<=d<.25:q['lid']=np.maximum(q['lid'],[(.5,.95,.5)[min(2,int(d*12))]])
# ---- walking. the way covered drives it: one loop is D long, a foot that stands on the ground does not move on it
CHECK={}
def gait(name,n,length,D,st=.57,lift=.10,front=-.25,heel=-.30,toe=.75,bob=.028,low=-.045,sway=.034,hips=.10,twist=.24,lean=.06,arms=.20,q0=None,hand=None,head=0,roll=.05,out=0,bobph=0,**k):
    TR=D*st
    def fn(t):
        q=mix(q0 or REST,q0 or REST,0);c1,s1=math.cos(tau*t),math.sin(tau*t);b2=math.cos(2*tau*(t-st/2+.04+bobph))
        q['o']=np.array([-sway*math.sin(tau*(t+.02)),0,low+bob*b2]);q['h']=np.array([lean,-roll*s1,hips*c1]);q['c']=np.array([lean*.6-.02*b2,roll*.7*s1,-twist*c1]);q['n']=np.array([head-lean*1.3+.03*math.cos(2*tau*(t-.1)),.35*roll*s1,(twist-hips)*c1*.85])
        for sd,ph in(('R',0),('L',.5)):
            u=(t+ph)%1
            def stand_(v):a=front+TR*v;p=heel*max(0,1-v/.16)**1.3+toe*max(0,(v-.58)/.42)**1.6;R=Matrix.Rotation(p,3,'X');k_=HEEL if p<0 else BALL;d=k_-R@k_;return np.array([out,a+d.y,d.z,p,.10])
            if u<st:f=stand_(u/st)
            else:v=(u-st)/(1-st);A,B=stand_(1.),stand_(0.);m=sm(v)*.55+v*.45;f=A*(1-m)+B*m;f[2]=A[2]*(1-v)**2+B[2]*v*v+lift*math.sin(math.pi*v)**1.1;f[3]=toe*(1-v)**1.6+heel*v**2.2+.15*math.sin(math.pi*v)
            q[sd+'F']=f
            if hand:hand(q,sd,u,t)
            else:w=-math.cos(tau*(u-.03));f_=max(0,w);q[sd]=np.array([.43+.02*f_-.02*max(0,-w),-.05-arms*w,.66+.11*f_*arms/.2+.03*max(0,-w)]);q[sd+'d']=np.array([.02-.16*f_,-.22-.75*w*arms/.2,-1.]);q[sd+'n']=np.array([-1,-.30-.2*f_,-.1])
        setp(q)
    rec(name,fn,n,length,1,dist=round(D*U,4),**k)
gait('walk',24,.92,1.06)
def run_hand(q,sd,u,t):w=-math.cos(tau*(u-.03));q[sd]=np.array([.38-.06*max(0,w),-.12-.30*w,.80+.16*max(0,w)-.03*max(0,-w)]);q[sd+'d']=np.array([-.25,-.9,-.25+.75*max(0,w)-.5*max(0,-w)]);q[sd+'n']=np.array([-1,.1,-.1])
gait('run',20,.42,2.326,st=.30,lift=.20,front=-.34,heel=-.12,toe=.95,bob=.045,low=-.06,sway=.015,hips=.20,twist=.42,lean=.17,roll=.05,bobph=.27,q0=P(Rf='fist',Lf='fist'),hand=run_hand)
def tired_hand(q,sd,u,t):w=-math.cos(tau*(u-.08));q[sd]=np.array([.36,-.20-.05*w,.60+.01*w]);q[sd+'d']=np.array([-.05,-.25-.2*w,-1.]);q[sd+'n']=np.array([-1,.1,0])
gait('tired',24,1.35,.66,st=.66,lift=.045,front=-.12,heel=-.08,toe=.5,bob=.016,low=-.055,sway=.05,hips=.07,twist=.08,lean=.24,head=.42,roll=.085,q0=P(lid=.42,e=(0,.15)),hand=tired_hand)
def wade_hand(q,sd,u,t):w=-math.cos(tau*(u-.03));q[sd]=np.array([.60,-.16-.12*w,.92+.05*w]);q[sd+'d']=np.array([.75,-.55,-.35]);q[sd+'n']=np.array([-.2,-.1,-1])
gait('wade',24,1.5,.72,st=.6,lift=.20,front=-.17,heel=-.05,toe=.45,bob=.02,low=-.05,sway=.06,hips=.16,twist=.10,lean=.10,roll=.09,q0=P(Rf='open',Lf='open'),hand=wade_hand)
def push_hand(q,sd,u,t):q[sd]=np.array([.24,-.46,.98]);q[sd+'d']=np.array([0,-.35,1.]);q[sd+'n']=np.array([0,-1,-.3]);q[sd+'e']=np.array([.9,.2,-.6])
gait('push',24,1.3,.66,st=.66,lift=.06,front=.02,heel=-.02,toe=.72,bob=.012,low=-.06,sway=.03,hips=.08,twist=.03,lean=.34,head=.10,roll=.04,q0=P(Rf='open',Lf='open',lid=.25),hand=push_hand)
CUP=two((.155,-.43,.82),(-.55,-1,.05),(-.45,.05,1),(.9,.3,-.5),'cup')
def carry_hand(q,sd,u,t):b=.012*math.cos(2*tau*t);q[sd]=np.array([.155,-.43,.82+b])
gait('carrywalk',24,1.0,.92,st=.61,lift=.07,front=-.21,heel=-.2,toe=.6,bob=.022,low=-.055,sway=.045,hips=.08,twist=.04,lean=-.02,roll=.06,head=.10,q0=P(**CUP),hand=carry_hand)
# a point between the cupped hands, always upright: a plant, water or a find sits there
setp(P(**CUP));_h=IX['handR'];_q=rig.glob(_h);_p=rig.pos(_h);_c=Vector(BON[_h][2])+_q.inverted()@(Vector((0,-.55,.875))-_p);BON.append(('carry',_h,tuple(_c)));IX['carry']=len(BON)-1
_o=rig;rig=Rig(BON);MV['carrywalk']['Q']=None
gait('carrywalk',24,1.0,.92,st=.61,lift=.07,front=-.21,heel=-.2,toe=.6,bob=.022,low=-.055,sway=.045,hips=.08,twist=.04,lean=-.02,roll=.06,head=.10,q0=P(**CUP),hand=carry_hand)
for _k,_v in MV.items():
    if _v['Q'].shape[1]<len(BON):_v['Q']=np.concatenate([_v['Q'],np.tile([0,0,0,1.],(_v['keys'],1,1))],1)
# ---- standing about: long holds, weight on one leg, one small thing alive
A=P(o=(-.040,0,-.018),h=(0,-.035,.05),c=(0,.045,-.03),n=(.0,-.03,.10),e=(.1,0),LF=(.03,-.03,0,0,.28),R=(.43,-.05,.66),L=(.43,-.09,.67));B_=P(A,n=(.02,-.05,-.36),c=(0,.045,-.10),e=(-.25,.02));C_=P(o=(.040,0,-.018),h=(0,.035,-.05),c=(0,-.045,.03),n=(-.05,.05,.06),e=(.05,-.12),RF=(.03,-.03,0,0,.28),R=(.43,-.09,.67),L=(.43,-.05,.66));D_=P(C_,n=(.05,.03,.40),c=(0,-.045,.10),e=(.28,.05))
def idle(q,x):
    b=math.sin(x*tau/3.);q['o']=q['o']+np.array([0,0,.004*b]);q['c']=q['c']+np.array([-.010*b,0,0]);blink(q,x,1.05,3.95,6.1,8.7)
    if 7.2<x<8.4:q['Rf']=q['Rf']+np.array([0,0,.16,.10,0,0])*max(0,math.sin((x-7.2)*tau*1.2))
    if 2.4<x<3.2:q['e']=q['e']+np.array([.22,0])
act('stand',[(0,A),(1.0,A),(1.45,B_,'over'),(4.0,B_),(4.12,P(B_,o=(-.03,0,-.035),n=(.05,-.03,-.2))),(4.6,C_,'over'),(6.0,C_),(6.4,D_,'over'),(8.6,D_),(9.0,A,'over')],loop=1,alive=idle)
CA=P(**CUP,n=(.12,0,0),e=(0,.12));act('carry',[(0,CA),(1.6,CA),(2.,P(CA,n=(.0,0,.25),e=(.1,0)),'over'),(3.2,P(CA,n=(.0,0,.25),e=(.1,0))),(3.6,CA,'over'),(4.8,CA)],loop=1,alive=lambda q,x:blink(q,x,1.7,3.4))
# ---- work with the hands
KN=P(o=(0,.06,-.235),h=(.30,0,0),c=(.22,0,0),RF=(.0,.27,.02,1.05,.05),LF=(.06,-.20,0,0,.15),LP=(.35,-1,.2),RP=(.2,-1,-.35),n=(-.10,0,0),R=(.36,-.32,.45),L=(.36,-.36,.46),e=(0,.15))
DOWN=P(o=(0,.03,-.10),h=(.10,0,0),c=(.12,0,0),n=(.16,0,0),e=(0,.2),RF=(0,.13,0,0,.1),LF=(.02,-.10,0,0,.12),R=(.40,-.22,.62),L=(.40,-.24,.62));DIP=P(o=(0,.02,-.05),n=(.12,0,0),lid=.2)
K1=P(KN,**two((.13,-.62,.17),(-.05,-.55,-1),(-.55,.25,-.9),(.9,.25,.1)),h=(.42,0,0),c=(.38,0,0),n=(-.18,0,0),Rf='pinch',Lf='cup')
K2=P(K1,**two((.12,-.62,.13),(-.1,-1,-.35),(-.2,0,-1),(.9,.25,.1),'flat'))
act('plant',[(0,REST),(.22,DIP),(.62,KN,'over'),(.85,K1),(1.05,K1),(1.22,P(K2,R=(.12,-.62,.20))),(1.36,K2,'snap'),(1.52,P(K2,L=(.12,-.60,.20),n=(-.14,0,.06))),(1.66,K2,'snap'),(1.85,K2),(2.15,KN),(2.6,REST,'over')],hit=.42)
act('kneel',[(0,REST),(.2,DIP),(.65,KN,'over'),(.9,KN)]);act('kneeling',[(0,KN),(1.6,P(KN,n=(-.06,0,.10),c=(.23,0,0))),(3.2,KN)],loop=1,alive=lambda q,x:blink(q,x,1.2,2.9))
SC=P(KN,h=(.45,0,0),c=(.42,0,0),n=(-.20,0,0),**two((.12,-.60,.17),(-.45,-1,-.45),(-.75,.1,.55),(.9,.3,.1),'cup'));KC=P(KN,**two((.155,-.50,.56),(-.55,-1,.05),(-.45,.05,1),(.9,.3,-.2),'cup'));KC['n']=(.12,0,0)
act('cup',[(0,REST),(.2,DIP),(.65,KN,'over'),(1.0,P(SC,R=(.20,-.56,.24),L=(.20,-.56,.24))),(1.25,SC,'snap'),(1.5,P(SC,R=(.115,-.62,.15),L=(.115,-.62,.15))),(1.95,KC),(2.2,KC),(2.75,CA,'over')],hit=.47)
TIP=two((.15,-.56,.80),(-.40,-.80,-.85),(-.65,-.55,.45),(.9,.3,-.5),'cup');T1=P(DOWN,**TIP);T1.update(h=(.23,0,0),c=(.25,0,0))
act('pour',[(0,CA),(.35,P(DOWN,**CUP)),(.75,T1),(1.45,T1),(1.6,P(T1,R=(.17,-.57,.77),L=(.17,-.57,.77)),'snap'),(1.75,P(T1,R=(.19,-.55,.80),L=(.19,-.55,.80)),'snap'),(2.2,REST,'over')],hit=.34)
PK=P(DOWN,o=(0,.05,-.19),h=(.46,0,0),c=(.44,0,0),n=(-.26,0,0),R=(.10,-.68,.33),Rd=(-.15,-.9,-.9),Rn=(-.6,.35,-.5),Re=(.9,.3,.2),L=(.34,-.30,.46),Ld=(-.6,-.6,-.7),Ln=(-.3,.5,-.8),Rf='open');SH=P(R=(.16,-.44,.98),Rd=(-.2,-.7,.7),Rn=(-.7,.6,.1),Rf='pinch',n=(.10,0,-.10),e=(-.1,.1))
act('pick',[(0,REST),(.18,DIP),(.55,PK,'over'),(.68,P(PK,Rf='pinch')),(.80,P(PK,Rf='pinch')),(.92,P(PK,Rf='pinch',R=(.10,-.60,.47),h=(.40,0,0)),'snap'),(1.25,SH,'over'),(1.65,SH),(2.0,REST)],hit=.40)
PT=P(DOWN,h=(.20,0,0),c=(.26,0,.12),n=(.05,.12,0),R=(.24,-.56,.84),Rd=(-.1,-1,-.12),Rn=(-.1,-.15,-1),Rf='flat',lid=.35)
act('pat',[(0,REST),(.35,P(PT,R=(.24,-.50,.96)),'over'),(.55,PT),(.80,P(PT,R=(.26,-.40,.86),n=(.05,.16,0))),(1.0,P(PT,R=(.24,-.56,.92))),(1.15,PT),(1.40,P(PT,R=(.26,-.40,.86),n=(.05,.16,0))),(1.6,P(PT,R=(.25,-.46,.94))),(2.0,REST)],hit=.27)
RE=P(o=(-.02,-.03,.02),n=(-.38,0,-.06),c=(-.10,.10,-.10),e=(0,-.25),R=(.22,-.30,1.44),Rd=(-.05,-.25,1),Rn=(-.2,-1,.1),Re=(1,.4,-.5),Rf='open',RF=(0,.02,.03,.28,.1),LF=(0,.03,.03,.28,.1))
act('reach',[(0,REST),(.2,P(DIP,n=(-.2,0,0))),(.6,RE,'over'),(.8,RE),(.95,P(RE,Rf='pinch')),(1.15,P(RE,Rf='pinch',o=(-.02,-.03,-.02),R=(.22,-.30,1.34)),'snap'),(1.6,SH),(2.0,REST)],hit=.44)
# ---- the spade: the right hand at the top of the shaft, the left further down, the blade leads
def tool(q):g=Vector(q['TR'][:3]);a=unit(q['TL'][:3]);bar('R',g,a,q['Rd'],'spade',q['Re']);bar('L',g-a*float(q['TR'][3]),a,q['Ld'],'spade',q['Le'])
Sp=lambda base=None,**k:P(base or P(DOWN,Rd=(.9,-.55,-.1),Ld=(-.9,-.55,-.1),Re=(.9,.5,-.3),Le=(.9,.3,-.4)),**k)
S0=Sp(TR=(-.14,-.40,.86,.27),TL=(-.05,.18,1));S1=Sp(o=(0,.06,-.03),h=(-.02,0,-.06),c=(-.04,0,-.10),n=(.18,0,.08),TR=(-.15,-.40,1.10,.28),TL=(-.04,.26,1),RF=(0,.12,.0,0,.1),lid=0.)
S2=Sp(o=(-.01,-.06,-.12),h=(.24,0,0),c=(.24,0,0),n=(.02,0,0),TR=(-.12,-.52,.72,.26),TL=(-.02,.30,1),lid=.5);S3=Sp(S2,o=(0,.10,-.15),h=(.26,0,0),c=(.26,0,0),TR=(-.12,-.40,.62,.27),TL=(-.02,.72,.9),lid=.25)
S4=Sp(o=(.02,.06,-.08),h=(.10,0,.10),c=(.10,0,.12),n=(.12,0,.05),TR=(-.16,-.30,.72,.30),TL=(-.22,1.0,.52));S5=Sp(o=(.05,.02,-.05),h=(.10,0,.28),c=(.08,0,.45),n=(.10,0,.05),e=(.2,.1),TR=(-.02,-.40,.80,.30),TL=(-.85,.8,.55))
act('dig',[(0,S0),(.30,S1,'over'),(.42,S1),(.54,S2,'snap'),(.72,S2),(.98,S3),(1.22,S4,'over'),(1.46,S5,'snap'),(1.60,S5),(1.95,S0,'over')],extra=tool,hit=.27)
# ---- water from the can: it hangs in the fist and tips forward
def can(q):g=Vector(q['TR'][:3]);p=float(q['TR'][3]);bar('R',g,(0,-math.cos(p),-math.sin(p)),(0,math.sin(p)*.6,-1),'can',q['Re'])
W0=P(TR=(-.44,-.10,.55,0),Re=(.9,.5,-.3));W1=P(DOWN,o=(.02,.03,-.06),h=(.12,0,0),c=(.14,.04,.10),n=(.14,0,-.05),TR=(-.20,-.56,.92,.05),L=(.20,-.42,.72),Ld=(-.8,-.8,-.2),Ln=(-.2,.1,1),Lf='cup')
act('water',[(0,W0),(.45,W1,'over'),(.70,P(W1,TR=(-.20,-.60,.96,.62))),(1.2,P(W1,TR=(-.10,-.61,.96,.66),c=(.15,.04,.20))),(1.75,P(W1,TR=(-.28,-.60,.96,.66),c=(.15,.04,.02))),(1.95,P(W1,TR=(-.2,-.56,.95,.10)),'snap'),(2.4,W0,'over')],extra=can,hit=.26)
def short(q):bar('R',Vector(q['TR'][:3]),unit(q['TL'][:3]),q['Rd'],'can',q['Re'])
D0=P(KN,h=(.36,0,0),c=(.34,0,0),n=(-.12,0,0),Rd=(.75,-.6,-.3),Re=(.9,.5,.1),TR=(-.17,-.55,.48),TL=(-.05,.20,1),L=(.26,-.52,.17),Ld=(-.3,-1,-.2),Ln=(0,.1,-1),Lf='flat',Le=(.9,.3,.1));D1=P(D0,h=(.42,0,0),c=(.42,0,0),TR=(-.15,-.64,.26),TL=(-.03,.25,1),lid=.4);D2=P(D0,h=(.38,0,0),c=(.36,0,0),TR=(-.17,-.48,.27),TL=(-.03,.95,.8));D3=P(D0,TR=(-.28,-.42,.42),TL=(-.5,.8,.7),n=(-.10,0,.08))
act('scrape',[(0,D0),(.16,P(D0,TR=(-.16,-.54,.58),n=(-.05,0,0)),'over'),(.30,D1,'snap'),(.42,D1),(.66,D2),(.88,D3,'over'),(1.0,D3),(1.25,D0,'over')],loop=1,extra=short,hit=.24)
# ---- climbing. the hold stands still, the body goes up past it: D is the height of one loop
def climb(name,D,n,length,hold,hx,hy,footy,z1=1.60,rope=False):
    def fn(t):
        q=mix(REST,REST,0);st=.62;s1=math.sin(tau*t);q['o']=np.array([.05*s1,.0,.02*math.cos(2*tau*t)]);q['h']=np.array([.05,.07*s1,.10*math.cos(tau*t)]);q['c']=np.array([-.06,-.12*s1,-.16*math.cos(tau*t)]);q['n']=np.array([-.34+.05*math.cos(2*tau*t),0,.14*s1]);q['e']=np.array([0,-.2]);H={}
        for sd,ph in(('R',0),('L',.5)):
            u=(t+ph)%1;s=s_[sd];bot=z1-D*st
            if u<st:z=z1-D*u;y=hy
            else:v=(u-st)/(1-st);z=bot+(z1-bot)*sm(v);y=hy+.10*math.sin(math.pi*v)
            H[sd]=(s*hx,y,z);u=(u+.5)%1;t2=.44;b2=t2-D*st
            if u<st:z=t2-D*u;fy=footy;p=.35 if not rope else .5
            else:v=(u-st)/(1-st);z=b2+(t2-b2)*sm(v);fy=footy+.10*math.sin(math.pi*v);p=.35+.4*math.sin(math.pi*v)
            q[sd+'F']=np.array([(.05 if not rope else -.06),fy,z,p,.35 if not rope else .15]);q[sd+'P']=np.array([.7,-.8,.25])
        setp(q)
        for sd in'RL':
            p=H[sd];s=s_[sd]
            if hold=='wall':arm(sd,(abs(p[0]),p[1],p[2]-.10),(-.05,-.25,1),(0,-1,-.15),(1,.35,-.6));fingers(sd,FV('ledge'))
            else:bar(sd,p,(0,0,1),(-s*.9,-.6,.15),'rope',(1,.3,-.6))
    rec(name,fn,n,length,1,dist=round(D*U,4))
climb('climb',.93,24,1.5,'wall',.27,-.37,-.27);climb('vine',.93,24,1.4,'rope',.12,-.42,-.22);climb('rope',.70,24,1.3,'rope',.0,-.40,-.24,1.55,True)
# over the edge: from hanging at an edge 1.5 high to standing on top, .62 further
EZ,EY=1.50,-.36
def onedge(oz,oy,e=(.75,.75,-.55),**k):q=P(**two((.27,EY+.10,EZ-.02),(-.05,-.8,.35),(0,-.35,-1),e,'ledge'),o=(0,oy,oz));q.update(k);return q
act('ledge',[(0,onedge(0,0,n=(-.4,0,0),RF=(0,-.12,.0,.4,.2),LF=(0,-.12,0,.4,.2))),(.25,onedge(-.06,.03,n=(-.45,0,0),RF=(0,-.2,.02,.4,.2),LF=(0,-.2,.02,.4,.2))),(.75,onedge(.62,-.05,(1,.5,.3),h=(.25,0,0),c=(.25,0,0),n=(-.25,0,0),lid=.5,RF=(.02,-.20,.42,.5,.2),LF=(.02,-.14,.34,.5,.2)),'snap'),(.95,onedge(.80,-.16,(1,.4,.5),h=(.40,0,0),c=(.30,0,0),n=(-.3,0,0),lid=.4,RF=(.02,-.18,.62,.5,.2),LF=(.02,-.10,.50,.6,.2))),
 (1.30,onedge(1.06,-.34,(1,.4,.5),h=(.62,0,0),c=(.34,0,0),n=(-.4,0,0),RF=(.12,-.52,EZ,.0,.3),LF=(.02,-.05,.80,.8,.2),RP=(.6,-1,.6))),(1.65,P(o=(0,-.58,EZ-.22),h=(.42,0,0),c=(.30,0,0),n=(-.1,0,0),RF=(.05,-.70,EZ,0,.2),LF=(0,-.42,EZ+.06,.5,.1),R=(.30,-.78,EZ+.36),L=(.40,-.62,EZ+.40),Rd=(-.3,-.6,-.8),Rn=(-.6,.4,-.6))),(2.1,P(o=(0,-.62,EZ-.012),RF=(0,-.62,EZ,0,.1),LF=(0,-.62,EZ,0,.1),R=(.44,-.68,EZ+.66),L=(.44,-.68,EZ+.66)),'over')],travel=[0,round(-.62*U,4),round(EZ*U,4)],edge=round(EZ*U,4))
# ---- lying, waking, rising
LY=P(o=(0,.10,-.26),h=(-1.38,0,0),c=(-.05,0,0),n=(.12,.10,.25),lid=1.,RF=(.10,-.42,-.02,-1.05,.4),LF=(.14,-.40,-.02,-1.15,.5),RP=(.4,-.3,1),LP=(.5,-.3,1),R=(.52,.42,.20),Rd=(.3,.35,-.25),Rn=(-.2,0,1),L=(.36,-.02,.44),Ld=(-.8,.3,-.2),Ln=(-.1,-.1,-1))
SI=P(LY,o=(0,.10,-.33),h=(-.12,0,0),c=(.22,0,0),n=(.20,.06,.05),lid=.6,R=(.50,.20,.22),Rd=(.3,.5,-.8),Rn=(0,.2,-1),Rf='flat',L=(.42,.04,.36),Ld=(.1,-.7,-.7),Ln=(-.4,0,-1),RF=(.10,-.42,-.03,-.75,.35),LF=(.14,-.36,-.03,-.6,.4))
HE=P(SI,c=(.34,0,0),n=(.34,.12,.05),lid=.95,R=(.30,-.24,1.20),Rd=(-.45,-.10,1),Rn=(-.8,.55,.2),Re=(1,-.2,-.6),L=(.34,-.18,1.18),Ld=(-.45,.05,1),Ln=(-.9,.35,.2),Le=(1,-.2,-.6),Rf='cup',Lf='cup');H1=P(SI,**{k:HE[k]for k in('R','Rd','Rn','Re','Rf')},c=(.30,0,0),n=(.26,.10,-.08),lid=.8)
LU=P(SI,n=(-.42,0,-.18),c=(.02,0,0),e=(0,-.25),lid=0);UP1=P(KN,R=(.42,-.30,.30),Rf='flat',L=(.30,-.42,.50),Lf='flat',Rn=(0,0,-1),Ln=(0,0,-1),Ld=(-.2,-1,-.1),Rd=(0,-1,-.1));UP2=P(DOWN,L=(.30,-.36,.56),Lf='flat',n=(.1,0,0),lid=.3)
def breath(q,x,T=4.):b=math.sin(tau*x/T);q['c']=q['c']+np.array([-.022*b,0,0]);q['o']=q['o']+np.array([0,0,.006*b])
act('lie',[(0,LY),(4.,LY)],loop=1,alive=breath)
act('wake',[(0,LY),(1.3,LY),(1.5,P(LY,lid=.55,n=(.10,.10,.12))),(1.8,P(LY,lid=.95)),(2.2,P(LY,lid=.4,n=(.25,.05,0))),(3.0,SI,'over'),(3.4,SI),(3.9,HE,'over'),(4.4,HE),(4.7,P(HE,n=(.34,.12,-.22))),(5.0,P(HE,n=(.34,.12,.20))),(5.3,HE),(5.6,HE),(6.1,SI),(6.6,LU,'over'),(7.9,P(LU,n=(-.44,0,.30),e=(.15,-.25))),(8.4,P(LU,n=(-.1,0,0))),(9.0,UP1),(9.5,UP2),(10.0,P(o=(.03,0,-.02),n=(-.08,0,0)),'over'),(10.5,REST)],alive=lambda q,x:blink(q,x,3.2,6.9,8.2,9.9))
act('rise',[(0,LY),(.32,SI,'over'),(.46,H1),(.62,H1),(.82,UP1),(1.0,UP2),(1.25,REST,'over')],fps=16)
SL=P(o=(-.12,.0,-.20),h=(0,-1.42,.10),c=(.20,.06,0),n=(.30,.10,-.10),lid=1.,RF=(-.02,-.24,.03,.35,0),LF=(-.10,-.30,.30,.35,0),RP=(0,-1,.1),LP=(.0,-1,.1),R=(.30,-.42,.10),Rd=(-.2,-.5,-.1),Rn=(-.3,-.1,1),L=(-.10,-.44,.30),Ld=(-.3,-.8,-.5),Ln=(-.5,.1,-1),Le=(.3,.1,1))
act('sleep',[(0,SL),(5.,SL)],loop=1,alive=lambda q,x:breath(q,x,5.))
act('lookup',[(0,REST),(.15,P(n=(.10,0,0),lid=.6)),(.7,P(n=(-.46,.05,-.10),c=(-.13,0,0),e=(0,-.3),R=(.45,.0,.66)),'over'),(2.3,P(n=(-.48,-.05,.22),c=(-.13,0,.05),e=(.1,-.3))),(2.8,REST)])
SE=P(o=(0,.10,-.30),h=(-.06,0,0),c=(.14,0,0),RF=(.04,-.44,-.0,-.35,.2),LF=(.05,-.38,0,-.15,.25),RP=(.3,-.8,1),LP=(.3,-.8,1),**two((.25,-.34,.44),(-.2,-.85,-.5),(0,.3,-1)));SD=P(SE,n=(.02,0,.16),e=(.1,0));SF=P(SE,n=(-.06,.05,-.2))
act('sit',[(0,REST),(.3,P(DOWN,h=(.2,0,0))),(.75,SE,'over'),(1.,SE)]);act('sitting',[(0,SE),(1.5,SD),(3.4,SD),(3.9,SF),(5.6,SF),(6.,SE)],loop=1,alive=lambda q,x:blink(q,x,1.5,3.7,5.7))
SW=P(o=(0,.12,-.31),h=(-.30,0,0),c=(.12,0,0),n=(.10,0,0),RF=(.06,-.46,.04,-.45,.25),LF=(.08,-.40,.01,-.35,.3),RP=(.35,-.6,1),LP=(.35,-.6,1),R=(.62,.10,.78),Rd=(.7,.0,.5),Rn=(0,-.5,-1),Rf='open',L=(.54,.24,.30),Ld=(.4,.6,-.6),Ln=(0,.2,-1),Lf='flat')
act('slide',[(0,SW),(.4,P(SW,h=(-.33,.05,0),n=(.13,-.05,.05),R=(.62,.06,.86),RF=(.06,-.46,.07,-.5,.25))),(.8,SW),(1.2,P(SW,h=(-.28,-.05,0),n=(.08,.05,-.05),R=(.64,.12,.72),LF=(.08,-.40,.04,-.4,.3))),(1.6,SW)],loop=1)
RI=P(o=(0,0,0),h=(-.02,0,0),c=(.08,0,0),RF=(.20,-.10,.02,-.12,.35),LF=(.20,-.10,.02,-.12,.35),RP=(1.1,-1,.4),LP=(1.1,-1,.4),**two((.20,-.42,.80),(-.5,-1,-.1),(-.8,.4,-.5),None,'stem'))
rec('ride',lambda t:setp({**mix(RI,RI,0),'o':np.array([0,0,.022*math.cos(2*tau*t)]),'c':np.array([.08-.05*math.cos(2*tau*t+.6),.03*math.sin(tau*t),0]),'n':np.array([.05*math.cos(2*tau*t+.4),0,0])}),16,.9,1,seat=round(.24*U,3));act('riding',[(0,RI),(1.6,P(RI,n=(0,0,.25))),(2.6,P(RI,n=(0,0,.25))),(3.4,P(RI,n=(-.05,0,-.2))),(4.6,RI)],loop=1,alive=lambda q,x:blink(q,x,1.4,3.3))
# ---- things in the hand while walking or standing: one pose for some bones only, laid over the movement
def layer(name,sides,pose,grips,extra=None):
    q=P(**pose);setp(q,extra)
    for sd,g_ in grips.items():fingers(sd,FV(g_))
    rec(name,lambda t:None,1,1.,0,mask=[n+sd for sd in sides for n in(['up','lo','hand']if pose or extra else[])+FJ])
layer('hold_spade','R',{},{},lambda q:bar('R',(-.40,-.30,.86),(.10,.10,1),(.75,-.75,-.1),'spade',(.9,.6,-.4)));layer('hold_cutting','R',{},{},lambda q:bar('R',(-.24,-.42,.90),(.05,.0,1),(.55,-.9,.1),'stem',(.9,.4,-.5)))
layer('hold_torch','R',{},{},lambda q:bar('R',(-.50,-.42,1.02),(-.30,-.25,1),(.75,-.7,-.1),'spade',(1,.5,-.4)));layer('hold_scrap','R',{},{},lambda q:bar('R',(-.43,-.16,.60),(0,.55,1),(.75,-.7,-.4),'can'));layer('hold_can','R',{},{'R':'can'});layer('hold_bag','R',{},{'R':'can'});layer('hold_water','RL',CUP,{'R':'cup','L':'cup'})
layer('hold_stick','R',{},{},lambda q:bar('R',(-.36,-.38,.80),(.0,-.04,1),(.75,-.75,-.1),'spade',(.9,.6,-.4)))
for n_ in('relaxed','open','flat','point','pinch','cup','fist'):layer('hand_'+n_,'RL',{},{'R':n_,'L':n_})
layer('point','R',dict(R=(.34,-.46,1.02),Rd=(-.05,-1,.05),Rn=(-.7,0,-.7)),{'R':'point'})
# ---- the household: at the table, waving, playing, old age. bench: hips over a seat .215 high (tiles), table top .57
BE=P(o=(0,.02,-.075),h=(.02,0,0),c=(.10,0,0),RF=(.02,-.235,.075,.22,.16),LF=(.03,-.225,.07,.18,.18),RP=(.10,-1,.55),LP=(.10,-1,.55),**two((.235,-.41,.715),(-.45,-1,-.05),(-.1,0,-1),(1,.35,-.35),'flat'))
swing=lambda q,x,T:q.update({k:q[k]+np.array([0,.035*math.sin(tau*x/T+(0 if k=='RF'else 2.6)),.012*abs(math.sin(tau*x/T+(0 if k=='RF'else 2.6))),.12*math.sin(tau*x/T+(0 if k=='RF'else 2.6)),0])for k in('RF','LF')})
BT=P(BE,R=(.33,-.42,1.04),Rd=(.25,-.75,.75),Rn=(-.4,-.3,.9),Rf='open',c=(.06,.03,-.14),n=(-.05,.06,-.42),e=(-.15,0));BL=P(BE,c=(.12,-.03,.12),n=(.04,-.05,.42),e=(.18,0),L=(.20,-.44,.72));BH=P(BE,c=(.02,0,0),n=(-.20,.05,.10),lid=.5,o=(0,.03,-.065))
def al_b(q,x):b=math.sin(tau*x/3.2);q['c']=q['c']+np.array([-.012*b,0,0]);swing(q,x,3.2)
act('bench',[(0,BE),(1.2,BE),(1.6,BL,'over'),(3.0,BL),(3.4,BE),(4.0,BT,'over'),(4.35,P(BT,R=(.30,-.46,.98))),(4.7,BT),(5.05,P(BT,R=(.31,-.45,.99))),(5.5,BT),(6.0,BE,'over'),(6.6,BH,'over'),(6.8,P(BH,o=(0,.03,-.055))),(7.,BH),(7.2,P(BH,o=(0,.03,-.055))),(7.4,BH),(8.,BE)],loop=1,alive=lambda q,x:(al_b(q,x),blink(q,x,.9,2.9,5.2,7.7)),seat=.215)
def spoon(q):bar('R',tuple(q['S'][:3]),tuple(q['A'][:3]),(.75,-.75,.1),'stem',(1,.35,-.25))
E0=P(BE,S=(-.10,-.44,.935),A=(-.40,.22,1),n=(.24,0,.0),e=(0,.22),c=(.16,0,0));E1=P(E0,S=(-.05,-.47,.915),A=(-.55,.05,1));E2=P(BE,S=(-.235,-.46,1.30),A=(-1,-.10,-.22),n=(.13,0,-.02),c=(.13,0,0),e=(0,.1));E3=P(E2,S=(-.215,-.445,1.315),n=(.02,0,-.02),lid=.4);E4=P(BE,S=(-.20,-.42,.98),A=(-.7,-.1,1),n=(-.02,0,.20),e=(.12,0))
def chew(q,x):
    al_b(q,x);blink(q,x,3.0,4.6)
    if 1.7<x<3.9:q['n']=q['n']+np.array([.045*max(0,math.sin((x-1.7)*tau*2.1)),.012*math.sin((x-1.7)*tau*1.05),0])
act('eat',[(0,E0),(.28,E1,'snap'),(.45,E1),(1.0,E2,'over'),(1.18,E3,'snap'),(1.36,E3),(1.75,E4,'over'),(3.7,E4),(4.2,P(E0,S=(-.12,-.43,.99)),'over'),(4.8,E0)],loop=1,extra=spoon,alive=chew,seat=.215)
def wv(q,x):
    b=math.sin(tau*x/.62);w=min(1,x/.3,(2.48-x)/.3);w=max(0,w);q['R']=q['R']+np.array([.085*b,0,-.02*abs(b)])*w;q['Rd']=q['Rd']+np.array([.34*b,0,0])*w;q['n']=q['n']+np.array([0,.035*b,0]);q['o']=q['o']+np.array([0,0,.010*abs(b)])
W0=P(o=(.035,0,-.015),h=(0,.03,-.04),c=(-.05,.05,.02),n=(-.08,-.10,.0),RF=(.03,-.03,0,0,.25),R=(.565,-.14,1.33),Rd=(.30,-.12,1),Rn=(0,-1,0),Re=(1,.1,-.5),Rf='open',L=(.42,-.08,.67));act('wave',[(0,W0),(2.48,W0)],loop=1,alive=wv)
CH=P(o=(0,.02,-.06),h=(.10,0,0),c=(.10,0,0),n=(-.05,0,0),R=(.40,-.10,.74),L=(.40,-.10,.74));CJ=P(o=(0,0,.17),h=(-.06,0,0),c=(-.10,0,0),n=(-.18,0,0),RF=(.03,.05,.15,.55,.15),LF=(.03,-.04,.18,.40,.15),**two((.55,-.10,1.42),(.35,-.05,1),(-.2,-1,0),(1,.2,-.3),'open'))
act('cheer',[(0,REST),(.16,CH),(.36,CJ,'snap'),(.58,CH),(.76,CJ,'snap'),(.98,CH),(1.3,REST,'over')],fps=16)
gait('skip',24,.62,1.62,st=.36,lift=.24,front=-.27,heel=-.15,toe=.9,bob=.085,low=-.03,sway=.03,hips=.24,twist=.40,lean=.05,roll=.10,arms=.30,bobph=.27,head=-.08)
def tod_hand(q,sd,u,t):w=math.sin(tau*u);q[sd]=np.array([.52,-.16,.98+.05*w]);q[sd+'d']=np.array([.55,-.5,.25+.3*w]);q[sd+'n']=np.array([-.1,-.2,-1])
gait('toddle',20,.60,.70,st=.58,lift=.09,front=-.16,heel=-.05,toe=.5,bob=.03,low=-.04,sway=.055,hips=.16,twist=.10,lean=.05,roll=.15,q0=P(Rf='open',Lf='open'),hand=tod_hand,head=-.10)
STK=lambda q:bar('R',(-.36+.0,-.36,.80),(.06,-.10,1),(.75,-.75,-.1),'spade',(.9,.6,-.4))
def old_hand(q,sd,u,t):
    if sd=='L':q[sd]=np.array([.12,.27,.70+.008*math.cos(2*tau*t)]);q[sd+'d']=np.array([-1,.12,-.10]);q[sd+'n']=np.array([0,1,.1]);q[sd+'e']=np.array([.9,.9,-.3])
    else:w=math.cos(tau*(u-.05));q[sd]=np.array([.36,-.36-.07*w,.76+.03*max(0,-math.sin(tau*u))]);q[sd+'d']=np.array([.1,-1,-.35]);q[sd+'n']=np.array([-1,0,-.1])
OQ=dict(q0=P(Rf='can',Lf='relaxed',lid=.15,LP=(.3,-1,.05),RP=(.3,-1,.05)),hand=old_hand)
gait('oldwalk',24,1.5,.60,st=.66,lift=.045,front=-.13,heel=-.10,toe=.45,bob=.016,low=-.065,sway=.045,hips=.07,twist=.06,lean=.20,head=-.12,roll=.06,**OQ)
O0=P(o=(0,.03,-.065),h=(.20,0,0),c=(.24,0,0),n=(-.34,0,0),lid=.12,RF=(.02,-.05,0,0,.2),LF=(.02,.03,0,0,.2),L=(.12,.27,.70),Ld=(-1,.12,-.10),Ln=(0,1,.1),Le=(.9,.9,-.3),R=(.34,-.38,.76),Rd=(.1,-1,-.35),Rn=(-1,0,-.1),Rf='can')
act('oldstand',[(0,O0),(1.4,O0),(1.9,P(O0,n=(-.30,.05,-.35),e=(-.15,0)),'over'),(3.6,P(O0,n=(-.30,.05,-.35),e=(-.15,0))),(4.2,P(O0,n=(-.16,0,.05),lid=.35)),(5.4,P(O0,n=(-.36,-.05,.32),e=(.2,0)),'over'),(6.8,P(O0,n=(-.36,-.05,.32),e=(.2,0))),(7.4,O0)],loop=1,alive=lambda q,x:(breath(q,x,3.7),blink(q,x,1.7,4.1,6.9)))
def stirf(t):a=tau*t;setp(P(o=(0,.0,-.03),h=(.10,0,.05),c=(.22,0,.06+.05*math.cos(a)),n=(.20,.04,-.05),e=(0,.2),LF=(.03,-.08,0,0,.2),L=(.34,-.16,.80),Ld=(-.6,.0,-.8),Ln=(-.7,.7,0),Lf='fist'));bar('R',(-.14+.06*math.cos(a),-.52+.05*math.sin(a),1.0),(-.22-.12*math.cos(a),.28-.10*math.sin(a),1),(.75,-.75,.0),'spade',(1,.4,-.2))
rec('stir',stirf,24,2.2,1)
# ---- how a thing sits in the fist
qm=lambda K:(lambda k:[k.x,k.y,k.z,k.w])(Matrix((MH['R']@np.array(K,float).T).tolist()).to_quaternion());at=lambda k:((MH['R']@np.array(GP[k][1]))*U).tolist();UPR=[(0,0,-1),(1,0,0),(0,-1,0)];HNG=[(1,0,0),(0,1,0),(0,0,1)]
_sc=dict(bone='handR',at=at('can'),q=qm(UPR));_to=dict(bone='handR',at=at('spade'),q=qm(UPR));_la=dict(bone='handR',at=at('can'),q=qm(HNG));json.dump(dict(scrap=_sc,torch=_to,lantern=_la,spade=dict(bone='handR',at=at('spade'),q=qm(UPR)),cutting=dict(bone='handR',at=at('stem'),q=qm(UPR)),can=dict(bone='handR',at=at('can'),q=qm(HNG)),bag=dict(bone='handR',at=at('can'),q=qm(HNG)),spoon=dict(bone='handR',at=at('stem'),q=qm(UPR)),ladle=dict(bone='handR',at=at('spade'),q=qm(UPR)),stick=dict(bone='handR',at=at('spade'),q=qm(UPR))),open(OUT3+'held.json','w'))
np.savez_compressed(OUT3+'player_moves.npz',meta=json.dumps({k:{a:b for a,b in v.items()if a not in('Q','R')}for k,v in MV.items()}),bones=json.dumps([[n,p,[c*U for c in a]]for n,p,a in BON]),**{'Q_'+k:v['Q']for k,v in MV.items()},**{'R_'+k:v['R']*U for k,v in MV.items()});print(len(MV),'moves',sum(v['keys']for v in MV.values()),'poses',list(MV))
