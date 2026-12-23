import sys;ARG=sys.argv[1:]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/lib3.py').read());exec(open(HERE+'anim.py').read());exec(open(HERE+'coat.py').read())
_b=open(HERE+'../demo-parts/beasts.py').read();_b=_b[_b.index("_head=cut("):_b.index("if __name__")];exec(_b);g=globals()
WHAT=ARG[0];U=.86;RULE={};tau=2*math.pi
def names():return{o.name for o in C}
def tag(k0,r):
    for o in C:
        if o.name not in k0 and o.name not in RULE:RULE[o.name]=r
def chain(ns,ps,bl):
    def f(o,P):
        a=np.full(len(P),IX[ns[0]]);b=np.zeros(len(P),int);w=np.zeros(len(P))
        for i,(p,d) in enumerate(ps):
            t=np.clip(((P-np.array(p))@np.array(Vector(d).normalized())+bl)/(2*bl),0,1);t=t*t*(3-2*t);m=t>0;b[m]=IX[ns[i+1]];w[m]=t[m];f1=t>=1;a[f1]=IX[ns[i+1]];w[f1]=0
        return a,b,(w*255).round()
    return f
one=lambda b:(lambda o,P:(IX[b],0,0))
def finish(name,W,KW,H,reg,mv,dens,crule):
    global objs
    objs=[]
    for o in list(meshes()):m=o.data.materials[0].name.split('.')[0];n0=o.name;f=freeze(o,tris=BUD.get(m));RULE[f.name]=RULE[n0];objs.append(f)
    cull([[o for o in objs if o.name in RULE]]);objs=[o for o in objs if len(o.data.polygons)];tot={}
    for o in objs:m=o.data.materials[0].name.split('.')[0];tot[m]=tot.get(m,0)+sum(len(p.vertices)-2 for p in o.data.polygons)
    print('triangles',sum(tot.values()),tot,'cards',len(CARDS),flush=True);unwrap(objs,dens);plain();cycles(16);live(objs,name,KW,H,int(os.environ.get('SPP',24)))
    for o in objs:
        u=o.data.uv_layers[0].data;a=np.zeros(len(u)*2,np.float32);u.foreach_get('uv',a);a[0::2]*=KW/W;u.foreach_set('uv',a)
    pack(name,[rows(o,RULE[o.name])for o in objs],ribbons(crule,reg,W,H,.9),BON,mv,1,U,dict(w=W,h=H,solid=name+'_b.png',kw=KW,locks=reg))
def goat():
    global BON,IX,BUD,box
    fresh(6,True);K_=1.12;_nk=[((.0,-.27,.68),(.15,.16,.16)),((.0,-.36,.82),(.12,.125,.16)),((.0,-.41,.96),(.105,.105,.13))];HP_=Vector((0,-.47,1.08))
    LEGS=dict(FR=(-.11,-.24),FL=(.11,-.24),HR=(-.12,.26),HL=(.12,.26));kn=lambda k:-.015 if k[0]=='F'else .045
    BON=[('body',-1,(0,0,.6)),('neck',0,(0,-.20,.68)),('head',1,(0,-.41,1.0)),('earR',2,None),('earL',2,None),('lidR',2,None),('lidL',2,None),('beard',2,None),('tail',0,(0,.40,.72))]
    HM=Matrix.Translation(HP_)@Euler((.05,0,0)).to_matrix().to_4x4();P_=dict(earR=(-.10,.03,.03),earL=(.10,.03,.03),lidR=(-.066,-.105,.035),lidL=(.066,-.105,.035),beard=(0,-.16,-.16))
    BON=[(n,p,tuple(HM@Vector(P_[n]))if a is None else a)for n,p,a in BON]
    for k,(x,y) in LEGS.items():q=len(BON);BON+=[('u'+k,0,(x,y,.44)),('l'+k,q,(x,y+kn(k),.25)),('h'+k,q+1,(x,y,.075))]
    BON=[(n,p,tuple(c*K_ for c in a))for n,p,a in BON];IX={b[0]:i for i,b in enumerate(BON)};J=lambda n:BON[IX[n]][2]
    run(_mats)
    for k,(x,y) in LEGS.items():
        k0=names();tube([(x,y,.50),(x,y+kn(k)*.6,.36),(x,y+kn(k),.25),(x,y+kn(k)*.35,.15),(x,y,.06)],[.085,.062,.046,.038,.042],fur,5);tag(k0,chain(['u'+k,'l'+k,'h'+k],[(J('l'+k),(0,0,-1)),(J('h'+k),(0,0,-1))],.035));k0=names();ball((x,y-.012,.035),(.052,.062,.05),hoof,seg=14);tag(k0,one('h'+k))
    k0=names();gb=ball((0,0,.58),(.22,.4,.225),fur);tag(k0,one('body'));k0=names();nk=clay(_nk,fur);nr=chain(['body','neck'],[((0,-.24*K_,.72*K_),(0,-.55,.85))],.13);tag(k0,nr)
    k0=names();mth=mat('mouth','#3a1512',.6,None,5,0,1,0);h_=_head.replace("Translation(HP)@Euler(HR)","Translation(HP_)@Euler((.05,0,0))");g['HP_']=HP_
    i=h_.index("    n=260;off=");j=h_.index("hd=since(k1)");h_=h_[:i]+h_[j:];run(_hm+h_)
    turn(list(C),Matrix.Scale(K_,4))
    def hr(o,P):
        n=o.data.materials[0].name.split('.')[0];c=P.mean(0);sd='R'if c[0]<0 else'L'
        if n in('glid','lash'):return IX['lid'+sd],0,0
        if n=='gsk'and abs(c[0])>.14*K_:return IX['ear'+sd],0,0
        return IX['head'],0,0
    tag(k0,hr);k0=names();gold_=ball(Vector((0,-.50,.80))*K_,(.05,.05,.055),gold,seg=16);tag(k0,one('neck'))
    k0=names();_tl=ball(Vector((0,.42,.72))*K_,(.045,.06,.05),fur,seg=12);tag(k0,one('tail'))
    def part(r):
        n=len(CARDS);r()
        return CARDS[n:]
    w=.105;TG={}
    def add(fn,rule):
        n=len(CARDS);fn()
        for c in CARDS[n:]:c['rule']=rule
    add(lambda:coat(gb,350,.30,.085,'gw',lambda a:(a[0]*2.2,.45,-1),5,.40,(.55,1.),.028),lambda V:nr(None,V));add(lambda:coat(nk,190,.26,.08,'gw',(0,.10,-1),6,.38,(.55,1.),.024),lambda V:nr(None,V))
    add(lambda:coat(gbb,16,.25,.085,'gw',(0,-.12,-1.3),7,.12,(.7,1.),.018,wild=.07),lambda V:(IX['beard'],0,0));add(lambda:coat(tf,30,.14,.09,'gw',(0,-.7,.25),8,.6,(.7,1.),.02,mask=lambda p:p[:,2]>0),lambda V:(IX['head'],0,0));add(lambda:coat(_tl,24,.17,.09,'gw',(0,.8,.05),9,.5,(.6,1.),.02),lambda V:(IX['tail'],0,0))
    for s in(-1,1):# brows
        for i in range(5):
            t=(i+.3)/5;a=Vector((s*(.03+.085*t),-.13+.05*t,.108+(.02 if s>0 else 0)+.03*math.sin(t*2.6)));P=[HM@(a+Vector((s*.030*q,-.012-.004*q,.004-.012*q*q)))*1. for q in(0,1,2)];P=[p*K_ for p in P];card([tuple(p)for p in P],(0,.0,1),.035,i+3,(0,-1,.4),(.9,1),'gw',(1,.8));CARDS[-1]['rule']=lambda V:(IX['head'],0,0)
    for i in(0,1,2,3):
        k=list(LEGS)[i];x,y=LEGS[k]# a frill of wool above the legs
        for a in np.linspace(0,tau,6,endpoint=False):
            r=.075;p=Vector((x+r*math.cos(a),y+r*math.sin(a),.44));card([tuple((p+Vector((.02*math.cos(a)*q,.02*math.sin(a)*q,-.055*q)))*K_)for q in range(3)],(-math.sin(a),math.cos(a),0),.10,int(a*3)+i,(math.cos(a),math.sin(a),.2),(.6,.95),'gw');CARDS[-1]['rule']=(lambda k:lambda V:(IX['u'+k],0,0))(k)
    BUD=dict(gfur=260,gsk=560,glid=110,horn=110,hoof=60,eyew=130,bead=50,hl=10,lash=40,gold=70,mouth=40,gn=70)
    rig=Rig(BON)
    def foot(k,y=0,z=0,p=0):a=Vector(J('h'+k));rig.ik('u'+k,'l'+k,'h'+k,a+Vector((0,y,z)),(0,-1 if k[0]=='F'else 1,.1),Euler((p,0,0)).to_quaternion())
    def hd(np_,hp,yaw=0,roll=0,ear=0,lid=0,tail=0,by=0,neckz=0):
        rig.e('neck',np_,0,neckz);rig.e('head',hp,roll,yaw);rig.e('beard',by);rig.e('tail',0,0,tail)
        for sd,s in(('R',-1),('L',1)):rig.e('ear'+sd,0,s*ear,0);rig.e('lid'+sd,lid,0,0)
    def stand(t):
        b=math.sin(tau*2*t);rig.off=Vector((0,0,.004*b-.006));yaw=keyed(t,[(0,.35),(.3,.35),(.38,-.25),(.62,-.25),(.7,.5),(.92,.5),(1,.35)]);bl=max(0,1-abs(t-.34)/.025,1-abs(t-.8)/.025);hd(.02*b,.03*math.sin(tau*t),yaw,-.05,.10*b+.35*max(0,1-abs(t-.5)/.04),min(1,bl*1.5)*.9,.35*math.sin(tau*9*t)*max(0,1-abs(t-.2)/.12),.04*b,yaw*.25)
        for k in LEGS:foot(k)
    A=.15*K_;ST=.62
    def walk(t):
        rig.off=Vector((-.018*math.sin(tau*(t+.02)),0,-.022-.012*math.cos(2*tau*t)));rig.e('body',.02*math.sin(2*tau*t),.03*math.sin(tau*t),.03*math.cos(tau*t));hd(.10+.05*math.sin(2*tau*t),-.10-.04*math.sin(2*tau*t),0,0,.12*math.sin(2*tau*t),0,.2*math.sin(tau*t),.10*math.sin(2*tau*t+1))
        for k,ph in(('HL',0),('FL',.76),('HR',.5),('FR',.26)):
            u=(t+ph)%1
            if u<ST:q=u/ST;foot(k,-A+2*A*q,.02*max(0,(q-.8)/.2),.35*max(0,(q-.75)/.25))
            else:q=(u-ST)/(1-ST);foot(k,A-2*A*sm(q),.02*(1-q)+.085*K_*math.sin(math.pi*q),.35*(1-q)+.5*math.sin(math.pi*q)*(1 if k[0]=='F'else .5))
    def eat(t):
        c=math.sin(tau*4*t);d=1+.0*c;pull=max(0,1-abs(t-.55)/.12);rig.off=Vector((0,.01,-.05));rig.e('body',.13,0,0);hd(1.62-.12*pull,-.55+.05*c+.1*pull,.10*math.sin(tau*t),.03*c,.12*c,0,.3*math.sin(tau*2*t),.35+.08*c)
        for k in LEGS:foot(k,-.05 if k=='FR'else 0)
    mv=dict(stand=record(rig,stand,48,6.),walk=record(rig,walk,16,.62,dist=round(2*A/ST*U,3)),eat=record(rig,eat,24,2.4))
    W,KW,H=640,512,640;reg=dict(gw=[(KW+2+(i%2)*63,4+(i//2)*190,60,184)for i in range(4)])
    finish('goat',W,KW,H,reg,mv,lambda o:dict(gsk=1.7,gfur=.6,eyew=1.8,bead=1.8,glid=1.6,gn=1.8,mouth=1.2,tooth=1.6,horn=1.2,fur=.6,gold=1.2,hoof=1.).get(o.data.materials[0].name.split('.')[0],1),lambda c,V:c['rule'](V))
def hen():
    global BON,IX,BUD
    fresh(4,True);K_=1.05;NKP=(0,-.17,.44)
    BON=[('body',-1,(0,0,.32)),('neck',0,NKP),('head',1,(0,-.25,.66)),('tail',0,(0,.2,.45)),('wingR',0,(-.15,-.08,.42)),('wingL',0,(.15,-.08,.42))]
    for sd,s in(('R',-1),('L',1)):q=len(BON);BON+=[('u'+sd,0,(s*.075,0,.25)),('l'+sd,q,(s*.075,.02,.13)),('f'+sd,q+1,(s*.075,-.01,.03))]
    BON=[(n,p,tuple(c*K_ for c in a))for n,p,a in BON];IX={b[0]:i for i,b in enumerate(BON)};J=lambda n:BON[IX[n]][2]
    run(HEN[:HEN.index("b=clay(")]);q=lambda x,y,z:(-y,-x,z)
    k0=names();b=clay([((0,0,.32),(.18,.24,.19)),((0,.2,.42),(.1,.12,.13)),((0,-.14,.40),(.13,.14,.16))],ff,.012,5);tag(k0,one('body'))
    k0=names();n_=clay([((0,-.19,.44),(.1,.1,.1)),((0,-.235,.55),(.08,.08,.1)),((0,-.25,.68),(.072,.08,.078))],ff,.010,5);nr=chain(['body','neck','head'],[((0,-.20*K_,.47*K_),(0,-.3,1)),((0,-.25*K_,.64*K_),(0,0,1))],.05);tag(k0,nr)
    for sd,s in(('R',-1),('L',1)):
        k0=names();tube([(s*.075,0,.25),(s*.075,.02,.13),(s*.075,-.0,.025)],.016,bk,3);tag(k0,chain(['u'+sd,'l'+sd],[(J('l'+sd),(0,0,-1))],.02));k0=names()
        for a in(-.55,0,.55):tube([(s*.075,0,.022),(s*.075+.1*math.sin(a),-.1*math.cos(a),.012)],[.015,.008],bk,2)
        tube([(s*.075,0,.02),(s*.075,.05,.012)],[.013,.007],bk,2);tag(k0,one('f'+sd));k0=names();w=ball((s*.165,.03,.36),(.045,.16,.1),ff,(0,0,0));tag(k0,one('wing'+sd));g['w'+sd]=w
    k0=names()
    for i in range(9):
        a=.5+i/8*1.35;L=.30+.07*math.sin(i*1.3);p=Vector(((i%3-1)*.035,.20,.45));d=Vector(((i%3-1)*.16,math.sin(a),math.cos(a)));m_=p+d*L*.55+Vector((0,-.02,.03));e_=p+d*L;tube([p,m_,e_],[.028,.046,.006],mat('tf%d'%(i%3),('#2f3b38','#7a3a20','#24504a')[i%3],.5,'#4a2a20',9,.2,60,.3),3)
    tag(k0,one('tail'));k0=names();Q=Vector((0,-.25,.68));at=lambda a,c,z:Q+Vector((c,-a,z))
    for a,c,r in((.05,.085,.026),(.01,.1,.032),(-.035,.09,.028)):ball(at(a,0,c),(.013,r,r*1.2),red,seg=12)
    tube([at(.07,0,.02),at(.125,0,.005),at(.16,0,-.018)],[.03,.02,.005],bk,3);ball(at(.078,0,-.045),(.013,.02,.034),red,seg=10)
    for s in(-1,1):ball(at(.045,s*.062,.03),.026,white,seg=14);ball(at(.057,s*.078,.03),.015,bead,seg=12)
    tag(k0,one('head'));turn(list(C),Matrix.Scale(K_,4))
    def add(fn,rule):
        n=len(CARDS);fn()
        for c in CARDS[n:]:c['rule']=rule
    add(lambda:coat(b,150,.10,.085,'ha',(0,.9,-.4),1,.42,(.55,1.),.006,3),lambda V:(IX['body'],0,0));add(lambda:coat(n_,70,.085,.07,'hb',(0,.35,-.9),2,.4,(.6,1.),.005,3),lambda V:nr(None,V))
    for sd in'RL':add((lambda sd:lambda:coat(g['w'+sd],34,.10,.08,'ha',(0,1,-.25),3,.35,(.6,1.),.005,3))(sd),(lambda sd:lambda V:(IX['wing'+sd],0,0))(sd))
    BUD=dict(hf=330,red=60,beak=90,eyew=70,bead=40,hl=10);BUD.update({'tf%d'%i:36 for i in range(3)})
    rig=Rig(BON)
    def foot(sd,y=0,z=0,p=0):rig.ik('u'+sd,'l'+sd,'f'+sd,Vector(J('f'+sd))+Vector((0,y,z)),(0,1,.1),Euler((p,0,0)).to_quaternion())
    def stand(t):
        b=math.sin(tau*2*t);rig.off=Vector((0,0,.003*b-.004));y=keyed(t,[(0,0),(.12,0),(.15,.7),(.36,.7),(.39,-.5),(.55,-.5),(.58,.1),(.7,.1),(.73,-.8),(.9,-.8),(.94,0),(1,0)]);fl=max(0,1-abs(t-.48)/.05);rig.e('neck',.03*b,0,y*.35);rig.e('head',-.05,.12*math.sin(tau*t),y*.75);rig.e('tail',.05*b);rig.e('wingR',0,.5*fl,0);rig.e('wingL',0,-.5*fl,0)
        for sd in'RL':foot(sd)
    A=.075;ST=.5
    def walk(t):
        s2=math.sin(2*tau*t);rig.off=Vector((-.018*math.sin(tau*(t+.02)),0,-.012-.008*math.cos(2*tau*t)));rig.e('body',.04,.07*math.sin(tau*t),0);h=.32*s2;rig.e('neck',.12+h);rig.e('head',-.14-h);rig.e('tail',.08*s2)
        for sd,ph in(('R',0),('L',.5)):
            u=(t+ph)%1
            if u<ST:q=u/ST;foot(sd,-A+2*A*q)
            else:q=(u-ST)/(1-ST);foot(sd,A-2*A*sm(q),.075*math.sin(math.pi*q),.7*math.sin(math.pi*q))
    def peck(t):
        d=keyed(t,[(0,.35),(.12,1),(.2,.8),(.28,1),(.36,.75),(.46,1),(.6,.0),(.8,0),(1,.35)]);rig.off=Vector((0,.01,-.02*d));rig.e('body',.62*d);rig.e('neck',1.28*d);rig.e('head',-.55*d,0,.3*math.sin(tau*t)*(1-d));rig.e('tail',.1*d)
        for sd in'RL':foot(sd)
    mv=dict(stand=record(rig,stand,48,5.),walk=record(rig,walk,14,.40,dist=round(2*A/ST*U,3)),peck=record(rig,peck,32,2.))
    W,KW,H=384,256,256;reg={m:[(KW+2+(i%2)*63,3+j*128+(i//2)*62,60,58)for i in range(4)]for j,m in enumerate(('ha','hb'))}
    finish('hen',W,KW,H,reg,mv,lambda o:dict(eyew=1.7,bead=1.7,red=1.3,beak=1.,hf=.7).get(o.data.materials[0].name.split('.')[0],1),lambda c,V:c['rule'](V))
g[WHAT]()
