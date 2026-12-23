# heads: each modelled for itself, with its own nose, chin, ears, eyes and wear. skull tops are alike so that hair and hats fit all
HZ_=1.625;HEADS={};EYES={}
def head(i,jaw=(.23,.215,1.44,.17),chin=(.09,-.17,1.36,.07),cheek=(.165,-.165,1.53,.115),brow=(.0,1.735),nose=('potato',1.),eye=(.105,1.655,.076),odd=(0,0,0),open_=(.30,.30),bag=0,ear=(1.,.25,1.585),mouth=('line',1.462,.095,.014,0),teeth=0,wr=(),fr=0,ruddy=1.,neck=.105,sq=0.,brows=(.022,.0,.10),wide=0.,tris=1150,lash_=0,lipc=(.86,.50,.45),nosec=0.):
    R=np.random.default_rng(100+i);k=.07;ex,ez,er=eye;P=[ell((0,.0,HZ_),(.302+wide,.293,.328)),ell((0,-.045,jaw[2]),(jaw[0],jaw[1],jaw[3])),ell((0,chin[1],chin[2]),(chin[0],chin[3],chin[3]))]
    for s in(-1,1):P.append(ell((s*cheek[0],cheek[1],cheek[2]),(cheek[3],cheek[3]*.9,cheek[3]*.95)))
    base=melt(P,k);y0=lambda x,z:float(front(base,x,z,-.7,.0));t,ns=nose;nz=1.572;ny=y0(0,nz);N_=[];ho=[]
    if t=='potato':N_=[ell((0,ny-.045*ns,nz-.010),(.068*ns,.072*ns,.058*ns)),ell((0,ny-.004,nz+.06),(.034*ns,.05,.075))];ho=[(.030*ns,ny-.050*ns,nz-.062*ns)]
    if t=='long':N_=[ell((0,ny-.030*ns,nz+.030),(.032*ns,.058*ns,.095*ns),(.42,0,0)),ell((0,ny-.082*ns,nz-.045*ns),(.040*ns,.046*ns,.044*ns))];ho=[(.022*ns,ny-.060*ns,nz-.082*ns)]
    if t=='button':N_=[ell((0,ny-.026*ns,nz+.006),(.042*ns,.044*ns,.038*ns)),ell((0,ny+.0,nz+.045),(.026,.030,.05))];ho=[(.020*ns,ny-.040*ns,nz-.024*ns)]
    if t=='hook':N_=[ell((0,ny-.040*ns,nz+.055),(.030*ns,.052*ns,.060*ns)),ell((0,ny-.062*ns,nz+.0),(.034*ns,.052*ns,.052*ns)),ell((0,ny-.072*ns,nz-.050*ns),(.032*ns,.034*ns,.036*ns))];ho=[(.022*ns,ny-.046*ns,nz-.062*ns)]
    if t=='broad':N_=[ell((0,ny-.034*ns,nz),(.052*ns,.056*ns,.046*ns)),ell((0,ny-.004,nz+.055),(.032*ns,.036,.07))];ho=[(.040*ns,ny-.034*ns,nz-.044*ns)]
    if t=='point':N_=[ell((0,ny-.055*ns,nz+.004),(.034*ns,.088*ns,.036*ns),(-.12,0,0)),ell((0,ny-.0,nz+.045),(.028,.040,.06))];ho=[(.018*ns,ny-.045*ns,nz-.036*ns)]
    w=dict(potato=(.055,.034),long=(.036,.026),button=(.036,.020),hook=(.038,.026),broad=(.064,.036),point=(.034,.022))[t]
    for s in(-1,1):N_.append(ell((s*w[0]*ns,ny-.010*ns,nz-.022*ns),(w[1]*ns,w[1]*1.1*ns,w[1]*.92*ns)))
    nf=melt(N_,.022)
    es=[(-ex,ez-odd[0]*.5,er*(1-odd[1]*.5)),(ex,ez+odd[0]*.5,er*(1+odd[1]*.5))];ec=[]
    for x,z,r in es:y=y0(x,z);ec.append((x,y+r*.50,z,r))
    def f(x,y,z):
        zz=z;xx=x-odd[2]*np.clip((1.62-z)/.25,-.3,1);d=base(xx,y,zz)
        if brow[0]:d=smin(d,ell((0,y0(0,brow[1])+.055,brow[1]),(.20,.075+brow[0]*.0,.030+brow[0]*.4))(xx,y+abs(xx)*-.55-brow[0]*.0+brow[0],zz),.05)
        for x_,y_,z_,r in ec:d=smax(d,-(np.sqrt((x-x_)**2+(y-y_)**2+(z-z_)**2)-r*.90),.012)
        d=smin(d,nf(xx,y,zz),.028)
        for hx,hy,hz in ho:
            for s in(-1,1):d=smax(d,-ell((s*hx,hy,hz),(.013*ns,.018*ns,.013*ns))(xx,y,zz),.008)
        if mouth[0]=='line':# a fold where the lips meet
            u=np.clip(xx/mouth[2],-1.3,1.3);zc=mouth[1]+mouth[3]*(2*u*u-1)+mouth[4]*u;d=d+.020*np.exp(-((z-zc)/.014)**2)*(abs(u)<1.12)*(y<-.05)-.013*np.exp(-((z-zc+.026)/.017)**2-(u/.72)**4)*(y<-.05)-.009*np.exp(-((z-zc-.022)/.015)**2-(u/.8)**4)*(y<-.05)
        d=smin(d,np.maximum(np.hypot(x,(y-.02+.10*(z-1.2)))-neck*(1+.12*np.cos((z-1.2)*9)),np.maximum(1.03-z,z-1.45)),.05);return d+.0035*np.sin(x*23+i)*np.sin(z*19)*np.sin(y*17)
    o=sdf(f,(-.44,-.60,1.0),(.44,.40,2.02),.0185);lines=[np.array(l)for l in wr];mx=mouth
    # laughter folds from the nose to the mouth, for everybody a little
    nl=[(s*np.array([w[0]*ns+.030,nz-.010]),s*np.array([mx[2]+.028,mx[1]+.020]))for s in(-1,1)];nl=[[(s*(w[0]*ns+.030),nz-.008),(s*(mx[2]*.75+.040),nz-.065),(s*(mx[2]+.030),mx[1]+.012)]for s in(-1,1)];fk=R.uniform(-1,1,(46,2))*[.24,.085]+[0,1.555]
    def paint(P,N):
        c=skin_(P,i);fr_=N[:,1]<.1;x,z=P[:,0],P[:,2];Q=P[:,[0,2]]
        for s in(-1,1):c=mixc(c,.62*ruddy*np.exp(-((x-s*(cheek[0]+.005))/.070)**2-((z-cheek[2]+.008)/.055)**2)*fr_,[1.,.62,.54])
        c=mixc(c,(.35*ruddy+nosec)*np.exp(-(x/(.07*ns))**2-((z-nz+.012)/(.06*ns))**2)*ss(ny+.02,ny-.03,P[:,1]),[1.,.52,.45]);c=mixc(c,.30*np.exp(-(x/.08)**2-((z-chin[2])/.05)**2)*fr_,[1.,.76,.70])
        for x_,y_,z_,r in ec:
            d=np.sqrt((x-x_)**2+(P[:,1]-y_)**2+(z-z_)**2)/r;c=mixc(c,.32*ss(1.65,1.02,d),[.86,.68,.62]);c=mixc(c,(.10+.42*bag)*np.exp(-((np.hypot(x-x_,(z-z_)*1.0)/r-1.33)/.10)**2)*(z<z_-.02)*fr_,[.62,.42,.38])
        c=mixc(c,ss(.036*ns,.0,np.min([np.linalg.norm(P-np.array([s*hx,hy,hz]),axis=1)for hx,hy,hz in ho for s in(-1,1)],0)-.006)*.85*(np.min([np.linalg.norm(P-np.array([s*hx,hy,hz]),axis=1)for hx,hy,hz in ho for s in(-1,1)],0)<.022),[.30,.14,.12])
        for l,a in[(l,.30)for l in nl]+[(l,.62)for l in lines]:
            d,_=way(Q,l);d=np.where(fr_,d,9.);c=mixc(c,a*np.exp(-(d/.0085)**2),[.52,.33,.29]);c=mixc(c,a*.35*np.exp(-((d-.017)/.009)**2),[1.05,1.,.97])
        if mouth[0]=='line':
            u=np.clip(x/mx[2],-1.3,1.3);zc=mx[1]+mx[3]*(2*u*u-1)+mx[4]*u;lp=np.exp(-((z-zc+.004)/(.030*(1-.55*abs(u).clip(0,1)**2)))**4)*(abs(u)<1.02)*fr_;c=mixc(c,.85*lp,lipc);c=mixc(c,.95*np.exp(-((z-zc)/.0075)**2)*(abs(u)<1.06)*fr_,[.27,.11,.10]);
            for s in(-1,1):c=mixc(c,.5*np.exp(-((x-s*mx[2]*1.10)/.012)**2-((z-mx[1]-mx[3]-s*mx[4]*1.05)/.018)**2)*fr_,[.50,.30,.26])
        if fr:
            d=np.min(np.stack([np.linalg.norm(Q-p,axis=1)for p in fk[:fr]]),0);c=mixc(c,.60*ss(.0095,.006,d)*fr_,[.70,.42,.30])
        return c
    nm='head%d'%i;part(o,nm,H1,tris,190,paint,1.45,SK,grp='H')
    # ears
    for s in(-1,1):
        a,rt,z=ear;c0=np.array([s*(.300+wide+.018*a),.020,z+s*odd[0]*.4]);E1=ell((0,0,0),(.026,.052*a,.078*a));E2=ell((.020,-.010*a,.008*a),(.020,.034*a,.054*a));E3=ell((0,-.012*a,-.058*a),(.020,.030*a,.030*a));fe=lambda x,y,z,E1=E1,E2=E2,E3=E3:smin(smax(E1(x,y,z),-E2(x,y,z),.010),E3(x,y,z),.015)
        e=sdf(fe,(-.05,-.10*a,-.13*a),(.06,.10*a,.12*a),.011)
        if s<0:e.data.transform(Matrix.Scale(-1,4,(1,0,0)));e.data.flip_normals()
        tilt(e,0,0,s*(-rt),tuple(c0)) if 'tilt'in globals() else None
        e.matrix_world=Matrix.Translation(Vector(c0.tolist()))@Matrix.Rotation(-s*rt,4,'Z')@Matrix.Rotation(.12,4,'X')
        part(e,nm,H1,86,12,lambda P,N,c0=c0,a=a:mixc(mixc(skin_(P,i),.45,[1.,.70,.62]),.75*np.exp(-((P[:,1]-c0[1]+.012)/(.030*a))**2-((P[:,2]-c0[2]-.008)/(.045*a))**2),[.68,.40,.35]),1.2,SK,(nm,),grp='H')
    # eyes
    for sd,s,(x_,y_,z_,r),op in zip('RL',(-1,1),ec,open_):
        e=Vector((x_,y_,z_));lk=Vector((s*.07+.0,-1,-.05)).normalized();qe=lk.to_track_quat('Z','Y').to_euler()
        def peye(P,N,e=np.array(e),r=r,lk=np.array(lk)):q=(P-e)/r;v=q@lk;c=one3(len(P))*np.array([.965,.945,.90]);return mixc(c,.40*ss(.28,-.05,v),[.93,.76,.70])
        part(ball(tuple(e),r,M0,seg=16),nm,one('eye'+sd),110,20,peye,1.2,(235,0,40),(nm,),'H');KIT[-1]['aok']=.55
        part(ball(tuple(e+lk*r*.56),(r*.60,r*.60,r*.47),M0,qe,seg=16),nm+'i',one('eye'+sd),62,16,lambda P,N,e=np.array(e+lk*r*.56),r=r*.60,lk=np.array(lk):(lambda q:(lambda d:mixc(one3(len(P))*(.86+.30*(vn(np.stack([np.arctan2(q[:,2],q[:,0])*3,d*2/r,d*0],1),4)-.5))[:,None],ss(.80,1.,d/r)*.6,[.34,.32,.32]))(np.linalg.norm(q-(q@lk)[:,None]*lk,axis=1)))(P-e),1.7,(235,0,30),(nm,),'H');KIT[-1]['aok']=0.
        part(ball(tuple(e+lk*r*.80),(r*.33,r*.33,r*.32),M0,qe,seg=12),nm,one('eye'+sd),34,0,lambda P,N:one3(len(P))*[.055,.04,.04],1.2,(255,0,0),(),'H')
        part(ball(tuple(e+lk*r*1.09+Vector((-r*.20,0,r*.26))),r*.13,M0,seg=6),nm,one('eye'+sd),8,0,lambda P,N:one3(len(P)),1,(0,0,0),(),'H')
        plid=lambda P,N:mixc(skin_(P,i+2),.38,[.88,.66,.60])
        part(ball(tuple(e),r*1.13,M0,(-op,.12*s+(odd[0]*2 if s>0 else 0),0),seg=18,shape=lambda x,y,z:(x,y,max(z,.10))),nm,one('lid'+sd),96,20,plid,1.1,SK,(),'H');KIT[-1]['aok']=.35
        o=ball(tuple(e),r*1.075,M0,(math.pi+.42-(.12 if bag else 0),0,0),seg=16,shape=lambda x,y,z:(x,y,max(z,.50)));part(o,nm,H1,60,0,plid,1.,SK,(),'H');KIT[-1]['aok']=.25
        if lash_:
            M=Euler((-op,.12*s,0)).to_matrix();o=tube([(e+M@Vector((r*1.14*math.cos(t),r*1.14*math.sin(t),r*.12)))for t in np.linspace(math.pi*1.02,math.pi*1.98,8)]+([(e+M@Vector((s*r*1.42,-r*.42,r*.30)))]if s>0 else[]),[.0095]*8+([.004]if s>0 else[]),M0,1);part(o,nm,one('lid'+sd),40,0,lambda P,N:one3(len(P))*[.13,.08,.07],.8,(30,0,0),(),'H')
    EYES[nm]=[[float(a)for a in c[:3]]for c in ec]
    if mouth[0]=='open':# a laughing mouth: dark hollow, tongue, lips, teeth
        w,h=mx[2],mx[3];ym=float(np.nanmin(front(base,np.array([0,.4*w,-.4*w]),np.array([mx[1]]*3),-.7,0)));yy=lambda x:float(front(f,x,mx[1],-.7,0));up=lambda u:mx[1]+.35*h-.30*h*(1-u*u)*0+.35*h*u*u+mx[4]*u;dn=lambda u:mx[1]+.70*h*u*u-h*(1-u*u)*1.+mx[4]*u
        U_=np.linspace(-1,1,9);v=[(u*w,yy(u*w)-.004,up(u))for u in U_]+[(u*w,yy(u*w)-.010,(up(u)+dn(u))/2)for u in U_]+[(u*w,yy(u*w)-.006,dn(u))for u in U_];o=mesh('mo',v,[(a+j*9,a+1+j*9,a+10+j*9,a+9+j*9)[::-1]for j in(0,1)for a in range(8)],M0)
        part(o,nm,H1,40,8,lambda P,N:mixc(one3(len(P))*[.24,.07,.07],np.exp(-(P[:,0]/(.55*w))**2-((P[:,2]-mx[1]+.75*h)/(.35*h))**2),[.80,.34,.32]),1.2,(40,0,40),(),'H')
        for g_,rr in((up,(.004,.013,.016,.012,.016,.013,.004)),(dn,(.004,.013,.018,.020,.018,.013,.004))):o=tube([(u*w*1.02,yy(u*w)-.010,g_(u)+(.007 if g_ is up else-.007))for u in np.linspace(-1,1,7)],rr,M0,2);part(o,nm,H1,60,0,lambda P,N:skin_(P,3)*np.array(lipc),1.1,WX,(),'H')
        for x in({1:(-.33,.0,.33),2:(-.19,.19),3:(-.30,-.02)}.get(teeth,())):o=ball((x*w,yy(x*w)-.013,up(x)-.014),(.165*w,.010,.024),M0,seg=8);part(o,nm,H1,24,0,lambda P,N:one3(len(P))*[.95,.90,.78],1.,(180,0,60),(),'H')
    # brows: a roll of wool with a few loose strands
    bt,ang_,bl=brows
    for s,(x_,y_,z_,r)in zip((-1,1),ec):
        zb=z_+r*1.42+(odd[0]*1.1 if s>0 else 0);X=[x_-s*bl*.55,x_-s*bl*.05,x_+s*bl*.62];Z=[zb-ang_-.004,zb+.016,zb-.012+ang_*.6];Pq=[(a,float(front(f,a,b,-.7,0))-bt*.55,b)for a,b in zip(X,Z)];o=tube(Pq,[bt*.8,bt,bt*.45],M0,2);part(o,'brow%d'%i,H1,44,0,lambda P,N:one3(len(P),.72)*(1+.9*(vn(P,(90,40,40))-.5))[:,None],.8,(0,0,60),(),'H')
        for u in np.linspace(.06,.94,6 if bt>.025 else 4):
            p=Vector(Pq[0]).lerp(Vector(Pq[1]),u*2)if u<.5 else Vector(Pq[1]).lerp(Vector(Pq[2]),u*2-1);L=bt*2.6;d=Vector((s*(.9),-.30,.35-.9*max(0,u-.4)));CARDS.append(dict(P=np.array([p-d*L*.35,p+d*L*.2+Vector((0,-bt*.5,0)),p+d*L*.75+Vector((0,-bt*.4,-.004))]),side=np.array([0,-.2,1.]),w=bt*2.3,var=int(q0.integers(8)),n=np.array([0,-1,.2]),occ=(.8,1),mat='wb',taper=(1,.8),part='brow%d'%i,grp='H',rule=lambda c,V:(IX['head'],0,0)))
    HEADS[nm]=f
W1=lambda *a:list(a)
fore=lambda z0,n=3,w=.13,a=.010:[[(x,z0+.036*k+a*math.cos(x*26+k))for x in np.linspace(-w+.012*k,w-.02*k,7)]for k in range(n)]
crow=lambda ex,ez,r:[[(s*(ex+r*1.18),ez+.008*k),(s*(ex+r*1.75),ez+.030*k-.010)]for s in(-1,1)for k in(-1,0,1)]
if EN!='clothes':
    # 0 broad and hearty, 1 long face with hanging nose, 2 round with button nose, 3 sharp chin and pointed nose, 4 strong jaw, broken nose
    head(0,nose=('potato',1.12),cheek=(.17,-.17,1.525,.125),eye=(.108,1.665,.074),mouth=('open',1.455,.098,.042,0),teeth=1,odd=(.010,.06,.006),open_=(.10,.22),ear=(1.12,.35,1.58),brows=(.027,-.004,.115),wr=crow(.108,1.665,.074))
    head(1,jaw=(.195,.205,1.40,.19),chin=(.075,-.175,1.305,.075),cheek=(.150,-.140,1.55,.085),nose=('long',1.22),eye=(.088,1.660,.070),mouth=('line',1.425,.080,.004,.006),odd=(.014,-.10,-.010),open_=(-.02,.10),bag=1,ear=(1.25,.15,1.60),brows=(.024,-.018,.095),neck=.095,wr=fore(1.79,2,.09),ruddy=.6)
    head(2,jaw=(.24,.225,1.455,.165),chin=(.070,-.19,1.365,.055),cheek=(.175,-.175,1.505,.125),nose=('button',1.18),eye=(.112,1.640,.083),mouth=('line',1.440,.078,.020,0),open_=(.42,.40),ear=(.85,.10,1.575),brows=(.015,.004,.085),lash_=1,fr=26,ruddy=1.2,lipc=(.88,.42,.40))
    head(3,jaw=(.20,.21,1.43,.17),chin=(.055,-.215,1.325,.062),cheek=(.165,-.165,1.555,.095),nose=('point',1.05),eye=(.098,1.665,.078),mouth=('open',1.440,.080,.034,.006),teeth=1,odd=(-.008,.05,.004),open_=(.34,.26),ear=(.92,.20,1.59),brows=(.014,-.012,.095),lash_=1,neck=.09,ruddy=.9,lipc=(.84,.36,.36))
    head(4,jaw=(.262,.225,1.425,.165),chin=(.125,-.185,1.325,.085),cheek=(.17,-.13,1.53,.10),brow=(.030,1.742),nose=('broad',1.25),eye=(.112,1.655,.066),mouth=('line',1.435,.100,.006,-.004),odd=(.004,-.05,.014),open_=(.12,.08),ear=(1.05,.30,1.575),brows=(.031,.012,.120),neck=.13,wide=.008)
    # 5 broad nose, full lips, high cheeks; 6 hooked nose, wise; 7 wide-set eyes, gap teeth
    head(5,jaw=(.218,.215,1.435,.17),chin=(.075,-.195,1.345,.062),cheek=(.178,-.165,1.565,.102),nose=('broad',1.02),eye=(.110,1.660,.078),mouth=('line',1.440,.090,.016,0),open_=(.30,.32),ear=(.82,.12,1.58),brows=(.017,-.008,.10),lash_=1,ruddy=.75,lipc=(.80,.38,.38))
    head(6,jaw=(.205,.215,1.425,.17),chin=(.085,-.19,1.325,.07),cheek=(.155,-.150,1.55,.09),brow=(.016,1.745),nose=('hook',1.25),eye=(.092,1.665,.070),mouth=('line',1.430,.082,.010,.006),odd=(.010,.08,0),open_=(.10,.20),ear=(1.0,.20,1.59),brows=(.022,.004,.105),ruddy=.6,wr=fore(1.79,2,.10)+crow(.092,1.665,.070))
    head(7,jaw=(.235,.215,1.44,.165),chin=(.09,-.175,1.345,.065),cheek=(.172,-.165,1.52,.11),nose=('potato',.86),eye=(.128,1.650,.070),mouth=('open',1.445,.105,.040,-.005),teeth=2,odd=(-.012,.0,-.006),open_=(.36,.20),ear=(1.3,.45,1.585),brows=(.020,.0,.095),fr=40,wide=.006)
    # 8 old man, 9 old woman
    folds=[[(s*.150,1.545),(s*.175,1.50),(s*.170,1.45)]for s in(-1,1)]+[[(-.055,1.372),(0,1.362),(.055,1.372)]]
    head(8,jaw=(.205,.21,1.415,.17),chin=(.085,-.205,1.325,.070),cheek=(.165,-.155,1.50,.095),brow=(.026,1.745),nose=('potato',1.36),eye=(.100,1.650,.072),mouth=('open',1.430,.078,.026,.004),teeth=3,odd=(.012,.06,.008),open_=(-.02,.08),bag=1,ear=(1.42,.30,1.575),brows=(.036,.002,.120),neck=.092,ruddy=1.2,nosec=.25,wr=fore(1.775,4,.14)+crow(.10,1.65,.072)+folds,tris=1250)
    head(9,jaw=(.215,.215,1.43,.165),chin=(.070,-.215,1.335,.062),cheek=(.172,-.165,1.505,.108),nose=('long',1.05),eye=(.102,1.645,.074),mouth=('line',1.435,.080,.016,0),odd=(-.008,.04,-.004),open_=(.06,.10),bag=1,ear=(1.12,.15,1.575),brows=(.016,-.004,.09),neck=.09,ruddy=1.3,wr=fore(1.775,3,.13)+crow(.102,1.645,.074)+folds+[[(x,1.478),(x*1.1,1.462)]for x in(-.055,-.028,0,.028,.055)],tris=1250)
    # children: 10 about four, 11 and 12 about eight, 13 about thirteen
    head(10,jaw=(.248,.232,1.460,.165),chin=(.060,-.195,1.375,.050),cheek=(.180,-.185,1.490,.135),nose=('button',.95),eye=(.112,1.605,.090),mouth=('open',1.425,.070,.034,0),teeth=2,open_=(.48,.46),ear=(.95,.35,1.555),brows=(.012,.0,.075),ruddy=1.6,neck=.085)
    head(11,jaw=(.225,.22,1.445,.165),chin=(.062,-.19,1.355,.055),cheek=(.172,-.170,1.515,.115),nose=('button',1.15),eye=(.110,1.630,.086),mouth=('open',1.435,.090,.040,.006),teeth=2,odd=(.010,.05,0),open_=(.46,.38),ear=(1.32,.50,1.57),brows=(.015,.004,.085),fr=46,ruddy=1.2,neck=.085)
    head(12,jaw=(.21,.215,1.44,.165),chin=(.058,-.20,1.35,.055),cheek=(.170,-.170,1.53,.105),nose=('point',.78),eye=(.108,1.635,.088),mouth=('line',1.445,.078,.020,.006),open_=(.40,.44),ear=(1.0,.25,1.575),brows=(.013,-.008,.085),lash_=1,ruddy=1.3,neck=.08,lipc=(.88,.44,.42))
    head(13,jaw=(.202,.21,1.42,.175),chin=(.070,-.19,1.325,.062),cheek=(.158,-.150,1.54,.09),nose=('hook',.90),eye=(.100,1.655,.078),mouth=('line',1.435,.086,.010,.012),odd=(-.010,.04,.004),open_=(.16,.26),ear=(1.18,.30,1.59),brows=(.018,-.006,.10),fr=14,neck=.088)
    # ---- hair: a felted mass and wool locks on it. what stands above the brim of a hat is a piece of its own (…t)
    hd=ell((0,0,HZ_),(.302,.293,.328))
    def cap(x,y,z,th=.030,line=1.80,back=1.42,side=1.56):
        d=hd(x,y,z)-th;fr=np.clip((-y-.02)/.20,0,1);low=np.where(y>-.02,back+(side-back)*np.clip(abs(x)/.30,0,1)**2,side+(line-side)*fr**.7);return smax(d,low-z,.02)
    pw=lambda P,N:one3(len(P),.62)*(1+.9*(vn(P,(46,46,16),2)-.5)+.3*(vn(P,12,3)-.5))[:,None]
    def hair(nm,f,tris,N,L,w,flow,m='wa',spread=.35,amp=.020,grav=.25,mask=None,rule=H1,crule=None,lo=(-.60,-.55,.66),hi=(.60,.66,2.20),far=120,kk=3,hat=1,up=.25,occ=(.52,1.),wild=.14,h=.028,var=8):
        o=sdf(f,lo,hi,h);part(o,nm,rule,tris,far,pw,.55,(0,0,60),(),'H');n0=len(CARDS);ms=(lambda p:mask(p))if mask else None
        coat(o,N,L,w,m,flow,seed=len(KIT),spread=spread,occ=occ,amp=amp,kk=kk,mask=ms,grav=grav,wild=wild,var=var,up=up)
        for c in CARDS[n0:]:# what grows over the forehead is cut short
            a=c['P'][0]
            if L>.13 and a[1]<-.08 and a[2]>1.70 and abs(a[0])<.27:c['P']=a+(c['P']-a)*(.125/L)
        for c in CARDS[n0:]:c.update(part=nm+('t'if hat and c['P'][0][2]>1.765 else''),grp='H',rule=crule or(lambda c,V:(IX['head'],0,0)))
    def fl(top=(0,.05,2.0),side=.15,fwd=0.):# from the crown outwards and down
        def g(p):
            d=np.array([p[0]-top[0],p[1]-top[1],0.]);n=np.linalg.norm(d)+1e-6;s=np.clip((1.93-p[2])/.12,0,1);v=d/n*(1.05-.95*s)+np.array([0,0,-1.])*(.15+s);
            if p[1]<-.12 and p[2]>1.76:v=np.array([side*3.2,-.75+fwd,-.62])
            return v
        return g
    face=lambda p:~((p[:,1]<-.10)&(p[:,2]<1.79)&(abs(p[:,0])<.262))
    hair('hair0',lambda x,y,z:cap(x,y,z),240,165,.15,.088,fl(),mask=face,spread=.42)
    hair('hair1',lambda x,y,z:np.minimum(cap(x,y,z,.032),smax(ell((0,.06,1.55),(.355,.295,.27))(x,y,z),np.maximum(-.115-y,1.38-z),.03)),260,175,.23,.095,fl(side=-.15),'wb',mask=face,spread=.22,amp=.008,wild=.08)
    hair('hair2',lambda x,y,z:np.minimum(cap(x,y,z,.032),smax(ell((0,.10,1.38),(.335,.22,.46))(x,y,z),np.maximum(-.075-y,1.02-z),.03)),320,190,.30,.105,fl(),mask=face,spread=.22,amp=.026,wild=.10)
    hair('hair3',lambda x,y,z:np.minimum(cap(x,y,z,.026,1.80,1.50),ell((0,.30,1.86),(.135,.115,.125))(x,y,z)),300,150,.17,.085,lambda p:(np.array([p[2]-1.86,0,-p[0]])*4+np.array([0,.2,0])if p[1]>.22 and p[2]>1.72 else np.array([-p[0]*.8,.9,.75-(p[2]-1.6)])),'wb',mask=face,spread=.20,amp=.010,wild=.10,hat=0)
    # 4 two plaits
    hair('hair4',lambda x,y,z:cap(x,y,z,.028,1.80,1.46),220,125,.17,.088,lambda p:np.array([np.sign(p[0])*1.,-.25*(p[1]>0),-.75]),'wb',mask=face,spread=.17,amp=.008,wild=.09)
    def plait(nm,s,p0,n,step,r,out):
        P=[Vector(p0)+Vector((s*out*math.sin(j*.35),-.022*j,-step*j))for j in range(n)]
        for st in range(2):# two strands wound round each other
            Q=[p+Vector((r*.55*math.cos(j*1.25+st*math.pi),r*.45*math.sin(j*1.25+st*math.pi),0))for j,p in enumerate(P)];o=tube(Q,[r*.74]*(n-1)+[r*.55],M0,2);part(o,nm,H1,120 if n>7 else 80,14,lambda P,N:one3(len(P),.80)*(1+.8*(vn(P,(60,60,18),5)-.5))[:,None],.8,(0,0,60),(),'H')
        e=P[-1];o=tube([e+Vector((r*.8*math.cos(t),r*.8*math.sin(t),-.01))for t in np.linspace(0,tau,7)],r*.32,M0,1);part(o,nm+'b',H1,36,0,pfelt(1.,3,1.),.8,CL,(),'H')
        for a in np.linspace(0,math.pi,3)[:-1]:CARDS.append(dict(P=np.array([e,e+Vector((0,0,-.06)),e+Vector((.01,-.01,-.125))]),side=np.array([math.cos(a),math.sin(a),0]),w=.075,var=int(q0.integers(8)),n=np.array([0,-1,.2]),occ=(.75,1),mat='wb',taper=(.7,1),part=nm,grp='H',rule=lambda c,V:(IX['head'],0,0)))
    for s in(-1,1):plait('hair4',s,(s*.305,.05,1.50),9,.055,.048,.05)
    # 5 springy curls, 6 tied at the back, 7 a wreath round a bald head
    CU=np.random.default_rng(5).normal(0,1,(70,3));CU/=np.linalg.norm(CU,axis=1)[:,None]
    def cur(x,y,z):
        m=smax(hd(x,y,z)-.055,np.where(y>-.05,1.46,1.74)-z,.05)
        for c in CU:
            p=np.array([0,0.02,HZ_])+c*np.array([.345,.335,.375])
            if p[2]<1.52 or(p[1]<-.12 and p[2]<1.86):continue
            m=smin(m,np.sqrt((x-p[0])**2+(y-p[1])**2+(z-p[2])**2)-.062,.02)
        return m
    hair('hair5',cur,380,190,.11,.085,lambda p:np.array([p[0],p[1],(p[2]-1.62)*.8]),'wc',mask=lambda p:~((p[:,1]<-.20)&(p[:,2]<1.80)),spread=.75,amp=.02,grav=.10,hat=0,wild=.3,occ=(.6,1))
    hair('hair6',lambda x,y,z:np.minimum(cap(x,y,z,.028,1.80,1.50),smin(ell((0,.365,1.68),(.062,.06,.10),(.35,0,0))(x,y,z),ell((0,.41,1.47),(.050,.05,.16),(.05,0,0))(x,y,z),.05)),280,150,.20,.09,lambda p:(np.array([p[0]*2,.25,-1.])if p[1]>.31 else np.array([-p[0]*1.2,1.,.35-(p[2]-1.62)*.9])),'wb',mask=face,spread=.13,amp=.010,wild=.08)
    o=tube([(.052*math.cos(t),.352+.03*math.sin(t)*.5,1.735+.045*math.sin(t))for t in np.linspace(0,tau,9)],.018,M0,1);part(o,'hair6b',H1,40,0,pfelt(1.,3,1.),.8,CL,(),'H')
    hair('hair7',lambda x,y,z:smax(hd(x,y,z)-.022,np.maximum(np.where(y>-.02,1.46,1.57)-z,np.maximum(z-1.70,-.03-y)),.02),160,105,.13,.095,lambda p:np.array([p[0]*2.4,p[1]*1.6,-.35]),spread=.55,amp=.026,far=70)
    # children: 8 tousled with a whirl that stands up, 9 bunches, 10 fringe and pudding basin
    hair('hair8',lambda x,y,z:cap(x,y,z,.030),240,175,.165,.085,lambda p:np.array([math.sin(p[1]*9+p[0]*5)*.9,-.55+math.cos(p[0]*11)*.6,.50 if p[2]>1.86 else -.45]),mask=face,spread=.55,amp=.03,wild=.32,grav=.12)
    bun=lambda s:(lambda x,y,z:ell((s*.375,.09,1.80),(.085,.085,.085))(x,y,z))
    hair('hair9',lambda x,y,z:np.minimum(cap(x,y,z,.028,1.80,1.47),np.minimum(bun(1)(x,y,z),bun(-1)(x,y,z))),280,165,.17,.085,lambda p:(np.array([np.sign(p[0])*1.,.1,(p[2]-1.80)*6-.5])if abs(p[0])>.33 and p[2]>1.70 else np.array([np.sign(p[0])*1.1,-.1,.55])),'wa',mask=face,spread=.22,amp=.012,wild=.10,hat=0)
    for s in(-1,1):o=tube([(s*.325,.09+.045*math.cos(t),1.79+.045*math.sin(t))for t in np.linspace(0,tau,8)],.018,M0,1);part(o,'hair9b',H1,36,0,pfelt(1.,3,1.),.8,CL,(),'H')
    hair('hair10',lambda x,y,z:np.minimum(cap(x,y,z,.036,1.775,1.44,1.50),9),240,165,.185,.10,lambda p:np.array([p[0]*1.2,p[1]*.7-.12,-.9])if p[2]<1.92 else np.array([p[0]*3,p[1]*2-.3,-.1]),'wb',mask=lambda p:~((p[:,1]<-.12)&(p[:,2]<1.76)&(abs(p[:,0])<.27)),spread=.16,amp=.006,wild=.06)
    # ---- beards
    BR=lambda o,P:(np.full(len(P),IX['head']),np.full(len(P),IX['beard']),(np.clip((1.45-P[:,2])/.15,0,1)*255).round());BC=lambda c,V:BR(None,V)
    bd=lambda bot,w,y=0:(lambda x,yy,z:smax(np.minimum(ell((0,-.055,1.43),(.262,.245,.195))(x,yy,z),ell((0,-.15+y,(1.40+bot)/2),(w,.115,(1.50-bot)/2))(x,yy,z)),np.maximum(np.maximum(z-1.525-.35*np.clip(abs(x)-.13,0,1),yy-.05),-ell((0,-.36,1.448),(.105,.17,.050))(x,yy,z)),.02))
    bfl=lambda p:np.array([p[0]*1.6,-.35,-1.]);BB=dict(rule=BR,crule=BC,lo=(-.4,-.5,.80),hi=(.4,.2,1.75),hat=0,h=.026)
    hair('beard0',bd(1.27,.18),220,110,.13,.080,bfl,spread=.45,amp=.022,far=60,**BB);hair('beard1',bd(1.04,.15),260,135,.21,.090,bfl,spread=.32,amp=.030,far=70,**BB)
    hair('beard2',lambda x,y,z:np.minimum(ell((0,-.225,1.345),(.075,.06,.065))(x,y,z),ell((0,-.225,1.27),(.045,.045,.09))(x,y,z)),90,34,.14,.070,bfl,'wb',spread=.25,amp=.01,far=20,**BB)
    n0=len(CARDS)# moustache
    for s in(-1,1):
        P=[(s*.006,-.312,1.512),(s*.055,-.318,1.508),(s*.115,-.285,1.488),(s*.165,-.235,1.500)];part(tube(P,[.018,.026,.018,.005],M0,2),'tache',H1,64,14,pw,.8,(0,0,60),(),'H')
        for u in np.linspace(.0,.85,9):
            p=Vector(P[0]).lerp(Vector(P[1]),u*2.4)if u<.42 else Vector(P[1]).lerp(Vector(P[2]),(u-.42)*2.);d=Vector((s*.9,.10,-.50+.5*u));CARDS.append(dict(P=np.array([p+Vector((0,-.012,.014)),p+d*.05+Vector((0,-.030,0)),p+d*.105+Vector((0,-.015,.006))]),side=np.array([.2*s,-.25,1.]),w=.062,var=int(q0.integers(8)),n=np.array([0,-1,.3]),occ=(.65,1),mat='wb',taper=(1,.8),part='tache',grp='H',rule=lambda c,V:(IX['head'],0,0)))
    # ---- hats
    def lathe(prof,wv=0,K=26,cy=.02,dent=0):
        v=[]
        for R,z in prof:
            for k in range(K):a=k/K*tau;v.append((R*math.cos(a),cy+R*math.sin(a)*(1-.10*dent*(z>1.95)),z+wv*max(0,R-.36)*2.6*math.sin(a*2+.7)-dent*.055*(z>2.0)*math.exp(-(R*math.cos(a)/.10)**2)*(1-.6*(math.sin(a)>0))+.006*math.sin(a*5+R*9)))
        return mesh('ht',v,[(j*K+k,j*K+(k+1)%K,(j+1)*K+(k+1)%K,(j+1)*K+k)for j in range(len(prof)-1)for k in range(K)],M0)
    ph=lambda P,N:one3(len(P),.92)*felt(P,1.3,71)[:,None]*(1-.18*np.exp(-((np.hypot(P[:,0],P[:,1]-.02)-.545)/.015)**2))[:,None]
    part(lathe([(.372,1.80),(.54,1.772),(.562,1.79),(.54,1.806),(.392,1.83),(.378,1.93),(.345,2.03),(.25,2.10),(.12,2.095),(.0,2.085)],.05,dent=1),'hat0',HT,460,110,ph,.9,CL,(),'H');ring('hat0b',1.862,.398,.398,.022,pfelt(1.,72,.95),100,y0=.02,rule=HT,grp='H',n=20)
    v=[];o=lathe([(.384,1.795),(.398,1.83),(.422,1.90),(.40,1.985),(.29,2.055),(.0,2.085)],0,24);pc=lambda P,N:(lambda a,c:thread(c,abs(np.modf(a*8+50.5)[0]-.5)*np.hypot(P[:,0],P[:,1]-.02)*.78,np.hypot(P[:,0],P[:,1])))(np.arctan2(P[:,0],P[:,1]-.02)/tau,one3(len(P),.92)*felt(P,1.4,73)[:,None]);part(o,'hat1',HT,250,70,pc,.9,CL,(),'H')
    for j in range(4):
        for k in range(9):a=-math.pi*.5+(k/8-.5)*2.0;R=.385+.052*j;v.append((R*math.cos(a)*(1-.03*j),.02+R*math.sin(a),1.835-.004*j*j))
    o=mesh('pk',v,[(j*9+k,j*9+k+1,(j+1)*9+k+1,(j+1)*9+k)for j in range(3)for k in range(8)],M0);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.026;part(o,'hat1',HT,90,24,pc,.8,CL,(),'H');part(ball((0,.02,2.09),(.03,.03,.016),M0,seg=8),'hat1',HT,24,0,pc,.8,CL,(),'H')
    def pkh(P,N):u=np.arctan2(P[:,0],P[:,1]-.02)/tau;c=knit(u,P[:,2],26,15)*(1+.3*(vn(P,30)-.5));k=ss(1.862,1.85,P[:,2]);c=one3(len(P))*(c*(1-k)+rib(u,34)*k)[:,None];return mixc(c,(abs(P[:,2]-1.955)<.030)*.9,(np.array([1.35,1.3,1.18])*c.mean(1,keepdims=True)).clip(0,1))
    part(lathe([(.388,1.765),(.416,1.785),(.418,1.85),(.398,1.862),(.402,1.90),(.36,2.01),(.23,2.105),(.0,2.14)],0,24),'hat2',HT,330,80,pkh,1.,CL,(),'H');o=ball((0,.02,2.165),(.072,.072,.066),M0,seg=12);part(o,'hat2',HT,60,20,lambda P,N:one3(len(P),.7),.5,(0,0,60),(),'H');n0=len(CARDS);coat(KIT[-1]['o'],26,.055,.075,'wc',lambda p:p-np.array([0,.02,2.165]),seed=4,spread=1.,occ=(.6,1),amp=.008,kk=2,grav=0,wild=.3);[c.update(part='hat2',grp='H',rule=lambda c,V:(IX['hat'],0,0))for c in CARDS[n0:]]
    def pks(P,N):a=np.arctan2(P[:,0],P[:,1]);u=np.modf(a*3.2+50+.5*(np.floor(P[:,2]*9)%2))[0]-.5;w=np.modf(P[:,2]*9+50)[0]-.5;c=one3(len(P),.90)*felt(P,1.,75)[:,None];return mixc(c,(np.hypot(u,w)<.17)*.85,[1.25,1.2,1.08])
    part(sdf(lambda x,y,z:np.minimum(smax(hd(x,y,z)-.068-.007*np.sin(z*38+x*9)*np.clip((1.75-z)/.2,0,1),np.where(y>.0,1.33-.05*np.exp(-(x/.12)**2),1.35+np.clip((-y)/.16,0,1)**.6*.46)-z,.03),ell((0,-.215,1.262),(.060,.045,.042))(x,y,z)),(-.5,-.5,1.1),(.5,.5,2.15),.028),'hat3',H1,420,110,pks,.8,CL,(),'H')
    for s in(-1,1):o=mesh('kn',[(s*.02,-.235,1.265),(s*.125,-.245,1.205),(s*.090,-.250,1.150),(s*.02,-.24,1.235)],[(0,1,2,3)if s<0 else(3,2,1,0)],M0);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.018;part(o,'hat3',H1,12,0,pks,.8,CL,(),'H')
    def pst_(P,N):r=np.hypot(P[:,0],P[:,1]-.02);a=np.arctan2(P[:,0],P[:,1]-.02);g_=np.where(P[:,2]>1.835,P[:,2]*34,r*34);u=np.modf(g_)[0];b=np.floor(g_)%2;c=one3(len(P))*np.array([.93,.80,.52])*(.66+.40*np.sin(np.pi*u)**.6*(.75+.25*np.cos(a*60+b*np.pi)))[:,None];return c*(1+.4*(vn(P,30,7)-.5))[:,None]
    part(lathe([(.372,1.80),(.60,1.755),(.622,1.77),(.60,1.785),(.392,1.83),(.365,1.98),(.28,2.03),(.0,2.045)],.04),'hat4',HT,420,100,pst_,1.,CL,(),'H');ring('hat4b',1.868,.398,.398,.022,pfelt(1.,72,.95),100,y0=.02,rule=HT,grp='H',n=20)
    # glasses
    for s in(-1,1):part(tube([(s*.104+.086*math.cos(t),-.352,1.648+.080*math.sin(t))for t in np.linspace(0,tau,12)],.0085,M0,1),'glasses',H1,66,0,lambda P,N:one3(len(P))*[.36,.27,.16],.6,(255,40,0),(),'H');part(tube([(s*.19,-.345,1.655),(s*.31,-.10,1.655),(s*.325,.03,1.63)],.0075,M0,1),'glasses',H1,18,0,lambda P,N:one3(len(P))*[.36,.27,.16],.5,(255,40,0),(),'H')
    part(tube([(-.022,-.352,1.665),(0,-.362,1.675),(.022,-.352,1.665)],.008,M0,1),'glasses',H1,16,0,lambda P,N:one3(len(P))*[.36,.27,.16],.5,(255,40,0),(),'H')
    AO_WITH=dict(head=(),)
for k in KIT:
    if k['name'][:3]=='top'and k['name']!='top5':k['env']=k['env']or()
KINDS=dict(man=dict(leg=1.,trunk=1.,head=1.),tall=dict(leg=1.10,trunk=1.05,head=.98),stout=dict(leg=.97,trunk=1.04,head=1.03),woman=dict(leg=.98,trunk=.94,head=.97),small=dict(leg=.88,trunk=.90,head=.98),old=dict(leg=.90,trunk=.93,head=.99,moves='old'),kid4=dict(leg=.44,trunk=.53,head=.74),kid8=dict(leg=.62,trunk=.64,head=.80),kid13=dict(leg=.83,trunk=.80,head=.88))
W,H=1536,1536;SW=128
reg={m:[(W-SW+2+(i%2)*63,3+j*376+(i//2)*188,60,184)for i in range(4)]for j,m in enumerate(('wa','wb','wc'))}
kit('game/folk',W,H,SW,reg,margin=.0009,bones=BON,scale=U,extra=dict(kinds=KINDS,eyes={k:[[c*U for c in p]for p in v]for k,v in EYES.items()}))
