import sys,os;ARG=sys.argv[1:]
exec(open(__file__.rsplit('/',1)[0]+'/plants.py').read().split('PL=(-.9')[0].replace("ARG=sys.argv[1:]","").replace('/plants.py','/big.py'))
_home=cut("wood=mat('wood'","for y in np.linspace(-1.6");_brush=cut("def brush","for a in[(2.2");_gh=cut("def ns(x,y)","X=np.linspace(-13");_fr=cut("frost=hairmat('frost'","for a in[(2.2")
def home():
    run(_gh+"HX=-.57;FYY=0\n")
    X=np.linspace(-4.3,3.1,230);Y=np.concatenate([np.linspace(2.0,3.1,100),np.linspace(3.13,6.6,50)])
    gh0=g['gh']
    def z(x,y):
        q=gh0(x,y)-g['ns'](x,y);e=max(0,abs(x-HX)-2.6)/1.1;return q-1.1*e*e-.02
    n=len(X);run("snow.name='s'");o=mesh('snow',[(x,y,z(x,y))for y in Y for x in X],[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i)for j in range(len(Y)-1)for i in range(n-1)if z(X[i],Y[j])>-.12 and z(X[i+1],Y[j+1])>-.12 and not(Y[j]<FY-.1 and abs(X[i]-HX)<1.95)],snow)
    fuzz(o,26000,.03,hairmat('cotton','#ffffff','#dce8f8'),curl=.5,r=.0025,rough=.9)
    run(_home)
    for _s in(-1,1):clay([((HX+_s*(2.12+.05*math.sin(q*3)),FY-.02+.05*math.cos(q*2),q),(.26-.06*q,.26,.24))for q in np.linspace(-.05,1.2,6)],snow,.025,12)
    # drifts at the foot of the wall, left open before the door
    clay([((x,FY-.12-.1*math.sin(x*4),-.05),(.34,.2,.13+.05*math.sin(x*3)))for x in list(np.linspace(-4.0,-2.55,5))+list(np.linspace(-.45,2.7,9))],snow,.025,12)
    run(cut("a_=rng.uniform(.25","clay([((x,FY+.2"))if 0 else None
    # the chimney is a low square pot of brick, well to the side
    br=mat('br','#a86a4e',.95,'#8a5440',6,.8,30,.1)
    for r in range(3):
        for i in range(3):box((.55+i*.17-(r%2)*.05,FY+.75,2.42+r*.12),(.155,.42,.105),br,(0,rng.uniform(-.03,.03),0),.02)
    box((.72,FY+.75,2.80),(.62,.5,.07),stone,bev=.02);clay([((.6,FY+.72,2.86),(.2,.24,.06)),((.86,FY+.74,2.86),(.18,.22,.05))],snow,.02,8)
def brushtree(i):
    run(_fr+_brush.replace('strands(P,m,.0085,.006)','strands(P,m,.0062,.0045)').replace('.013,.012)','.0088,.0075)').replace('n*2//3','n//2'));g['gh']=lambda x,y:0.
    h,w,m,n,l=((3.3,1.12,'g1',24000,.05),(3.7,1.06,'g3',24000,-.06))[i];brush(0,0,h,w,g[m],n,l);skirt(1.0,.6,.2,9,i)
def bare():
    run(_fr);bark=mat('bark','#6b4a35',.85,'#463024',8,.9,40,.1);q=np.random.default_rng(11);U_=[]
    def br(p,d,L,r,dep):
        P=[Vector(p)];d=Vector(d).normalized()
        for i in range(4):d=(d+Vector((q.normal(0,.2),q.normal(0,.12),.06))).normalized();P.append(P[-1]+d*L/4)
        tube(P,[r,r*.9,r*.8,r*.7,r*.55],bark,3)
        if d.z<.93 and dep:U_.append([p_+Vector((0,0,r*.75))for p_ in P])
        if dep<4:
            for j,s in enumerate((-1,1,-1)[:3 if dep<2 else 2]):
                b=P[(4,4,2)[j]];v=(d+Vector((s*q.uniform(.55,1.0),q.normal(0,.4),q.uniform(-.1,.25)))).normalized();br(b,v,L*q.uniform(.62,.8),r*.56,dep+1)
    br((0,0,-.05),(.12,0,1),1.05,.17,0)
    for i in range(7):a=i/7*6.283;tube([(0,0,.28),(.2*math.cos(a),.14*math.sin(a),.07),(.42*math.cos(a),.3*math.sin(a),-.05)],[.1,.075,.03],bark,3)
    for P in U_:tube(P,[.012,.026,.03,.026,.012],snow,3)
    skirt(.7,.28,.1,8,4)
def rockb(i):
    q=np.random.default_rng(i+20);st=mat('stone','#8f8b8a',.95,'#6c6a70',7,.8,30,.1);P=[((0,0,.18),(.6,.32,.42)),((.32-.7*i,-.08,.1),(.34,.26,.27)),((-.3+.5*i,.02,.3),(.33,.26,.3))]
    o=clay(P,st,.03,3);d=o.modifiers.new('d','DISPLACE');tx=bpy.data.textures.new('x','VORONOI');tx.noise_scale=.42;d.texture=tx;d.strength=.26;d.mid_level=.4
    clay([((0,.05,.55),(.42,.24,.12)),((-.3+.5*i,.03,.6),(.25,.2,.08)),((.34-.7*i,-.05,.36),(.2,.16,.07))],snow,.02,8);k0={o.name for o in C};skirt(.85,.3,.12,9,i+3);turn(since(k0),Matrix.Translation((0,-.30,-.05)))
def wall(i):# plaster in layers, each a slab of its own, snow on every ledge. one unit is one tile here
    q=np.random.default_rng(i+40);cs=[('#94795f','#745a47'),('#b8a488','#98836a'),('#7d6f6b','#625654'),('#c2b197','#a28f75'),('#9a7258','#7b5743'),('#b5a68e','#93836c')];sh=q.uniform(0,6,4);hl=hr=5.0;z=-.3;hw=5.0
    for r in range(6):
        h=(.95,.75,.85,.6,.8,.55)[(r+i*2)%6];m=mat('l%d'%r,cs[(r+i)%6][0],.95,cs[(r+i)%6][1],2.2,1,9,.1);n=170;nz=12;l=-hl;R=hr;p=q.uniform(0,6,4);v=[];dep=.13*(6-r)
        def fr(x,r=r,p=p,dep=dep):e=min(1,max(0,min(x-l,R-x))/.9);return -dep*.62-.42*abs(math.sin(x*.95+sh[0]+r*.12))**1.5-.26*abs(math.sin(x*2.1+sh[1]-r*.2))-.10*math.sin(x*1.1+p[0])-.11*math.sin(x*2.7+p[1])-.07*math.sin(x*6.1+p[2]),math.sqrt(1-(1-e)**2)
        def tp(x,p=p,r=r):return (.05*r)*math.sin(x*.62+sh[2])+.07*math.sin(x*1.7+p[3])+.04*math.sin(x*4.3+p[1])
        for j in range(nz+1):
            t=j/nz;b=.13*(abs(2*t-1)**3)
            for k in range(n+1):x=l+(R-l)*k/n;y,e=fr(x);v.append((x,(y+b)*e+.5*(1-e)+.035*math.sin(x*9+t*5+p[2])*math.sin(t*9+x*3),z-.4*(1-t)+h*t+tp(x)*t))
        w=n+1
        for k in range(n+1):x=l+(R-l)*k/n;v.append((x,.6,z+h+tp(x)-.04))
        mesh('ly',v,[(j*w+k,j*w+k+1,(j+1)*w+k+1,(j+1)*w+k)for j in range(nz+1)for k in range(n)],m)
        P=[];x=l+.2
        while x<R-.2:
            s=q.uniform(.16,.42)
            if r==5 or q.random()<.5:y,e=fr(x);P.append(((x,(y+.1)*e+.5*(1-e)+(.14 if r==5 else .08),z+h+tp(x)+.0),(s*1.5,.24 if r<5 else .5,(.05 if r<5 else .14)*q.uniform(.7,1.3))))
            x+=s*1.25
        if P:
            o=clay(P,snow,.045,8)
        z+=h*.96;hl-=q.uniform(-.05,.75);hr-=q.uniform(-.05,.75)
    x=-4.9
    P=[]
    while x<4.9:s=q.uniform(.35,.8);P.append(((x,-1.15,-.12),(s,.5,q.uniform(.16,.5))));x+=s*.8
    o=clay(P,snow,.05,10)
def tile_(kind):
    n=300;q=np.random.default_rng(7);X=np.linspace(-1.7,1.7,n);xx,yy=np.meshgrid(X,X);z=np.zeros((n,n))
    if kind=='snow':
        for i in range(26):a=q.uniform(0,6.28);f_=q.uniform(2,9);z+=.035/f_*2*np.sin((xx*np.cos(a)+yy*np.sin(a))*f_+q.uniform(0,6))
        m=snow
    else:
        run(_pm);m=soil
        for i in range(500):x,y=q.uniform(-1.7,1.7,2);r=q.uniform(.03,.13);z=np.maximum(z,np.sqrt(np.maximum(0,r*r-(xx-x)**2-(yy-y)**2))*.9)
    o=mesh('t',[(a,b,c)for a,b,c in zip(xx.ravel(),yy.ravel(),z.ravel())],[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i)for j in range(n-1)for i in range(n-1)],m)
    if kind=='snow':fuzz(o,30000,.045,hairmat('cotton','#ffffff','#dce8f8'),curl=.6,r=.003,rough=.9)
JOBS={
 'home':(home,120,(-4.0,4.0,-.35,3.45),1.3,dict(foot=(-.57,2.3,0),k=1.5,amb=.42)),
 'green':(lambda:brushtree(0),176,(-1.35,1.35,-.4,3.75),1/1.8*3.4,dict(k=1.5,amb=.45)),
 'grey':(lambda:brushtree(1),160,(-1.35,1.35,-.4,4.1),1/1.8*3.4,dict(k=1.6,amb=.45)),
 'bare':(bare,150,(-2.1,2.1,-.4,3.9),1/1.8*3.4,dict(k=1.5,amb=.45)),
 'rock0':(lambda:rockb(0),115,(-1.0,1.0,-.3,1.0),1,{}),'rock1':(lambda:rockb(1),115,(-1.0,1.0,-.3,1.0),1,{}),
 'wall0':(lambda:wall(0),74,(-5.6,5.6,-.75,5.0),1,dict(k=2.2,amb=.45)),'wall1':(lambda:wall(1),74,(-5.6,5.6,-.75,5.0),1,dict(k=2.2,amb=.45)),
 'tsnow':(lambda:tile_('snow'),188,(-1.36,1.36,-1.36,1.36),1,dict(el=math.radians(89.9),floor=False)),'tsoil':(lambda:tile_('soil'),188,(-1.36,1.36,-1.36,1.36),1,dict(el=math.radians(89.9),floor=False))}
if __name__=='__main__':
    for _nm in(ARG or JOBS):
        _t0=time.time();_f,_p,_b,_t,_k=JOBS[_nm];fresh(4);_f();print('built',round(time.time()-_t0,1));shot(_nm,_p,_b,_t,**{'fz':-.35,**_k})
