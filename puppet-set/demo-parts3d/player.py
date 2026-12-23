import sys;ARG=sys.argv[1:]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/lib3.py').read());exec(open(HERE+'anim.py').read())
g=globals();U=.86
_body=cut('ball((0,.01,Z+.74)','# thin arms').replace("ball((0,.01,Z+.74)","ball((0,.01,Z+.74)")
_scarf=cut("sc=stripes('scarf'","known={o.name");_head=cut("known={o.name for o in C};HZ=","turn(since(known)")
_wv=_head[_head.index('def wavy(o'):_head.index('wavy(head,9000')];_head=_head.replace(_wv,'')
fresh(4,True);run(_wv);_wavy=wavy;_strands=strands
fuzz=lambda*a,**k:None
BON=[('body',-1,(0,0,.52)),('head',0,(0,.02,1.24)),('beard',1,(0,-.2,1.36)),('eyeR',1,(-.083,-.305,1.655)),('eyeL',1,(.083,-.305,1.655)),('lidR',1,(-.083,-.305,1.655)),('lidL',1,(.083,-.305,1.655)),('scarf',0,(.22,-.26,1.12))]
AR=dict(sh=(.24,-.02,1.05),el=(.45,.02,.865),wr=(.63,-.06,.72));LG=dict(hi=(.13,.01,.50),kn=(.168,-.045,.30),an=(.165,.03,.115))
for sd,s in(('R',-1),('L',1)):
    k=len(BON);BON+=[('up'+sd,0,(s*AR['sh'][0],*AR['sh'][1:])),('lo'+sd,k,(s*AR['el'][0],*AR['el'][1:])),('hand'+sd,k+1,(s*AR['wr'][0],*AR['wr'][1:])),('fing'+sd,k+2,None)]
for sd,s in(('R',-1),('L',1)):
    k=len(BON);BON+=[('th'+sd,0,(s*LG['hi'][0],*LG['hi'][1:])),('sh'+sd,k,(s*LG['kn'][0],*LG['kn'][1:])),('ft'+sd,k+1,(s*LG['an'][0],*LG['an'][1:]))]
IX={b[0]:i for i,b in enumerate(BON)}
RULE={}
def ruffle(p,d,r0,r1,m,n=8):# one thin frill, drawn from both sides
    q=Vector(d).to_track_quat('Z','Y');K=40;v=[];f=[]
    for j in range(4):
        t=j/3
        for i in range(K):a=i/K*6.283;R=r0+(r1-r0)*t+.016*t*math.cos(a*8);v.append(Vector(p)+q@Vector((R*math.cos(a),R*math.sin(a),.05*t+.026*t*math.sin(a*8))))
    for j in range(3):
        for i in range(K):f.append((j*K+i,j*K+(i+1)%K,(j+1)*K+(i+1)%K,(j+1)*K+i))
    o=mesh('ruf',v,f,m);o['two']=1;return o
def tag(k0,rule):
    for o in C:
        if o.name not in k0 and o.name not in RULE:RULE[o.name]=rule
def names():return{o.name for o in C}
one=lambda b:(lambda o,P:(IX[b],0,0))
def chain(ns,ps,bl):# soft joints: ns bones, ps joints between them
    def f(o,P):
        a=np.full(len(P),IX[ns[0]]);b=np.zeros(len(P),int);w=np.zeros(len(P))
        for i,(p,d) in enumerate(ps):
            t=np.clip(((P-np.array(p))@np.array(Vector(d).normalized())+bl)/(2*bl),0,1);t=t*t*(3-2*t);m=t>0;b[m]=IX[ns[i+1]];w[m]=t[m];f1=t>=1;a[f1]=IX[ns[i+1]];w[f1]=0
        return a,b,(w*255).round()
    return f
# ---- legs, boots
for sd,s in(('R',-1),('L',1)):
    k0=names();ball((s*.17,-.11,.085),(.13,.23,.1),boot,(0,0,s*.16),shape=lambda x,y,z:(x,y,max(z,-.75)));tag(k0,one('ft'+sd))
    k0=names();tube([(s*.166,.02,.10),(s*.168,-.0,.2),(s*.168,-.02,.30),(s*.15,-.005,.40),(s*.13,.01,.54)],[.112,.122,.138,.155,.168],denim)
    J=lambda n:Vector(BON[IX[n]][2]);tag(k0,chain(['th'+sd,'sh'+sd],[(J('sh'+sd),(0,0,-1))],.09))
    k0=names();tube([(s*.17+.128*math.cos(t),.012+.128*math.sin(t),.19)for t in np.linspace(0,6.283,14)],.028,denim2,3);tag(k0,one('sh'+sd))
Z=0.;k0=names();run(_body.replace("range(11)","range(9)").replace("i/10-.5","i/8-.5").replace("j*11","j*9").replace("i+12","i+10").replace("i+11","i+9").replace("range(10):bf","range(8):bf"));tag(k0,one('body'))
def drop(seed,r):pass
# ---- arms
HANDC=[]
for sd,s in(('R',-1),('L',1)):
    sh,el,wr=[Vector((s*AR[k][0],*AR[k][1:]))for k in('sh','el','wr')];d=(wr-el).normalized()
    k0=names();tube([sh-Vector((s*.06,0,-.02)),sh.lerp(el,.5),el,el.lerp(wr,.5),wr+d*.01],[.11,.098,.09,.084,.078],jack);tag(k0,chain(['up'+sd,'lo'+sd],[(el,(wr-sh))],.07))
    k0=names();ruffle(wr-d*.02,d,.055,.125,lace);ruffle(wr-d*.055,d,.06,.115,lace,9);tag(k0,one('lo'+sd))
    k0=names();tube([wr-d*.03,wr+d*.07],.036,glove,4);tag(k0,one('hand'+sd))
    k0=names();up=Vector((s*.3,-.9,.35));hand(wr+d*.06,d,up,glove,-s,curl=(.55,.5,.55,.7),L=.15,spread=.34);H=since(k0);w0=wr+d*.06
    for i,o in enumerate(H):RULE[o.name]=one('fing'+sd)if 1<=i<=4 else one('hand'+sd)
    BON[IX['fing'+sd]]=('fing'+sd,IX['hand'+sd],tuple(w0+d*.1));HANDC.append((tuple(w0+d*.08),tuple(d),tuple(up)))
k0=names();run(_scarf)
for o in since(k0):
    z=(o.matrix_world@Vector(o.bound_box[0])).z;RULE[o.name]=one('body')if z>1.0 else(lambda o,P:(IX['body'],IX['scarf'],np.clip((1.12-P[:,2])/.12,0,1)*255))
# ---- head. hair comes twice: as real strands (they give shade) and as locks
fuzzcards=[]
def wavy(o,n,L,m,mask,flow,seed,k=12,r=.0032,amp=.035,fan=.12,spread=.55):
    global rng
    st=_wavy(o,n//2,L,m,mask,flow,seed,k,r*1.4,amp,fan,spread);STR.append(st)
    main=n>5000;N=dict(moh=430,moh2=140)[m.name.split('.')[0]];p,q=surf(o,60000,mask);sel=[0];D=np.full(len(p),9.)# evenly spread roots
    for _ in range(N-1):D=np.minimum(D,((p-p[sel[-1]])**2).sum(1));sel.append(int(D.argmax()))
    p,q=p[sel],q[sel];kk=4
    for a,nn in zip(p,q):
        up_=max(0,min(1,(a[2]-HZ+.02)/.14))
        if a[2]>HZ+(.24 if a[1]>.02 or abs(a[0])>.27 else .10):continue
        d=nn*spread*(.95-.60*up_)+np.array(flow)*.95+rng.normal(0,fan*1.3,3);d/=np.linalg.norm(d);ln=L*rng.uniform(1.0,1.4);h=math.sin(np.round(a*11)/11@np.array([12.9,78.2,37.7])+seed)*4.7;P=[]
        for i in range(kk):t=i/(kk-1);P.append(a-nn*(.012-.055*up_)+d*ln*t+np.array([0,0,-1])*ln*.28*t*t+amp*(.75-.4*up_)*t*np.array([math.sin(t*9+h)-math.sin(h)*(1-t),math.cos(t*8+h*1.7)-math.cos(h*1.7)*(1-t),.3*math.sin(t*7+h)]))
        sd=np.cross(nn,d);sd/=np.linalg.norm(sd)+1e-9;tw=rng.normal(0,.28);sd=sd*math.cos(tw)+np.cross(d,sd)*math.sin(tw)
        card(P,sd,rng.uniform(.065,.095),int(rng.integers(0,8)),nn+np.array([0,0,.2]),(.40,1.),m.name.split('.')[0],(1,.9))
def strands(P,m,r0,r1=None):
    s=_strands(P[::2],m,r0*1.3,r1);STR.append(s);k=P.shape[1];b=k==10;ce=P.mean(0);j=np.linspace(0,k-1,5).round().astype(int);sg=np.sign(ce[-1][0])
    rad=[.044,.046,.038,.024,.008]if b else[.022,.03,.03,.024,.010];t0=names();tube([tuple(x)for x in ce[j]],rad,m,4);RULE[since(t0)[0].name]=one('head')
    for i in range(24 if b else 10):
        q=P[rng.integers(0,len(P))][j].copy();q=ce[j]+(q-ce[j])*(1.04);out=(q-ce[j]);nn=out[1]/(np.linalg.norm(out[1])+1e-9);nn=nn+np.array([0,-.6,.1]);card(q,np.cross(ce[-1]-ce[0],nn),.034 if b else .024,int(rng.integers(0,8)),nn,(.75,1),m.name.split('.')[0],(1,.8))
    return s
k0=names();_h=_head
run(_h.replace('wavy(head,8000,.21','wavy(head,8000,.30').replace('wavy(head,3000,.2,','wavy(head,3000,.25,'))
def headrule(o,P):
    n=o.data.materials[0].name.split('.')[0];c=P[:,0].mean();sd='R'if c<0 else'L'
    if n in('lid','lash'):return IX['lid'+sd],0,0
    if n in('eyew','bead','hl'):return IX['eye'+sd],0,0
    return IX['head'],0,0
for o in since(k0):RULE.setdefault(o.name,headrule)
# under the locks: the body of the beard and hair as one soft clay mass
moh_=bpy.data.materials['moh'];under=mat('under','#8a3c1a',.9,'#5e2510',26,0,60,0);k0=names()
clay([((0,-.17,HZ-.36),(.27,.19,.17)),((0,-.2,HZ-.46),(.2,.15,.12)),((-.27,-.03,HZ-.2),(.13,.2,.22)),((.27,-.03,HZ-.2),(.13,.2,.22)),((0,.17,HZ-.1),(.34,.26,.3)),((0,.13,HZ+.12),(.365,.27,.20)),((0,.16,HZ-.27),(.3,.22,.18)),((-.33,.02,HZ+.08),(.08,.16,.2)),((.33,.02,HZ+.08),(.08,.16,.2))],under,.03,6)
RULE[since(k0)[0].name]=lambda o,P:(IX['head'],IX['beard'],np.clip((HZ-.2-P[:,2])/.3,0,1)*np.clip((.05-P[:,1])/.15,0,1)*255)
def brd(c,V):return IX['head'],IX['beard'],np.clip((HZ-.2-V[:,2])/.3,0,1)*np.clip((.05-V[:,1])/.15,0,1)*255
# ---- fewer corners
BUD={'skin':1400,'glove':64,'jack':460,'denim':440,'denim2':230,'under':380,'felt':1300,'boot':260,'nose':170,'eyew':150,'bead':60,'hl':12,'lid':190,'gold':36,'band':200,'leaf':60,'berry':50,'scarf':200,'mouth':90,'moh':0,'moh2':0}
objs=[]
for o in list(meshes()):
    m=o.data.materials[0].name.split('.')[0];n0=o.name;t=BUD.get(m);big=o.dimensions.length;t=int(t*(2.2 if m=='glove'and big>.14 else 1))if t else None;two=o.get('two',0);f=freeze(o,tris=t);f['two']=two;RULE[f.name]=RULE[n0];objs.append(f)
def grp(o):
    r=RULE[o.name];P=np.array([o.matrix_world@v.co for v in o.data.vertices]);a,b,w=r(o,P);a=int(np.ravel(a)[0]);return'h'if a in(1,2,3,4,5,6)else'b'if a==0 and r.__name__=='<lambda>'and o.data.materials[0].name[:5]!='scarf'else o.name
if __name__=='__main__':
    _g={}
    for o in objs:_g.setdefault(grp(o),[]).append(o)
    cull([v for k,v in _g.items()if k in'hb'])
    objs=[o for o in objs if len(o.data.polygons)]
tot={}
for o in objs:m=o.data.materials[0].name.split('.')[0];tot[m]=tot.get(m,0)+sum(len(p.vertices)-2 for p in o.data.polygons)
print('triangles',sum(tot.values()),tot,'cards',len(CARDS),flush=True)
W,H=1024,768;KW=896 # solids left, locks in the right strip
def dens(o):
    m=o.data.materials[0].name.split('.')[0];return{'skin':1.9,'eyew':1.6,'bead':1.6,'lid':1.6,'nose':1.3,'lip':1.6,'tooth':1.8,'gold':1.5,'under':.45,'moh':.7,'moh2':.8,'mouth':1.2,'lash':.8,'hl':.5,'scarf':1.3,'denim2':1.1,'boot':1.0}.get(m,1.)
if __name__=='__main__':
    unwrap(objs,dens);plain();cycles(16)
    for o in objs:# the picture is wider than high and its right strip belongs to the locks
        u=o.data.uv_layers[0].data;a=np.zeros(len(u)*2,np.float32);u.foreach_get('uv',a);a=a.reshape(-1,2);o['uvm']=float(a[:,1].max());u.foreach_set('uv',a.ravel())
    live(objs,'player',KW,H,int(os.environ.get('SPP',24)))
    for o in objs:
        u=o.data.uv_layers[0].data;a=np.zeros(len(u)*2,np.float32);u.foreach_get('uv',a);a[0::2]*=KW/W;u.foreach_set('uv',a)
    LW,LH=60,184;reg={m:[(KW+4+(i%2)*62,4+(j*2+i//2)*190,LW,LH)for i in range(4)]for j,m in enumerate(('moh','moh2'))}
    sol=[rows(o,RULE[o.name])for o in objs if not o['two']];car=[rows(o,RULE[o.name])for o in objs if o['two']]+ribbons(brd,reg,W,H,.92)
    # movements
    rig=Rig(BON);s_=dict(R=-1,L=1);hx=lambda s:s*.165;FT=Vector(LG['an'])
    def foot(sd,y=0,z=0,pitch=0,x=0,yaw=0):
        rig.ik('th'+sd,'sh'+sd,'ft'+sd,(hx(s_[sd])+x,FT.y+y,FT.z+z),(s_[sd]*.12,-1,0),Euler((pitch,0,yaw)).to_quaternion())
    def arm_(sd,x,y,z,end=None,pole=None):# hand to a place (x outward)
        s=s_[sd];rig.ik('up'+sd,'lo'+sd,'hand'+sd,(s*x,y,z),pole or(s*.5,.8,-.5),end)
    def hang(sd,sw=0,out=0,lift=0):arm_(sd,.40+out,-.03-sw,.66+lift+abs(sw)*.25,Euler((sw*1.4,s_[sd]*.75,0)).to_quaternion())
    def fist(sd,c):q=BON[IX['fing'+sd]];a=HANDC[0 if sd=='R'else 1];ax=Vector(a[1]).cross(Vector(a[2])).normalized();rig.L[IX['fing'+sd]]=Quaternion(ax,-c)
    def face(yaw=0,pit=0,roll=0,ex=0,ez=0,lid=0,lag=0):
        rig.e('head',pit,roll,yaw)
        for sd in'RL':rig.e('eye'+sd,ez,0,ex);rig.e('lid'+sd,lid,0,0)
        rig.e('beard',lag,0,-yaw*.12);rig.e('scarf',lag*1.2,0,0)
    tau=2*math.pi
    def stand(t):
        b=math.sin(t*tau*2);rig.off=Vector((.006*math.sin(t*tau),0,-.012+.006*b));rig.e('body',.0,.012*math.sin(t*tau),0)
        yaw=keyed(t,[(0,.12),(.18,.12),(.26,-.32),(.48,-.32),(.56,.05),(.72,.05),(.80,.34),(.93,.34),(1,.12)]);pit=keyed(t,[(0,0),(.5,.03),(.58,-.08),(.7,-.08),(.8,.04),(1,0)])
        bl=max(0,1-abs(t-.245)/.022,1-abs(t-.55)/.022,1-abs(t-.79)/.022);face(yaw,pit-.01*b,-.05-yaw*.12,yaw*.5,0,min(1,bl*1.6)*.95,.02*b)
        for sd in'RL':foot(sd);hang(sd,.012*b,0,.006*b);fist(sd,.1)
    def walk(t):
        c=math.cos(2*tau*t);rig.off=Vector((.028*math.sin(tau*t+.4),0,-.045-.030*math.cos(2*tau*t-.5)));rig.e('body',.075,.05*math.sin(tau*t+.4),.13*math.sin(tau*t+1.57));face(-.10*math.sin(tau*t+1.57)+.03,-.05+.03*math.cos(2*tau*t),-.045*math.sin(tau*t+.4),0,0,0,.06*math.sin(2*tau*t))
        for sd,ph in(('R',0),('L',.5)):
            u=(t+ph)%1;A=.235;st=.46
            if u<st:q=u/st;y=-A+2*A*q;z=.055*max(0,(q-.62)/.38)**1.5;p=-.28*max(0,1-q/.22)+.62*max(0,(q-.6)/.4)**1.4
            else:q=(u-st)/(1-st);e=sm(q);y=A-2*A*e;z=.055*(1-q)**2+.13*math.sin(math.pi*q)**1.2;p=.62*(1-q)**1.3*math.cos(q*1.2)-.28*q*q
            foot(sd,y,z,p);hang(sd,.20*math.cos(tau*u)*-1,.03,.03);fist(sd,.35)
    K=lambda t,*k:keyed(t,list(k))
    def crouch(d,lean):rig.off=Vector((0,.05*d,-.13*d));rig.e('body',lean,0,0)
    def use(kind):
        def f(t):
            if kind=='plant':d=K(t,(0,0),(.35,1),(.72,1),(1,0));pat=.05*math.sin(max(0,min(1,(t-.4)/.3))*tau*2);crouch(d,.62*d);face(.0,-.22*d,0,0,0,.25*d,-.05*d);hz=[K(t,(0,.66),(.35,.36),(.72,.36),(1,.66))+pat*q for q in(1,-1)];hy=K(t,(0,-.03),(.35,-.66),(.72,-.66),(1,-.03));hx_=K(t,(0,.40),(.35,.13),(.72,.13),(1,.40))
            elif kind=='pick':d=K(t,(0,0),(.4,1),(.6,1),(1,0));crouch(d*.7,.5*d);face(0,-.2*d,0,0,0,.2*d,-.05*d);hz=[K(t,(0,.66),(.4,.48),(.6,.52),(1,.66)),.66-.1*d];hy=K(t,(0,-.03),(.4,-.70),(.6,-.70),(1,-.03));hx_=.40-.27*d
            elif kind=='pat':d=K(t,(0,0),(.3,1),(.75,1),(1,0));st=math.sin(max(0,min(1,(t-.3)/.45))*tau*2)*.07;crouch(d*.4,.34*d);face(.0,-.1*d,.08*d,0,0,.35*d,0);hz=[K(t,(0,.66),(.3,.86),(.75,.86),(1,.66)),.66];hy=K(t,(0,-.03),(.3,-.68),(.75,-.68),(1,-.03))+st*d;hx_=.40-.25*d
            for sd in'RL':foot(sd,-.09 if sd=='R'else .1)
            for n,sd in enumerate('RL'):
                one_=kind in('pick','pat')and sd=='L'
                if one_:hang(sd,-.08*d,.03,.03*d);fist(sd,.2)
                else:e=Euler((K(t,(0,0),(.35,1),(.72,1),(1,0))*1.25,s_[sd]*(.75-.3*d),0)).to_quaternion();arm_(sd,hx_,hy,hz[n],e);fist(sd,.15+.35*d)
        return f
    SH=dict(dig=None)
    def two(kind):# both hands on the tool. the right one carries it
        def f(t):
            if kind=='dig':
                up=K(t,(0,.35),(.2,1),(.38,0),(.55,0),(.72,.8),(1,.35));lean=.12+.38*(1-up);rig.off=Vector((0,.02,-.03-.06*(1-up)));rig.e('body',lean,0,K(t,(0,0),(.55,0),(.75,.28),(1,0)));face(0,.02-.12*(1-up),0,0,0,.2*(1-up),-.04)
                g1=Vector((-.10,-.44-.06*(1-up),.78+.20*up));tilt=.42+.25*up
            else:up=K(t,(0,0),(.22,1),(.8,1),(1,0));rig.off=Vector((0,.01,-.02));rig.e('body',.10+.12*up,0,.0);face(.0,-.10*up,0,0,0,.2*up,0);g1=Vector((-.10,-.50-.05*up,.74+.16*up));tilt=0
            for sd in'RL':foot(sd,-.10 if sd=='R'else .11)
            ax=Vector((0,-math.sin(tilt),-math.cos(tilt)))if kind=='dig'else None
            if kind=='dig':
                er=Euler((0,0,0)).to_quaternion();qR=hold(('R'),ax,Vector((1,0,0)));arm_('R',-g1.x,g1.y,g1.z,qR);g2=g1+ax*.26;arm_('L',.12,g2.y+.03,g2.z,hold('L',ax,Vector((-1,0,0))));fist('R',.75);fist('L',.75)
            else:qR=hold('R',Vector((0,-math.cos(up*.75),-math.sin(up*.75))),Vector((1,0,0)));arm_('R',-g1.x,g1.y,g1.z,qR);arm_('L',.13,g1.y+.02,g1.z-.0,hold('L',Vector((0,-1,-.3)),Vector((-1,0,0))));fist('R',.75);fist('L',.75)
        return f
    def hold(sd,tool,point):# turn the hand so that its grip axis lies along the tool and the fingers point the given way
        a=HANDC[0 if sd=='R'else 1];d,upv=Vector(a[1]).normalized(),Vector(a[2]);sidev=d.cross(upv).normalized();upv=sidev.cross(d)
        F0=Matrix((sidev,d,upv)).transposed();tl=tool.normalized();p=(point-tl*point.dot(tl)).normalized()
        if sd=='L':tl=-tl
        F1=Matrix((tl,p,tl.cross(p))).transposed();return(F1@F0.transposed()).to_quaternion()
    mv=dict(stand=record(rig,stand,64,7.0),walk=record(rig,walk,20,.44,dist=1.2*U),plant=record(rig,use('plant'),20,.95,0),pick=record(rig,use('pick'),16,.8,0),pat=record(rig,use('pat'),20,1.1,0),dig=record(rig,two('dig'),24,.95,0),water=record(rig,two('water'),20,1.1,0))
    pack('player',sol,car,BON,mv,1,U,dict(w=W,h=H,solid='player_b.png',kw=KW,locks={m:reg[m]for m in reg}))
    a=HANDC[0];d,u_=Vector(a[1]).normalized(),Vector(a[2]);sd_=d.cross(u_).normalized();u_=sd_.cross(d);at=[(x-y)*U for x,y in zip(a[0],BON[IX['handR']][2])]
    q=lambda x,y,z:(lambda k:[k.x,k.y,k.z,k.w])(Matrix((x,y,z)).transposed().to_quaternion())
    json.dump({n:dict(bone='handR',at=at,q=v)for n,v in dict(spade=q(d,-u_,-sd_),can=q(d,-sd_,u_),cutting=q(sd_,(-d).cross(sd_),-d),bag=q(sd_,(-d).cross(sd_),-d)).items()},open(OUT3+'held.json','w'))
    json.dump(dict(grip=HANDC,at=[b[2]for b in BON]),open(OUT3+'player_hands.json','w'))
