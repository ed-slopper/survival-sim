# small creatures: frog, owl, bird, bee. small4.py NAME ...
import sys;ARG6=sys.argv[1:];sys.argv=sys.argv[:1]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/beasts4.py').read().split("if __name__=='__main__'")[0])
GL.update(feath=(8,0,40),wet=(90,0,120),wing=(120,0,20),beak=(120,0,60))
def begin(name,B):
    global BON,IX,CN
    CARDS.clear();RULE.clear();fresh(4);BON=B;IX={b[0]:i for i,b in enumerate(BON)}
def m_(n,a,b=None,s=5):return mat(n,a,.9,b,s,0,60,0)
def eyes(at,r,bone,look=(.35,-1,0),lidm=None,pup=.62,iris=None):
    for sd,s in(('R',-1),('L',1)):
        e=V3((s*at[0],at[1],at[2]));lk=V3((s*look[0],look[1],look[2])).normalized();q=lk.to_track_quat('Z','Y').to_euler();k0=names();ball(tuple(e),r,m_('eyew','#f4efe4')if not iris else m_('eyew',iris),seg=14);ball(tuple(e+lk*r*.60),(r*pup,r*pup,r*.48),m_('bead','#15100e'),q,seg=12);ball(tuple(e+lk*r*1.0+V3((-r*.2,0,r*.3))),r*.14,mat('hl','#ffffff',.3,None,5,0,60,0,emit=1),seg=6);tag(k0,one(bone));k0=names();ball(tuple(e),r*1.12,lidm,(-.25,0,0),seg=14,shape=lambda x,y,z:(x,y,max(z,.12)));tag(k0,one('lid'+sd))
def done(name,mv,tex,bud,lk={},U_=1.,grp=()):
    global objs
    objs=[]
    for o in list(meshes()):m=o.data.materials[0].name.split('.')[0];n0=o.name;f=freeze(o,tris=o.get('t')or bud.get(m));RULE[f.name]=RULE[n0];objs.append(f)
    W,H=tex;W2=W+(128 if lk else 0);reg={m:[(W+2+(i%2)*63,3+j*128+(i//2)*62,60,58)for i in range(4)]for j,m in enumerate(lk)};unwrap(objs,lambda o:dict(eyew=1.4,bead=1.4).get(o.data.materials[0].name.split('.')[0],1.));plain();cycles(16);live(objs,name,W,H,int(os.environ.get('SPP',32)),.42)
    for o in objs:u=o.data.uv_layers[0].data;a=np.zeros(len(u)*2,np.float32);u.foreach_get('uv',a);a[0::2]*=W/W2;u.foreach_set('uv',a)
    pack(name,[rows(o,RULE[o.name])for o in objs],ribbons(lambda c,V:c['rule'](V),reg,W2,H,.9)if CARDS else[],BON,mv,1,U_,dict(w=W2,h=H,solid=name+'_b.png',kw=W,locks=reg))
bk2=lambda t,*a:max([0]+[(.6,1.)[abs(t-x)<.010]*(abs(t-x)<.022)for x in a])*1.25
def frog():
    B=[('body',-1,(0,.05,.10)),('head',0,(0,-.05,.14)),('lidR',1,(-.062,-.105,.215)),('lidL',1,(.062,-.105,.215)),('throat',0,(0,-.12,.10))]
    for sd,s in(('R',-1),('L',1)):k=len(B);B+=[('uF'+sd,0,(s*.075,-.07,.11)),('lF'+sd,k,(s*.115,-.075,.06)),('hF'+sd,k+1,(s*.105,-.115,.012)),('uH'+sd,0,(s*.075,.11,.09)),('lH'+sd,k+3,(s*.16,-.0,.085)),('hH'+sd,k+4,(s*.13,.105,.02))]
    begin('frog',B);w=m_('wet','#6f8f3f','#4f6e2e',9);b=m_('wet.b','#d9d2a4','#c4bb88',8);spot(w,[(.05,.10,.20),(-.06,.03,.21),(.0,.16,.17),(-.09,.13,.14),(.10,.03,.17)],'#3b5326',.035,.9)
    bd=vox('b',melt([ell((0,.05,.115),(.115,.16,.085),(.25,0,0)),ell((0,-.085,.150),(.115,.105,.070)),ell((-.062,-.095,.200),(.036,.036,.034)),ell((.062,-.095,.200),(.036,.036,.034))],.03),(-.16,-.23,.0),(.16,.25,.27),.0105,w);bd['t']=420;RULE[bd.name]=chain(['body','head'],[((0,-.03,.13),(0,-1,.2))],.04);k0=names();ball((0,-.115,.108),(.088,.068,.045),b,seg=14);tag(k0,one('throat'))
    k0=names();ln=m_('line','#2b3416');tube([(x,-.085-math.sqrt(max(0,1-(x/.118)**2))*.102,.142+.35*x*x*6)for x in(-.10,-.06,0,.06,.10)],.0045,ln,1);tag(k0,one('head'));eyes((.062,-.105,.212),.031,'head',(.75,-1,.1),w,.60,'#d8a838')
    for sd,s in(('R',-1),('L',1)):
        J=lambda n:V3(BON[IX[n+sd]][2])
        for q,R in(('F',(.030,.021,.017,.015)),('H',(.050,.036,.022,.016))):
            u,l,h=J('u'+q),J('l'+q),J('h'+q);k0=names();tube([u,u.lerp(l,.6),l,l.lerp(h,.5),h],[R[0],R[0],R[1],R[2],R[3]],w,2);tag(k0,chain(['u'+q+sd,'l'+q+sd],[(tuple(l),tuple((h-u).normalized()+V3((s*.0,0,0))))],.015))if q=='F'else tag(k0,lambda o,P,u=u,l=l,h=h,sd=sd:(np.where(np.linalg.norm(np.cross(P-np.array(u),np.array((l-u).normalized())),axis=1)*1.0<np.linalg.norm(np.cross(P-np.array(h),np.array((l-h).normalized())),axis=1),IX['uH'+sd],IX['lH'+sd]),0,0))
            k0=names();[tube([h,h+V3((math.sin(a)*(.055 if q=='F'else .085),-math.cos(a)*(.055 if q=='F'else .085),-.006))],[.010,.009],w,1)for a in(-.55+s*.25,.0+s*.25,.55+s*.25)];tag(k0,one('h'+q+sd))
    rig=Rig(BON);AT={b[0]:V3(b[2])for b in BON}
    def feet(f=(0,0,0),h=(0,0,0),pf=0,ph=0):
        for sd,s in(('R',-1),('L',1)):rig.ik('uF'+sd,'lF'+sd,'hF'+sd,AT['hF'+sd]+V3(f),(s,.2,.2),Euler((pf,0,0)).to_quaternion());rig.ik('uH'+sd,'lH'+sd,'hH'+sd,AT['hH'+sd]+V3(h),(s*.9,-.6,.35),Euler((ph,0,0)).to_quaternion())
    def stand(t):b=math.sin(tau*8*t);q=max(0,1-abs(t-.6)/.08);rig.off=V3((0,0,.002*b));rig.e('throat',.12*max(0,b)+.5*q*abs(math.sin(tau*12*t)));rig.e('head',-.10*q,0,keyed(t,[(0,0),(.3,0),(.33,.25),(.75,.25),(.78,0),(1,0)]));l=bk2(t,.31,.77,.9);rig.e('lidR',l);rig.e('lidL',l);feet()
    def hop(t):
        a=max(0,min(1,(t-.22)/.56));air=math.sin(math.pi*a)if 0<a<1 else 0;cr=max(0,1-abs(t-.12)/.12)+max(0,1-abs(t-.86)/.10);rig.off=V3((0,0,.24*air-.030*cr));rig.e('body',-.55*math.sin(tau*min(1,a*1.0))*.9*(0<a<1)-.10*cr);x=max(0,1-abs(a-.28)/.28)if 0<a<1 else 0;D=.62*.5
        c=V3((0,0,.24*air));feet(tuple(c+V3((0,-.05*air+.03*x,.0))),tuple(c+V3((0,.17*x,-.10*x))),.5*x,1.1*x);rig.e('throat',0)
    done('frog',dict(stand=record(rig,stand,60,5.),hop=record(rig,hop,16,.62,dist=.75)),(160,128),dict(eyew=60,bead=36,hl=8,wet=60))
def bird_(name,K,col,wingc,belly,beakc,owl=0):
    k=K;zb=(.20 if not owl else .30)*k;B=[('body',-1,(0,.02*k,zb)),('head',0,(0,(-.07 if not owl else -.01)*k,(.29 if not owl else .47)*k))]
    HD=(0,(-.10 if not owl else -.03)*k,(.35 if not owl else .56)*k);er=(.018,.043)[owl]*k;ea=((.050,-.030,.015),(.062,-.115,.015))[owl];ec=(HD[0]+ea[0]*k,HD[1]+ea[1]*k,HD[2]+ea[2]*k);B+=[('lidR',1,(-ec[0],*ec[1:])),('lidL',1,ec),('tail',0,(0,.13*k,zb-.02*k))]
    for sd,s in(('R',-1),('L',1)):q=len(B);B+=[('wing'+sd,0,(s*(.075,.125)[owl]*k,-.03*k,zb+(.05,.10)[owl]*k)),('tip'+sd,q,(s*(.20,.30)[owl]*k,-.01*k,zb+(.05,.10)[owl]*k)),('leg'+sd,0,(s*.040*k,.02*k,(.11,.12)[owl]*k))]
    begin(name,B);c=m_('feath',*col,9);wg=m_('feath.w',*wingc,12);bm=m_('beak',beakc);bl=belly
    P=[ell((0,.02*k,zb),(.095*k,.15*k,.10*k),(-.45,0,0)),ell((0,-.055*k,zb+.05*k),(.08*k,.08*k,.085*k)),ell(HD,(.066*k,.072*k,.064*k))]if not owl else[ell((0,.03*k,zb),(.145*k,.135*k,.20*k),(-.12,0,0)),ell(HD,(.150*k,.125*k,.115*k)),ell((-.10*k,HD[1],HD[2]+.10*k),(.030*k,.025*k,.055*k),(0,-.35,0)),ell((.10*k,HD[1],HD[2]+.10*k),(.030*k,.025*k,.055*k),(0,.35,0))]
    for x in((0,-.12*k,zb+.0*k),(0,-.10*k,zb-.05*k)):spot(c,[x],bl,(.085,.13)[owl]*k,.95)
    b=vox('b',melt(P,.035*k),(-.22*k,-.24*k,.02*k),(.22*k,.26*k,(.48,.78)[owl]*k),(.0125,.0185)[owl]*k,c);b['t']=(300,460)[owl];RULE[b.name]=chain(['body','head'],[(BON[1][2],(0,-.2,1))],.03*k)
    if owl:# pale face discs
        k0=names();fd=m_('feath.f','#e8dcc2','#cdbb98',14)
        for s in(-1,1):ball((s*.062*k,HD[1]-.105*k,HD[2]+.008*k),(.070*k,.022*k,.072*k),fd,(0,0,s*.35),seg=18)
        tag(k0,one('head'))
    ln=names();eyes(ec,er,'head',((.9,-.6,0),(.22,-1,0))[owl],c if not owl else m_('feath.l',col[1]),(.85,.55)[owl],None if not owl else'#e0a83a');k0=names();y=HD[1]-(.066,.118)[owl]*k;z=HD[2]-(.004,.022)[owl]*k;L_=(.055,.032)[owl]*k;tube([(0,y+.01*k,z),(0,y-L_*.6,z-(.002,.018)[owl]*k),(0,y-L_,z-(.008,.045)[owl]*k)],[.018*k,.012*k,.003*k],bm,2);tag(k0,one('head'))
    k0=names()
    for i in range(3):x=(i-1)*.022*k;tube([(x*.5,.12*k,zb-.02*k),(x*1.3,(.21,.19)[owl]*k,zb-(.05,.13)[owl]*k),(x*2.,(.28,.22)[owl]*k,zb-(.06,.20)[owl]*k)],[.018*k,.022*k,.010*k],wg,1)
    tag(k0,one('tail'))
    span=(.20,.225)[owl]*k
    for sd,s in(('R',-1),('L',1)):# the wing is modelled spread; standing it is folded back by its bones
        a=V3(BON[IX['wing'+sd]][2]);tp=V3(BON[IX['tip'+sd]][2]);k0=names();n=6;v=[]
        for i in range(n+1):
            t=i/n;x=a.x+s*span*1.75*t;ch=(.115,.16)[owl]*k*(1-.55*t**2);y=a.y-.012*k+.05*k*t*t
            for jj,(u,h)in enumerate(((0,.008),(.35,.014),(.75,.006),(1.+.10*(i%2),0))):v.append((x+s*.02*k*(jj==3),y+ch*u,a.z+h*k*(1-t*.6)))
        o=mesh('w',v,[(i*4+j,i*4+j+1,(i+1)*4+j+1,(i+1)*4+j)if s>0 else(i*4+j,(i+1)*4+j,(i+1)*4+j+1,i*4+j+1)for i in range(n)for j in range(3)],wg);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.014*k;tag(k0,chain(['wing'+sd,'tip'+sd],[(tuple(tp),(s,0,0))],.03*k))
        l=V3(BON[IX['leg'+sd]][2]);k0=names();tube([l,(l.x,l.y-.01*k,.02*k)],[.009*k,.008*k],bm,1);[tube([(l.x,l.y-.01*k,.012*k),(l.x+.045*k*math.sin(q),l.y-.01*k-.045*k*math.cos(q),.006*k)],[.008*k,.005*k],bm,1)for q in(-.6,0,.6,math.pi)];tag(k0,one('leg'+sd))
    rig=Rig(BON)
    def fold(f=1.):# f=1 folded at the side
        for sd,s in(('R',-1),('L',1)):rig.L[IX['wing'+sd]]=(Euler((-(.22,.80)[owl]*f,0,0)).to_quaternion()@Euler((0,0,s*1.45*f)).to_quaternion()@Euler((-1.35*f,0,0)).to_quaternion());rig.L[IX['tip'+sd]]=Euler((0,0,s*.12*f)).to_quaternion()
    def hd(y=0,p=0,r=0,l=0):rig.e('head',p,r,y);rig.e('lidR',l);rig.e('lidL',l)
    def stand(t):# short sharp turns, long holds
        y=keyed(t,[(0,0),(.10,0),(.12,.7),(.28,.7),(.30,-.4),(.44,-.4),(.46,-.9),(.60,-.9),(.62,.3),(.85,.3),(.87,0),(1,0)])*(1.,1.5)[owl];rig.off=V3((0,0,.002*k*math.sin(tau*2*t)));hd(y,.10*math.sin(tau*t),keyed(t,[(0,0),(.46,0),(.49,.35),(.58,.35),(.61,0),(1,0)]),bk2(t,.11,.45,.86)+(.35 if owl else 0));rig.e('tail',.25*max(0,1-abs(t-.7)/.03));fold(1-.06*max(0,1-abs(t-.7)/.04))
    def peck(t):d=keyed(t,[(0,0),(.12,1),(.2,.6),(.28,1),(.40,0),(.6,0),(.7,1),(.8,0),(1,0)]);rig.e('body',.75*d);rig.e('tail',-.3*d);hd(0,.5*d);fold();[rig.e('leg'+sd,-.75*d)for sd in'RL']
    def hop(t):j=max(0,math.sin(math.pi*min(1,t/.6)));rig.off=V3((0,0,.09*k*j));rig.e('body',-.12*j);hd();fold(1-.15*j);[rig.e('leg'+sd,.4*j)for sd in'RL']
    def fly(t):
        w=math.sin(tau*t);rig.off=V3((0,0,-.03*k*w));rig.e('body',.25);hd(0,-.2);rig.e('tail',.1*w)
        for sd,s in(('R',-1),('L',1)):rig.e('wing'+sd,0,-s*(.15+.75*w),0);rig.e('tip'+sd,0,-s*.55*math.sin(tau*t-.9),0);rig.e('leg'+sd,1.2)
    def glide(t):
        w=.06*math.sin(tau*t);rig.e('body',.18);hd(0,-.15)
        for sd,s in(('R',-1),('L',1)):rig.e('wing'+sd,0,-s*(.12+w),0);rig.e('tip'+sd,0,-s*(.10+w),0);rig.e('leg'+sd,1.2)
    done(name,dict(stand=record(rig,stand,72,6.),peck=record(rig,peck,24,2.),hop=record(rig,hop,10,.34,dist=round(.22*k,3)),fly=record(rig,fly,12,(.26,.55)[owl]),glide=record(rig,glide,8,1.6)),((128,96),(192,160))[owl],dict(eyew=(24,70)[owl],bead=(24,44)[owl],hl=6,feath=(60,120)[owl],beak=24))
def bee():
    B=[('body',-1,(0,0,.0)),('wingR',0,(-.018,-.01,.045)),('wingL',0,(.018,-.01,.045)),('tail',0,(0,.03,.0))];begin('bee',B);c=m_('feath','#d9a02f','#b57f1f',30);d=m_('feath.d','#33251c');w=m_('wing','#dfe6e6','#c3ced2')
    k0=names();ball((0,-.055,.004),(.034,.030,.032),d,seg=10);ball((0,-.012,.008),(.044,.036,.042),c,seg=12);tag(k0,one('body'));k0=names();ball((0,.040,.0),(.042,.030,.040),d,seg=10);ball((0,.066,-.004),(.038,.026,.036),c,seg=10);ball((0,.090,-.008),(.027,.024,.026),d,seg=8);tag(k0,one('tail'));k0=names()
    for s in(-1,1):ball((s*.022,-.072,.012),(.013,.012,.016),m_('bead','#0d0a09'),seg=8);tube([(s*.010,-.080,.022),(s*.022,-.105,.045)],[.004,.004],d,1)
    tag(k0,one('body'))
    for sd,s in(('R',-1),('L',1)):k0=names();ball((s*.062,.006,.052),(.050,.026,.004),w,(0,0,s*.35),seg=10);ball((s*.050,.040,.050),(.034,.018,.004),w,(0,0,s*.75),seg=8);tag(k0,one('wing'+sd))
    rig=Rig(BON)
    def fly(t):
        w_=math.sin(tau*4*t);rig.off=V3((0,0,.012*math.sin(tau*t)));rig.e('body',.10+.05*math.sin(tau*t));rig.e('tail',.22+.10*math.sin(tau*t+1))
        for sd,s in(('R',-1),('L',1)):rig.e('wing'+sd,0,-s*(.35+.6*w_),0)
    def stand(t):rig.e('tail',.15+.15*math.sin(tau*3*t));[rig.e('wing'+sd,0,-s*.12,-s*-.9)for sd,s in(('R',-1),('L',1))]
    done('bee',dict(fly=record(rig,fly,24,.5),stand=record(rig,stand,24,2.)),(64,64),dict(feath=60,wing=18,bead=16))
SM=dict(frog=frog,bird=lambda:bird_('bird',1.05,('#5f7a8c','#4a6374'),('#3d4f5c','#2f3d48'),'#d9a27a','#c98a3a'),owl=lambda:bird_('owl',1.,('#8a6a48','#6d5136'),('#6a4f35','#523c28'),'#d9c6a2','#b8904a',1),bee=bee)
if __name__=='__main__':
    OUT3=HERE+'out/game/'
    for n in ARG6 or SM:SM[n]()
