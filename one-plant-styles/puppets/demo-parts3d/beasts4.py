# four-legged animals from one kit: body and neck as one soft clay skin, legs that find their footholds, a face, a mane. beasts4.py NAME ...
import sys;ARG4=sys.argv[1:];sys.argv=sys.argv[:1]
_s=open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/set3.py').read().split("CLAY=[")[0];exec(_s)
exec(open(HERE+'anim.py').read());_b=open(HERE+'beasts3.py').read();exec(_b[_b.index("RULE={};"):_b.index("def goat():")].replace("RULE={};tau","RULE={};U=1.;tau"));U=1.
GL.update(hide=(8,0,40),hoof=(150,0,0),nos=(170,0,40),inner=(20,0,190),line=(0,0,60),horn=(90,0,0),glid=(10,0,60),pig=(60,0,200))
V3=Vector
def ell(c,r,rot=(0,0,0)):
    M=np.array(Euler(rot).to_matrix()).T;c=np.array(c,float);r=np.array(r,float)
    def f(x,y,z):
        q=[M[i,0]*(x-c[0])+M[i,1]*(y-c[1])+M[i,2]*(z-c[2])for i in range(3)];a=np.sqrt(sum((v/s)**2 for v,s in zip(q,r)));b=np.sqrt(sum((v/s/s)**2 for v,s in zip(q,r)))+1e-9;return a*(a-1)/b
    return f
def melt(parts,k):
    def f(x,y,z):
        d=None
        for p in parts:e=p(x,y,z);d=e if d is None else smin(d,e,k)
        return d
    return f
def bez(pts,n):# a soft line through points
    P=[V3(p)for p in pts];o=[]
    for i in range(n):
        t=i/(n-1)*(len(P)-1);k=min(int(t),len(P)-2);u=t-k;a,b,c,d=P[max(0,k-1)],P[k],P[k+1],P[min(len(P)-1,k+2)];o.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return o
def patch(m,L,col):# spots with a clear, uneven edge
    nt=m.node_tree;n=nt.nodes;l=nt.links;b=n['Principled BSDF'];tc=n.new('ShaderNodeTexCoord');no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=3.2;l.new(tc.outputs['Object'],no.inputs['Vector']);mm=n.new('ShaderNodeVectorMath');mm.operation='MULTIPLY_ADD';mm.inputs[1].default_value=(.42,)*3;l.new(no.outputs[1],mm.inputs[0]);l.new(tc.outputs['Object'],mm.inputs[2])
    for c,r in L:
        d=n.new('ShaderNodeVectorMath');d.operation='DISTANCE';d.inputs[1].default_value=[v+.21 for v in c];l.new(mm.outputs[0],d.inputs[0]);q=n.new('ShaderNodeMapRange');q.inputs[1].default_value=r;q.inputs[2].default_value=r*.90;l.new(d.outputs['Value'],q.inputs[0]);x=n.new('ShaderNodeMix');x.data_type='RGBA';l.new(q.outputs[0],x.inputs[0]);l.new(b.inputs['Base Color'].links[0].from_socket,x.inputs[6]);x.inputs[7].default_value=lin(col);l.new(x.outputs[2],b.inputs['Base Color'])
def beast(name,q):
    global BON,IX,BUD,CARDS
    CARDS.clear();RULE.clear();fresh(4);R=np.random.default_rng(len(name)*7);K=q.get('K',1.);col=q['col'];hide=mat('hide',col[0],.95,col[1],q.get('ns',3.5),0,60,0);g['hide_']=hide
    for c,r,cc,am in q.get('spots',()):spot(hide,[c],cc,r,am)
    if q.get('patch'):patch(hide,*q['patch'])
    hoof=mat('hoof',q.get('hoof','#4a4038'),.4,None,8,0,60,0);nos=mat('nos',q.get('nose','#3a2c2a'),.4,None,8,0,60,0);inn=mat('inner',q.get('inner','#c98f80'),.8,None,8,0,60,0);line=mat('line','#2c1b17',.8,None,8,0,60,0);eyew=mat('eyew','#f4efe4',.2,None,5,0,60,0);bead=mat('bead','#15100e',.1,None,5,0,60,0);hl=mat('hl','#ffffff',.3,None,5,0,60,0,emit=1);glid=mat('glid',q.get('lid',col[1]),.9,None,8,0,60,0)
    fx,fy,hx,hy=q['legs'];lz,kz,az=q['joints'];NB,HP_=V3(q['neck'][0]),V3(q['headp']);hs=q.get('hs',1.25);HM=Matrix.Translation(HP_)@Matrix.Scale(hs,4)
    BON=[('body',-1,(0,0,q['body'][0][0][2])),('neck',0,tuple(NB)),('head',1,tuple(HP_))];hv=lambda p:tuple(HP_+V3(p)*hs)
    ex,ey,ez,er=q['eye'];er*=q.get('es',1.3);ex*=1.02;E0=q['ear']
    for sd,s in(('R',-1),('L',1)):BON+=[('ear'+sd,2,hv((s*E0['at'][0],*E0['at'][1:]))),('lid'+sd,2,hv((s*ex,ey,ez)))]
    BON+=[('tail',0,tuple(q['tail'][0])),('tail2',len(BON),tuple(q['tail'][len(q['tail'])//2]))]
    for k,(x,y)in dict(FR=(-fx,fy),FL=(fx,fy),HR=(-hx,hy),HL=(hx,hy)).items():i=len(BON);b=q['bend'][0 if k[0]=='F'else 1];BON+=[('u'+k,0,(x,y,lz)),('l'+k,i,(x,y+b,kz)),('h'+k,i+1,(x,y+q.get('foot',(0,0))[0 if k[0]=='F'else 1],az))]
    IX={b[0]:i for i,b in enumerate(BON)};J=lambda n:V3(BON[IX[n]][2])
    # body and neck
    pts=q['neck'];nd=(V3(pts[-1])-V3(pts[0])).normalized();nl=(V3(pts[-1])-V3(pts[0])).length;NP=bez(pts,7);nr_=q['nr'];parts=[ell(c,r,*a)for c,r,*a in q['body']]+[ell(p,(nr_[0]*(1-i/6)+nr_[1]*i/6,)*2+((nr_[0]*(1-i/6)+nr_[1]*i/6)*1.05,))for i,p in enumerate(NP)]
    lo=[min(c[i]-r[i]*1.25 for c,r,*a in q['body'])for i in range(3)];hi=[max(c[i]+r[i]*1.25 for c,r,*a in q['body'])for i in range(3)]
    for p in NP:lo=[min(a,b-nr_[0]*1.4)for a,b in zip(lo,p)];hi=[max(a,b+nr_[0]*1.4)for a,b in zip(hi,p)]
    h=max(b-a for a,b in zip(lo,hi))/64;bd=vox('bd',melt(parts,q.get('melt',.10)),lo,hi,h,hide);bl=nl*.55
    def nrule(o,P):t=np.clip(((P-np.array(NB))@np.array(nd)+bl*.35)/bl,0,1);t=t*t*(3-2*t);return np.where(t>=1,IX['neck'],IX['body']),np.where(t>=1,0,IX['neck']),(np.where(t>=1,0,t)*255).round()
    RULE[bd.name]=nrule
    # legs: one skin from the shoulder down, hooves or paws
    for k in('FR','FL','HR','HL'):
        F=k[0]=='F';u,l,a=J('u'+k),J('l'+k),J('h'+k);rr=[a*b for a,b in zip(q['lr'][0 if F else 1],(1.,1.06,1.22,1.3,1.3))];s=-1 if k[1]=='R'else 1;top=u+V3((-s*.07*K/1.6,(.0 if F else -.03)*K,.14*K));P_=bez([top,u.lerp(l,.45),l,l.lerp(a,.5),a+V3((0,0,-.01))],9);rad=np.interp(np.linspace(0,1,9),[0,.25,.5,.75,1],rr);rad[0]*=.45;rad[1]*=.86
        SG=10;v=[];ax=V3((1,0,0))
        for i,p in enumerate(P_):
            d=(P_[min(8,i+1)]-P_[max(0,i-1)]).normalized();yy=d.cross(ax).normalized();fl=1+.35*max(0,1-i/3.)
            for j in range(SG):t=j/SG*tau;v.append(p+ax*rad[i]*math.cos(t)*(1-.12*max(0,1-i/3.))+yy*rad[i]*fl*math.sin(t))
        o=mesh('lg',[tuple(p)for p in v]+[tuple(P_[0]+V3((0,0,.02)))],[(i*SG+j,i*SG+(j+1)%SG,(i+1)*SG+(j+1)%SG,(i+1)*SG+j)for i in range(8)for j in range(SG)]+[(len(v),(j+1)%SG,j)for j in range(SG)],hide);RULE[o.name]=chain(['u'+k,'l'+k,'h'+k],[(tuple(l),tuple((a-u).normalized())),(tuple(a),(0,0,-1))],q.get('jb',.05)*K)
        k0=names();r=rr[-1]
        if q.get('paw'):
            p=q['paw'];ball((a.x,a.y-p*.45,p*.42),(p*.62,p*.95,p*.46),hide,shape=lambda x,y,z:(x,y,max(z,-.8)),seg=14);[ball((a.x+t*p*.34,a.y-p*1.22,p*.32),(p*.22,p*.30,p*.28),hide,seg=8)for t in(-1,0,1)]
        else:
            H=a.z+.01;n=12;Rg=[(1.0,H),(1.18,H*.55),(1.32,0.)];v=[(a.x+r*m*math.cos(t),a.y-(H-z)*.28+r*m*1.08*math.sin(t),z)for m,z in Rg for t in[j/n*tau for j in range(n)]];mesh('hf',v,[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n)for i in range(2)for j in range(n)]+[tuple(range(2*n,3*n))[::-1]],hoof)
        tag(k0,one('h'+k))
    # head
    k0=names();hp=[ell(c,r,*a)for c,r,*a in q['head']];lo=[min(c[i]-max(r)*1.2 for c,r,*a in q['head'])for i in range(3)];hi=[max(c[i]+max(r)*1.2 for c,r,*a in q['head'])for i in range(3)];hm=mat('hide.h',q.get('hcol',col)[0],.95,q.get('hcol',col)[1],q.get('ns',3.5),0,60,0)
    for c,r,cc,am in q.get('hspots',()):spot(hm,[c],cc,r,am)
    hf=melt(hp,q.get('hmelt',.05));hd_=vox('hd',hf,lo,hi,max(b-a for a,b in zip(lo,hi))/52,hm)
    def on(x,z,y0=-3.):# the skin of the face at x,z seen from the front
        ys=np.linspace(lo[1],hi[1],240);d=hf(np.full(240,x),ys,np.full(240,z));i=np.argmax(d<0);return V3((x,ys[i]if d[i]<0 else 0,z))
    g['on_']=on
    for s in(-1,1):
        e=V3((s*ex,ey,ez));ball(tuple(e),er,eyew,seg=16);lk=V3((s*q.get('look',.45),-1,.02)).normalized();qe=lk.to_track_quat('Z','Y').to_euler();ball(tuple(e+lk*er*.62),(er*.62,er*.62,er*.46),bead,qe,seg=14);ball(tuple(e+lk*er*1.02+V3((-er*.22,0,er*.26))),er*.13,hl,seg=6)
        ln=names();ball(tuple(e),er*1.09,glid,(q.get('lid0',-.22),s*.16,0),seg=16,shape=lambda x,y,z:(x,y,max(z,.10)));RULE[since(ln)[0].name]=one('lid'+('R'if s<0 else'L'))
        n=q.get('nos');
        if n:p=on(s*n[0],n[1]);ball(tuple(p+V3((0,.004,0))),(n[2],n[2]*.5,n[2]*.72),nos if not q.get('snout')else line,(0,0,s*.5),seg=10)
        # ears: a soft leaf with a paler inside, turned out
        Ea=E0;p=V3((s*Ea['at'][0],*Ea['at'][1:]));L_,W_=Ea['len'],Ea['w'];er_=Matrix.Translation(p)@Euler((Ea['rot'][0],s*Ea['rot'][1],s*Ea['rot'][2]),'XYZ').to_matrix().to_4x4();ln=names()
        sh=lambda x,y,z:(x*(1-.55*max(0,z)**1.5)*(1-.25*max(0,-z)),y+.0*x,z);eo=ball((0,0,L_*.46),(W_,W_*.34,L_*.56),hm if Ea.get('same',1)else mat('hide.e',Ea['col'],.95,None,5,0,60,0),seg=14,shape=sh);ei=ball((0,-W_*.20,L_*.46),(W_*.66,W_*.22,L_*.44),inn,seg=12,shape=sh)
        if Ea.get('fold'):# the tip hangs over
            for o in(eo,ei):
                bpy.context.view_layer.update()
                for v in o.data.vertices:
                    w=o.matrix_world@v.co;f=Ea['fold'];t=max(0,w.z-f*L_)
                    if t>0:w=V3((w.x,w.y-t*.85,f*L_+t*(.25-.9*t/L_)));v.co=o.matrix_world.inverted()@w
        turn(since(ln),er_);[RULE.__setitem__(o.name,one('ear'+('R'if s<0 else'L')))for o in since(ln)]
    if q.get('mouth'):
        for P in q['mouth']:tube([tuple(on(x,z)+V3((0,-.001,0)))for x,z in P],q.get('ml',.008),line,1)
    if q.get('nosepad'):c,r=q['nosepad'];ball(c,r,nos,seg=14)
    if q.get('extra'):q['extra'](on,line,nos,inn,hm)
    turn(since(k0),HM);tag(k0,one('head'))
    # tail
    k0=names();T=[V3(p)for p in q['tail']];TP=bez(T,8);tube([tuple(p)for p in TP],[np.interp(i/7,np.linspace(0,1,len(q['tr'])),q['tr'])for i in range(8)],hide,3);tr=chain(['tail','tail2'],[(tuple(J('tail2')),tuple((T[-1]-T[0]).normalized()))],.06*K);tag(k0,tr)
    def add(fn,rule):
        n=len(CARDS);fn()
        for c in CARDS[n:]:c['rule']=rule
    HR=lambda V:(IX['head'],0,0);env=dict(add=add,HR=HR,NR=lambda V:nrule(None,V),TR=lambda V:tr(None,V),bd=bd,hd=hd_,NP=NP,HP=HP_,TP=TP,R=R,IX=IX);q['hair'](env)if q.get('hair')else None
    BUD={**dict(hide=None,hoof=40,nos=40,inner=60,line=36,eyew=90,bead=44,hl=8,glid=80,horn=70),**q.get('bud',{})};tb=q.get('tris',(900,560,130))
    for o in list(meshes()):
        n=o.name;m=o.data.materials[0].name.split('.')[0]
        if m=='hide':o['t']=tb[0]if o is bd else tb[1]if o is hd_ else tb[2]
    # movements
    rig=Rig(BON);LEGS=('FR','FL','HR','HL');muz=hv(q['muz']);z0=q['body'][0][0][2]
    def foot(k,y=0,z=0,p=0,x=0):a=J('h'+k);rig.ik('u'+k,'l'+k,'h'+k,a+V3((x*(-1 if k[1]=='R'else 1),y,z)),(0,q['pole'][0 if k[0]=='F'else 1],.0),Euler((p,0,0)).to_quaternion())
    def hd(np_,hp,yaw=0,roll=0,ear=0,lid=0,tail=0,tl=0,nz=0):
        rig.e('neck',np_,0,nz);rig.e('head',hp,roll,yaw);rig.e('tail',tl,0,tail);rig.e('tail2',tl*.6,0,tail*1.3)
        for sd,s in(('R',-1),('L',1)):rig.e('ear'+sd,-abs(ear)*.3,s*ear,0);rig.e('lid'+sd,lid)
    bk=lambda t,*a:max([0]+[(.6,1.)[abs(t-x)<.010]*(abs(t-x)<.022)for x in a])*1.25
    st=q.get('lively',1.);cl=q.get('curl',0)
    def stand(t):# the weight rests on three legs, then on the others; long holds
        b=math.sin(tau*2*t);w=keyed(t,[(0,1),(.44,1),(.52,-1),(.94,-1),(1,1)]);yaw=keyed(t,[(0,.0),(.10,.0),(.15,.42),(.36,.42),(.41,.10),(.60,.10),(.65,-.45),(.88,-.45),(.94,0),(1,0)]);nod=keyed(t,[(0,0),(.12,0),(.15,.05),(.40,.05),(.43,-.05),(.62,-.05),(.66,.07),(1,0)]);rig.off=V3((.022*K*w,0,.004*K*b-.010*K));rig.e('body',.0,.018*w,.02*w);hd(.02*b+nod,-nod*.4,yaw*.7,-.10*yaw,.35*max(0,1-abs(t-.27)/.02,1-abs(t-.30)/.015)*(1)+.2*max(0,1-abs(t-.77)/.03),bk(t,.13,.42,.63,.90),.45*math.sin(tau*8*t)*max(0,1-abs(t-.2)/.10,1-abs(t-.75)/.09)*st,cl,yaw*.3)
        for k in LEGS:rest=(k=='HL')==(w>0)and k in('HL','HR');r=max(0,(w if k=='HL'else -w))if k[0]=='H'else 0;foot(k,-.03*K*r,.018*K*r,.30*r)
    LL=lz-az
    def gait(ph,ST,A,lift,bob,bobf,sway,pitch,nod,lean=0,ears=.1,up=0,tuck=.5,low=-.02,susp=0):
        def f(t):
            rig.off=V3((-sway*math.sin(tau*(t+.02)),0,low*LL-bob*math.cos(tau*bobf*t)));rig.e('body',lean+pitch*math.sin(tau*(bobf if susp==0 else 1)*t+1.2),.6*sway/K*math.sin(tau*t),.035*math.cos(tau*t));hd(-lean+nod*math.sin(tau*bobf*t+.6)-pitch*math.sin(tau*t+1.2)*(susp>0),-nod*.8*math.sin(tau*bobf*t+.2),0,0,ears*math.sin(tau*bobf*t),bk(t,.55),.16*math.sin(tau*t+.8),cl+.12*math.sin(tau*2*t),-.03*math.cos(tau*t))
            for k in LEGS:
                u=(t+ph[k])%1;x0=0.
                if u<ST:v=u/ST;e=max(0,(v-.72)/.28);foot(k,-A+2*A*v,.10*az*0+.030*K*e*e,.55*e*e)
                else:v=(u-ST)/(1-ST);m=sm(v)*.6+v*.4;foot(k,A-2*A*m,.030*K*(1-v)**2+lift*math.sin(math.pi*v)**.9*(1.1 if k[0]=='F'else .9),.55*(1-v)**1.5+tuck*math.sin(math.pi*v)*(1 if k[0]=='F'else .8)-.10*sm((v-.7)/.3))
        return f
    A=LL*q.get('step',.34);ST=.62;WP=dict(HL=0,FL=.76,HR=.5,FR=.26);wl=q.get('wt',1.15);mv=dict(stand=record(rig,stand,96,8.),walk=record(rig,gait(WP,ST,A,LL*.17,.012*K,2,.020*K,.012,.06,low=-.035),24,wl,dist=round(2*A/ST*U,4)))
    if q.get('hop'):
        A2=LL*.75;mv['run']=record(rig,gait(dict(HL=0,HR=.02,FL=.45,FR=.52),.34,A2,LL*.45,.07*K,1,.0,.28,.10,susp=1,low=.02,ears=.25),16,.42,dist=round(2*A2/.34*U*.9,4))
    else:
        A2=LL*.44;mv['trot']=record(rig,gait(dict(FR=0,HL=.03,FL=.5,HR=.53),.45,A2,LL*.26,.030*K,2,.008*K,.015,.05,low=-.04,tuck=.8),16,wl*.52,dist=round(2*A2/.45*U,4));A3=LL*.62;mv['run']=record(rig,gait(dict(HR=0,HL=.13,FR=.42,FL=.58),.30,A3,LL*.34,.055*K,1,.0,.085,.13,susp=1,low=-.05,ears=.3,tuck=.95),16,wl*.40,dist=round(2*A3/.30*U,4))
    # grazing: the neck goes down until the mouth touches the ground
    def low_(z,yw=0,ch=0):
        best=None
        for a in np.linspace(.2,2.5,60):
            rig.reset();rig.off=V3((0,0,-.05*LL));rig.e('body',.05);hp=-a*q.get('hback',.72)+ch;rig.e('neck',a);rig.e('head',hp);p=rig.pos(IX['head'],muz);e=abs(p.z-z)
            if best is None or e<best[0]:best=(e,a,hp)
        return best[1:]
    Ea1,Ea2,Ea3=low_(.03*K),low_(.07*K),low_(.40*z0)
    def eat(t):
        c=.5+.5*math.sin(tau*5*t);pull=keyed(t,[(0,0),(.40,0),(.46,1),(.52,.2),(.60,0),(1,0)]);a=[x*(1-m)+y*m for m in(min(1,.25*c+pull),)for x,y in zip(Ea1,Ea2)];rig.off=V3((.01*K*math.sin(tau*t),0,-.05*LL));rig.e('body',.05);hd(a[0],a[1]+.03*c,.16*keyed(t,[(0,-1),(.35,-1),(.5,1),(.9,1),(1,-1)]),.05*c,.10*c,bk(t,.2,.7),.4*math.sin(tau*3*t)*st,cl,.14*keyed(t,[(0,-1),(.35,-1),(.5,1),(.9,1),(1,-1)]))
        for k in LEGS:foot(k,(-.14 if k=='FR'else .08 if k=='FL'else 0)*LL)
    mv['eat']=record(rig,eat,48,4.)
    bz=min(c[2]-r[2]for c,r,*_ in q['body'])
    def lie(t):
        b=math.sin(tau*t);rig.off=V3((0,0,-bz+.02*K+.004*K*b));rig.e('body',0,.05,0);hd(.10+.02*b+q.get('lien',0),.0,.35,0,.0,bk(t,.3,.62),0,cl,.25)
        for k in LEGS:F=k[0]=='F';foot(k,(.30 if F else -.30)*LL+(0 if F else -.12*LL),.02*K,(1.3 if F else -.2),x=.10*LL)
    mv['lie']=record(rig,lie,24,4.)
    if q.get('pet',1):
        def pet(t):a=keyed(t,[(0,0),(.18,1),(.8,1),(1,0)]);rig.off=V3((.02*a,0,-.012*K*a));hd(-.10*a+.05*math.sin(tau*3*t)*a,.05,.25*a,.22*a,.3*a,min(1,a*1.1),.6*math.sin(tau*5*t)*a*st,cl);[foot(k)for k in LEGS]
        mv['pet']=record(rig,pet,28,2.2,loop=0)
    # packing
    global objs
    objs=[];FA=None
    for o in list(meshes()):m=o.data.materials[0].name.split('.')[0];n0=o.name;f=freeze(o,tris=o.get('t')or BUD.get(m));RULE[f.name]=RULE[n0];objs.append(f)
    cull([[o for o in objs if RULE[o.name](o,np.zeros((2,3)))[0]is not None and np.ravel(RULE[o.name](o,np.array([o.matrix_world@v.co for v in o.data.vertices]))[0])[0]in[IX[n]for n in('head','earR','earL','lidR','lidL')]]]);objs=[o for o in objs if len(o.data.polygons)];tot={}
    for o in objs:m=o.data.materials[0].name.split('.')[0];tot[m]=tot.get(m,0)+sum(len(p.vertices)-2 for p in o.data.polygons)
    W,H=q.get('tex',(320,256));lk=q.get('lk',{});KW=W;W2=W+(128 if lk else 0);reg={m:[(KW+2+(i%2)*63,3+j*128+(i//2)*62,60,58)for i in range(4)]for j,m in enumerate(lk)};unwrap(objs,lambda o:dict(eyew=1.5,bead=1.5,glid=1.3,nos=1.4,line=.8,inner=.8,hoof=.8).get(o.data.materials[0].name.split('.')[0],1.45 if o.data.materials[0].name=='hide.h'else 1.));plain();cycles(16);live(objs,name,KW,H,int(os.environ.get('SPP',32)),.42)
    for o in objs:u=o.data.uv_layers[0].data;a=np.zeros(len(u)*2,np.float32);u.foreach_get('uv',a);a[0::2]*=KW/W2;u.foreach_set('uv',a)
    pack(name,[rows(o,RULE[o.name])for o in objs],ribbons(lambda c,V:c['rule'](V),reg,W2,H,.9)if CARDS else[],BON,mv,1,U,dict(w=W2,h=H,solid=name+'_b.png',kw=KW,locks=reg))
    d=dict(np.load(OUT3+name+'.npz'));m=json.loads(str(d['meta']));m['mouth']=list(muz);m['seat']=q.get('seat');d['meta']=json.dumps(m);np.savez_compressed(OUT3+name+'.npz',**d);print(name,tot,'cards',len(CARDS),{k:(v.get('dist'),v['len'])for k,v in mv.items()},flush=True)
def strip(E,P,out,L,w,m,rule,n=2,fall=.8,lean=(0,0,0),seed=0,kk=4):# locks along a line: mane, forelock, tail tuft
    R=np.random.default_rng(seed+5);cs=[]
    for i,p in enumerate(P):
        for s in range(n):
            sd=(s-(n-1)/2)*2/max(1,n-1)if n>1 else 0;d=(V3(out)+V3((sd*.8,0,0))+V3(lean)+V3(R.normal(0,.14,3).tolist())).normalized();l=L*R.uniform(.8,1.2);Q=[np.array(V3(p)+d*l*t*(1-.35*t)+V3((sd*.25*l*t,0,-fall*l*t*t)))for t in np.linspace(0,1,kk)];card(Q,np.cross(d,(1,0,.01)if abs(d.x)<.7 else(0,1,0))+R.normal(0,.3,3),w*R.uniform(.85,1.2),int(R.integers(0,8)),np.array([sd,-.1,.6]),(.6,1.),m,(1,.85));CARDS[-1]['rule']=rule
def horse_hair(m,L,w,tl,upright=0):
    def f(e):
        NP=e['NP'];P=[p+V3((0,.0,0))for p in bez([NP[0]+V3((0,.10,.20)),NP[3]+V3((0,.13,.12)),NP[6]+V3((0,.10,.16))],13)]
        strip(e,P,(.0,.35,.8 if upright else .55),L,w,m,e['NR'],4 if not upright else 3,.2 if upright else 1.25,(0,0,0),1);H=e['HP'];strip(e,[H+V3((x,.0,.21))for x in(-.03,.03)]*2,(0,-.8,.35),L*.8,w,m,e['HR'],2,.7,(0,0,0),2);strip(e,e['TP'][(2 if not upright else 5):],(0,.35,-1),tl,w*1.1,m,e['TR'],3,.3,(0,0,0),3)
    return f
# ---- the animals. measures in tiles, front to -y
HORSE=dict(K=1.7,col=('#8a5a38','#6f4529'),spots=[((0,-.2,.62),.35,'#a9784e',.5)],hspots=[((0,-.42,-.18),.17,'#caa58a',.8),((0,-.14,.10),.055,'#efe3cf',.95)],inner='#b98a74',
 body=[((0,.0,1.30),(.35,.62,.36)),((0,-.42,1.33),(.31,.36,.38)),((0,.48,1.36),(.34,.36,.36))],melt=.14,legs=(.20,-.50,.20,.56),joints=(1.12,.60,.17),bend=(-.03,.09),foot=(0,.02),pole=(-1,1),lr=((.17,.125,.085,.062,.066),(.21,.155,.088,.064,.068)),
 neck=[(0,-.52,1.50),(0,-.72,1.78),(0,-.86,2.02)],nr=(.27,.165),headp=(0,-.88,2.08),head=[((0,-.02,.02),(.155,.20,.185)),((0,-.22,-.10),(.12,.22,.14),(.55,0,0)),((0,-.40,-.23),(.115,.13,.115))],hmelt=.09,eye=(.115,-.12,.075,.060),look=.75,nos=(.055,-.20,.022),mouth=[[(-.085,-.275),(-.04,-.292),(0,-.296),(.04,-.292),(.085,-.275)]],ear=dict(at=(.075,.05,.17),len=.20,w=.052,rot=(.10,.22,-.2)),muz=(0,-.50,-.30),
 tail=[(0,.80,1.50),(0,.93,1.42),(0,.98,1.25),(0,.98,1.08)],tr=(.06,.05,.035,.02),hoof='#3f342c',hair=horse_hair('gw@3c281e',.30,.11,.62),lk={'gw@3c281e':1},seat=[0,.02,1.33],step=.36,wt=1.25,tris=(1000,600,150),tex=(384,288))
def cow_x(on,line,nos,inn,hm):
    hn=mat('horn','#d9c9a4',.5,'#a8906a',6,0,60,0)
    for s in(-1,1):tube([(s*.10,.06,.13),(s*.19,.05,.17),(s*.26,.02,.24),(s*.255,-.01,.32)],[.036,.032,.022,.008],hn,3)
COW=dict(K=1.6,col=('#e6dccb','#d6c8b2'),ns=2,patch=([((.42,.02,1.22),.36),((-.42,-.32,1.18),.33),((-.36,.56,1.32),.36),((.30,-.62,1.36),.25),((.36,.66,1.02),.27),((-.2,.12,1.55),.22)],'#4a332a'),lid='#3b2822',hcol=('#4a332a','#3b2822'),hspots=[((0,-.20,.14),.13,'#e6dccb',1.),((0,-.34,-.13),.15,'#d8a493',.95)],inner='#d8a493',nose='#7a4d45',
 body=[((0,.05,1.12),(.42,.66,.40)),((0,-.45,1.12),(.34,.36,.40)),((0,.52,1.18),(.38,.34,.36))],melt=.12,legs=(.23,-.48,.23,.58),joints=(.90,.48,.15),bend=(-.02,.07),foot=(0,.02),pole=(-1,1),lr=((.17,.125,.088,.070,.075),(.20,.15,.092,.072,.078)),
 neck=[(0,-.58,1.22),(0,-.76,1.36),(0,-.90,1.46)],nr=(.27,.20),headp=(0,-.94,1.52),head=[((0,-.03,.03),(.18,.19,.17)),((0,-.20,-.06),(.145,.18,.135)),((0,-.31,-.13),(.155,.12,.105))],hmelt=.07,eye=(.135,-.13,.07,.060),look=.6,nos=(.075,-.10,.026),mouth=[[(-.10,-.175),(-.05,-.196),(0,-.186),(.05,-.196),(.10,-.175)]],ear=dict(at=(.155,.05,.08),len=.22,w=.07,rot=(-.2,1.45,.15)),muz=(0,-.40,-.20),
 tail=[(0,.86,1.38),(0,.95,1.25),(0,.96,1.0),(0,.95,.72)],tr=(.04,.03,.022,.018),hoof='#3f342c',extra=cow_x,hair=lambda e:(strip(e,[e['HP']+V3((x,.0,.21))for x in(-.05,0,.05)],(0,-.8,.3),.15,.09,'gw@e6d8c2',e['HR'],2,.6,seed=2),strip(e,[e['TP'][-1]]*4,(0,.1,-1),.26,.09,'gw@4a332a',e['TR'],2,.1,seed=3)),lk={'gw@e6d8c2':1,'gw@4a332a':1},seat=[0,.0,1.18],step=.32,wt=1.5,tris=(950,600,140),tex=(384,288),bud={'horn':60})
DONKEY=dict(K=1.3,col=('#8b8580','#746e6a'),spots=[((0,-.05,.62),.30,'#d9d2c6',.9)],hspots=[((0,-.36,-.17),.13,'#e2dace',.95),((.11,-.13,.075),.075,'#d9d2c6',.7),((-.11,-.13,.075),.075,'#d9d2c6',.7)],inner='#cbb3a6',
 body=[((0,.0,.97),(.30,.50,.31)),((0,-.34,.98),(.255,.28,.31)),((0,.38,1.0),(.28,.28,.29))],melt=.11,legs=(.16,-.38,.16,.44),joints=(.82,.45,.13),bend=(-.02,.06),foot=(0,.015),pole=(-1,1),lr=((.13,.10,.066,.050,.054),(.16,.12,.070,.052,.056)),
 neck=[(0,-.42,1.10),(0,-.56,1.30),(0,-.66,1.45)],nr=(.20,.14),headp=(0,-.68,1.50),head=[((0,-.02,.02),(.15,.18,.165)),((0,-.19,-.08),(.115,.19,.125),(.5,0,0)),((0,-.33,-.17),(.11,.11,.10))],hmelt=.08,eye=(.11,-.115,.07,.056),look=.65,nos=(.05,-.145,.019),mouth=[[(-.08,-.205),(-.04,-.222),(0,-.226),(.04,-.222),(.08,-.205)]],ear=dict(at=(.075,.05,.14),len=.38,w=.065,rot=(.05,.34,-.2)),muz=(0,-.41,-.23),
 tail=[(0,.62,1.10),(0,.71,1.02),(0,.73,.85),(0,.72,.66)],tr=(.035,.028,.020,.015),hair=horse_hair('gw@4c4541',.15,.09,.24,1),lk={'gw@4c4541':1},seat=[0,.03,.96],step=.34,wt=1.1,tris=(850,520,130),tex=(320,256))
def pig_x(on,line,nos,inn,hm):
    ball((0,-.315,-.04),(.092,.045,.080),inn,seg=20,shape=lambda x,y,z:(x,max(y,-.55),z))
    for s in(-1,1):ball((s*.034,-.341,-.038),(.014,.007,.023),line,seg=8)
PIG=dict(K=.85,col=('#dba08f','#c98876'),patch=([((.26,.20,.58),.19),((-.26,-.05,.62),.16),((-.2,.36,.40),.12)],'#6a4a44'),hspots=[],lid='#c98876',inner='#cf8576',body=[((0,.02,.47),(.27,.42,.26)),((0,-.24,.47),(.24,.24,.24)),((0,.28,.49),(.25,.24,.24))],melt=.09,legs=(.14,-.24,.14,.30),joints=(.34,.19,.075),bend=(-.01,.03),foot=(0,.01),pole=(-1,1),lr=((.11,.085,.062,.052,.050),(.13,.10,.066,.054,.050)),
 neck=[(0,-.34,.52),(0,-.42,.55),(0,-.48,.57)],nr=(.20,.18),headp=(0,-.50,.58),head=[((0,-.02,.02),(.175,.18,.165)),((0,-.18,-.03),(.115,.15,.10))],hmelt=.07,eye=(.085,-.145,.075,.036),look=.4,mouth=[[(-.10,-.085),(-.06,-.115),(0,-.125),(.06,-.115),(.10,-.085)]],ear=dict(at=(.10,.02,.13),len=.17,w=.075,rot=(.35,.42,-.3),fold=.45),muz=(0,-.36,-.10),extra=pig_x,
 tail=[(0,.51,.58),(.03,.57,.62),(.0,.60,.68),(-.035,.575,.65),(-.01,.61,.60)],tr=(.018,.016,.014,.012,.009),hoof='#6d4a42',step=.36,wt=.85,tris=(800,520,110),tex=(256,224),curl=.0)
def tongue(on,line,nos,inn,hm):ball((.0,-.30,-.135),(.028,.045,.012),inn,(.5,0,0),seg=10)
DOG=dict(K=.8,col=('#b98a55','#9f7140'),spots=[((0,-.42,.50),.27,'#e9dcc4',1.)],hspots=[((0,-.24,-.05),.11,'#efe4cf',.95),((0,-.13,.13),.035,'#efe4cf',.9)],nose='#221a18',body=[((0,.02,.56),(.165,.32,.165)),((0,-.22,.57),(.165,.20,.185)),((0,.24,.57),(.15,.17,.16))],melt=.07,legs=(.10,-.24,.10,.30),joints=(.47,.25,.055),bend=(.015,.05),foot=(0,.03),pole=(1,1),lr=((.095,.070,.045,.036,.040),(.12,.085,.046,.036,.040)),paw=.075,
 neck=[(0,-.32,.66),(0,-.40,.76),(0,-.45,.84)],nr=(.13,.12),headp=(0,-.47,.90),head=[((0,-.01,.03),(.15,.155,.14)),((0,-.17,-.045),(.080,.125,.070)),((0,-.10,-.02),(.11,.11,.09))],hmelt=.05,eye=(.062,-.118,.065,.036),look=.25,nosepad=((0,-.292,-.010),(.034,.026,.026)),mouth=[[(-.062,-.062),(-.032,-.088),(0,-.074),(.032,-.088),(.062,-.062)]],ear=dict(at=(.105,.0,.12),len=.19,w=.062,rot=(.15,.75,-.2),fold=.40,same=0,col='#8a5e33'),muz=(0,-.27,-.10),
 tail=[(0,.38,.64),(0,.50,.74),(0,.53,.90),(0,.45,1.0)],tr=(.040,.036,.030,.015),step=.42,wt=.72,tris=(750,520,110),tex=(256,256),hair=lambda e:(strip(e,[p for p in e['TP'][2:]for _ in(0,1)],(0,.5,-.1),.13,.08,'gw@c79a63',e['TR'],2,.4,seed=3),e['add'](lambda:coat(e['bd'],40,.15,.10,'gw@e9dcc4',(0,-.1,-1),6,.16,(.8,1.),.015,mask=lambda p:(p[:,1]<-.33)&(p[:,2]<.78)),e['NR'])),lk={'gw@c79a63':1,'gw@e9dcc4':1},lively=1.5)
FOX=dict(K=.65,col=('#b8602f','#9c4c22'),spots=[((0,-.36,.34),.13,'#efe6d8',.95)],hspots=[((0,-.20,-.07),.085,'#efe6d8',.95),((.09,-.08,-.05),.06,'#efe6d8',.8),((-.09,-.08,-.05),.06,'#efe6d8',.8)],nose='#1c1614',inner='#e8d8c4',body=[((0,.02,.40),(.115,.28,.115)),((0,-.20,.41),(.115,.16,.13)),((0,.21,.41),(.11,.14,.115))],melt=.06,legs=(.07,-.20,.07,.25),joints=(.33,.18,.042),bend=(.01,.04),foot=(0,.02),pole=(1,1),lr=((.07,.050,.030,.024,.028),(.085,.060,.032,.025,.028)),paw=.050,
 neck=[(0,-.28,.47),(0,-.34,.54),(0,-.38,.59)],nr=(.095,.085),headp=(0,-.40,.63),head=[((0,-.01,.02),(.125,.115,.10)),((0,-.13,-.035),(.052,.12,.042)),((0,-.05,-.03),(.10,.09,.065))],hmelt=.04,eye=(.055,-.092,.045,.027),look=.3,nosepad=((0,-.250,-.028),(.020,.016,.016)),mouth=[[(-.036,-.052),(-.018,-.064),(0,-.056),(.018,-.064),(.036,-.052)]],ml=.005,ear=dict(at=(.075,.01,.085),len=.14,w=.050,rot=(.05,.25,-.15)),muz=(0,-.24,-.06),
 tail=[(0,.32,.42),(0,.46,.38),(0,.62,.32),(0,.78,.33)],tr=(.045,.075,.085,.02),step=.45,wt=.62,tris=(600,460,100),tex=(224,256),hair=lambda e:(strip(e,e['TP'][1:6],(0,1,.05),.17,.10,'gw@b8602f',e['TR'],5,.1,seed=3),strip(e,e['TP'][6:]*2,(0,1,.05),.15,.09,'gw@efe6d8',e['TR'],4,.1,seed=4)),lk={'gw@b8602f':1,'gw@efe6d8':1})
def bun(K,col,ear,belly):
    k=K;return dict(K=K,col=col,spots=[((0,-.13*k,.14*k),.12*k,belly,.9)],hspots=[((0,-.11*k,-.04*k),.05*k,belly,.9)],nose='#b9776c',inner='#d8a79a',body=[((0,.06*k,.19*k),(.13*k,.19*k,.145*k)),((0,-.10*k,.18*k),(.10*k,.12*k,.11*k))],melt=.05*k,legs=(.06*k,-.12*k,.095*k,.15*k),joints=(.15*k,.085*k,.022*k),bend=(.0,-.03*k),foot=(0,-.02*k),pole=(1,-1),lr=((.045*k,.036*k,.026*k,.022*k,.022*k),(.080*k,.070*k,.034*k,.026*k,.026*k)),paw=.040*k,
 neck=[(0,-.16*k,.24*k),(0,-.19*k,.29*k),(0,-.21*k,.32*k)],nr=(.075*k,.070*k),headp=(0,-.22*k,.34*k),head=[((0,-.01*k,.02*k),(.095*k,.105*k,.09*k)),((0,-.085*k,-.01*k),(.055*k,.055*k,.05*k))],hmelt=.03*k,eye=(.068*k,-.055*k,.045*k,.026*k),look=.75,nosepad=((0,-.140*k,.006*k),(.015*k,.010*k,.011*k)),mouth=[[(-.026*k,-.020*k),(-.012*k,-.032*k),(0,-.024*k),(.012*k,-.032*k),(.026*k,-.020*k)]],ml=.004*k,ear=dict(at=(.036*k,.03*k,.085*k),len=ear*k,w=.034*k,rot=(.22,.14,-.1)),muz=(0,-.14*k,-.03*k),
 tail=[(0,.23*k,.20*k),(0,.26*k,.22*k),(0,.28*k,.24*k)],tr=(.045*k,.045*k,.02*k),step=.5,wt=.5,tris=(420,380,80),tex=(160,128),bud=dict(eyew=60,glid=50,inner=36,bead=30,line=20),hop=1,jb=.02,hair=lambda e:strip(e,[e['TP'][5]]*4,(0,.7,.4),.07*k,.07*k,'gw@f0e8da',e['TR'],3,.0,seed=3,kk=3),lk={'gw@f0e8da':1})
LIST=dict(horse=HORSE,cow=COW,donkey=DONKEY,pig=PIG,dog=DOG,fox=FOX,rabbit=bun(1.,('#a8988a','#8f7f70'),.19,'#ece4d8'),hare=bun(1.35,('#a07c52','#82623e'),.25,'#ece0cc'))
if __name__=='__main__':
    OUT3=HERE+'out/game/'
    for n in ARG4 or LIST:t0=time.time();beast(n,LIST[n]);print(n,round(time.time()-t0,1),'s')
