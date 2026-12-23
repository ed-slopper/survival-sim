# second lot of pieces: dead tree, bed of leaves, spring, dripstone, buried fronts, wood, well, ladder, the big room. set4.py NAME ...
import sys;ARG5=sys.argv[1:];sys.argv=sys.argv[:1]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/set3.py').read().rsplit("if __name__=='__main__'",1)[0])
def limb4(P,R,b,c,q,forks=(),K=6,end=2.2):# angular, knotted, the end torn open in splinters
    v=[];P=[Vector(p)for p in P]
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(0,i-1)]).normalized();a=d.cross(Vector((.3,.2,1))if abs(d.z)<.9 else Vector((1,.2,0))).normalized();c_=d.cross(a);last=i==len(P)-1
        for k in range(K):u=k/K*tau+i*.35;r=R[i]*(1+q.uniform(-.2,.2));v.append(p+a*r*math.cos(u)+c_*r*math.sin(u)+d*(R[i]*(end if k%2 else -.2)*q.uniform(.6,1.1)if last else 0))
    mesh('lb',v,[(i*K+k,i*K+(k+1)%K,(i+1)*K+(k+1)%K,(i+1)*K+k)for i in range(len(P)-1)for k in range(K)],b);mesh('le',[P[-1]-(P[-1]-P[-2]).normalized()*R[-1]*.3]+v[-K:],[(0,1+k,1+(k+1)%K)for k in range(K)],c,False)
    for f in forks:limb4(*f[:2],b,c,q,f[2]if len(f)>2 else(),max(4,K-1),end)
def plank(a,b,w,d,m,q,up=(0,-1,0),n=3,rag=.05):# a hewn piece of wood from a to b: w across, d thick, never quite straight
    a,b=Vector(a),Vector(b);ax=(b-a).normalized();y=Vector(up);y=(y-ax*y.dot(ax)).normalized();x=y.cross(ax);v=[]
    for i in range(n+1):
        t=i/n;p=a.lerp(b,t)+x*q.normal(0,.03*w)+y*q.normal(0,.05*d);s=q.uniform(.9,1.06)
        for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1)):v.append(p+x*sx*w/2*s+y*sy*d/2+ax*(q.uniform(-rag,rag)if i in(0,n)else 0))
    F=[(i*4+k,i*4+(k+1)%4,i*4+4+(k+1)%4,i*4+4+k)for i in range(n)for k in range(4)]+[(3,2,1,0),(4*n,4*n+1,4*n+2,4*n+3)];o=mesh('pk',[tuple(p)for p in v],F,m);b_=o.modifiers.new('b','BEVEL');b_.width=min(w,d)*.16;b_.segments=1;import bmesh;B=bmesh.new();B.from_mesh(o.data);bmesh.ops.recalc_face_normals(B,faces=B.faces);B.to_mesh(o.data);B.free();o['hard']=1;return o
wood_=lambda n='wood',a='#7d6a55',b='#58483a':mat(n,a,.9,b,4,0,60,0)
def deadtree_():
    q=np.random.default_rng(21);b=mat('bark','#87817a',.95,'#625d58',4,0,60,0);c=mat('cut_','#b3a58f',.9,'#91836e',9,0,60,0)
    limb4([(0,0,-.15),(.03,.02,.25),(.12,.0,.95),(-.06,.05,1.75),(.10,.0,2.45),(.0,.06,3.0)],[.40,.27,.22,.19,.15,.10],b,c,q,K=9,forks=[
     ([(.10,0,.95),(.42,-.10,1.35),(.52,-.22,1.85),(.95,-.25,2.15),(1.05,-.35,2.6)],[.13,.11,.09,.06,.03],[([(.55,-.22,1.85),(.42,-.4,2.25),(.58,-.45,2.55)],[.05,.035,.02]),([(.95,-.25,2.15),(1.35,-.2,2.2),(1.5,-.3,2.5)],[.045,.03,.015])]),
     ([(-.05,.05,1.7),(-.42,.05,1.95),(-.62,-.05,2.45),(-1.05,-.05,2.62),(-1.18,-.12,3.05)],[.12,.10,.08,.05,.025],[([(-.6,-.05,2.4),(-.48,-.2,2.85),(-.66,-.22,3.15)],[.05,.035,.015]),([(-1.0,-.05,2.6),(-1.35,.05,2.45),(-1.62,.0,2.6)],[.04,.025,.012])]),
     ([(.08,0,2.4),(.38,.05,2.8),(.35,.0,3.3),(.6,-.05,3.7)],[.09,.07,.05,.02],[([(.36,0,3.2),(.12,-.05,3.5),(.16,-.05,3.8)],[.035,.025,.01])])])
    for a,l in((.3,.8),(1.5,.6),(2.6,.85),(3.9,.7),(5.1,.9)):limb4([(.2*math.cos(a),.2*math.sin(a),.22),(l*.6*math.cos(a+.1),l*.6*math.sin(a+.1),.07),(l*math.cos(a-.1),l*math.sin(a-.1),-.08)],[.13,.09,.04],b,c,q,K=5)
def bed_():# dry leaves and grass heaped between a few stones
    q=np.random.default_rng(31);m=mat('leafbed','#a5824c',.95,'#7d5a34',5,0,60,0);W=wob(q,6,3.);vox('b',lambda x,y,z:(np.sqrt((x/1.12)**2+(y/.66)**2)-1)*.5+np.maximum(0,z-.0)*1.1-.02+.05*W(x,y,z)+.12*np.exp(-((x-.1)/.6)**2-(y/.35)**2),(-1.3,-.85,-.08),(1.3,.85,.6),.05,m)
    for k in range(70):
        a=q.uniform(0,tau);r=q.uniform(.15,1.)**.6;x,y=1.05*r*math.cos(a),.62*r*math.sin(a);z=.34*(1-r**2)+.10;s=q.uniform(.07,.12);c=(('#b98d4a','lf0'),('#8a5a32','lf1'),('#c9a865','lf2'))[k%3];mm=bpy.data.materials.get(c[1])or mat(c[1],c[0],.9,None,5,0,60,0)
        e=Euler((q.normal(0,.6),q.normal(0,.6),q.uniform(0,6))).to_matrix();v=[Vector((x,y,z))+e@Vector(p)*s for p in((0,-1,.15),(.55,-.1,-.12),(0,1.1,.2),(-.55,.05,-.1),(0,0,.12))];mesh('lf',v,[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],mm)
def spring_():
    q=np.random.default_rng(33);m=strata('st',q,[-.3,.05,.16,.5],4,(.10,2.));ringstones(11,.78,q,m,(.30,.46));w=mat('water','#3f7f86',.1,'#2c5e68',3,0,60,0);n=18;v=[(0,0,.10)]+[(.72*math.cos(k/n*tau),.66*math.sin(k/n*tau),.10)for k in range(n)];mesh('w',v,[(0,1+k,1+(k+1)%n)for k in range(n)],w);g_=mat('moss','#6f8a45',.95,'#4f6a34',8,0,60,0)
    for k in range(7):a=q.uniform(0,tau);clay([((.82*math.cos(a),.78*math.sin(a),.26),(.16,.13,.05)),((.92*math.cos(a+.15),.86*math.sin(a+.15),.20),(.12,.11,.05))],g_,.03,3)['t']=36
def drip_():# hangs from the roof at z 0: folds like a torn curtain with sharp uneven points
    q=np.random.default_rng(35);m=strata('st',q,cuts(q,-2.2,.3,.2,.5),4,(.12,1.));n=27;L=np.interp(np.arange(n),np.arange(0,n,2),[.25,.7,.35,1.25,.5,.45,1.7,.7,.95,.4,1.1,.45,.3,.2]);v=[]
    for j in range(5):
        t=j/4
        for s in(-1,1):
            for i in range(n):x=(i/(n-1)-.5)*2.6;th=.20*(1-t)**1.3*(1+.4*math.sin(i*2.1))+.012;y=.16*math.sin(i*.8)+.08*math.sin(i*1.9);v.append((x*(1-.06*t)+.03*math.sin(i*3+j),y+s*th,.12-(L[i]+.12)*t))
    F=[]
    for j in range(4):
        for i in range(n-1):a=j*2*n+i;b=a+2*n;F+=[(a,a+1,b+1,b)[::-1],(a+n,b+n,b+n+1,a+n+1)[::-1]]
    o=mesh('d',v,F,m);import bmesh;B=bmesh.new();B.from_mesh(o.data);bmesh.ops.recalc_face_normals(B,faces=B.faces);B.to_mesh(o.data);B.free()
def front_(w,h,seed,holes,posts,cols):
    """a house front standing in mud. holes: (x,z,w,h,kind)"""
    q=np.random.default_rng(seed);p=mat('plaster',cols[0],.95,cols[1],1.6,0,60,0);pl2=mat('laths','#7a5f48',.95,'#5b4636',6,0,60,0);wd=wood_();bk=mat('blk','#040304',1,None,5,0,60,0);W=wob(q,7,1.3);W2=wob(q,6,4.);bx=np.sort(np.concatenate([[-w/2-.4,w/2+.4],np.linspace(-w/2+.4,w/2-.4,int(w*1.1))+q.uniform(-.25,.25,int(w*1.1))]));bz=q.uniform(.74,1.0,len(bx));bz[0]=.62;bz[-1]=.55;bz[len(bx)//2]=1.02;tp=lambda x:h*np.interp(x,bx,bz)# broken off in straight pieces
    def f(x,y,z):
        d=box_(x,y,z,(0,.15,h/2-.4),(w/2,.22,h/2+.6))-.03+.05*W(x,0*y,z);d=np.maximum(d,z-tp(x)-.06*W2(x,y,z))
        for a,b,c,e,k in holes:d=np.maximum(d,-box_(x+.02*W2(0*x,y,z),y,z,(a,0,b),(c/2,1,e/2)))
        return np.maximum(d,-.35-z)
    vox('pf',f,(-w/2-.3,-.35,-.4),(w/2+.3,.6,h*1.12),w/110,p)
    for x in posts:plank((x,-.13,-.2),(x+q.normal(0,.06),-.10,float(tp(np.array(x)))-q.uniform(-.25,.35)),.26,.20,wd,q)
    z=h*.60;k=[-w/2+.1]+list(posts)+[w/2-.1]
    for a,b in zip(k,k[1:]):
        if not any(abs(z-c[1])<c[3]/2+.1 and a<c[0]<b for c in holes):plank((a,-.13,z+q.normal(0,.05)),(b,-.13,z+q.normal(0,.05)),.20,.16,wd,q)
    for a,b,c,e,kind in holes:
        mesh('bk',[(a-c/2-.05,.30,b-e/2-.05),(a+c/2+.05,.30,b-e/2-.05),(a+c/2+.05,.30,b+e/2+.05),(a-c/2-.05,.30,b+e/2+.05)],[(0,1,2,3)],bk);t=.13
        for s in(-1,1):plank((a+s*(c/2+.03),-.16,b-e/2-.05),(a+s*(c/2+.03),-.16,b+e/2+.05),t,.15,wd,q)
        plank((a-c/2-.18,-.18,b+e/2+.05),(a+c/2+.18,-.18,b+e/2+.05+q.normal(0,.04)),t*1.3,.18,wd,q)
        if kind=='win':plank((a-c/2-.14,-.20,b-e/2-.04),(a+c/2+.14,-.20,b-e/2-.04),t,.22,wd,q);plank((a+.02,-.05,b-e/2),(a-.03,-.05,b+e/2),.07,.07,wd,q);plank((a-c/2,-.05,b+.04),(a+c/2,-.05,b-.02),.07,.07,wd,q)
        if kind=='board':
            for i in range(3):plank((a-c/2-.2,-.26,b-e*.36+i*e*.33+q.normal(0,.05)),(a+c/2+.2,-.26,b-e*.36+i*e*.33+q.normal(0,.10)),.20,.05,wd,q)
        if kind=='shut':plank((a-c/2-.32,-.22,b-e/2),(a-c/2-.36,-.22,b+e/2),.42,.05,wd,q);plank((a+c/2+.30,-.22,b-e/2-.1),(a+c/2+.44,-.22,b+e/2-.12),.40,.05,wd,q)
    mud=mat('mud','#6b5748',.95,'#54443a',2.5,0,60,0);W3=wob(q,6,.9);vox('mu',lambda x,y,z:(z-(.42+.32*np.sin(x*.7+seed)+.22*W3(x,y,0*z))*np.clip(1.+y*.62,0,1)*np.clip((w/2+.5-abs(x))/1.2,0,1))*.8,(-w/2-.6,-1.7,-.12),(w/2+.6,.0,1.15),.14,mud)
def front0_():front_(8.6,4.4,1,[(-1.9,1.35,1.35,2.3,'board'),(1.0,2.35,1.15,1.05,'win'),(3.0,2.45,.95,1.0,'shut')],[-4.1,-.55,2.05,4.1],('#c2ad8c','#9f8a6c'))
def front1_():front_(13.4,5.4,2,[(-4.6,2.45,1.2,1.2,'shut'),(-2.0,2.55,1.1,1.15,'win'),(.9,1.45,1.7,2.6,'door'),(3.6,2.5,1.15,1.2,'win'),(5.5,2.4,.95,1.1,'win')],[-6.5,-3.3,-.55,2.4,4.6,6.5],('#a9917a','#86705c'))
def lintel_():q=np.random.default_rng(41);w=wood_();plank((-1.25,0,-.2),(-1.18,.0,2.25),.30,.28,w,q,n=4);plank((1.22,0,-.2),(1.28,.02,2.18),.28,.30,w,q,n=4);plank((-1.75,-.02,2.38),(1.72,.02,2.30),.32,.34,w,q,n=5);plank((-1.18,0,1.65),(-.62,0,2.25),.15,.15,w,q,n=2)
def post_():q=np.random.default_rng(43);w=wood_();plank((0,0,-.25),(.06,.03,2.5),.27,.26,w,q,n=5);plank((-.38,0,2.45),(.44,0,2.56),.22,.26,w,q)
def well_():
    q=np.random.default_rng(45);m=strata('st',q,[-.3,.18,.34,.62,1.],0,(.10,2.))
    for r in range(3):
        k0={o.name for o in C};ringstones(8,.74,q,m,(.44,.54));turn(since(k0),Matrix.Translation((0,0,r*.25))@Matrix.Rotation(r*.31,4,'Z'))
    bk=mat('blk','#050506',1,None,5,0,60,0);n=14;mesh('bk',[(0,0,.42)]+[(.66*math.cos(k/n*tau),.60*math.sin(k/n*tau),.42)for k in range(n)],[(0,1+k,1+(k+1)%n)for k in range(n)],bk);w=wood_();plank((-.92,0,-.1),(-.90,0,1.95),.16,.16,w,q);plank((.92,0,-.1),(.95,0,1.88),.16,.16,w,q);plank((-1.1,0,1.72),(1.12,0,1.68),.15,.15,w,q);r=mat('cord','#a58d63',.9,'#84704c',9,0,60,0)
    for i in range(4):tube([(.12+i*.055+.0*t,.095*math.cos(t),1.70+.095*math.sin(t))for t in np.linspace(0,tau,8)],.026,r,1)
    tube([(.12,-.09,1.68),(.10,-.10,1.3),(.12,-.08,.98)],.022,r,1);b=[(.12+s*math.cos(k/8*tau),-.08+s*math.sin(k/8*tau),z)for s,z in((.10,.62),(.15,.94))for k in range(8)];mesh('bu',b,[(k,(k+1)%8,8+(k+1)%8,8+k)for k in range(8)]+[tuple(range(8))[::-1]],w)
def ladder_():# leans back, made of two thick plant stems, rungs tied on
    q=np.random.default_rng(47);s=mat('stem','#7f9150',.8,'#5f7038',5,0,60,0);r=mat('cord','#b59a68',.9,'#8f7850',9,0,60,0);H=4.0;K=7;X=[]
    for sx in(-1,1):P=[(sx*(.42-.03*i+.03*math.sin(i*1.7+sx)),.03*math.sin(i*1.3),-.12+(H+.2)*i/5)for i in range(6)];X.append(P);tube(P,[.075,.068,.07,.058,.055,.035],s,2)
    for k in range(9):z=.35+k*.42;x0=float(np.interp(z,[p[2]for p in X[0]],[p[0]for p in X[0]]));x1=float(np.interp(z,[p[2]for p in X[1]],[p[0]for p in X[1]]));dz=q.normal(0,.03);tube([(x0-.14,-.05,z-dz),((x0+x1)/2,-.055,z-.015),(x1+.13,-.05,z+dz)],[.036,.033,.032],s,1);[tube([(x-.05,-.10,z-.05),(x+.03,-.12,z+.0),(x+.06,-.05,z+.07)],.020,r,1)for x in(x0,x1)]
def seats_(seed,n,brk):# a row of worn folding seats: backs cut at angles, each a little different
    q=np.random.default_rng(seed);v=mat('cloth','#7d3f3a',.95,'#573030',2.6,0,60,0);v2=mat('cloth2','#8d5f50',.95,'#6d463c',5,0,60,0);w=wood_('wood','#6a5443','#4c3b30');i_=mat('iron','#4f4a46',.7,'#6d5140',7,0,60,0);st=mat('stuff','#c9b78f',.95,'#a8956c',7,0,60,0);S=.92
    for k in range(n+1):x=(k-n/2)*S;plank((x,.14,-.05),(x+q.normal(0,.01),.16,.66),.09,.50,w,q,up=(0,-1,0),n=2,rag=.01);plank((x,-.18,.68),(x,.38,.70),.15,.07,w,q,up=(0,0,1),n=2,rag=.02)
    for k in range(n):
        x=(k-(n-1)/2)*S;b=brk.get(k,'')
        if'gone'in b:continue
        hh=q.uniform(1.12,1.24);c=q.uniform(.05,.14);t=.20+q.uniform(-.03,.03);W_=S*.41;l=-.0+q.normal(0,.03)
        P=[(-W_,.42),(W_,.42),(W_*1.02,hh-c*q.uniform(.6,1.6)),(W_*.62,hh),(-W_*.70,hh+q.normal(0,.03)),(-W_*1.0,hh-c*q.uniform(.6,1.6))];y=lambda z,s:.24+(z-.42)*t+s*.07;V=[(x+a+l*(z-.4),y(z,s),z)for s in(-1,1)for a,z in P];m=6;o=mesh('sb',V,[tuple(range(m)),tuple(range(m,2*m))[::-1]]+[(i,i+m,(i+1)%m+m,(i+1)%m)for i in range(m)],v);B_=o.modifiers.new('b','BEVEL');B_.width=.035;B_.segments=2
        up=('up'in b);a_=(1.25 if up else .02+q.normal(0,.03));p0=Vector((x,.24,.46));d=Vector((0,-math.cos(a_),math.sin(a_)));nn=Vector((0,math.sin(a_),math.cos(a_)));V=[tuple(p0+Vector((sx*S*.40*(.93 if f else 1),0,0))+d*(.50*f)+nn*(s*.065))for s in(-1,1)for sx,f in((-1,0),(1,0),(1,1),(-1,1))];o=mesh('ss',V,[(0,1,2,3),(7,6,5,4)]+[(i,i+4,(i+1)%4+4,(i+1)%4)for i in range(4)],v);B_=o.modifiers.new('b','BEVEL');B_.width=.035;B_.segments=2
        if'torn'in b:
            z=hh-.36;V=[(x+a,y(zz,-1)-.012,zz)for a,zz in((-.27,z+.09),(-.12,z+.03),(-.02,z+.13),(.10,z+.05),(.26,z+.12),(.13,z-.03),(.02,z+.02),(-.10,z-.07),(-.16,z+.0))];mesh('tr',V,[tuple(range(9))],st)
        elif q.random()<.7:# a patch
            z=hh-.34;V=[(x+a*1.1+.04,y(zz,-1)-.010,zz)for a,zz in((-.13,z-.12),(.12,z-.14),(.14,z+.10),(-.11,z+.13))];mesh('pa',V,[(0,1,2,3)],v2)
def carpet_():# worn runner, lies on the ground; edges frayed, a fold in it
    q=np.random.default_rng(55);m=mat('cloth','#6f3a36',.95,'#4a2a2a',1.6,0,60,0);b=mat('cloth2','#a98a55',.95,'#7c6540',4,0,60,0);n=14;v=[]
    for i in range(n+1):
        y=-3+6*i/n;z=.03+.10*math.exp(-((y-.9)/.22)**2)+.02*math.sin(i*2.1)
        for j,x in enumerate((-.80,-.72,-.62,-.25,.2,.62,.72,.80)):v.append((x*(1+.03*math.sin(i*1.7))+(q.normal(0,.03)if j in(0,7)else 0),y+(q.normal(0,.10)if i in(0,n)else 0),(z if j not in(0,7)else .0)+.012*math.sin(j*2+i)))
    F=[(i*8+j,i*8+j+1,i*8+9+j,i*8+8+j)for i in range(n)for j in range(7)];mesh('cp',v,[f for k,f in enumerate(F)if k%7 not in(1,5)and k not in(23,24,72)],m);mesh('cb',v,[f for k,f in enumerate(F)if k%7 in(1,5)],b)
def screen_():# big cloth in a wooden frame, torn, one corner hangs down
    q=np.random.default_rng(57);w=wood_('wood','#5d4a3d','#3f322a');c=mat('sail','#cfc7b4',.95,'#a79e8a',1.1,0,60,0);W_,z0,z1=3.7,1.0,5.0
    for a,b in(((-W_-.15,0,-.2),(-W_-.1,0,z1+.35)),((W_+.15,0,-.2),(W_+.2,0,z1+.2))):plank(a,b,.30,.26,w,q,n=5)
    plank((-W_-.45,-.02,z1+.18),(W_+.5,-.02,z1+.06),.30,.30,w,q,n=6);plank((-W_-.3,0,z0-.16),(W_+.3,0,z0-.12),.24,.22,w,q,n=6);nx,nz=26,14;V=[]
    for j in range(nz+1):
        for i in range(nx+1):x=-W_+2*W_*i/nx;t=j/nz;z=z0+(z1-z0)*t;f=np.clip((x-1.7)/1.7,0,1)*np.clip((t-.45)/.55,0,1);V.append((x-.75*f**1.3,.05+.05*math.sin(i*1.1+j*.4)*(1-t*.5)-.55*f+.04*math.sin(j*1.3),z-2.3*f**1.4+.02*math.sin(i*2.3)))
    tear=lambda x,z:abs(x+1.0+.32*(z-2.4)+.10*math.sin(z*7))<.30*max(0,1-abs(z-2.5)/1.35)or abs(x-1.0-.2*math.sin(z*5))<.16*max(0,(2.4-z)/1.4)
    F=[]
    for j in range(nz):
        for i in range(nx):
            a=j*(nx+1)+i;x=-W_+2*W_*(i+.5)/nx;z=z0+(z1-z0)*(j+.5)/nz
            if not tear(x,z):F.append((a,a+1,a+nx+2,a+nx+1))
    o=mesh('sc',V,F,c);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.02
def rubble_():
    q=np.random.default_rng(59);m=strata('st',q,cuts(q,-.4,1.2,.2,.5),5,(.1,1.4))
    for k,(x,y,r)in enumerate(((0,.05,.55),(-.62,.0,.38),(.60,-.05,.42),(.2,-.45,.26),(-.3,-.42,.30),(.95,-.35,.18),(-1.0,-.28,.20),(.05,-.72,.13),(.62,-.6,.12))):o=vox('r',rock_(q,r*2,r*1.7,r*1.15,None,0,7,None,.12,.12),(-r*1.4,-r*1.3,-.14),(r*1.4,r*1.3,r*1.7),r/9,m);o['t']=70 if r>.25 else 36;tilt(o,q.normal(0,.12),q.normal(0,.12),q.uniform(0,6),(x,y,0))
# ---- a house in a hill. the front stands at y -1.75, the way in is a round opening 2.1 high. hut: outside with hollow, door: hinge at its left side, room: the inside alone, open to the front
DR,DZ=1.06,1.02
def ringwood(cx,y,cz,r,n,w,d,m,q,a0=0,a1=tau):# a frame of short hewn pieces
    for k in range(n):a=a0+(a1-a0)*k/n;b=a0+(a1-a0)*(k+1.04)/n;plank((cx+r*math.cos(a),y+q.normal(0,.008),cz+r*math.sin(a)),(cx+r*math.cos(b),y+q.normal(0,.008),cz+r*math.sin(b)),w,d,m,q,n=1,rag=.01)
def hut_():
    q=np.random.default_rng(71);g_=mat('turf','#7d8c4a',.95,'#5b6b35',2.2,0,60,0);p=mat('plaster','#cdb890',.95,'#ad966e',2.,0,60,0);w=wood_();W1=wob(q,7,1.0);W2=wob(q,7,2.4);bk=mat('dark_','#3b2c22',.95,'#2a1f19',3,0,60,0)
    hill=lambda x,y,z:(np.sqrt((x/3.35)**2+(y/2.25)**2+(z/(2.95+.12*np.sin(x*1.3)))**2)-1)*2.1-.12*W1(x,y,z)
    open_=lambda x,y,z:np.minimum(np.hypot(x+.35,z-DZ)-DR,np.maximum(np.hypot(x-1.62,z-1.35)-.42,y+1.2))
    hol=lambda x,y,z:(np.sqrt((x/2.6)**2+((y-.1)/1.65)**2+(z/2.45)**2)-1)*1.7
    nt=g_.node_tree;n_=nt.nodes;l_=nt.links;bs=n_['Principled BSDF'];tc=n_.new('ShaderNodeTexCoord');dd=n_.new('ShaderNodeVectorMath');dd.operation='DISTANCE';dd.inputs[1].default_value=(0,.1,.4);l_.new(tc.outputs['Object'],dd.inputs[0]);mr=n_.new('ShaderNodeMapRange');mr.inputs[1].default_value=2.02;mr.inputs[2].default_value=1.96;l_.new(dd.outputs['Value'],mr.inputs[0]);mx_=n_.new('ShaderNodeMix');mx_.data_type='RGBA';l_.new(mr.outputs[0],mx_.inputs[0]);l_.new(bs.inputs['Base Color'].links[0].from_socket,mx_.inputs[6]);mx_.inputs[7].default_value=lin('#4a382b');l_.new(mx_.outputs[2],bs.inputs['Base Color'])
    o=vox('hl',lambda x,y,z:np.maximum(np.maximum(np.maximum(hill(x,y,z),-1.62-y),-np.minimum(np.maximum(open_(x,y,z),y-.2),hol(x,y,z))),-.3-z),(-3.8,-1.8,-.3),(3.8,2.6,3.3),.085,g_);o['t']=1500
    f=vox('fr',lambda x,y,z:np.maximum(np.maximum(box_(x,y,z,(0,-1.66,1.2),(2.55,.10,1.6))+.02*W2(x,y,z),(np.sqrt((x/2.62)**2+(np.maximum(z,0)/2.42)**2)-1)*2),-np.minimum(np.hypot(x+.35,z-DZ)-DR,np.hypot(x-1.62,z-1.35)-.42)),(-2.8,-1.9,-.25),(2.8,-1.45,2.7),.06,p);f['t']=520
    ringwood(-.35,-1.76,DZ,DR+.07,14,.20,.16,w,q);ringwood(1.62,-1.76,1.35,.46,9,.13,.12,w,q);plank((1.62,-1.70,.93),(1.60,-1.70,1.77),.06,.06,w,q);plank((1.20,-1.70,1.35),(2.04,-1.70,1.37),.06,.06,w,q)
    for i,(x0,x1)in enumerate(((-2.62,-2.0),(-2.05,-1.0),(-1.05,.2),(.15,1.25),(1.2,2.1),(2.05,2.62))):# the edge of the roof, rough boards that follow the hill
        z=lambda x:2.46*math.sqrt(max(0,1-(x/2.70)**2));plank((x0,-1.80,max(.1,z(x0))+.05),(x1,-1.80,max(.1,z(x1))+.05),.24,.30,w,q,n=1)
    m=strata('st',q,[-.2,.25,.5,.9,1.4],0,(.08,2.));k0={o.name for o in C}
    for r in range(3):
        for k in range(4):a=k*tau/4+.78+r*.5;s=.36;o=vox('s',rock_(q,s*1.3,s*1.1,s*.8,None,0,6,(0,0,1),.05,.12),(-s*.85,-s*.75,-.06),(s*.85,s*.75,s*1.1),s/9,m);o['t']=44;tilt(o,0,0,a+1.57,(1.35+.24*math.cos(a),.5+.24*math.sin(a),2.35+r*.27))
    plank((.95,.5,3.20),(1.78,.52,3.24),.62,.09,wood_(),q,up=(0,0,1),n=1);[tilt(vox('st_',rock_(q,.95,.7,.16,None,0,6,(0,0,1),.05,.12),(-.6,-.5,-.06),(.6,.5,.3),.055,m),0,0,0,(-.35+.1*k,-2.25-.62*k,.0)).__setitem__('t',50)for k in range(2)]
def door_():# round, of boards; the hinge is at x 0, it reaches to x 2.06; z as in the wall
    q=np.random.default_rng(73);d=mat('paint','#4f7a5c',.8,'#3c6248',3,0,60,0);w=wood_();r=DR-.03
    for i in range(6):
        x0=-r+2*r*i/6;x1=x0+2*r/6;K=5;v=[]
        for y in(-.05-.012*(i%2),.05):
            for s in(1,-1):
                for k in range(K):x=x0+(x1-x0)*(k if s>0 else K-1-k)/(K-1);v.append((x+DR,y,DZ+s*math.sqrt(max(0,r*r-x*x))))
        n=2*K;mesh('dr',v,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(k,(k+1)%n,n+(k+1)%n,n+k)for k in range(n)],d,False)
    for z in(DZ-.52,DZ+.52):plank((.10,-.075,z),(1.70,-.075,z+q.normal(0,.02)),.15,.05,w,q)
    b=mat('gold','#b9913c',.4,'#96722a',8,0,60,0);clay([((1.80,-.13,DZ),(.05,.05,.05))],b,.02,1)['t']=50
def room_():
    q=np.random.default_rng(75);p=mat('plaster','#cbb48c',.95,'#a99169',2.,0,60,0);w=wood_();fl=wood_('floor','#8a6b4c','#694f39');W2=wob(q,7,2.);wn=(1.35,1.45)
    sh=lambda x,y,z,k:(np.sqrt((x/(2.6+k))**2+((y-.1)/(1.65+k))**2+(z/(2.45+k))**2)-1)*1.7
    o=vox('wl',lambda x,y,z:np.maximum(np.maximum(np.maximum(sh(x,y,z,.16)+.02*W2(x,y,z),-(sh(x,y,z,.0)+.025*W2(x,y,z))),np.maximum(-.25-y-.0*x,-.12-z)),-np.maximum(np.hypot(x-wn[0],z-wn[1])-.40,-y)),(-2.95,-.35,-.15),(2.95,2.0,2.8),.075,p);o['t']=1300
    for i in range(11):y=-1.5+i*.285;x=2.55*math.sqrt(max(.05,1-((y-.1)/1.68)**2));plank((-x,y,-.02),(x,y,-.02),.27,.06,fl,q,up=(0,0,1),n=2,rag=.03)
    for cx in(-1.25,.35):# bent beams
        s=math.sqrt(1-(cx/2.6)**2);P=[(cx+.03*math.sin(k),.1+1.60*s*math.sin(k/6*1.62),2.40*s*math.cos(k/6*1.62))for k in range(7)];[plank(a,b,.17,.13,w,q,up=(0,-a[1],-a[2]-.01),n=1,rag=.01)for a,b in zip(P,P[1:])]
    sky=mat('sky','#9fc0cf',.9,'#bcd2d8',2,0,60,0);yw=.1+1.65*math.sqrt(max(.1,1-(wn[0]/2.6)**2-(wn[1]/2.45)**2));mesh('sk',[(wn[0]+.44*math.cos(k/9*tau),yw+.17+.0*k,wn[1]+.44*math.sin(k/9*tau))for k in range(9)],[tuple(range(9))],sky);ringwood(wn[0],yw-.02,wn[1],.43,9,.12,.16,w,q);plank((wn[0],yw+.02,wn[1]-.4),(wn[0],yw+.02,wn[1]+.4),.05,.05,w,q);plank((wn[0]-.4,yw+.02,wn[1]),(wn[0]+.4,yw+.02,wn[1]),.05,.05,w,q)
    # bed on the left
    for x in(-2.2,-.72):
        for y in(.22,.98):plank((x,y,0),(x,y,(.78 if x<-1 else .52)),.11,.11,w,q,n=1)
    plank((-2.2,.22,.32),(-.72,.22,.32),.16,.08,w,q);plank((-2.2,.98,.32),(-.72,.98,.32),.16,.08,w,q);plank((-2.2,.2,.62),(-2.2,1.0,.62),.24,.06,w,q,up=(1,0,0));bl=mat('cloth','#8f4a42',.95,'#6d3732',3,0,60,0);sh_=mat('sheet','#e6dcc6',.95,'#cfc3a8',4,0,60,0)
    vox('mt',lambda x,y,z:box_(x,y,z,(-1.46,.60,.42),(.66,.32,.03))-.06+.02*W2(x*2,y*2,z),(-2.3,.1,.2),(-.6,1.1,.7),.05,sh_)['t']=120;vox('bl',lambda x,y,z:np.maximum(box_(x,y,z,(-1.18,.60,.44),(.42,.37,.04))-.075+.03*W2(x*2.4,y*2.4,z),.26-z),(-1.85,.05,.2),(-.55,1.15,.75),.045,bl)['t']=220;vox('pi',lambda x,y,z:box_(x,y,z,(-1.95,.6,.58),(.10,.22,.03))-.06,(-2.25,.2,.4),(-1.65,1.,.8),.04,sh_)['t']=90
    # table with a bowl, a stool
    for x in(.55,1.25):
        for y in(.35,.85):plank((x,y,0),(x+q.normal(0,.02),y,.66),.09,.09,w,q,n=1)
    plank((.38,.42,.70),(1.42,.44,.70),.34,.06,fl,q,up=(0,0,1),n=1);plank((.40,.77,.70),(1.40,.76,.70),.34,.06,fl,q,up=(0,0,1),n=1);c=mat('pot','#a4623f',.8,'#844b30',5,0,60,0)
    def pot(x,y,z,s,P):K=10;v=[(x+s*r*math.cos(k/K*tau),y+s*r*math.sin(k/K*tau),z+s*h)for r,h in P for k in range(K)];mesh('po',v,[(j*K+k,j*K+(k+1)%K,(j+1)*K+(k+1)%K,(j+1)*K+k)for j in range(len(P)-1)for k in range(K)],c)
    BO=((.0,.0),(.5,.0),(.95,.45),(1.,.6),(.88,.58),(.45,.15),(.0,.12));JU=((.0,.0),(.55,.0),(.78,.5),(.55,1.1),(.62,1.35),(.50,1.33),(.0,1.0));pot(.75,.6,.73,.15,BO);pot(1.2,.72,.73,.11,JU)
    plank((.62,.0,.40),(1.02,.02,.40),.36,.07,fl,q,up=(0,0,1),n=1);[plank((x,y,0),(.82+(x-.82)*.8,y*.8,.37),.07,.07,w,q,n=1)for x,y in((.66,-.13),(.98,-.13),(.82,.16))]
    plank((-.55,1.50,1.35),(.75,1.52,1.35),.28,.06,fl,q,up=(0,0,1),n=1);[pot(x,1.48,1.38,s,P)for x,s,P in((-.35,.13,JU),(-.02,.10,BO),(.28,.12,JU),(.55,.09,JU))]
    # hearth on the right with a fire
    m=strata('st',q,[-.2,.25,.55,.9,1.3],0,(.08,2.))
    for k,(x,y,z,s)in enumerate(((1.75,.25,0,.40),(1.72,.95,0,.42),(1.78,.25,.30,.38),(1.76,.95,.31,.38),(2.05,.6,.0,.46),(2.05,.6,.34,.44))):o=vox('s',rock_(q,s*1.2,s*1.05,s*.82,None,0,6,(0,0,1),.05,.14),(-s*.8,-s*.75,-.06),(s*.8,s*.75,s*1.15),s/9,m);o['t']=50;tilt(o,0,0,q.uniform(-.2,.2),(x,y,z))
    plank((1.72,.05,.68),(1.74,1.15,.68),.55,.12,wood_(),q,up=(0,0,1),n=2);cl=mat('coal','#2a2220',.9,None,6,0,60,0);tube([(1.62,.45,.06),(1.80,.75,.10)],.05,cl,1);tube([(1.60,.75,.06),(1.82,.48,.12)],.045,cl,1);gl=mat('glow','#ff9a2e',.6,'#ffd66a',7,0,60,0)
    for x,y,h in((1.68,.52,.30),(1.72,.64,.42),(1.70,.74,.26)):v=[(x+.06*math.cos(k/5*tau),y+.07*math.sin(k/5*tau),.09)for k in range(5)]+[(x+.03*math.cos(k/5*tau+.4),y+.045*math.sin(k/5*tau+.4),.09+h*.5)for k in range(5)]+[(x-.01,y+.02,.09+h)];mesh('fi',v,[(k,(k+1)%5,5+(k+1)%5,5+k)for k in range(5)]+[(5+k,5+(k+1)%5,10)for k in range(5)],gl)
SET4={'deadtree':(deadtree_,1.,(320,256),{},{},0),'bed':(bed_,1.,(224,160),{'leafbed':260},{},0),'spring':(spring_,1.,(192,192),{'st':70,'moss':36},{},0),'drip':(drip_,1.,(192,160),{},{},0),
 'front0':(front0_,1.,(448,320),{'plaster':700,'mud':420,'wood':40},{'blk':.05,'mud':.6},1),'front1':(front1_,1.,(512,384),{'plaster':950,'mud':520,'wood':40},{'blk':.05,'mud':.6},1),'lintel':(lintel_,1.,(160,96),{},{},0),'post':(post_,1.,(96,64),{},{},0),'well':(well_,1.,(224,192),{'st':62,'cord':44},{'blk':.1},0),'ladder':(ladder_,1.,(160,128),{'stem':70,'cord':20},{},0),
 'seats0':(lambda:seats_(3,4,{1:'torn',2:'up'}),1.,(256,192),{},{},0),'seats1':(lambda:seats_(4,4,{0:'up',2:'gone',3:'torn'}),1.,(256,192),{},{},0),'carpet':(carpet_,1.,(160,192),{},{},0),'screen':(screen_,1.,(320,224),{},{},0),'rubble':(rubble_,1.,(160,128),{},{},0),'hut':(hut_,1.,(384,320),{'st':50},{},0),'door':(door_,1.,(128,128),{},{},0),'room':(room_,1.,(384,320),{'cord':20},{},2)}
if __name__=='__main__':
    OUT3=HERE+'out/game/'
    for n in ARG5 or SET4:make(n,SET4[n])
