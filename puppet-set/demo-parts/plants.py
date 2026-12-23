import sys,os;ARG=sys.argv[1:]
exec(open(__file__.rsplit('/',1)[0]+'/lib.py').read());g=globals();import bpy;from mathutils import Vector,Matrix,Euler
U=.86 # tiles in a unit
_leaf=cut("leaf=mat('leaf'","for a in((-.7,-.4,.9)");_pm="soil=mat('soil','#4b3021',1,'#2f1d15',14,1,40,.1);stem=mat('stem','#6f9a45',.8,'#527a35',9,.3,80,.4)\n"+cut("bell=mat('bell'","for(sx,sy,h,dx,dy)in")
frostd="frost=hairmat('frost','#ffffff','#e3ecf8')\n"
def snowcap(p,r,l=.1):return ball(p,r,snow,lump=l,seg=26)
def skirt(w,d,h=.09,n=9,seed=0,jag=.25):# a drift of cotton snow that things stand in
    q=np.random.default_rng(seed+3);P=[]
    for i in range(n):t=(i+.5)/n*2-1;P.append(((t*w*.82+q.normal(0,.03)*w,q.normal(0,.25)*d,-.35*h),(w/n*q.uniform(1.1,1.9)+.05,d*q.uniform(.7,1.05),h*q.uniform(.9,1.5)*(1-.55*t*t)+.03)))
    o=clay(P,snow,max(.012,w/70),10);fuzz(o,int(2500*min(5,w)),.022,hairmat('cotton','#ffffff','#dce8f8'),curl=.5,r=.0025,rough=.9);return o
def plant(st):
    run(_leaf);run(_pm);ball((0,0,-.01),(.30,.2,.045),soil,lump=.09)
    q=np.random.default_rng(5)
    for i in range(9):a=q.uniform(0,6.28);ball((.26*math.cos(a),.17*math.sin(a),.02),q.uniform(.015,.035),soil,seg=10)
    if st==0:
        tube([(0,0,0),(.005,0,.1),(0,0,.17)],[.016,.014,.012],stem,3)
        for a in(-.5,2.7,1.2):fleaf((0,0,.16),(math.cos(a),math.sin(a)-.3,0),.2,.055,.8)
        return
    n,L=((6,.24),(8,.31),(9,.35))[st-1]
    for i in range(n):a=i/n*6.283+.3;fleaf((0,0,.04+.02*(i%3)),(math.cos(a),math.sin(a),0),L+.07*(i%3),.06+.012*st,.75+.2*(i%2))
    if st==1:
        for dx,h in((.05,.42),(-.09,.34)):
            tube([(0,0,0),(dx*.4,0,h*.5),(dx,0,h)],[.018,.016,.01],stem,3)
            for k,z in((1,.55),(-1,.75),(1,.97)):fleaf((dx*z,0,h*z),(k,-.5,0),.15,.045,.8)
        return
    for j,(sx,sy,h,dx,dy)in enumerate([(0,0,1.22,.2,-.12),(-.05,.03,.98,-.22,-.06),(.04,-.03,.72,.27,-.16),(.02,.05,1.12,.40,.05)]):
        if st==2:h*=.78
        a=Vector((sx,sy,0));e=Vector((sx+dx,sy+dy,h-.12));tube([a,a+Vector((-dx*.12,0,h*.5)),a+Vector((dx*.12,dy*.2,h*1.0)),a+Vector((dx*.75,dy*.8,h*1.08)),e],[.021,.019,.016,.013,.01],stem,4)
        for z,k,l in((.42,-1,.2),(.62,1,.16))+(((.8,-1,.14),)if st==2 else()):fleaf(a+Vector((0,0,h*z)),(k*dx,-.35,0),l,.048,.5)
        if st==2:
            for k in(-1,1):fleaf(e,(k,-.3,0),.1,.032,.2)
            continue
        v=[];f=[];K=40
        for J in range(8):
            t=J/7;R=.022+.11*t**.75+.02*t**6
            for i in range(K):q=i/K*6.283;k=1+.1*t*math.cos(q*5);v.append((R*k*math.cos(q),R*k*math.sin(q),-.155*t-.028*(t**4)*math.cos(q*5)))
        for J in range(7):
            for i in range(K):f.append((J*K+i,(J+1)*K+i,(J+1)*K+(i+1)%K,J*K+(i+1)%K))
        k0={o.name for o in C};o=mesh('bell',v,f,bell);x=o.modifiers.new('s','SOLIDIFY');x.thickness=.01;tube([Vector(v[7*K+i%K])for i in range(0,K+1,2)],.007,rim,2)
        turn(since(k0),Matrix.Translation(e+Vector((0,0,.02)))@Euler((.1,dx*.5,0)).to_matrix().to_4x4())
def tuft(n,L,wd,a,b,seed=1,out=.45,heads=None,snowy=.0,r=.008,cut_=0):# grass of raffia
    q=np.random.default_rng(seed);x=q.normal(0,wd*.33,n);y=q.normal(0,wd*.18,n);d=np.stack([x/wd*1.3*out+q.normal(0,.16,n),-.1+q.normal(0,.16,n),np.ones(n)],1);ln=L*q.uniform(.55,1.1,(n,1))*(1-.35*np.abs(x[:,None])/wd);k=7;P=np.zeros((n,k,3));b0=np.stack([x,y,np.full(n,-.03)],1);s=np.sign(d[:,:1])
    for i in range(k):t=i/(k-1);P[:,i]=b0+d*ln*t+np.concatenate([s*.28,np.zeros((n,1)),np.full((n,1),-.22)],1)*ln*t**2.4
    strands(P,hairmat('gr',a,b,.8),r,r*(.9 if cut_ else .35))
    if heads:
        m=hairmat('hd',*heads);N=[]
        for i in q.choice(n,n//5,replace=False):
            e=P[i,-1];dd=P[i,-1]-P[i,-2];dd/=np.linalg.norm(dd)
            for j in range(14):c=e-dd*j*.009;o=q.normal(0,1,3)*.6+dd;o/=np.linalg.norm(o);N.append([c,c+o*.02,c+o*.04+np.array([0,0,-.005])])
        strands(np.array(N),m,.005,.002)
    if snowy:
        i=q.choice(n,int(n*snowy));u=P[i][:,3:6].copy();u[:,:,2]+=.012;strands(u,hairmat('frost','#ffffff','#e3ecf8'),r*1.1,r)
    skirt(wd*.8,.09,.05,6,seed)
def bush(seed=2):
    run(_leaf);q=np.random.default_rng(seed);tw=mat('twig','#6d4a34',.8,'#4a3020',9,.4,60,.1);bs=[]
    for i in range(9):
        a=(i-4)/4*1.0+q.normal(0,.08);h=q.uniform(.5,.78)*(1-.25*abs(a));p=[Vector((0,0,0)),Vector((math.sin(a)*h*.35,q.normal(0,.05),h*.5)),Vector((math.sin(a)*h*.95,q.normal(0,.12)-.03,h))];tube(p,[.018,.013,.007],tw,3)
        for j in range(6):
            t=.4+j*.12;c=p[1].lerp(p[2],(t-.4)/.6)+Vector((q.normal(0,.05),-.03+q.normal(0,.04),q.normal(0,.03)));ball(c,q.uniform(.026,.036),berry_,seg=14)if j%2==0 else fleaf(c,(q.normal(0,1),-.6,0),.11,.036,.5)
    for i in range(4):snowcap((q.uniform(-.3,.3),-.02,q.uniform(.5,.68)),(.075,.05,.026))
    skirt(.42,.12,.08,6,seed)
def heads(seed,n=9,L=.8):
    q=np.random.default_rng(seed);tw=mat('st','#a58a5e',.9,'#7d6440',9,.3,60,.3);h1=hairmat('u','#cdb487','#8d6f45');cn=mat('cn','#6f4e33',.9,'#4e3524',20,.8,60,.2)
    for i in range(n):
        a=(i-(n-1)/2)/(n/2)*.55+q.normal(0,.05);h=L*q.uniform(.6,1.05);y=q.normal(0,.06);e=Vector((math.sin(a)*h*.8,y-.02,h));tube([(a*.12,y,0),(math.sin(a)*h*.3,y,h*.55),e],[.012,.01,.007],tw,3)
        ball(e,(.045,.045,.03),cn,(q.normal(0,.3),q.normal(0,.3),0),seg=18);u=q.uniform(0,6.28,60);P=np.zeros((60,3,3));
        for k in range(3):t=k/2;P[:,k]=np.array(e)+np.stack([np.cos(u)*(.035+.07*t),np.sin(u)*(.035+.07*t),-.005+.045*t-.03*t*t+q.normal(0,.006,60)],1)
        strands(P,h1,.007,.004);snowcap(e+Vector((0,0,.032)),(.04,.036,.022),.05)
    skirt(.34,.1,.07,6,seed)
def fir(seed):# a cushion of evergreen needles under snow
    q=np.random.default_rng(seed);n=3800;a=q.uniform(-1.45,1.45,n);z=q.random(n);y=q.uniform(-.13,.13,n);m=np.round(a*4)/4;b=np.stack([np.sin(m)*.33*z,y,.04+np.cos(m)*.42*z],1);d=np.stack([np.sin(m)*.7+q.normal(0,.6,n),q.normal(0,.6,n)-.2,np.cos(m)*.7+q.normal(0,.5,n)],1);d/=np.linalg.norm(d,axis=1)[:,None];P=np.stack([b+d*.1*t+np.array([0,0,-.03])*t*t for t in(0,.5,1)],1);strands(P,hairmat('g1','#2f6b4a','#1f4c3a'),.006,.004);i=q.choice(n,1500);u=P[i][:,1:].copy();u[:,:,2]+=.012;strands(u,hairmat('frost','#ffffff','#e3ecf8'),.0085,.007)
    for x,zz,r in((-.12,.36,.1),(.1,.42,.12),(.26,.24,.08),(-.27,.2,.07)):snowcap((x,-.03,zz),(r,.08,.035))
    skirt(.45,.12,.08,7,seed)
def heap(big,earth):
    q=np.random.default_rng(3);run(_pm);s=1.25 if big else 1.;P=[((q.normal(0,.13)*s,q.normal(0,.05),q.uniform(0,.06)),(q.uniform(.1,.19)*s,.13*s,q.uniform(.07,.14)*s))for i in range(11)]
    o=clay(P,soil if earth else snow,.013,4)
    if earth:
        ms=[soil,mat('so2','#6a4730',1,'#4a3020',14,1,40,.1),mat('so3','#7d5a3e',1,'#5a3d28',14,1,40,.1)];p,n=surf(o,170)
        for i,(a,b)in enumerate(zip(p,n)):
            if a[2]<-.02:a[2]=.0
            r=q.uniform(.012,.034)*(1.5 if i%11==0 else 1);box(tuple(a+b*r*.4),(r*2.2,r*1.8,r*1.7),ms[i%3],tuple(q.uniform(0,3,3)),r*.6)
    for i in range(22 if earth else 26):
        a=q.uniform(0,6.28);r=q.uniform(.34,.46)*s;k=q.uniform(.012,.032);ball((r*math.cos(a),r*.5*math.sin(a)-.05,.01),k,ms[i%3]if earth else snow,seg=10,lump=.12)
def stoneb(seed,top=False):
    q=np.random.default_rng(seed);ball((0,0,0),(.27,.21,.05 if top else .11),stone,(0,0,q.uniform(0,3)),.09,28)
    if not top:snowcap((.02,.02,.09),(.17,.12,.045));k0={o.name for o in C};skirt(.3,.13,.08,6,seed);turn(since(k0),Matrix.Translation((0,-.12,0)))
def felt(n,c,d):return mat(n,c,.95,d,30,.5,150,1)
def stitch(P,c='#f3ead6'):
    m=mat('th'+c,c,.8,bump=0)
    for i in range(0,len(P)-1,2):tube([P[i],P[i+1]],.012,m,3)
def slab(out,m,t=.13,y=0):# a cut of thick felt
    n=len(out);v=[(x,y-t/2,z)for x,z in out]+[(x,y+t/2,z)for x,z in out];f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n)for i in range(n)];o=mesh('sl',v,f,m,False);b=o.modifiers.new('b','BEVEL');b.width=.035;b.segments=3;fuzz(o,5000,.02,hairmat('fz'+m.name,'#ffffff','#ffffff')if 0 else fzm(m),r=.002,rough=.9);return o
def fzm(m):c=m.node_tree.nodes;col=[n for n in c if n.type=='MIX'][0].inputs[6].default_value;h='#'+''.join('%02x'%int(255*min(1,((x*12.92)if x<.0031 else 1.055*x**(1/2.4)-.055)))for x in col[:3]);return hairmat('f'+m.name,h,h)
def circ(cx,cz,r,a0,a1,n,ry=None):return[(cx+r*math.cos(a0+(a1-a0)*i/n),cz+(ry or r)*math.sin(a0+(a1-a0)*i/n))for i in range(n+1)]
def icon(k):
    run(_leaf);run(_pm)
    if k=='iHand': # a mitten
        r=felt('r','#c23a34','#a82e2b');w=felt('w','#f4efe2','#e6dfcc');slab([(-.2,-.25),(.22,-.25)]+circ(.02,.28,.24,0,math.pi,12,.26)+[(-.21,.12)],r);slab([(-.17,-.08),(-.17,.12)]+circ(-.33,.16,.1,.6,3.4,8)+[(-.36,-.0)],r,.11,.01);slab([(-.26,-.45),(.28,-.45),(.28,-.24),(-.26,-.24)],w,.18);stitch([(x,-.075,-.12)for x in np.linspace(-.15,.18,8)])
    if k=='iSpade':
        w=felt('w','#a5713f','#8c5c31');b=felt('b','#8fa0b4','#7889a0');slab([(-.045,-.1),(.045,-.1),(.045,.5),(-.045,.5)],w);slab([(-.17,.46),(.17,.46),(.17,.56),(-.17,.56)],w,.15);slab([(-.2,-.05),(.2,-.05),(.2,-.3)]+circ(0,-.32,.2,0,-math.pi,10,.22)+[(-.2,-.3)],b,.12);stitch([(x,-.075,-.11)for x in np.linspace(-.14,.14,6)]);turn(list(C),Matrix.Rotation(.6,4,'Y'))
    if k=='iCut':
        for a,l,w in((.0,.0,0),):pass
        g_=felt('g','#5b9a3c','#477f2f');d=felt('d','#7fb352','#69a03f');t=felt('t','#6b4028','#54301e')
        def lf(p,a,L,w):n=10;q=[(L*i/n,w*math.sin(math.pi*(i/n)**.85))for i in range(n+1)]+[(L*i/n,-w*math.sin(math.pi*(i/n)**.85))for i in range(n-1,0,-1)];return[(p[0]+x*math.cos(a)-z*math.sin(a),p[1]+x*math.sin(a)+z*math.cos(a))for x,z in q]
        slab(lf((0,-.08),.55,.52,.13),g_,.09);slab(lf((0,-.08),2.5,.5,.13),d,.09,.02);slab(lf((0,.05),1.5,.5,.12),g_,.09,.03);tube([(0,0,-.35),(.01,0,-.1),(0,0,.12)],.035,stem,4);slab(circ(0,-.36,.27,0,2*math.pi-.3,18,.13),t,.16)
    if k=='iWater':
        b=felt('b','#4f8fc0','#3d79aa');w=felt('w','#f4efe2','#e6dfcc');slab([(-.2,-.32),(.24,-.32),(.2,.16),(-.16,.16)],b,.16);slab([(-.17,-.16),(-.17,-.05),(-.45,.24),(-.52,.18)],b,.1);slab([(-.58,.17),(-.44,.32),(-.4,.27),(-.54,.12)],w,.12);tube([(.18,0,.1),(.4,0,.12),(.42,0,-.1),(.22,0,-.2)],.035,b,4);stitch([(x,-.09,.09)for x in np.linspace(-.13,.17,8)])
    if k=='iSeed':
        s=felt('s','#d8bf8c','#c4a870');r=felt('r','#c23a34','#a82e2b');slab([(-.22,-.38),(.22,-.38)]+circ(.02,-.12,.3,-.7,1.0,8)+[(.1,.14),(-.1,.14)]+circ(-.02,-.12,.3,2.14,3.84,8),s,.24);slab([(-.1,.12),(.1,.12),(.2,.34),(-.2,.34)],s,.16);tube([(.13*math.cos(t),.1*math.sin(t),.14)for t in np.linspace(0,6.3,14)],.03,r,4)
        q=np.random.default_rng(1);n=26;P=np.zeros((n,4,3));x=q.normal(0,.05,n)
        for i in range(4):t=i/3;P[:,i]=np.stack([x*(1+t*2.2),np.zeros(n)-.02,np.full(n,.28+.3*t-.04*t*t)],1)
        strands(P,hairmat('gg','#6f9a45','#b8a050'),.013,.006)
    turn(list(C),Matrix.Rotation(.12,4,'Z'))
PL=(-.9,.9,-.25,1.5)
def REG(n,f,ppu,bx,tile,**k):JOBS[n]=(f,ppu,bx,tile,k)
JOBS={}
for i,n in enumerate(('grow0','grow1','grow2','lamp')):REG(n,lambda i=i:plant(i),150,(-.75,.85,-.25,1.35),1/U,amb=.5)
REG('gA',lambda:tuft(330,.62,.55,'#cdb98a','#9a8250',1),130,PL,1);REG('gB',lambda:tuft(300,.66,.55,'#e0c479','#b08f45',2,.35,('#c89a4a','#8d6428')),130,PL,1);REG('gC',lambda:tuft(460,.42,.62,'#a9c48a','#6f9a66',3,.7,r=.009),130,PL,1)
REG('gAl',lambda:tuft(130,.36,.4,'#cdb98a','#9a8250',4),130,PL,1);REG('gCl',lambda:tuft(180,.27,.42,'#a9c48a','#6f9a66',5,.7),130,PL,1);REG('gE',lambda:tuft(150,.2,.42,'#c9b489','#947c4e',6,.5,cut_=1),130,PL,1)
REG('berry',lambda:(run(_leaf),g.__setitem__('berry_',berry_m()),bush()),130,PL,1);REG('berr2',lambda:(run(_leaf),g.__setitem__('berry_',berry_m()),bush(7)),130,PL,1)
def berry_m():return mat('berry','#d0221c',.15,None,5,0,1,0,coat=.8)
REG('dry',lambda:heads(1),130,PL,1);REG('reed',lambda:heads(5,12,1.15),130,PL,1);REG('fir',lambda:fir(1),130,PL,1)
REG('heap1',lambda:heap(0,1),130,PL,1);REG('heap2',lambda:heap(1,1),130,PL,1);REG('snow1',lambda:heap(0,0),130,PL,1)
for i in range(2):REG('stone%d'%i,lambda i=i:stoneb(i+1),120,(-.6,.6,-.3,.5),1)
for i in range(3):REG('step%d'%i,lambda i=i:stoneb(i+4,True),120,(-.45,.45,-.4,.4),1,el=math.radians(89.9),fz=-.03)
for n in('iHand','iSpade','iCut','iWater','iSeed'):REG(n,lambda n=n:icon(n),96,(-.75,.75,-.75,.75),1,floor=False,amb=.6)
if __name__=='__main__':
    for _nm in(ARG or JOBS):
        _t0=time.time();_f,_p,_b,_t,_k=JOBS[_nm];fresh(4);_f();print('built',round(time.time()-_t0,1));shot(_nm,_p,_b,_t,**{'fz':-.3 if _nm[:2] in('gA','gB','gC','gE','be','dr','re','fi','sn','st')and _nm[:4]!='step' else 0,**_k})
