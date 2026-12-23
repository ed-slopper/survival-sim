# what stands about in the ruins, plain and worn: seats one by one, furniture, hanging things; a stuffed heart, a seed pod; roots. ruin6.py NAME ...
import sys;ARG8=sys.argv[1:];sys.argv=sys.argv[:1]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/house5.py').read().split("if __name__=='__main__'")[0]);NAMES.clear()
def dusty(p,s=0.,k=.55,mud=.0,c0='#b3a68e'):# dust on what looks up, mud at the foot
    def g(P,N):c=p(P,N);c=mixc(c,k*ss(.35,1.0,N[:,2]+.25*(vn(P,7,s)-.5)),hexc(c0));return mixc(c,mud*ss(.16,.0,P[:,2]+.10*(vn(P,6,s+1)-.5)),hexc('#6e5e48'))
    return g
def worn(a='#7e3a34',s=0.,tear=0):
    A=hexc(a)
    def g(P,N):c=one3(len(P))*A*felt(P,1.3,s)[:,None];c=mixc(c,.45*ss(.45,.85,vn(P,3,s+3)),A*.6+np.array([.18,.15,.12]));return mixc(c,.22*ss(.55,.85,vn(P,9,s+5))+.35*ss(.80,.84,vn(P,17,s+6)),hexc('#b8a482'))
    return g
def slab(q,c,r,p,tris,wear=.03,name='a',s=0,rot=None,dens=1.):# square cushion with rubbed corners
    W=wob(q,6,5.);h=max(.02,min(r)*.62);h=min(h,.045);o=vox('sl',lambda x,y,z:box_(x,y,z,(0,0,0),[a-wear for a in r])-wear+.012*W(x,y,z),[-a-.05 for a in r],[a+.05 for a in r],h,M0)
    if rot:tilt(o,*rot,c)
    else:o.matrix_world=Matrix.Translation(c)
    return P_(o,p,tris,dens,CL,name)
IRON=lambda P,N:mixc(one3(len(P))*hexc('#4a4644'),ss(.45,.65,vn(P,12,2)),hexc('#7a4a30'))*(1+.5*(vn(P,30,1)-.5))[:,None]
def frame6(q,arms=(1,1)):
    for s,on_ in zip((-1,1),arms):
        x=s*.44;PLK(q,(x,.20,.0),(x,.26,.52),.07,.05,dusty(IRON,1,.3,.6),20,n=1,rag=0);PLK(q,(x,-.20,.0),(x,-.18,.50),.07,.05,dusty(IRON,2,.3,.6),20,n=1,rag=0);PLK(q,(x,-.27,.015),(x,.30,.015),.09,.03,IRON,16,(0,0,1),n=1,rag=0)
        if on_:PLK(q,(x,-.27,.56),(x,.24,.57),.085,.05,dusty(woodp('#7c5838','#4c3422',1,s=s),s,.5),24,(0,0,1),n=1)
R6=dict(m=.62)
def seat(q,k):
    cl=['#7e3a34','#7a3a38','#7e3a34','#743833'][k];c=lambda s:dusty(worn(cl,s+k*5),s,.55)
    if k==3:
        def go(o):o.matrix_world=Matrix.Translation((0,0,.49))@Matrix.Rotation(math.pi/2-.08,4,'Y')@Matrix.Translation((0,0,-.40))@o.matrix_world
    frame6(q,(1,1)if k!=2 else(1,0))
    if k in(0,3):slab(q,(0,-.02,.40),(.40,.27,.075),c(1),80);slab(q,(0,.25,.80),(.41,.07,.36),c(2),96,rot=(-.13,0,0))
    if k==1:
        slab(q,(0,.13,.60),(.39,.075,.25),c(1),80,rot=(-.10,.03,0));slab(q,(0,.27,.80),(.41,.07,.36),c(2),90,rot=(-.15,0,0))
        v=[(-.24,.20,.70),(-.10,.19,.78),(-.02,.20,.68),(.10,.19,.80),(.16,.19,.66),(.26,.20,.72),(.22,.19,.58),(.05,.19,.54),(-.06,.19,.60),(-.20,.19,.56)];v=[(x,.045-.13*(z-.60)*0-.012,z-.02)for x,y,z in v];P_(mesh('te',v,[tuple(range(10))[::-1]],M0),lambda P,N:mixc(one3(len(P))*hexc('#c9b68e'),ss(.4,.7,vn(P,26,1)),hexc('#8a7450')),10)
    if k==2:slab(q,(0,-.02,.38),(.40,.26,.05),dusty(worn('#8a7a5a',3),1,.5),60);PLK(q,(-.41,.24,.62),(.30,.25,.64),.06,.04,dusty(IRON,5,.4),20,n=1);PLK(q,(-.42,.24,.50),(-.40,.30,1.02),.06,.04,dusty(IRON,5,.4),20,n=1);PLK(q,(.38,.24,.50),(.44,.30,.80),.06,.04,dusty(IRON,5,.4),20,n=1)
    if k==3:
        for d in KIT:go(d['o'])
for k in range(4):prop('seat%d'%k,128,112,extra=dict(size=[.95,.62,1.2]))(lambda q,k=k:seat(q,k))
def heartf(z0,th,w=1.):# outline of a heart as distance, about 1 high
    def f(x,y,z):
        X=abs(x)/w/.98;Zz=(z+.55)/.98;A=np.hypot(X-.25,Zz-.75)-.35355;t=.5*np.maximum(X+Zz,0);B=np.sqrt(np.minimum(X**2+(Zz-1)**2,(X-t)**2+(Zz-t)**2))*np.sign(X-Zz);d=np.where(X+Zz>1,A,B)*.98;return smax(d,abs(y)-th*np.clip(-d/.20,0,1)**.55,.03)
    return f
def red(P,N,empty=0):
    A=hexc('#b8352e');c=one3(len(P))*A*felt(P,1.5,2)[:,None];c=mixc(c,.45*ss(.55,.78,vn(P,5,4)),hexc('#d86a58'));c=mixc(c,.35*ss(.60,.68,vn(P,14,6)),hexc('#8a2824'));c=thread(c,np.where(N[:,1]<.2,abs(P[:,0]+.03*np.sin(P[:,2]*9)-.02),9.),P[:,2],1.,.016,.11,.55);X=P[:,[0,2]]
    m=(abs(X[:,0]-.20)<.085)&(abs(X[:,1]-.25)<.080)&(N[:,1]<0);c=mixc(c,m*.95,hexc('#d8a24a')*(1+.3*(vn(P,30)-.5))[:,None]);e=np.maximum(abs(X[:,0]-.20)/.085,abs(X[:,1]-.25)/.080);return mixc(c,(m&(e>.78)&(np.modf((X[:,0]+X[:,1])*20+50)[0]<.5))*1.,hexc('#7a3a24'))
@prop('heart',160,160,ground=False,extra=dict(icon=1))
def _i1(q):P_(vox('h',heartf(0,.20),(-.60,-.32,-.62),(.60,.32,.62),.04,M0),red,620,1.,(0,0,60))
@prop('heart2',160,160,ground=False,extra=dict(icon=1))
def _i2(q):
    W=wob(q,7,6.);h=heartf(0,.055);P_(vox('h',lambda x,y,z:h(x,y+.05*np.sin(x*9+1)*np.cos(z*7)+.03*W(x,0*y,z),z),(-.60,-.22,-.62),(.60,.22,.62),.034,M0),lambda P,N:mixc(red(P,N)*.62+.10,.65*np.exp(-((np.modf(P[:,0]*4+P[:,2]*2.2+.5*vn(P,4)+50)[0]-.5)/.12)**2),hexc('#5a2824')),620,1.,(0,0,60))
@prop('seedpod',128,128,ground=False,extra=dict(icon=1))
def _i3(q):
    sh=lambda x,y,z:np.sqrt((x/.60)**2+(y/.24)**2+((z-.10*np.cos(x*2.6)+.07)/.20)**2)-1
    P_(vox('p',lambda x,y,z:smax(sh(x,y,z)*.2,-np.minimum((np.sqrt((x/.47)**2+((y+.24)/.20)**2+((z-.10*np.cos(x*2.6)+.07)/.115)**2)-1)*.12,9),.015)+.006*np.sin(x*26)*(z<9),(-.68,-.3,-.35),(.68,.3,.35),.034,M0),lambda P,N:mixc(mixc(one3(len(P))*hexc('#b98a4e'),ss(.4,.7,vn(P,(8,30,30))),hexc('#8a6034')),ss(-.09,-.05,P[:,1])*0+(np.sqrt((P[:,0]/.46)**2+((P[:,2]-.10*np.cos(P[:,0]*2.6)+.07)/.115)**2)<1)*(P[:,1]<0)*.8,hexc('#5a3c22'))*(1+.4*(vn(P,40)-.5))[:,None],420)
    for x in(-.26,.0,.26):P_(ball((x,-.13,.10*math.cos(x*2.6)-.07),(.098,.085,.088),M0,(0,.2,0),seg=12),lambda P,N:mixc(one3(len(P))*hexc('#5f7a3a'),.6*ss(.5,.7,vn(P,14)),hexc('#9aa85a')),90,1.,(110,0,80))
    P_(tube([(.56,0,-.03),(.68,.01,.03),(.76,.0,.13)],[.040,.026,.022],M0,2),woodp('#8a6034','#5a3c22'),40)
old=lambda ax,s:dusty(woodp('#8f7a5e','#5a4836',ax,s=s,wear=.4),s,.45,.7)
@prop('crate',128,128)
def _r1(q):
    w=.40
    for z in(.09,.27,.45,.62):
        for s in(-1,1):
            if not(z>.5 and s<0):PLK(q,(-w,s*w*.92,z),(w,s*w*.92+q.normal(0,.01),z),.15,.035,old(0,z*9+s),14,n=1,rag=.01)
            PLK(q,(s*w*.94,-w*.9,z),(s*w*.94,w*.9,z),.15,.035,old(1,z*7+s),14,(1,0,0),n=1,rag=.01)
    for x in(-1,1):
        for y in(-1,1):PLK(q,(x*w*.86,y*w*.84,0),(x*w*.86,y*w*.84,.68),.07,.07,old(2,x+y*2),14,n=1,rag=.01)
    PLK(q,(-w*.8,-w-.02,.08),(w*.8,-w-.02,.46),.09,.03,old(0,4),14,n=1);P_(mesh('b',[(-w*.9,-w*.9,.05),(w*.9,-w*.9,.05),(w*.9,w*.9,.05),(-w*.9,w*.9,.05)],[(0,1,2,3)],M0),old(0,8),2,.5)
@prop('chest',160,128)
def _r2(q):
    P_(vox('b',lambda x,y,z:box_(x,y,z,(0,0,.21),(.50,.29,.20))-.012+.006*np.sin(z*46),(-.56,-.35,-.02),(.56,.35,.46),.055,M0),dusty(lambda P,N:woodp('#8a5f3c','#553a26',0,s=2)(P,N)*(1-.55*(np.modf(P[:,2]*7.2+50)[0]<.07))[:,None],1,.2,.7),110);P_(vox('l',lambda x,y,z:np.maximum(np.maximum(np.hypot(y*.92,(z-.40)*1.15)-.285,.43-z),abs(x)-.525),(-.58,-.36,.38),(.58,.36,.72),.055,M0),dusty(lambda P,N:woodp('#8a5f3c','#553a26',0,s=5)(P,N)*(1-.55*(np.modf(np.arctan2(P[:,2]-.40,P[:,1])*2.6+50)[0]<.06))[:,None],2,.6),110)
    for x in(-.36,.36):PLK(q,(x,-.312,.02),(x,-.312,.42),.07,.02,IRON,12,n=1,rag=0);P_(tube([(x,.29*math.cos(t),.40+.262*math.sin(t))for t in np.linspace(0,math.pi,6)],.028,M0,0),IRON,24)
    P_(ball((0,-.325,.42),(.07,.03,.085),M0,seg=8),IRON,30,1.,(120,40,0))
@prop('worktable',160,128)
def _r3(q):
    for y in(-.24,0,.24):PLK(q,(-.95,y,.80),(.95+(.0 if y else-.35),y+.01,.79),.235,.055,old(0,y*5),30,(0,0,1),2,.04)
    for x in(-.82,.80):
        for y in(-.26,.26):PLK(q,(x,y,0),(x*.98,y,.78),.09,.09,old(2,x+y),14,n=1,rag=.01)
        PLK(q,(x,-.30,.66),(x,.30,.68),.10,.04,old(1,x),12,(1,0,0),n=1)
    PLK(q,(-.82,.26,.24),(.80,.26,.27),.10,.04,old(0,7),12,n=1);PLK(q,(-.82,-.27,.68),(.80,-.27,.67),.12,.04,old(0,8),12,n=1)
@prop('cupboard',128,192)
def _r4(q):
    for x in(-.50,.50):PLK(q,(x,0,0),(x+.02,0,1.86),.36,.05,old(2,x),24,(1,0,0),2,.01)
    for z in(.10,.66,1.22,1.80):PLK(q,(-.50,0,z),(.50,.0,z+(.0 if z!=1.22 else -.12)),.34,.045,old(0,z),16,(0,0,1),n=1)
    PLK(q,(-.58,0,1.90),(.60,0,1.91),.46,.06,old(0,9),16,(0,0,1),n=1);P_(mesh('b',[(-.48,.17,.05),(.48,.17,.05),(.48,.17,1.85),(-.48,.17,1.85)],[(0,1,2,3)],M0),old(2,3),2,.6)
    o=PLK(q,(0,0,.10),(0,0,1.18),.46,.035,old(2,5),20,n=1,rag=.0);d=KIT[-1]['o'];d.matrix_world=Matrix.Translation((-.50,-.20,.02))@Matrix.Rotation(-1.05,4,'Z')@Matrix.Rotation(.05,4,'Y')@Matrix.Translation((.23,0,0));P_(ball((0,0,0),.030,M0,seg=6),IRON,14);KIT[-1]['o'].matrix_world=Matrix.Translation((-.30,-.60,.68));P_(lathe5([(0,0),(.08,0),(.10,.10),(.06,.17),(.0,.16)],.2,-.02,.69,K=8,q=q),dusty(clayp('#8a7a5c'),2,.5),44)
@prop('cable',96,64)
def _r5(q):# fallen from the roof: from the wall across the floor
    P=[(-1.3,.05,.03),(-.95,-.10,.035),(-.55,.12,.03),(-.15,.05,.04),(.10,-.22,.06),(.02,-.40,.035),(-.22,-.30,.05),(-.12,-.05,.075),(.30,.08,.05),(.75,-.06,.03),(1.10,.10,.03),(1.35,.02,.10)];P_(tube(P,[.030]*12,M0,1),dusty(lambda P,N:one3(len(P))*hexc('#46403c')*(1+.6*(vn(P,16)-.5))[:,None],1,.45),190)
    for k in range(3):a=k*2.1;P_(tube([(1.34,.02,.10),(1.42,.02+.03*math.cos(a),.13+.03*math.sin(a)),(1.50,.02+.07*math.cos(a),.13+.06*math.sin(a))],[.011,.010,.008],M0,0),flat(['#a86a3a','#8a4a3a','#6f7a5a'][k]),12)
@prop('ceilinglamp',96,96,ground=False)# z 0 is the roof
def _r6(q):
    P_(tube([(0,0,.02),(.02,0,-.35),(-.01,.01,-.72)],[.013]*3,M0,1),flat('#3f3a38'),30);P_(lathe5([(.035,-.70),(.06,-.74),(.12,-.80),(.27,-.93),(.28,-.95),(.25,-.94),(.10,-.82),(0,-.80)],K=14,q=q,wob_=.04),lambda P,N:mixc(mixc(one3(len(P))*hexc('#5f7468'),ss(.52,.66,vn(P,9,3)),hexc('#8a5434')),(N[:,2]<-.2)*.8,hexc('#c8c0ac')),150,1.,(90,20,0));P_(ball((0,0,-.87),(.055,.055,.070),M0,seg=10),flat('#cfc8b0'),50,1.,(220,0,60));KIT[-1]['o'].name='x'
@prop('drape',192,256,ground=False,extra=dict(size=[2,4]))# z 0 is the rail, 4 down
def _r7(q):
    nx,nz=15,14;v=[];ed=lambda x:-4.+.55*max(0,math.sin(x*3.1+1))+.35*max(0,math.sin(x*7.7))+(.9 if .25<x<.55 else 0)
    for j in range(nz):
        for i in range(nx):x=-1+2*i/(nx-1);t=j/(nz-1);v.append((x*(1-.10*math.sin(t*2.6))+.02*math.sin(j*2.3),.10*math.sin(i*2.05+.3*t)*(.7+.5*t)+.05*math.sin(t*4),ed(x)*t-.05*(1-t)*(i%2)))
    F=[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i)for j in range(nz-1)for i in range(nx-1)if(j,i)not in((6,3),(7,3),(7,4),(9,10),(10,10),(11,9))]
    p=worn('#6e4a4a',3)
    def pc(P,N):c=p(P,N);k=np.sin(P[:,0]/2*(14)*2.05);c*=(.80+.20*k)[:,None];return mixc(c,.6*ss(-2.6,-3.9,P[:,2]+.6*(vn(P,3)-.5)),hexc('#6e604c'))
    P_(mesh('d',v,F+[f[::-1]for f in F]if 0 else F,M0),pc,400,1.,CL);q_=0;KIT[-1]['two']=1;P_(tube([(-1.12,0,.0),(0,.0,-.02),(1.12,0,.01)],[.03]*3,M0,1),IRON,24)
@prop('counter',224,128)
def _r8(q):
    PLK(q,(-1.52,-.02,.92),(1.52,0,.90),.62,.07,old(0,1),40,(0,0,1),3,.02)
    for i,x in enumerate(np.linspace(-1.32,1.32,8)):
        if i!=5:PLK(q,(x,-.24,.03),(x+q.normal(0,.01),-.24,.86),.325,.04,old(2,i*3),14,n=1,rag=.015)
    for x in(-1.46,1.46):PLK(q,(x,0,0),(x,0,.87),.50,.05,old(2,x),14,(1,0,0),n=1)
    PLK(q,(-1.48,-.275,.10),(1.48,-.275,.11),.14,.035,old(0,6),14,n=1);PLK(q,(-1.48,-.275,.78),(1.48,-.275,.78),.10,.035,old(0,7),14,n=1);PLK(q,(-1.42,.06,.45),(1.42,.06,.44),.40,.035,old(0,8),14,(0,0,1),n=1);PLK(q,(.55,-.34,.03),(.80,-.62,.03),.31,.04,old(1,9),14,(0,0,1),n=1)
@prop('pictureframe',96,112,ground=False)# back at y 0, middle of the picture at z 0
def _r9(q):
    g=dusty(lambda P,N:mixc(one3(len(P))*hexc('#a8843e'),ss(.5,.62,vn(P,14,3)),hexc('#6a4e34'))*(1+.5*(vn(P,34)-.5))[:,None],1,.4)
    for a,b in(((-.42,-.03,-.52),(-.42,-.03,.52)),((.42,-.03,.52),(.42,-.03,-.52)),((-.46,-.03,.48),(.46,-.03,.48)),((.46,-.03,-.48),(-.46,-.03,-.47))):PLK(q,a,b,.11,.06,g,30,n=1,rag=0,dens=1.3)
    P_(mesh('b',[(-.38,-.004,-.44),(.38,-.004,-.44),(.38,-.004,.44),(-.38,-.004,.44)],[(0,1,2,3)],M0),lambda P,N:mixc(one3(len(P))*hexc('#8a7a60'),ss(.4,.7,vn(P,5)),hexc('#5a4c3a')),2,.6)
@prop('roots',160,160,ground=False)# hang over an edge: z 0 the edge, y 0 the wall, grow from behind it
def _r10(q):
    p=lambda s:lambda P,N:mixc(mixc(one3(len(P))*hexc('#8a6f52'),ss(.35,.7,vn(P,(22,22,4),s)),hexc('#584532')),.5*ss(.62,.8,vn(P,7,s+2)),hexc('#a89070'))
    for k in range(7):
        x=-.55+.18*k+q.normal(0,.04);L=[.9,1.45,.7,1.6,1.05,1.3,.6][k];r=[.030,.042,.026,.046,.034,.038,.024][k];Q=[(x*.6,.45,.05),(x*.8,.12,.055),(x,-.08,-.02)];y=-.09
        for t in(.3,.6,.85,1.):Q.append((x+.10*math.sin(t*5+k*2)+.05*k*0,y-.05*math.sin(t*4+k),-L*t))
        P_(tube(Q,[r*1.1,r*1.15,r,r*.85,r*.62,r*.40,r*.12],M0,1),p(k),70)
        for t in(.35,.62)if L>.8 else(.45,):
            a=Vector(Q[3]).lerp(Vector(Q[5]),t);s=1 if q.random()<.5 else-1;P_(tube([a,a+Vector((s*.10,-.02,-.14)),a+Vector((s*.13,-.01,-.34)),a+Vector((s*.20,-.02,-.50*min(1,(1.6+a.z)/.5)))],[r*.45,r*.36,r*.24,r*.08],M0,0),p(k+9),30)
if __name__=='__main__':
    for n in ARG8 or NAMES:NAMES[n]();print('##',n,flush=True)
