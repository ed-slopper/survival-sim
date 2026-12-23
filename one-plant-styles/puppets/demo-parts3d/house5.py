# the household's things and the home in the hill, painted by place (paint3.py), tufts and moss as wool locks. house5.py NAME ...
import sys;ARG7=sys.argv[1:];sys.argv=sys.argv[:1]
_s4=open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/set4.py').read();exec(_s4[:_s4.index("def deadtree_():")].replace("ARG4=","ARGX="));exec(open(HERE+'paint3.py').read());exec(open(HERE+'coat.py').read())
RULE={};R0=lambda o,P:(0,0,0);WD=(20,0,20)
def P_(o,paint,tris=100,dens=1.,gl=(0,0,30),name='a',env=()):return part(o,name,R0,tris,0,paint,dens,gl,env,'T')
def woodp(a='#a67a4e',b='#6e4a30',ax=0,s=0.,f=1.,wear=.5):
    A,B=hexc(a),hexc(b)
    def g(P,N):
        q=P.copy()*f;w=vn(q,3,s)*.35;k=np.full(3,42.);k[ax]=2.2;r=vn(q+w[:,None]*.3,k,s);r2=vn(q,np.where(np.arange(3)==ax,5,90.),s+3);c=mixc(one3(len(P))*A,ss(.35,.75,r*.75+r2*.25),B);c*=(1+.35*(vn(q,6,s+5)-.5))[:,None];kn=vn(q,np.where(np.arange(3)==ax,2.5,7),s+9);c=mixc(c,ss(.80,.88,kn)*.7,B*.6);return mixc(c,wear*ss(.62,.85,vn(q,11,s+7)),np.minimum(1,A*1.28))
    return g
def clayp(a,b=None,s=0.,rings=0,glaze=None,z0=0,gy='#e8dcc0'):
    A=hexc(a);B=hexc(b)if b else A*.8
    def g(P,N):
        c=mixc(one3(len(P))*A,ss(.35,.7,vn(P,9,s)),B)*(1+.25*(vn(P,40,s+1)-.5))[:,None]
        if rings:c*=(1-.14*(.5+.5*np.sin(P[:,2]*rings)))[:,None]
        if glaze is not None:e=glaze+.018*np.sin(np.arctan2(P[:,1],P[:,0])*7+s)+.02*(vn(P,14,s+4)-.5);c=mixc(c,ss(e-.004,e+.004,P[:,2]),hexc(gy)*(1+.18*(vn(P,20,s+6)-.5))[:,None]);c=mixc(c,.6*np.exp(-((P[:,2]-e)/.006)**2),A*.55)
        return mixc(c,ss(.80,.84,vn(P,30,s+8))*.6,[.93,.86,.72])
    return g
def stonep(a='#a09a8e',b='#6e6860',s=0.,moss=.0):
    A,B=hexc(a),hexc(b)
    def g(P,N):
        c=mixc(one3(len(P))*A,ss(.3,.75,vn(P,5,s)),B)*(1+.5*(vn(P,24,s+1)-.5)+.3*(vn(P,60,s+2)-.5))[:,None];d=abs(vn(P,7,s+3)-.5);c=mixc(c,.55*np.exp(-(d/.012)**2),B*.55);c=mixc(c,ss(.66,.74,vn(P,11,s+4))*.5,np.minimum(1,A*1.3))
        return mixc(c,moss*ss(.35,.7,N[:,2]*.6+vn(P,6,s+5)*.7),hexc('#6f7f3c')*(1+.5*(vn(P,45,s)-.5))[:,None])if moss else c
    return g
def cloth(a,s=0.,pat=None):
    A=hexc(a)
    def g(P,N):c=one3(len(P))*A*felt(P,1.1,s)[:,None];return pat(P,N,c)if pat else c
    return g
flat=lambda c:(lambda P,N:one3(len(P))*hexc(c))
def lathe5(P,x=0,y=0,z=0,s=1.,K=14,wob_=.02,q=None):
    q=q or np.random.default_rng(3);p1=q.uniform(0,6);v=[(x+s*r*(1+wob_*math.sin(2*k/K*tau+p1))*math.cos(k/K*tau),y+s*r*math.sin(k/K*tau),z+s*h)for r,h in P for k in range(K)];return mesh('la',v,[(j*K+k,j*K+(k+1)%K,(j+1)*K+(k+1)%K,(j+1)*K+k)for j in range(len(P)-1)for k in range(K)],M0)
def tufts(o,N,L,w,mat_,flow,name='a',seed=1,**k):
    n0=len(CARDS);coat(o,N,L,w,mat_,flow,seed=seed,**k);[c.update(part=name,grp='T',rule=lambda c,V:(0,0,0))for c in CARDS[n0:]]
def sew(f,s_,r=.012):pass
NAMES={}
def prop(name,W,H,locks_=(),strip_=0,scale=1.,low=.42,extra=None,lh=128,glow=False,ground=True,ao=1.):
    def deco(fn):
        def go():
            global M0
            fresh(4);KIT.clear();CARDS.clear();RULE.clear();M0=mat('m0','#cccccc',.9,None,5,0,60,0);fn(np.random.default_rng(len(name)*7+3))
            reg={m:[(W-strip_+2+(i%(max(1,strip_//32)))*32,3+j*lh+(i//max(1,strip_//32))*(lh//2),28,lh//2-5)for i in range(4)]for j,m in enumerate(locks_)}
            kit('game/'+name,W,H,strip_,reg,margin=.004,ground=ground,low=low,bones=[('b',-1,(0,0,0))],scale=scale,ao=ao)
            z=dict(np.load(OUT3+'game/'+name+'.npz'));m=json.loads(str(z['meta']));p=m.pop('parts');m.pop('grp')
            if'glow'in p:m['glow']=p['glow']['n']
            m.update(extra or{});z['meta']=json.dumps(m);np.savez_compressed(OUT3+'game/'+name+'.npz',**z)
        NAMES[name]=go;return fn
    return deco
PLK=lambda q,a,b,w,d,pt,tris=60,up=(0,-1,0),n=3,rag=.02,name='a',dens=1.:P_(plank(a,b,w,d,M0,q,up=up,n=n,rag=rag),pt,tris,dens,WD,name)
# ---- table, benches, stools. measures in tiles
@prop('table',256,192)
def _t1(q):
    for i in range(4):y=-.345+.23*i;PLK(q,(-1.12+q.uniform(-.03,.03),y,.545+q.normal(0,.004)),(1.12+q.uniform(-.03,.03),y+q.normal(0,.008),.545),.222,.055,woodp(s=i*3,wear=.7),70,(0,0,1),4,.012)
    for x in(-.80,.80):
        PLK(q,(x,-.36,.50),(x,.36,.50),.10,.06,woodp('#8f6642','#5c3d28',1,s=x),40,(0,0,1))
        for s in(-1,1):PLK(q,(x+.02,s*.33,.0),(x-.02,s*.24,.50),.085,.085,woodp('#8f6642','#5c3d28',2,s=x+s),44,(0,-1,0),2,.005)
    PLK(q,(-.86,0,.20),(.86,.01,.215),.09,.05,woodp('#8f6642','#5c3d28',0,s=8),40,(0,-1,0))
    for x,y in((-.80,-.23),(-.80,.23),(.80,-.23),(.80,.0),(.78,.23)):P_(ball((x,y,.574),(.018,.018,.008),M0,seg=6),flat('#4a3524'),10)
@prop('bench',160,96,extra=dict(seat=.215))
def _t2(q):
    PLK(q,(-.92,-.06,.190),(.92,-.065,.192),.135,.05,woodp('#9a6f48',s=2,wear=.8),60,(0,0,1),4,.015);PLK(q,(-.94,.075,.190),(.90,.07,.190),.130,.05,woodp('#9a6f48',s=5,wear=.8),60,(0,0,1),4,.015)
    for x in(-.68,.70):
        for s in(-1,1):PLK(q,(x,s*.13,0),(x*.98,s*.07,.17),.07,.07,woodp('#8f6642','#5c3d28',2,s=x+s),40,n=1,rag=.004)
        PLK(q,(x,-.12,.15),(x,.12,.15),.07,.04,woodp('#8f6642','#5c3d28',1,s=x),30,(0,0,1),1)
def stool5(q,h,r,cush=None):
    P_(lathe5([(0,h-.052),(r*.95,h-.05),(r*1.03,h-.03),(r,h-.004),(r*.9,h),(0,h-.004)],K=12,q=q),woodp('#9a6f48',s=h,wear=.8),110)
    for k in range(3):a=k*tau/3+.5;PLK(q,(r*1.05*math.cos(a),r*1.05*math.sin(a),0),(r*.55*math.cos(a),r*.55*math.sin(a),h-.04),.06,.06,woodp('#8f6642','#5c3d28',2,s=k),40,n=1,rag=.004)
    if cush:P_(vox('c',lambda x,y,z:ell5((0,0,h+.03),(r*.98,r*.98,.05))(x,y,z)-.004*np.sin(np.arctan2(y,x)*10),(-.3,-.3,h-.06),(.3,.3,h+.12),.02,M0),cloth(cush,5,lambda P,N,c:c*(1-.25*(np.modf(P[:,0]*9+50)[0]<.4)-.2*(np.modf(P[:,1]*9+50)[0]<.4))[:,None]),110)
def ell5(c,r):return lambda x,y,z:(np.sqrt(((x-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2)-1)*min(r)
prop('stool',96,96,extra=dict(seat=.215))(lambda q:stool5(q,.215,.16));prop('stoolhigh',96,112,extra=dict(seat=.42))(lambda q:stool5(q,.36,.155,'#b8523e'))
# ---- on the table
@prop('bowl',64,64)
def _b1(q):
    P_(lathe5([(0,.0),(.055,.0),(.058,.012),(.10,.045),(.118,.082),(.110,.084),(.090,.052),(0,.050)],K=14,q=q),clayp('#a8623e',glaze=.045,rings=300),130,1.,(90,0,40));P_(lathe5([(0,.066),(.098,.064)],K=10,q=q),lambda P,N:mixc(mixc(one3(len(P))*hexc('#b5763a'),ss(.55,.62,vn(P,45,1)),hexc('#d8a24a')),ss(.68,.72,vn(P,50,4)),hexc('#6f8a3c')),16,1.4,(120,0,20))
@prop('plate',64,64)
def _b2(q):
    P_(lathe5([(0,.0),(.07,.0),(.135,.022),(.132,.028),(.07,.010),(0,.010)],K=14,q=q),clayp('#d8cdb4','#c0b294',glaze=.018,gy='#6f8f9a'),110,1.,(100,0,40));P_(vox('b',lambda x,y,z:rock_(np.random.default_rng(4),.11,.075,.05,None,0,6,(0,0,1),.03,.2)(x+.03,y,z-.012),(-.10,-.06,0),(.05,.06,.08),.012,M0),lambda P,N:mixc(one3(len(P))*hexc('#e2c48c'),ss(.3,.6,N[:,2]*-1+.6),hexc('#9a5f2e'))*(1+.4*(vn(P,60)-.5))[:,None],60);P_(lathe5([(0,.0),(.040,.0),(.042,.026),(.0,.028)],.065,-.02,.012,K=8,q=q),lambda P,N:one3(len(P))*hexc('#e6b94e')*(1-.35*ss(.7,.8,vn(P,60,3)))[:,None],30)
@prop('cup',48,48)
def _b3(q):P_(lathe5([(0,.0),(.040,.0),(.048,.03),(.046,.095),(.040,.096),(.040,.07),(0,.068)],K=12,q=q),clayp('#7f8f8a','#667872',glaze=.055,rings=250),90,1.,(100,0,40));P_(tube([(.044,0,.082),(.078,0,.075),(.080,0,.040),(.046,0,.028)],[.010]*4,M0,1),clayp('#7f8f8a','#667872'),40,1.,(100,0,40))
@prop('jug',96,96)
def _b4(q):
    o=lathe5([(0,.0),(.085,.0),(.125,.06),(.130,.14),(.090,.235),(.062,.29),(.072,.335),(.064,.336),(.050,.29),(0,.24)],K=16,q=q,wob_=.03)
    for v in o.data.vertices:
        if v.co.z>.30 and v.co.y<-.03:v.co.y-=.035;v.co.z+=.012
    P_(o,clayp('#b0683f','#96543a',2,rings=140,glaze=.20,gy='#e9dcc0'),210,1.,(90,0,40));P_(tube([(0,.060,.315),(0,.135,.30),(0,.160,.22),(0,.118,.13)],[.017,.018,.017,.014],M0,2),clayp('#b0683f','#96543a',3),60,1.,(90,0,40))
@prop('jar',96,96)
def _b5(q):
    P_(lathe5([(0,.0),(.09,.0),(.105,.03),(.108,.16),(.085,.205),(.082,.225)],K=14,q=q),clayp('#8a7a5c','#75664c',5,rings=120,glaze=.11,gy='#5f7f78'),120,1.,(90,0,40));P_(lathe5([(.118,.182),(.092,.200),(.092,.222),(.098,.240),(.080,.262),(0,.270)],K=14,q=q,wob_=.05),cloth('#d8c49a',3,lambda P,N,c:c*(1-.35*(np.modf(P[:,0]*16+50)[0]<.35))[:,None]*np.where((np.modf(P[:,1]*16+50)[0]<.35)[:,None],[1.,.72,.66],1.)),100);P_(tube([(.094*math.cos(t),.094*math.sin(t),.206)for t in np.linspace(0,tau,11)],.009,M0,1),flat('#9a7a4a'),44)
@prop('loaf',96,64)
def _b6(q):
    PLK(q,(-.22,0,.018),(.22,0,.018),.22,.035,woodp(s=4),44,(0,0,1),2);P_(vox('l',lambda x,y,z:ell5((-.02,0,.075),(.15,.085,.065))(x,y,z)-.010*np.exp(-((np.modf((x+.5)*14)[0]-.5)/.16)**2)*-1*(z>.09),(-.2,-.12,.01),(.17,.12,.17),.014,M0),lambda P,N:mixc(mixc(one3(len(P))*hexc('#b8742e'),ss(.4,.8,vn(P,14)),hexc('#8a4c1c')),np.exp(-((np.modf((P[:,0]+.5)*14)[0]-.5)/.16)**2)*(P[:,2]>.095)*.85,hexc('#ecd09a'))*(1+.3*(vn(P,60)-.5))[:,None],150);P_(ball((.17,.03,.05),(.020,.05,.045),M0,seg=10),lambda P,N:one3(len(P))*hexc('#ead3a2')*(1-.3*ss(.6,.7,vn(P,60)))[:,None],30)
@prop('candle',48,64)
def _b7(q):
    P_(lathe5([(0,0),(.055,0),(.062,.016),(.03,.018),(0,.018)],K=10,q=q),clayp('#8a7a5c'),40);P_(lathe5([(.026,.015),(.024,.10),(.016,.108),(0,.104)],K=8,q=q),flat('#f0e4c6'),40,1.,(60,0,160));P_(ball((0,0,.135),(.013,.013,.032),M0,seg=8),lambda P,N:mixc(one3(len(P))*hexc('#ffd878'),ss(.14,.11,P[:,2]),hexc('#ff9a3a')),30,2.,(0,0,0),'glow')
@prop('spoon',48,48,ground=False)# lies along z, held in the fist, the bowl of it below
def _b8(q):P_(tube([(0,0,.10),(0,0,.0),(0,.004,-.12)],[.011,.010,.009],M0,2),woodp('#c09a66','#96703f',2,f=3),36,1.2);P_(ball((0,.004,-.155),(.030,.012,.042),M0,seg=10),woodp('#c09a66','#96703f',2,f=3),50,1.2)
@prop('ladle',48,64,ground=False)
def _b9(q):P_(tube([(0,0,.18),(0,0,.0),(0,-.01,-.42)],[.016,.015,.014],M0,2),woodp('#a67a4e','#6e4a30',2,f=2),40,1.);P_(ball((0,-.03,-.47),(.055,.05,.05),M0,seg=10,shape=lambda x,y,z:(x,y,min(z,.35))),woodp('#a67a4e','#6e4a30',2,f=2),60)
@prop('stick',48,96,ground=False)# the walking stick of the old
def _b10(q):P_(tube([(.0,.055,.115),(.0,.03,.150),(0,-.02,.135),(0,-.01,.0),(.02,.0,-.3),(-.01,.01,-.655)],[.017,.022,.024,.021,.019,.016],M0,2),woodp('#8a6a4a','#5a402c',2),90)
def weave(a='#c49a5c',b='#7e5a30',nx=26,nz=30.,s=0):
    A,B=hexc(a),hexc(b)
    def g(P,N):u=np.arctan2(P[:,0],P[:,1])/tau*nx;v=P[:,2]*nz;r=np.floor(v);h=np.modf(v+50)[0]-.5;w=np.modf(u+50+.5*(r%2))[0]-.5;k=(1-(2*h)**2).clip(0,1)**.5*(.55+.45*np.cos(tau*w));return mixc(one3(len(P))*B*.7,k,A*(1+.35*(vn(P,(20,20,50),s)-.5))[:,None])
    return g
def basket(q,fill):
    P_(lathe5([(0,.01),(.15,.0),(.19,.09),(.215,.20),(.20,.205),(.175,.10),(0,.075)],K=18,q=q,wob_=.04),weave(),220);P_(tube([(.210*math.cos(t),.210*math.sin(t),.205+.006*math.sin(5*t))for t in np.linspace(0,tau,17)],.018,M0,1),weave(nx=60,nz=9),90);P_(tube([(.205*math.cos(t),0,.20+.24*math.sin(t))for t in np.linspace(0,math.pi,9)],.015,M0,1),weave(nx=8,nz=40),60)
    if fill:
        for k in range(9):
            a=k*2.4;r=.045*k**.5*1.15;c=['#c8503a','#d8963a','#8a5a7a','#b8a04a','#c8503a','#a8643a','#8a5a7a','#d8963a','#c8503a'][k];P_(ball((r*math.cos(a),r*math.sin(a),.205-.12*r+.012*(k%2)),(.056,.052,.050),M0,(0,0,a),seg=9),(lambda c,k:lambda P,N:one3(len(P))*hexc(c)*(1+.6*(vn(P,18,k)-.5))[:,None])(c,k),44,.8,(110,0,110))
prop('basket0',128,96)(lambda q:basket(q,0));prop('basket1',144,112)(lambda q:basket(q,1))
def flames(L,name='glow'):
    for x,y,z,h,r in L:
        K=6;v=[]
        for j,(t,w)in enumerate(((0,.7),(.25,1.),(.55,.62),(.8,.28))):v+=[(x+r*w*math.cos(k/K*tau+j*.35)+.05*h*math.sin(t*5+x*9),y+r*w*math.sin(k/K*tau+j*.35),z+h*t)for k in range(K)]
        v.append((x+.06*h*math.sin(x*31),y,z+h));P_(mesh('fl',v,[(j*K+k,j*K+(k+1)%K,(j+1)*K+(k+1)%K,(j+1)*K+k)for j in range(3)for k in range(K)]+[(3*K+k,3*K+(k+1)%K,4*K)for k in range(K)],M0),(lambda z,h:lambda P,N:mixc(mixc(one3(len(P))*hexc('#ffe08a'),ss(.25,.6,(P[:,2]-z)/h),hexc('#ffac38')),ss(.6,1.,(P[:,2]-z)/h),hexc('#f0702a')))(z,h),44,1.,(0,0,0),name)
def logs(q,x0,y0,n=5,r=.05,l=.30):
    for k in range(n):a=k/n*tau+.3;P_(tube([(x0+l*math.cos(a),y0+l*math.sin(a),r*.9),(x0+.05*math.cos(a),y0+.05*math.sin(a),r*2.0)],[r,r*.85],M0,2),(lambda a,k:lambda P,N:mixc(woodp('#7a5a42','#4a3428',0,s=k)(P,N),ss(.22,.10,np.hypot(P[:,0]-x0,P[:,1]-y0)),hexc('#241c1a')))(a,k),40)
@prop('potfire',160,144)# a pot over a fire of its own. the ladle's place: above 0,0
def _f1(q):
    m=9
    for k in range(m):a=k/m*tau;s=.17;o=vox('s',rock_(q,s*1.2,s,s*.75,None,0,6,(0,0,1),.05,.15),(-.14,-.13,-.04),(.14,.13,.20),.025,M0);o['x']=1;tilt(o,0,0,a+1.57,(.40*math.cos(a),.40*math.sin(a),0));P_(o,stonep(s=k),40)
    logs(q,0,0);flames([(-.06,-.05,.05,.24,.07),(.08,.0,.05,.28,.075),(.0,.08,.05,.22,.07),(-.02,-.14,.04,.15,.05)])
    for k in range(3):a=k*tau/3+.52;PLK(q,(.52*math.cos(a),.52*math.sin(a),0),(-.03*math.cos(a),-.03*math.sin(a),1.22),.05,.05,woodp('#7a5a42','#4f3a2a',2,s=k),40,n=3,rag=.01)
    P_(tube([(0,0,1.10),(.004,0,.90),(-.004,0,.72)],[.010]*3,M0,1),flat('#4a4644'),20);P_(vox('p',lambda x,y,z:np.maximum(np.maximum(ell5((0,0,.44),(.215,.215,.18))(x,y,z),-ell5((0,0,.47),(.185,.185,.16))(x,y,z)),z-.555),(-.25,-.25,.22),(.25,.25,.60),.024,M0),lambda P,N:mixc(one3(len(P))*hexc('#55504c'),ss(.45,.28,P[:,2]),hexc('#26211f'))*(1+.6*(vn(P,20)-.5))[:,None],240,1.,(110,30,0));P_(tube([(.192*math.cos(t),.192*math.sin(t),.553)for t in np.linspace(0,tau,14)],.014,M0,1),flat('#5e5854'),60,1.,(120,30,0));P_(tube([(.19*math.cos(t),0,.55+.19*math.sin(t))for t in np.linspace(0,math.pi,7)],.010,M0,1),flat('#4a4644'),30)
    P_(lathe5([(0,.505),(.165,.500)],K=12,q=q),lambda P,N:mixc(mixc(one3(len(P))*hexc('#b06a34'),ss(.55,.62,vn(P,30,1)),hexc('#d89a44')),ss(.68,.72,vn(P,36,4)),hexc('#6f8a3c')),20,1.2,(130,0,20))
exec(open(HERE+'home5.py').read())
if __name__=='__main__':
    for n in ARG7 or NAMES:NAMES[n]();print('##',n,flush=True)
