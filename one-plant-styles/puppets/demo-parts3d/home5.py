# ---- the home in the hill. front at y -1.75, way in: round, radius 1.06 round x -.35, z 1.02
DX,DR,DZ=-.35,1.06,1.02;WX_,WZ_,WR_=1.62,1.35,.42
GRN=['#7f9443','#667c36','#93a452'];MOSS='#76873a'
def turf(P,N):
    c=mixc(mixc(one3(len(P))*hexc('#7a8c42'),ss(.4,.7,vn(P,2.2,1)),hexc('#5c6d33')),ss(.62,.8,vn(P,5,2)),hexc('#9a9a50'));return c*(1+.55*(vn(P,(38,38,16),3)-.5)+.4*(vn(P,16,4)-.5))[:,None]
def plasterp(cracks=1.,warm='#dcc59a',dark='#c0a478',s=0.):
    def g(P,N):
        c=mixc(one3(len(P))*hexc(warm),ss(.35,.7,vn(P,3,s)),hexc(dark));q=P+.05*(np.stack([vn(P,6,s+k)for k in(1,2,3)],1)-.5)
        # marks of the thumb: rows of shallow ovals, dark at one side
        gx=P[:,0]*7+3*vn(P,1.5,s+5);gz=P[:,2]*8+3*vn(P,1.4,s+6);a=np.modf(gx+100)[0]-.5;b=np.modf(gz+100+.5*(np.floor(gx)%2))[0]-.5;r=np.hypot(a*1.1,b);on_=ss(.45,.6,vn(P,1.8,s+7));c=mixc(c,on_*.34*np.exp(-((r-.36)/.09)**2)*(b<.12),hexc('#8f7450'));c=mixc(c,on_*.30*np.exp(-((r-.27)/.09)**2)*(b>0),[.98,.92,.76]);c*=(1+.16*(vn(P,34,s+8)-.5))[:,None]
        d=abs(vn(q,2.4,s+11)-.5);m=ss(.50,.62,vn(P,1.3,s+12))*cracks;c=mixc(c,m*np.exp(-(d/.0075)**2)*.9,hexc('#5a4630'));d2=abs(vn(q,5.5,s+14)-.5);c=mixc(c,m*np.exp(-(d2/.007)**2)*.55,hexc('#6a5438'));return mixc(c,ss(.42,.0,P[:,2]+.25*(vn(P,4,s+9)-.5))*.55,hexc('#7a7448'))
    return g
def stoneat(q,p,s,rz=0,sq=1.,col=0,moss=.6,tris=52,name='a',rx=0):
    A,B=[('#a59d90','#736b62'),('#b39a78','#86694c'),('#8f8a8c','#5f5b60'),('#a88a76','#76594a')][col%4];o=vox('s',rock_(q,s*1.3,s*1.05,s*.85*sq,None,0,6,(q.normal(0,.12),q.normal(0,.12),1),.05,.13),(-s*.85,-s*.75,-.05),(s*.85,s*.75,s*1.15),s/8,M0);tilt(o,rx,0,rz,p);return P_(o,stonep(A,B,float(q.uniform(0,9)),moss),tris,.9,(0,0,20),name)
def flat_ring(cx,cz,r,n,w,d,y,q,pt,a0=0,a1=tau,tris=34,name='a'):
    for k in range(n):a=a0+(a1-a0)*k/n;b=a0+(a1-a0)*(k+1.03)/n;PLK(q,(cx+r*math.cos(a),y+q.normal(0,.008),cz+r*math.sin(a)),(cx+r*math.cos(b),y+q.normal(0,.008),cz+r*math.sin(b)),w,d,pt(k),tris,n=1,rag=.008,name=name)
LK=('wa@8fa64c','wa@7f9646','gC')
@prop('hut',640,576,LK,64)
def _h1(q):
    W1=wob(q,7,1.0);W2=wob(q,8,3.2);hill=lambda x,y,z:(np.sqrt((x/3.35)**2+(y/2.25)**2+(z/(2.95+.14*np.sin(x*1.3)))**2)-1)*2.1-.14*W1(x,y,z)
    open_=lambda x,y,z:np.minimum(np.hypot(x-DX,z-DZ)-DR,np.maximum(np.hypot(x-WX_,z-WZ_)-WR_,y+1.2));hol=lambda x,y,z:(np.sqrt((x/2.6)**2+((y-.1)/1.65)**2+(z/2.45)**2)-1)*1.7
    inside=lambda P:ss(2.04,1.96,np.linalg.norm(P-np.array([0,.1,.4]),axis=1))
    H_=vox('hl',lambda x,y,z:np.maximum(np.maximum(np.maximum(hill(x,y,z),-1.60-y),-np.minimum(np.maximum(open_(x,y,z),y-.2),hol(x,y,z))),-.25-z),(-3.8,-1.8,-.25),(3.8,2.6,3.3),.085,M0);P_(H_,lambda P,N:mixc(turf(P,N),inside(P),hexc('#5a4530')),1100,.55,(0,0,60));top_=lambda p:(p[:,1]>-1.52)&((p[:,1]>.2)|((np.hypot(p[:,0]-DX,p[:,2]-DZ)>DR+.10)&(np.hypot(p[:,0]-WX_,p[:,2]-WZ_)>WR_+.10)))&(np.linalg.norm(p-np.array([0,.1,.4]),axis=1)>2.1)&(p[:,2]>.0)
    up_=lambda a:np.array([a[0]*.25,-.25,.9]) if a[2]>1.2 else np.array([a[0]*.2,a[1]*.2,.9])
    dn_=lambda a:np.array([a[0]*.45,(a[1]-.1)*.6-.15,-.30]);tufts(H_,430,.34,.30,LK[0],dn_,seed=2,mask=top_,spread=.62,occ=(.72,1.),amp=.02,kk=2,grav=.30,wild=.30,taper=(.95,1.15),up=.9);tufts(H_,280,.30,.27,LK[1],dn_,seed=5,mask=top_,spread=.75,occ=(.68,1.),amp=.02,kk=2,grav=.30,wild=.38,taper=(.95,1.1),up=.9);tufts(H_,70,.30,.17,LK[2],lambda a:np.array([0,0,1.]),seed=7,mask=top_,spread=.35,occ=(.6,1.),amp=.0,kk=2,grav=.05,wild=.2)
    th=lambda x,z:.028*W2(x*1.5,0*x,z*1.5)+.016*np.sin(x*17+2*np.sin(z*5))*np.sin(z*15+x*3)
    F_=vox('fr',lambda x,y,z:np.maximum(np.maximum(box_(x,y,z,(0,-1.66,1.2),(2.55,.10,1.6))+th(x,z),(np.sqrt((x/2.62)**2+(np.maximum(z,0)/2.42)**2)-1)*2),-np.minimum(np.hypot(x-DX,z-DZ)-DR,np.hypot(x-WX_,z-WZ_)-WR_)),(-2.8,-1.95,-.25),(2.8,-1.45,2.7),.055,M0);P_(F_,plasterp(),900,1.25,(0,0,30))
    # crooked stones round the way in, none like the other
    n=15;a=-.30
    for k in range(n):
        s=.30+.10*((k*7)%4)/3;a=-.28+(math.pi+.56)*(k+.5)/n+q.normal(0,.02);r=DR+.10+.03*(k%2);stoneat(q,(DX+r*math.cos(a),-1.74+q.normal(0,.02),DZ+r*math.sin(a)-.0),s*.92,0,.9,k+(k//3),.35 if a>.4 and a<2.7 else .7,48)
        KIT[-1]['o'].matrix_world=Matrix.Translation((DX+(DR+.02)*math.cos(a),-1.76+q.normal(0,.02),DZ+(DR+.02)*math.sin(a)))@Matrix.Rotation(-(a-math.pi/2),4,'Y')@Matrix.Scale(.75,4,(0,1,0))
    flat_ring(DX,DZ,DR-.03,18,.10,.22,-1.72,q,lambda k:woodp('#7c5838','#4c3422',0,s=k,wear=.3),tris=24)
    # the small window: frame, cross, light behind, sill with a pot
    flat_ring(WX_,WZ_,WR_+.035,11,.13,.15,-1.76,q,lambda k:woodp('#8a6440','#583c28',0,s=k))
    PLK(q,(WX_,-1.73,WZ_-WR_),(WX_-.02,-1.73,WZ_+WR_),.055,.055,woodp('#8a6440','#583c28',2),30);PLK(q,(WX_-WR_,-1.73,WZ_),(WX_+WR_,-1.73,WZ_+.02),.055,.055,woodp('#8a6440','#583c28',0),30)
    P_(mesh('gl',[(WX_+(WR_+.02)*math.cos(k/12*tau),-1.655,WZ_+(WR_+.02)*math.sin(k/12*tau))for k in range(12)],[tuple(range(12))],M0),lambda P,N:mixc(one3(len(P))*hexc('#ffd48a'),ss(.10,.42,np.hypot(P[:,0]-WX_,P[:,2]-WZ_+.05)),hexc('#e09a48'))*(1+.2*(vn(P,7)-.5))[:,None],14,1.,(0,0,0),'glow')
    PLK(q,(WX_-.50,-1.90,WZ_-WR_-.10),(WX_+.52,-1.90,WZ_-WR_-.09),.26,.06,woodp('#8a6440','#583c28',0,s=5),50,(0,0,1));P_(lathe5([(0,0),(.07,0),(.095,.13),(.105,.13),(.105,.155),(.085,.155),(0,.14)],WX_+.27,-1.90,WZ_-WR_-.07,K=10,q=q),clayp('#a8583a'),70)
    for k in range(6):a=k*1.1;p=Vector((WX_+.27+.04*math.cos(a),-1.90+.04*math.sin(a),WZ_-WR_+.08));e=p+Vector((.10*math.cos(a),.09*math.sin(a),.15+.03*(k%3)));P_(tube([p,p.lerp(e,.6)+Vector((0,0,.02)),e],[.010,.009,.007],M0,0),flat('#5f7a38'),12,.6);P_(ball(tuple(e),(.034,.034,.026),M0,seg=6),cloth(['#d8743a','#e0b040','#c84a4a'][k%3]),20,.8)
    # eaves: rough boards and turf that hangs over
    for i,(x0,x1)in enumerate(((-2.66,-2.12),(-2.16,-1.30),(-1.36,-.36),(-.42,.62),(.55,1.50),(1.44,2.22),(2.16,2.66))):
        z=lambda x:2.46*math.sqrt(max(0,1-(x/2.72)**2));PLK(q,(x0,-1.80,max(.1,z(x0))+.05),(x1,-1.80,max(.1,z(x1))+.05),.20,.32,woodp('#7c5838','#4c3422',0,s=i,wear=.3),40,n=1)
    E_=mesh('ev',[(x,y,2.46*math.sqrt(max(0,1-(x/2.72)**2))+.16+.10*(y+1.75))for y in(-1.92,-1.45)for x in np.linspace(-2.62,2.62,15)],[(i,i+1,i+16,i+15)for i in range(14)],M0);P_(E_,turf,28,.5,(0,0,60));tufts(E_,130,.27,.22,LK[0],lambda a:np.array([a[0]*.12,-.95,-.55]),seed=9,spread=.5,occ=(.6,1.),amp=.02,kk=3,grav=.5,wild=.25);tufts(E_,50,.22,.17,LK[1],lambda a:np.array([a[0]*.12,-.9,-.7]),seed=11,spread=.4,occ=(.55,.95),amp=.02,kk=3,grav=.6,wild=.3)
    # chimney of crooked stones with a pot and a hat of slate
    for r in range(4):
        for k in range(4):a=k*tau/4+.78+r*.55;stoneat(q,(1.35+.22*math.cos(a),.5+.22*math.sin(a),2.25+r*.235),.36,a+1.57,.8,r+k,.3,38)
    P_(lathe5([(.17,3.18),(.155,3.45),(.185,3.47),(.18,3.51),(.12,3.51),(.12,3.3)],1.35,.5,0,K=10,q=q),clayp('#a8583a','#8a4530'),70)
    # steps, stones and moss at the foot of the wall
    for k,(x,y,s)in enumerate(((-.40,-2.18,.95),(-.18,-2.78,.72),(-.55,-3.28,.62))):o=vox('st_',rock_(q,s*1.1,s*.74,.11,None,0,7,(0,0,1),.05,.12),(-.7*s,-.5*s,-.05),(.7*s,.5*s,.2),.05,M0);tilt(o,0,0,q.normal(0,.2),(x,y,0));P_(o,stonep('#a59d90','#7a7268',k,.35),60,.8)
    for x,s,c in((-2.45,.42,1),(-2.02,.30,0),(-1.70,.26,3),(.92,.28,2),(2.46,.44,0),(2.12,.28,1),(-2.75,.34,2),(2.80,.32,3)):stoneat(q,(x,-1.86+q.normal(0,.04),-.03),s,q.uniform(-.4,.4),1.,c,.9,44)
    g=mesh('gm',[(x,-1.80-.10*(i%2),.01)for i,x in enumerate(np.linspace(-2.9,2.9,24))]+[(x,-2.05,.0)for x in np.linspace(-2.9,2.9,24)],[(24+i,25+i,i+1,i)for i in range(23)],M0);tufts(g,54,.20,.17,LK[1],lambda a:np.array([0,-.4,.6]),seed=13,mask=lambda p:(abs(p[:,0]-DX)>.95),spread=.5,occ=(.5,1.),amp=.015,kk=2,grav=.2,wild=.4);tufts(g,40,.32,.18,LK[2],lambda a:np.array([0,-.15,1.]),seed=15,mask=lambda p:(abs(p[:,0]-DX)>1.0),spread=.2,occ=(.5,1.),amp=.0,kk=2,grav=.05,wild=.15);bpy.data.objects.remove(g)
    # a bench under the window; broom, rake, barrel, wood, lantern
    for y in(-2.02,-2.17):PLK(q,(1.02,y,.36),(2.18,y+.01,.355),.14,.05,woodp('#9a6f48',s=y,wear=.8),44,(0,0,1),3)
    for x in(1.18,2.02):stoneat(q,(x,-2.09,-.02),.30,.2*x,1.25,int(x*3),.6,44)
    def lean(b,t,r,pt,tris=30):P_(tube([b,Vector(b).lerp(Vector(t),.5)+Vector((.01,0,0)),t],[r,r,r*.9],M0,1),pt,tris,.8)
    lean((-2.02,-2.10,.0),(-1.86,-1.86,1.42),.021,woodp('#a67a4e','#6e4a30',2));P_(vox('br',lambda x,y,z:np.maximum(np.hypot((x+2.03+.1*(z-.1)*0)/(.07+.22*np.clip(.40-z,0,1)),(y+2.10-.16*z)/(.05+.10*np.clip(.40-z,0,1)))-1,np.maximum(z-.42,-z))*.06,(-2.3,-2.3,-.03),(-1.78,-1.9,.46),.03,M0),lambda P,N:one3(len(P))*hexc('#c8a058')*(1+1.1*(vn(P,(60,60,6))-.5))[:,None]*(1-.6*np.exp(-((P[:,2]-.34)/.015)**2))[:,None],90,.9)
    lean((-2.34,-2.06,.0),(-2.20,-1.84,1.52),.020,woodp('#8a6440','#583c28',2,s=4));PLK(q,(-2.42,-1.88,1.50),(-1.98,-1.86,1.55),.05,.05,woodp('#8a6440','#583c28',0,s=6),30);[lean((x,-1.88,1.52+.03*(x+2.2)),(x+.0,-1.98,1.42),.010,woodp('#8a6440','#583c28',2),12)for x in np.linspace(-2.38,-2.02,6)]
    P_(lathe5([(0,.0),(.20,.0),(.25,.20),(.255,.34),(.215,.56),(.185,.565),(.18,.50),(0,.50)],2.58,-2.10,0,K=16,q=q),lambda P,N:(lambda a,c:mixc(mixc(c,(np.modf(a*14+50)[0]<.09)*.85,hexc('#33241a')),((abs(P[:,2]-.13)<.022)|(abs(P[:,2]-.43)<.022))*1.,hexc('#5a5450')*1.))(np.arctan2(P[:,0]-2.58,P[:,1]+2.10)/tau,woodp('#94693f','#614228',2)(P,N)),210,.9);P_(lathe5([(0,.485),(.19,.48)],2.58,-2.10,0,K=10,q=q),flat('#4a6a78'),16,.6,(200,0,0))
    for r in range(3):
        for k in range(4-r):x=-1.92-.17*k-.085*r-.55;y=-2.0;z=.085+.145*r;o=tube([(x,y-.20,z),(x+.01,y+.18,z+.005)],[.083,.080],M0,2);P_(o,(lambda x,z,s:lambda P,N:(lambda r_,c:mixc(c,(abs(N[:,1])>.7)*1.,mixc(one3(len(P))*hexc('#d0a468'),.5+.5*np.sin(r_*190),hexc('#a87a44'))))(np.hypot(P[:,0]-x,P[:,2]-z),woodp('#6e5540','#43342a',1,s=s)(P,N)))(x,z,r*5+k),44,.8)
    P_(tube([(.86,-1.74,2.02),(.92,-2.02,2.06),(.93,-2.04,1.96)],[.016,.014,.012],M0,1),flat('#3f3a38'),24,.6);P_(lathe5([(0,1.72),(.085,1.72),(.085,1.74)],.93,-2.04,0,K=8,q=q),flat('#4a4440'),20,.6);P_(lathe5([(.090,1.89),(.05,1.94),(0,1.965)],.93,-2.04,0,K=8,q=q),flat('#4a4440'),26,.6);[P_(tube([(.93+.075*math.cos(a),-2.04+.075*math.sin(a),1.73),(.93+.075*math.cos(a),-2.04+.075*math.sin(a),1.90)],[.008,.008],M0,0),flat('#4a4440'),8,.5)for a in(.78,2.35,3.92,5.5)];P_(lathe5([(.055,1.735),(.060,1.82),(.045,1.885)],.93,-2.04,0,K=8,q=q),flat('#ffd080'),20,.6,(0,0,0),'glow')
    P_(vox('mt',lambda x,y,z:box_(x,y,z,(-.38,-1.98,.115),(.36,.10,.006))-.012,(-.9,-2.2,.05),(.1,-1.8,.17),.03,M0),cloth('#a8874e',3,lambda P,N,c:c*(1-.5*(np.modf(P[:,0]*18+50)[0]<.3))[:,None]),40,.6)
@prop('door',256,256)# hinge at x 0, reaches to x 2.06, z as in the wall. closed: put it at x -1.38, y -1.66
def _h2(q):
    r=DR-.05;c_=DR-.03;n=6;gp='#4f7c58'
    for i in range(n):
        x0=-r+2*r*i/n;x1=x0+2*r/n;K=5;v=[];yy=-.045-.010*(i%2)
        for y in(yy,.045):
            for s in(1,-1):
                for k in range(K):x=x0+(x1-x0)*(k if s>0 else K-1-k)/(K-1);v.append((x+c_,y,DZ+s*math.sqrt(max(0,r*r-x*x))))
        m=2*K;o=mesh('dr',v,[tuple(range(m))[::-1],tuple(range(m,2*m))]+[(k,(k+1)%m,m+(k+1)%m,m+k)for k in range(m)],M0)
        def pd(P,N,x0=x0+c_,x1=x1+c_,i=i):w=woodp('#8f6a46','#5c4230',2,s=i)(P,N);g=hexc(gp)*(1+.45*(vn(P,(34,34,2.4),i)-.5)+.25*(vn(P,5,i+3)-.5))[:,None];c=mixc(g,ss(.62,.70,vn(P,(12,12,5),i+6)+.18*np.exp(-((P[:,2]-.1)/.35)**2)),w);e=np.minimum(P[:,0]-x0,x1-P[:,0]);return mixc(c,ss(.018,.004,e)*.8,hexc('#25352a'))
        P_(o,pd,40,1.1,(60,0,20))
        for z in(DZ-.56,DZ+.56):P_(ball(((x0+x1)/2+c_,yy-.050,z+.02*(i%2)),(.018,.012,.018),M0,seg=6),flat('#3a3532'),10,.6,(110,30,0))
    iron=lambda P,N:one3(len(P))*hexc('#4a4542')*(1+.7*(vn(P,26)-.5)+.3*(vn(P,60)-.5))[:,None]
    for z in(DZ-.56,DZ+.56):
        P_(tube([(-.01,-.075,z),(.55,-.078,z+.01),(1.15,-.076,z-.005),(1.42,-.074,z)],[.046,.040,.032,.020],M0,1),iron,50,1.,(110,40,0));KIT[-1]['o'].matrix_world=Matrix.Translation((0,-.045,0))@Matrix.Scale(.45,4,(0,1,0))
        for s in(-1,1):P_(tube([(1.36,-.075,z),(1.50,-.078,z+s*.05),(1.54,-.076,z+s*.12),(1.47,-.074,z+s*.14)],[.020,.020,.016,.010],M0,1),iron,26,.8,(110,40,0))
        P_(tube([(-.03,-.05,z-.10),(-.03,-.05,z+.10)],[.032,.032],M0,1),iron,24,.8,(110,40,0))
    P_(ball((1.80,-.075,DZ),(.075,.020,.075),M0,seg=12),lambda P,N:one3(len(P))*hexc('#b08a3c')*(1+.5*(vn(P,30)-.5))[:,None],44,1.,(180,60,0));P_(ball((1.80,-.135,DZ),(.050,.045,.050),M0,seg=12),lambda P,N:one3(len(P))*hexc('#d0a848')*(1+.4*(vn(P,30)-.5))[:,None],70,1.,(220,60,0));P_(tube([(1.80,-.05,DZ),(1.80,-.12,DZ)],[.022,.022],M0,1),iron,16,.6)
    # a wreath of straw with red berries, a small round light
    P_(tube([(c_+.20*math.cos(t),-.090+.008*math.sin(t*5),DZ+.36+.20*math.sin(t))for t in np.linspace(0,tau,17)],.046,M0,2),lambda P,N:one3(len(P))*hexc('#a89a4e')*(1+1.3*(vn(P,(30,30,30))-.5))[:,None],150,.9);[P_(ball((c_+.20*math.cos(a),-.135,DZ+.36+.20*math.sin(a)),(.026,.026,.026),M0,seg=6),flat('#b8362a'),18,.7,(150,0,90))for a in(-1.9,-1.55,-1.25,.6,2.6)]
WARM=('#ecd3a4','#d8b680')
@prop('room',768,704,('wa@b08a5a','gC'),64,low=.60,ao=.9)# the inside, open to the front. floor from y -1.9 to 1.5, x -3.1 to 3.1, 2.75 high
def _h3(q):
    RX,RY,RZ=3.1,1.55,2.70;yb=RY;W2=wob(q,7,2.2)
    sh=lambda x,y,z,k:(np.sqrt((x/(RX+k))**2+((y+.45)/(RY+.45+k))**2*.0+(z/(RZ+k))**2)-1)*2.4
    wall=lambda x,y,z:np.maximum(np.minimum(np.maximum(-sh(x,y,z,0)-.022*W2(x,y,z),sh(x,y,z,.16)),np.maximum(np.maximum(sh(x,y,z,.10),yb-y+.022*W2(x*1.3,y,z*1.3)),y-yb-.16)),np.maximum(np.maximum(-1.95-y,y-yb-.16),-.10-z))
    al=lambda x,z:np.maximum(abs(x+1.55)-.92-0*z,np.maximum(.42-z,np.hypot(np.maximum(abs(x+1.55)-.45,0),np.maximum(z-1.05,0))-.47))# the sleeping place in the wall
    wn=(.92,1.62,.40);wa=vox('wl',lambda x,y,z:np.maximum(wall(x,y,z),-np.minimum(np.maximum(al(x,z),yb-.3-y),np.maximum(np.hypot(x-wn[0],z-wn[1])-wn[2],yb-.3-y))),(-3.35,-1.95,-.1),(3.35,1.75,2.95),.082,M0);P_(wa,plasterp(.7,*WARM,3.),1700,.62,(0,0,30))
    # floor of old boards with a gap here and there
    for i in range(13):y=-1.80+i*.262;PLK(q,(-3.08,y,-.03+q.normal(0,.004)),(3.08,y+q.normal(0,.01),-.03),.255,.06,woodp('#b07c4c','#7a5232',0,s=i,wear=.8),40,(0,0,1),4,.03,dens=.55)
    # alcove: niche, mattress, pillow, patchwork quilt, curtain on a rod
    P_(vox('nc',lambda x,y,z:np.maximum(np.maximum(al(x,z)-.10,-np.maximum(al(x,z),y-yb-.80)),np.maximum(yb+.02-y,y-yb-.88)),(-2.7,yb-.1,.25),(-.4,yb+1.,1.75),.075,M0),plasterp(0.,'#d8b680','#b8925e',5.),420,.5)
    P_(vox('mt',lambda x,y,z:box_(x,y,z,(-1.55,yb+.36,.50),(.80,.30,.06))-.05,(-2.6,yb-.1,.35),(-.5,yb+.85,.70),.06,M0),cloth('#efe2c6',1),90,.6);P_(vox('pi',lambda x,y,z:ell5((-2.14,yb+.32,.70),(.24,.27,.12))(x,y,z),(-2.45,yb,.5),(-1.8,yb+.7,.9),.045,M0),cloth('#f4ead4',2,lambda P,N,c:c*(1-.25*(np.modf(P[:,1]*12+50)[0]<.3))[:,None]),110,.8)
    QC=[hexc(h)for h in('#c2583e','#e0a84a','#5f8a86','#ead9b4','#8a5a78','#7f9a50')]
    def quilt(P,N):u=np.floor(P[:,0]/.155+50).astype(int);v=np.floor((P[:,1]*(.7)+P[:,2]*-1.)/.155+50).astype(int);c=np.array(QC)[(u*2+v*3+(u*v)%2)%6]*felt(P,1.,4)[:,None];a=np.modf(P[:,0]/.155+50)[0];b=np.modf((P[:,1]*.7-P[:,2])/.155+50)[0];e=np.minimum(np.minimum(a,1-a),np.minimum(b,1-b));return mixc(c,ss(.10,.02,e)*.5,c*.45)
    P_(vox('ql',lambda x,y,z:np.maximum(box_(x,y,z,(-1.27,yb+.30,.52),(.58,.42,.10))-.07+.022*W2(x*3,y*3,z),.26-z+.03*np.sin(x*9)),(-2.0,yb-.3,.2),(-.5,yb+.9,.80),.05,M0),quilt,330,1.1,CL)
    P_(tube([(-2.56,yb-.13,1.66),(-.54,yb-.13,1.68)],[.022,.022],M0,1),woodp('#7c5838','#4c3422',0),20,.6)
    for s,x0 in((1,-2.52),(-1,-.58)):
        v=[(x0+s*(.02+.30*j/8*(1-.30*math.sin(math.pi*t))),yb-.13-.035*math.sin(j*1.9),1.67-1.22*t)for t in np.linspace(0,1,6)for j in range(9)];o=mesh('cu',v,[(i*9+j,i*9+j+1,(i+1)*9+j+1,(i+1)*9+j)for i in range(5)for j in range(8)],M0);q_=o.modifiers.new('s','SOLIDIFY');q_.thickness=.018;P_(o,cloth('#7a8f5a',6,lambda P,N,c:mixc(c*(.85+.15*np.sin(P[:,0]*60))[:,None],(abs(P[:,2]-.55)<.02)*.9,hexc('#e6d6a8'))),180,.8)
    # round window with sky
    PLK(q,(wn[0]-.50,yb-.06,wn[1]-.47),(wn[0]+.52,yb-.06,wn[1]-.47),.20,.05,woodp('#9a6f48',s=3),40,(0,0,1));flat_ring(wn[0],wn[1],wn[2]+.03,11,.12,.14,yb-.02,q,lambda k:woodp('#9a6f48','#64452e',0,s=k),tris=30);PLK(q,(wn[0],yb+.03,wn[1]-.4),(wn[0],yb+.03,wn[1]+.4),.05,.05,woodp('#9a6f48','#64452e',2),24);PLK(q,(wn[0]-.4,yb+.03,wn[1]),(wn[0]+.4,yb+.03,wn[1]),.05,.05,woodp('#9a6f48','#64452e',0),24)
    P_(mesh('gl',[(wn[0]+.42*math.cos(k/12*tau),yb+.10,wn[1]+.42*math.sin(k/12*tau))for k in range(12)],[tuple(range(12))],M0),lambda P,N:mixc(one3(len(P))*hexc('#ffe3ae'),ss(1.3,1.9,P[:,2]),hexc('#cfe0dc')),12,.8,(0,0,0),'glow')
    # beams, herbs hanging from them, a row of pegs with things on
    for y in(-1.35,-.15,1.05):
        A=np.linspace(.10,math.pi-.10,8);Q=[(RX*.985*math.cos(a),y+q.normal(0,.01),RZ*.985*math.sin(a))for a in A]
        for a,b in zip(Q,Q[1:]):PLK(q,a,b,.17,.15,woodp('#86603e','#543a26',0,s=y),30,(0,1,0),1,.01,dens=.6)
    for x,z,c,m in((-.35,2.50,'#8a9a5a','gC'),(.05,2.52,'#b08a5a','wa@b08a5a'),(.36,2.50,'#8a9a5a','gC'),(1.75,2.12,'#b08a5a','wa@b08a5a')):
        P_(tube([(x,-.24,z),(x,-.26,z-.20)],[.008,.022],M0,1),flat('#8a7a4a'),16,.4)
        for a in(0,1.05,2.1):CARDS.append(dict(P=np.array([(x,-.26,z-.18),(x,-.26,z-.34),(x+.01,-.26,z-.52)]),side=np.array([math.cos(a),math.sin(a),0]),w=.20,var=int(q.integers(8)),n=np.array([0,-1,.1]),occ=(.7,1),mat=m,taper=(.45,1.),part='a',grp='T',rule=lambda c,V:(0,0,0)))
    PLK(q,(-.42,yb-.05,1.42),(.34,yb-.05,1.45),.09,.04,woodp(s=9),30)
    for k,x in enumerate((-.32,-.02,.25)):P_(tube([(x,yb-.06,1.43),(x,yb-.15,1.455)],[.014,.016],M0,0),woodp(),10,.4)
    P_(vox('co',lambda x,y,z:ell5((-.32,yb-.12,1.08),(.15,.065,.34))(x,y,z)-.014*np.sin(x*50+z*3),(-.55,yb-.25,.6),(-.1,yb,1.5),.045,M0),cloth('#8a5a3a',4),120,.8);P_(lathe5([(.17,0),(.16,.012),(.085,.02),(.08,.09),(0,.105)],0,0,0,K=12,q=q),cloth('#5f7a88',2),80,.8);KIT[-1]['o'].matrix_world=Matrix.Translation((-.02,yb-.12,1.40))@Matrix.Rotation(1.35,4,'X');P_(tube([(.25,yb-.14,1.45),(.23,yb-.12,1.20),(.27,yb-.11,.92)],[.02,.034,.040],M0,2),cloth('#b8463a',1,lambda P,N,c:mixc(c,(np.modf(P[:,2]*9+50)[0]<.4)*.9,hexc('#ead9b4'))),50,.8)
    # hearth of crooked stones on the right, fire, pot, mantel with things
    hx=2.25;C0=[(-.44,0,.42,0),(-.42,.30,.38,1),(-.44,.58,.36,2),(.44,0,.42,3),(.42,.30,.38,0),(.44,.58,.36,1),(-.20,.84,.40,2),(.20,.85,.40,3),(0,.02,.0,0)]
    for x,z,s,c in C0[:-1]:stoneat(q,(hx+x,yb-.35,z),s*1.12,q.uniform(-.15,.15),.88,c,.0,56)
    P_(mesh('bk',[(hx-.34,yb-.08,0),(hx+.34,yb-.08,0),(hx+.34,yb-.08,.95),(hx-.34,yb-.08,.95)],[(0,1,2,3)],M0),lambda P,N:mixc(one3(len(P))*hexc('#2c211d'),np.exp(-((P[:,0]-hx)/.25)**2-((P[:,2]-.15)/.28)**2),hexc('#8a4524')),4,.5);P_(vox('hs',lambda x,y,z:box_(x,y,z,(hx,yb-.62,.02),(.62,.22,.04))-.02+.01*W2(x*3,y*3,z),(1.4,.5,-.05),(3.1,yb-.2,.14),.05,M0),stonep('#9a8a78','#6e5f52',4),60,.6)
    for r in range(5):stoneat(q,(hx-.13*r+.02*math.sin(r*2),yb-.24,1.16+r*.24),.60-.045*r,0,.62,r,.0,44)
    PLK(q,(hx-.80,yb-.42,1.17),(hx+.47,yb-.42,1.19),.34,.09,woodp('#8a5f3c','#553a26',0,s=2,wear=.7),60,(0,0,1))
    P_(tube([(hx-.22,yb-.36,.12),(hx+.20,yb-.30,.17)],[.06,.05],M0,2),flat('#3a2820'),30,.5);P_(tube([(hx+.18,yb-.38,.12),(hx-.16,yb-.28,.20)],[.055,.05],M0,2),flat('#4a3226'),30,.5);flames([(hx-.10,yb-.34,.14,.32,.085),(hx+.09,yb-.32,.14,.38,.09),(hx,yb-.38,.12,.24,.08)])
    P_(tube([(hx,yb-.30,.98),(hx,yb-.34,.80)],[.010]*2,M0,0),flat('#3f3a38'),8,.3);P_(vox('kp',lambda x,y,z:np.maximum(ell5((hx,yb-.36,.66),(.15,.13,.125))(x,y,z),z-.74),(hx-.2,yb-.55,.5),(hx+.2,yb-.18,.80),.03,M0),lambda P,N:one3(len(P))*hexc('#4a4644')*(1+.6*(vn(P,20)-.5))[:,None],110,.8,(110,30,0))
    BO=((.0,.0),(.5,.0),(.95,.45),(1.,.6),(.88,.58),(.45,.15),(.0,.12));JU=((.0,.0),(.55,.0),(.78,.5),(.55,1.1),(.62,1.35),(.50,1.33),(.0,1.0));VA=((0,0),(.7,0),(.75,1.1),(.5,1.35),(.52,1.5),(.0,1.5))
    def pot(x,y,z,s,Pq,a,gz=None,gy='#5f7f78'):P_(lathe5(Pq,x,y,z,s,K=10,q=q),clayp(a,None,x*3,rings=140,glaze=gz,gy=gy),56,.9,(90,0,40))
    for x,s,Pq,a,g in((-.62,.12,JU,'#a8583a',1.33),(-.34,.10,BO,'#c8a05a',None),(.22,.10,VA,'#7a8a86',1.30),(.40,.11,JU,'#b98a4a',1.34)):pot(hx+x,yb-.44,1.23,s,Pq,a,g)
    P_(lathe5([(.022,0),(.020,.10),(.0,.105)],hx+.06,yb-.46,1.235,K=7,q=q),flat('#f0e4c6'),20,.5);P_(ball((hx+.06,yb-.46,1.365),(.012,.012,.030),M0,seg=6),flat('#ffd070'),16,.5,(0,0,0),'glow')
    # shelf wall between window and hearth, jars in rows
    for z in(.62,1.02):PLK(q,(.42,yb-.14,z),(1.42,yb-.14,z+.01),.26,.045,woodp('#9a6f48',s=z*7,wear=.7),40,(0,0,1))
    for x in(.42,1.42):PLK(q,(x,yb-.14,0),(x+.01,yb-.14,1.05),.26,.045,woodp('#8f6642','#5c3d28',2,s=x),36,(1,0,0))
    for k,(x,z,s,Pq,a,g)in enumerate(((.55,.645,.085,VA,'#8a7a5c',.72),(.75,.645,.10,VA,'#a8623e',.72),(.95,.645,.08,JU,'#c8a05a',.74),(1.13,.645,.09,BO,'#6f8f9a',None),(1.13,.70,.085,BO,'#d8c49a',None),(1.29,.645,.075,VA,'#7a8a86',.72),(.56,1.045,.09,BO,'#b05a3a',None),(.74,1.045,.08,JU,'#6f8f9a',1.12),(1.25,1.045,.085,VA,'#b98a4a',1.12))):pot(x,yb-.15,z,s,Pq,a,g,['#5f7f78','#e8dcc0','#8a4a34'][k%3])
    P_(lathe5([(0,0),(.16,0),(.21,.16),(.20,.17),(.15,.05),(0,.05)],.68,yb-.20,.0,K=14,q=q),weave(),90,.8);[P_(ball((.68+.09*math.cos(a),yb-.20+.08*math.sin(a),.16),(.06,.058,.05),M0,seg=8),cloth(c),30,.6)for a,c in((0,'#b8743a'),(1.6,'#a8623e'),(3.2,'#c8963a'),(4.7,'#8a5a3a'))]
    P_(vox('sk',lambda x,y,z:np.maximum(ell5((1.16,yb-.20,.17),(.15,.14,.22))(x,y,z)-.01*np.sin(x*40),-z),(.95,yb-.4,-.02),(1.36,yb,.45),.04,M0),cloth('#c0a878',2),70,.7)
    # rug of plaited rags, a chest, a cradle, wood by the hearth, slippers
    def rug(P,N):r=np.hypot(P[:,0]/1.45,(P[:,1]+.62)/.72);a=np.arctan2(P[:,1]+.62,P[:,0]);k=np.floor(r*11).astype(int);c=np.array(QC)[(k*5+2)%6];s=.62+.45*np.sin(np.modf(r*11)[0]*np.pi)*(.7+.3*np.sin(a*70+k*2.));return c*s[:,None]*felt(P,.8,3)[:,None]
    rv=[(0,-.62,.035)]+[(1.45*r*math.cos(a)*(1+.02*math.sin(a*5)),-.62+.72*r*math.sin(a),z)for r,z in((.5,.036),(.95,.034),(1.,.0))for a in np.linspace(0,tau,29)[:-1]];P_(mesh('rg',rv,[(0,1+k,1+(k+1)%28)for k in range(28)]+[(1+m*28+k,1+(m+1)*28+k,1+(m+1)*28+(k+1)%28,1+m*28+(k+1)%28)for m in range(2)for k in range(28)],M0),rug,160,1.0)
    PLK(q,(-2.86,-.35,.20),(-2.86,.55,.20),.38,.42,woodp('#8a5a3c','#54362a',1,s=3),44,(1,0,0),2,dens=.7);P_(vox('ld',lambda x,y,z:np.maximum(np.hypot((x+2.80)*1.,(z-.36)*1.3)-.27,np.maximum(np.maximum(abs(y-.10)-.48,.40-z),0*x-9)),(-3.15,-.45,.35),(-2.5,.65,.66),.05,M0),woodp('#8a5a3c','#54362a',1,s=6),90,.8)
    for y in(-.18,.38):P_(tube([(-2.52,y,.42),(-2.60,y,.57),(-2.80,y,.585)],[.020]*3,M0,1),flat('#4a4542'),20,.4,(100,40,0))
    for r in range(2):
        for k in range(4-r):z=.075+.13*r;y=yb-.35-.15*k-.07*r;x=2.86-.1*r;P_(tube([(x-.22,y,z),(x+.12,y,z)],[.072]*2,M0,2),woodp('#6e5540','#43342a',0,s=k+r*4),30,.6)
    for s in(-1,1):P_(ball((-1.55+.10*s,yb-.42,.05),(.065,.13,.055),M0,(0,0,.15*s),seg=8,shape=lambda x,y,z:(x,y,max(z,-.8))),cloth('#a8623e'),36,.7)
CL=(0,0,45)
