import sys;ARG=sys.argv[1:]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/lib3.py').read());exec(open(HERE+'stat3.py').read());g=globals()
fresh(4);_h=cut("wood=mat('wood'","for y in np.linspace(-1.6");_gh=cut("def ns(x,y)","X=np.linspace(-13")
fuzz=lambda*a,**k:None
run(_gh+"HX=-.57\n");gh0=gh;F0=(-.57,2.3,0)
def z(x,y):q=gh0(x,y)-ns(x,y);e=max(0,abs(x-HX)-2.6)/1.1;return q-1.1*e*e-.02
X=np.linspace(-4.0,2.9,46);Y=np.concatenate([np.linspace(2.0,3.1,14),np.linspace(3.3,5.6,12)]);n=len(X)
mesh('snow',[(x,y,z(x,y))for y in Y for x in X],[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i)for j in range(len(Y)-1)for i in range(n-1)if z(X[i],Y[j])>-.9 and z(X[i+1],Y[j+1])>-.9 and not(Y[j]<FY-.1 and abs(X[i]-HX)<1.95)],snow)
for _s in(-1,1):clay([((HX+_s*(2.12+.05*math.sin(q*3)),FY-.02+.05*math.cos(q*2),q),(.26-.06*q,.26,.24))for q in np.linspace(-.05,1.2,6)],snow,.03,12)
clay([((x,FY-.12-.1*math.sin(x*4),-.05),(.34,.2,.13+.05*math.sin(x*3)))for x in list(np.linspace(-4.0,-2.55,5))],snow,.03,12);clay([((x,FY-.12-.1*math.sin(x*4),-.05),(.34,.2,.13+.05*math.sin(x*3)))for x in list(np.linspace(-.45,2.7,9))],snow,.03,12)
SK=[]
i=_h.index("def straw(");i2=_h.index("thatch=hairmat");j=_h.index("clay([((x,FY+.2");_h=_h.replace('nx,nz=150,80','nx,nz=44,20').replace('k=6\n','k=3\n').replace("(k*4,k*4+2,k*4+3,k*4+1)","(k*4,k*4+2,k*4+3,k*4+1)")
a_=_h.index("def straw(");b_=_h.index("clay([((x,FY+.2");run(_h[:a_]+"thatch=hairmat('thatch','#a8916a','#5e4a34')\n"+_h[b_:])
br=mat('br','#a86a4e',.95,'#8a5440',6,.8,30,.1)
for r in range(3):
    for i in range(3):box((.55+i*.17-(r%2)*.05,FY+.75,2.42+r*.12),(.155,.42,.105),br,(0,rng.uniform(-.03,.03),0),.02)
box((.72,FY+.75,2.80),(.62,.5,.07),stone,bev=.02);clay([((.6,FY+.72,2.86),(.2,.24,.06)),((.86,FY+.74,2.86),(.18,.22,.05))],snow,.03,8)
# the body of the thatch, and over it bundles of straw
und=mat('und','#7a6546',.95,'#4a3a26',22,.6,60,.1,wave=('X',9,3,1.2))
def swath(x0,x1,n,yz):
    v=[];K=len(yz)
    for i in range(n+1):
        x=x0+(x1-x0)*i/n
        for y,q in yz:v.append((x,y+.02*math.sin(x*7),q+.05*math.sin(x*3)))
    mesh('und',v,[(i*K+j,i*K+j+1,(i+1)*K+j+1,(i+1)*K+j)for i in range(n)for j in range(K-1)],und)
swath(-2.78,1.63,16,[(FY+.34,2.36),(FY+.1,2.30),(FY-.12,2.12),(FY-.22,1.86),(FY-.12,1.78)][::-1])
for row,(y0,z0,L,occ)in enumerate([(FY-.06,2.10,.44,(.6,.9)),(FY-.06,2.24,.46,(.8,1.)),(FY+.12,2.40,.50,(.95,1.))]):
    m=[34,34,34][row]
    for i in range(m):
        x=-2.74+4.36*(i+.5+rng.uniform(-.3,.3))/m;q=.05*math.sin(x*3);l=L*rng.uniform(.88,1.15);sx=rng.normal(0,.13);b=np.array([x,y0,z0+q]);o=[-.20,-.30,-.42,-.50][row]
        P=[b,b+np.array([sx*.5,o*.55,-.24*(1 if row<2 else .5)])*l/.42*1.,b+np.array([sx,o*.62-.02,-1.0*l])];card(P,(1,rng.normal(0,.12),0),rng.uniform(.34,.44),int(rng.integers(0,8)),(0,-1,.55),occ,'thatch',(.85,1.1))
for i in range(24):# round the door
    a=.25+2.65*(i+.5)/24+rng.uniform(-.03,.03);R=DR+.30;b=np.array([DX+math.cos(a)*R,FY-.16,DZ+math.sin(a)*R+.05]);d=np.array([math.cos(a)*.62+rng.normal(0,.08),-.42,-.62]);l=.30*rng.uniform(.9,1.15);P=[b,b+d*l*.5+np.array([0,-.03,0]),b+d*l+np.array([0,.02,-.05])];card(P,(math.sin(a),.0,-math.cos(a)*.9)if 0 else np.cross(d,(0,-1,.3)),.33,int(rng.integers(0,8)),(0,-1,.4),(.8,1.),'thatch',(.9,1.1))
BUD={'snow':430,'plaster':700,'stone':40}
objs=[]
for o in meshes():
    m=o.data.materials[0].name.split('.')[0];objs.append(freeze(o,tris=BUD.get(m)))
objs=front([o for o in objs if o.data.materials[0].name[:4]!='snow'])+[o for o in objs if o.data.materials[0].name[:4]=='snow'];cull([objs]);objs=[o for o in objs if len(o.data.polygons)]
tot={}
for o in objs:m=o.data.materials[0].name.split('.')[0];tot[m]=tot.get(m,0)+sum(len(p.vertices)-2 for p in o.data.polygons)
print('triangles',sum(tot.values()),tot,'cards',len(CARDS),flush=True)
W,H,KW=1024,832,1024;LY=736
def dens(o):return{'snow':.62,'plaster':1.05,'und':.5,'gold':1.3,'glow':1.1,'stone':.7,'br':.8}.get(o.data.materials[0].name.split('.')[0],1.15 if o.name[:4]!='f_pl'else 1.3)
unwrap(objs,dens,margin=.004)
for o in objs:u=o.data.uv_layers[0].data;a=np.zeros(len(u)*2,np.float32);u.foreach_get('uv',a);o['m']=float(a[1::2].max())
if __name__=='__main__':
    lamps(F0,1.5,.42);l=bpy.data.lights.new('x','AREA');SP=int(os.environ.get('SPP',48))
    studio(objs,'home',KW,LY,SP,.012)
    for o in objs:u=o.data.uv_layers[0].data;a=np.zeros(len(u)*2,np.float32);u.foreach_get('uv',a);a[1::2]=1-(1-a[1::2])*LY/H;u.foreach_set('uv',a)
    reg={'thatch':[(4+i*100,LY+2,94,92)for i in range(4)]};z0=lambda o,P:(0,0,0);sol=[rows(o,z0)for o in objs];car=ribbons(lambda c,V:(0,0,0),reg,W,H,.8);lightcards(objs,car,F0,1.5,.42,1.15)
    for q in sol+car:P=q['P'];P-=np.array(F0);y=P[:,1];m=y>.1;y[m]=.1+(y[m]-.1)*.62;q['P']=P
    pack('home',sol,car,[('all',-1,(0,0,0))],{},0,1.3,dict(w=W,h=H,solid='home_b.png',locks=reg))
