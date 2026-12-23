import sys;ARG=sys.argv[1:]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/lib3.py').read());exec(open(HERE+'stat3.py').read());exec(open(HERE+'coat.py').read())
_P=open(HERE+'../demo-parts/plants.py').read();_P=_P[_P.index("_leaf=cut("):_P.index("PL=(-.9")];_B=open(HERE+'../demo-parts/big.py').read();_B=_B[_B.index("_home=cut("):_B.index("def tile_")];_M=open(HERE+'../demo-parts/man.py').read();_M=_M[_M.index("SPADE='''"):_M.index("turn(since(_k),Matrix.Translation(CANP)")]+"'''\n"
g=globals();exec(_P);exec(_B);exec(_M);fuzz=lambda*a,**k:None;_skirt=skirt
def skirt(w,d,h=.09,n=9,seed=0,jag=.25):
    if _n not in('bare',):return None
    q=np.random.default_rng(seed+3);P=[]
    for i in range(n):t=(i+.5)/n*2-1;P.append(((t*w*.82+q.normal(0,.03)*w,q.normal(0,.25)*d,-.35*h),(w/n*q.uniform(1.1,1.9)+.05,d*q.uniform(.7,1.05),h*q.uniform(.9,1.5)*(1-.55*t*t)+.03)))
    o=clay(P,snow,max(.02,w/40),6);o['sk']=1;return o
def hold(cs):return cs
def blades(n,L,wd,lk,seed=1,out=.45,w=.20,occ=(.5,1.),kk=4,snowy=1):# grass in bunches that bend outwards on all sides
    q=np.random.default_rng(seed)
    for i in range(n):
        a=i*2.4+q.normal(0,.3);r=wd*.42*math.sqrt((i+.5)/n);x,y=r*math.cos(a),.62*r*math.sin(a);o=np.array([math.cos(a),math.sin(a),0]);l=L*q.uniform(.85,1.15)*(1-.18*r/wd/.42);lean=out*(.35+1.0*r/(wd*.42));P=[]
        for k in range(kk):t=k/(kk-1);P.append(np.array([x,y,-.04])+(o*lean*(.35*t+.75*t*t)+np.array([0,0,1.])*(t-.30*lean*t**3))*l)
        card(P,np.cross(o,(0,0,1))+q.normal(0,.35,3)*np.array([1,1,0]),w*q.uniform(.85,1.15),int(q.integers(0,8)),o*.5+np.array([0,-.3,.8]),occ,lk,(.9,1.25))
    if snowy:skirt(wd*.75,.16 if wd>.5 else .13,.05,5,seed)
def tree(i):
    h,w,lk,lean=((3.3,1.12,'g1',.05),(3.7,1.06,'g3',-.06))[i];q=np.random.default_rng(i+2);dk=mat('dk',('#1d4a34','#3a5d66')[i],.95,('#14352a','#2d4850')[i],8,.8,60,0)
    tube([(0,0,-.05),(0,0,.5)],[.11,.09],mat('bark','#6b4a35',.85,'#463024',8,.9,40,.1),3)
    K=9;R=[(.30,.56*w),(.95,.40*w),(1.75,.22*w),(2.5,.09*w),(h-.05,.012)];v=[(r*math.cos(a/K*tau_)+lean*(z/h)**2,r*math.sin(a/K*tau_),z)for z,r in R for a in range(K)];mesh('core',v,[(j*K+a,j*K+(a+1)%K,(j+1)*K+(a+1)%K,(j+1)*K+a)for j in range(len(R)-1)for a in range(K)]+[tuple(range(K))[::-1]],dk)
    T=(19,14)[i]
    for j in range(T):
        t=1-(1-(j+.3)/T)**1.32;rr=w*(1-t)**.88+.05;z=.30+t*(h-.36);n=max(5,int(round(5+(17,20)[i]*(1-t)**1.05)))
        for a_ in range(n):
            a=(a_+j*.62+q.uniform(-.35,.35))/n*tau_;o=np.array([math.cos(a),math.sin(a),0]);l=rr*q.uniform(*((.86,1.16),(.74,1.24))[i]);st_=max(0,rr-.50)*.62;c=np.array([lean*t*t,0,z+.05+q.uniform(-1,1)*(.05,.10)[i]*(1.1-t)]);P=[c+o*(st_+(l-st_)*s)+np.array([0,0,-1])*((.34,.52)[i]*l*s**1.4+.05*l+q.uniform(-.02,.02))for s in(0,.5,1)]
            card(P,(-o[1],o[0],q.normal(0,(.3,.42)[i])),max(.12,2*3.1416*rr/n*1.55),int(q.integers(0,8)),o*.75+np.array([0,0,.55]),(.52,1.),lk,(.6,1.15))
    for k in range(3):a=k*2.1+i;card([np.array([lean+.03*math.cos(a)*s,.03*math.sin(a)*s,h+.12-.30*s])for s in(0,.5,1)],(-math.sin(a),math.cos(a),0),.13,k,(math.cos(a),math.sin(a),.4),(.9,1),lk,(.3,1.2))
    P=[((.62*w*math.cos(a)*(1+.1*math.sin(a*3)),.5*w*math.sin(a),-.01),(.34*w,.28*w,.10+.03*math.sin(a*2+i)))for a in np.linspace(0,tau_,9)[:-1]]+[((0,0,.02),(.5*w,.42*w,.12))];clay(P,snow,.05,6)
tau_=6.28318
def bare_():
    s=_B[_B.index("def bare():"):_B.index("def rockb")].replace("if dep<4:","if dep<3:").replace("_fr)","_fr.replace('frost=','frost=',1))");exec(s,g);bare()
def heads3(seed,n=9,L=.8):
    q=np.random.default_rng(seed);tw=mat('st','#a58a5e',.9,'#7d6440',9,.3,60,.3);cn=mat('cn','#6f4e33',.9,'#4e3524',20,.8,60,.2)
    for i in range(n):
        a=(i-(n-1)/2)/(n/2)*.55+q.normal(0,.05);h=L*q.uniform(.6,1.05);y=q.normal(0,.12);e=Vector((math.sin(a)*h*.8,y*1.6-.02,h));tube([(a*.12,y*.4,0),(math.sin(a)*h*.3,y,h*.55),e],[.013,.011,.008],tw,3);u0=q.uniform(0,6);snowcap(e+Vector((0,0,.035)),(.042,.038,.024),.0)
        for k in range(5):
            u=u0+k*tau_/5;o=np.array([math.cos(u),math.sin(u),0]);card([np.array(e)+o*(.012+.10*s)+np.array([0,0,-.005+.045*s-.04*s*s])for s in(0,1)],(-o[1],o[0],0),.10,k,(0,-.2,1),(.8,1),'seed',(.5,1.15))
    skirt(.34,.12,.07,5,seed)
def heap3(big,earth):
    s=_P[_P.index('def heap('):_P.index('def stoneb(')].replace('surf(o,170)','surf(o,70)').replace('range(22 if earth else 26)','range(0)');exec(s,g);heap(big,earth)
def rock3(i):
    s=_B[_B.index("def rockb(i):"):_B.index("def wall(")];exec(s,g);rockb(i)
def wall3(i):
    s=_B[_B.index("def wall(i):"):].replace("n=170;nz=12","n=56;nz=5").replace('R-x))/.9)','R-x))/1.7)').replace('b=.13*(abs(2*t-1)**3)','b=.30*(abs(2*t-1)**3.2)').replace('.035*math.sin(x*9+t*5+p[2])*math.sin(t*9+x*3)','.085*math.sin(x*3.9+t*3+p[2])*math.sin(t*4.4+x*1.9+p[0])').replace('x=l+(R-l)*k/n','x=l+(R-l)*(k/n-.11*math.sin(tau_*k/n))').replace("snow,.045,8","snow,.07,9").replace("snow,.05,10","snow,.09,8");exec(s,g);wall(i)
def grip(P):turn(list(C),P)
def spade3():
    run("wood2=mat('wood2','#9a6a3e',.7,'#6f4826',7,.6,60,.1,wave=('Z',10,3,1.2))\n")if'wood2'not in g else None
    g['SP0'],g['SP1']=(0,0,.14),(0,0,-.66);exec(SPADE,{**g})
def can3():
    run("iron=mat('iron','#33343c',.5,'#22232a',8,.4,60,.1)\n");exec(CAN.replace('#c8433a','#5a9bcb').replace('#a9342e','#4583b4'),{**g});turn(list(C),Matrix.Translation((0,-.04,-.43)))
def cutting3():
    run(_leaf);run(_pm);tube([(0,0,-.10),(.01,0,.06),(0,0,.20)],[.017,.016,.012],stem,4)
    for a,z,l in((.3,.18,.17),(2.6,.19,.17),(1.5,.2,.13),(4.4,.17,.15),(5.4,.08,.11),(2.1,.07,.10)):fleaf((0,0,z),(math.cos(a),math.sin(a),0),l,.042,.7)
def bag3():
    s=mat('sack','#cdb384',.95,'#ab9064',30,.5,130,.5);r=mat('cord','#b5342f',.8,'#8d2622',20,.4,80,.3);K=14;Z=[(-.40,.02),(-.40,.10),(-.34,.145),(-.24,.15),(-.14,.115),(-.07,.05),(-.02,.075),(.03,.105),(.028,.09),(-.04,.03)];v=[(R*(1+.07*math.cos(a*5)*(1 if j>3 else .3))*math.cos(a),.8*R*(1+.07*math.cos(a*5)*(1 if j>3 else .3))*math.sin(a),z)for j,(z,R)in enumerate(Z)for a in np.linspace(0,tau_,K+1)[:-1]]
    mesh('bg',v,[(j*K+i,j*K+(i+1)%K,(j+1)*K+(i+1)%K,(j+1)*K+i)for j in range(len(Z)-1)for i in range(K)],s);tube([(.052*math.cos(t),.042*math.sin(t),-.07)for t in np.linspace(0,tau_,11)],.012,r,3);tube([(.05,-.03,-.07),(.09,-.05,-.13),(.08,-.06,-.20)],.009,r,3)
def berries():run(_leaf);g['berry_']=mat('berry','#d0221c',.15,None,5,0,1,0,coat=.8);bush()
LK=dict(g1=(4,92,104),g3=(4,92,104),gA=(4,60,100),gB=(4,60,100),gC=(4,60,100),seed=(2,60,44),fr=(2,60,44))
T_=1.889;U=.86;SIL=[(.045,6),(.08,7),(.16,11),(9,18)]
# name: build, scale to tiles, dots of the solids (w,h), locks, triangles by cloth, size of the lamps, own density, live
JOB={'green':(lambda:tree(0),T_,(192,112),['g1'],dict(snow=170),1.5,{'dk':.35}),'grey':(lambda:tree(1),T_,(192,112),['g3'],dict(snow=170),1.6,{'dk':.35}),
 'bare':(bare_,T_,(256,256),[],dict(bark=54,snow=22),1.5,{'snow':.45}),
 'rock0':(lambda:rock3(0),1.,(160,128),[],dict(stone=230,snow=190),1.,{'snow':.5}),'rock1':(lambda:rock3(1),1.,(160,128),[],dict(stone=230,snow=190),1.,{'snow':.5}),
 'wall0':(lambda:wall3(0),1.,(640,384),[],dict(snow=240),2.2,{'snow':.45}),'wall1':(lambda:wall3(1),1.,(640,384),[],dict(snow=240),2.2,{'snow':.45}),
 'grow0':(lambda:plant(0),U,(128,128),[],{'leaf':26,'soil':90,'stem':24},1.,{'soil':.6}),'grow1':(lambda:plant(1),U,(192,128),[],{'leaf':30,'soil':90,'stem':30},1.,{'soil':.6}),'grow2':(lambda:plant(2),U,(256,192),[],{'leaf':28,'soil':90,'stem':64},1.,{'soil':.5}),'lamp':(lambda:plant(3),U,(256,224),[],{'leaf':30,'soil':90,'stem':64,'bell':96,'rim':44},1.,{'soil':.45}),
 'heap1':(lambda:heap3(0,1),1.,(128,96),[],{'soil':150,'so2':8,'so3':8},1.,{}),'heap2':(lambda:heap3(1,1),1.,(128,96),[],{'soil':170,'so2':8,'so3':8},1.,{}),'snow1':(lambda:heap3(0,0),1.,(64,64),[],{'snow':150},1.,{}),
 'stone0':(lambda:stoneb(1),1.,(64,64),[],dict(stone=110,snow=110),1.,{'snow':.6}),
 'tuftA':(lambda:blades(17,.60,.62,'gA',1),1.,(64,16),['gA'],{'snow':40},1.,{}),'tuftB':(lambda:blades(16,.66,.6,'gB',2,.36),1.,(64,16),['gB'],{'snow':40},1.,{}),'tuftC':(lambda:blades(20,.46,.7,'gC',3,.7,.19),1.,(64,16),['gC'],{'snow':40},1.,{}),
 'tuftL':(lambda:blades(9,.36,.42,'gA',4,.5,.16,kk=3),1.,(64,16),['gA'],{'snow':34},1.,{}),'tuftE':(lambda:blades(8,.20,.42,'gA',6,.55,.17,kk=3),1.,(64,16),['gA'],{'snow':34},1.,{}),
 'berry':(berries,1.,(160,128),[],dict(leaf=12,twig=12,berry=16,snow=30),1.,{'berry':1.2,'snow':.5}),'dry':(lambda:heads3(1),1.,(96,64),['seed'],dict(st=18,cn=10,snow=14),1.,{}),'reed':(lambda:heads3(5,12,1.15),1.,(96,64),['seed'],dict(st=10,cn=10,snow=14),1.,{}),
 'spade':(spade3,U,(128,96),[],{'wood2':70},0,{}),'can':(can3,U,(192,128),[],{'tin':420,'iron':80},0,{}),'cutting':(cutting3,U,(96,64),[],{'leaf':30,'stem':40},0,{}),'bag':(bag3,U,(128,128),[],{},0,{})}
if __name__=='__main__':
    for _n in(ARG or JOB):
        CARDS.clear();_t0=time.time();fresh(4);_f,_u,(_w,_h),_L,_bud,_k,_den=JOB[_n];_live=_k==0;_f()
        if _n[:4]=='wall'or _n in('bare',):SP_=40
        _m=lambda o:o.data.materials[0].name.split('.')[0];_ob=[]
        for _o in list(meshes()):_t=_bud.get(_m(_o));_t=40 if _o.get('sk')and len(CARDS)else 90 if _o.get('sk')else _t;_t=10 if _m(_o)[:2]in('so','sn')and _o.dimensions.length<.16 else _t;_ob.append(freeze(_o,tris=_t))
        _ob=[o for o in _ob if len(o.data.polygons)]
        if _n[:4]=='wall':_ob=front(_ob,.85,.8)
        if not _live:# nobody looks from below
            import bmesh
            for _o in _ob:
                _b=bmesh.new();_b.from_mesh(_o.data);_M_=_o.matrix_world;_R=_M_.inverted().transposed().to_3x3();bmesh.ops.delete(_b,geom=[f for f in _b.faces if(_M_@f.calc_center_median()).z<(-.30 if _n[:4]=='wall'else -.05)and(_R@f.normal).z<.3 or(_R@f.normal).normalized().z<-.93 and(_M_@f.calc_center_median()).z<.05],context='FACES');_b.to_mesh(_o.data);_b.free()
            _ob=[o for o in _ob if len(o.data.polygons)]
        cull([_ob],160)if _ob and _n[:4]!='wall'else None;_ob=[o for o in _ob if len(o.data.polygons)];_tot={}
        for _o in _ob:_tot[_m(_o)]=_tot.get(_m(_o),0)+sum(len(p.vertices)-2 for p in _o.data.polygons)
        if not _ob:_w,_h=4,0
        if _ob:unwrap(_ob,lambda o:_den.get(_m(o),1.),margin=.006 if _w>=200 else .015)
        _reg={};_W=_w;_x=0;_y=_h+2;_H=_h
        for _l in _L:
            c,lw,lh=LK[_l];per=max(1,(_W)//(lw+2));_reg[_l]=[(1+(i%per)*(lw+2),_y+(i//per)*(lh+2),lw,lh)for i in range(c)];_y+=-(-c//per)*(lh+2);_H=_y;_W=max(_W,per*(lw+2))
        _H=-(-_H//4)*4;_W=-(-_W//4)*4;_S=int(os.environ.get('SPP',64))
        if not _ob:np.save(OUT3+_n+'_b.npy',np.full((4,4,4),255,np.uint8))
        elif _live:plain();cycles(16);live(_ob,_n,_w,_h,_S,.5)
        else:lamps((0,0,0),_k,.45,-.35 if _n not in('grow0','grow1','grow2','lamp','heap1','heap2')else -.06);studio(_ob,_n,_w,_h,_S,.03 if _n[:4]in('wall','rock','bare','ston','berr')else 0)
        for _o in _ob:
            _q=_o.data.uv_layers[0].data;_a=np.zeros(len(_q)*2,np.float32);_q.foreach_get('uv',_a);_a[0::2]*=_w/_W;_a[1::2]=1-(1-_a[1::2])*_h/_H;_q.foreach_set('uv',_a)
        _z=lambda o,P:(0,0,0);_sol=[rows(o,_z)for o in _ob];_car=ribbons(lambda c,V:(0,0,0),_reg,_W,_H,.8)
        if not _live and _car:lightcards(_ob,_car,(0,0,0),_k,.45,1.35)
        pack(_n,_sol,_car,[('all',-1,(0,0,0))],{},int(_live),_u,dict(w=_W,h=_H,solid=_n+'_b.png',locks=_reg));print(_n,_tot,'cards',len(CARDS),round(time.time()-_t0,1),flush=True)
