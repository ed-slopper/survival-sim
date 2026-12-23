import bpy,sys,math,numpy as np,random
from mathutils import Vector,Matrix,Euler
W,H,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
rng=np.random.default_rng(4);random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection.objects
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return[*(x/12.92 if x<.04045 else((x+.055)/1.055)**2.4 for x in c),1]
def mat(name,col,rough=.9,col2=None,scale=30,bump=.25,bscale=160,sheen=.6,sss=0,emit=0,metal=0,coat=0,wave=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Sheen Weight'].default_value=sheen;b.inputs['Sheen Roughness'].default_value=.6;b.inputs['Coat Weight'].default_value=coat
    if sss:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.08,.06,.05);b.inputs['Subsurface Scale'].default_value=.6
    tc=n.new('ShaderNodeTexCoord');no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=scale;no.inputs['Detail'].default_value=5;l.new(tc.outputs['Object'],no.inputs['Vector'])
    mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=lin(col);mx.inputs[7].default_value=lin(col2 or col);r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.65;l.new(no.outputs[0],r.inputs[0]);l.new(r.outputs[0],mx.inputs[0]);l.new(mx.outputs[2],b.inputs['Base Color'])
    if emit:l.new(mx.outputs[2],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emit
    if bump:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=bscale;t.inputs['Detail'].default_value=4;l.new(tc.outputs['Object'],t.inputs['Vector']);h=t.outputs[0]
        if wave:
            w=n.new('ShaderNodeTexWave');w.bands_direction=wave[0];w.inputs['Scale'].default_value=wave[1];w.inputs['Distortion'].default_value=wave[2];l.new(tc.outputs['Object'],w.inputs['Vector']);a=n.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=wave[3];l.new(w.outputs[1],a.inputs[0]);l.new(h,a.inputs[2]);h=a.outputs[0]
        bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.03;l.new(h,bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
    return m
def hairmat(name,a,b2,rough=.75):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Sheen Weight'].default_value=.3
    i=n.new('ShaderNodeHairInfo');mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=lin(a);mx.inputs[7].default_value=lin(b2);l.new(i.outputs['Random'],mx.inputs[0]);l.new(mx.outputs[2],b.inputs['Base Color']);return m
def mesh(name,v,f,m,smooth=True,sub=0):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(x)for x in v],[],f);me.update();o=bpy.data.objects.new(name,me);C.link(o);me.materials.append(m)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if sub:s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
    return o
def ball(p,r,m,rot=(0,0,0),lump=0,seg=40,shape=None):
    r=(r,)*3 if not hasattr(r,'__len__')else r;v=[];f=[];R=seg//2;q=rng.uniform(0,9,6)
    for i in range(R+1):
        t=math.pi*i/R
        for j in range(seg):
            a=2*math.pi*j/seg;x,y,z=math.sin(t)*math.cos(a),math.sin(t)*math.sin(a),math.cos(t);k=1+lump*(math.sin(x*4+q[0])*math.sin(y*5+q[1])+math.sin(z*5+q[2])*math.sin(x*3+q[3]))
            if shape:x,y,z=shape(x,y,z)
            v.append((x*r[0]*k,y*r[1]*k,z*r[2]*k))
    for i in range(R):
        for j in range(seg):f.append((i*seg+j,(i+1)*seg+j,(i+1)*seg+(j+1)%seg,i*seg+(j+1)%seg))
    o=mesh('ball',v,f,m);o.location=p;o.rotation_euler=rot;return o
def tube(pts,rad,m,res=5,flat=1):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=res;c.use_fill_caps=True;s=c.splines.new('NURBS');s.points.add(len(pts)-1);s.use_endpoint_u=True;s.order_u=min(4,len(pts));s.resolution_u=8
    for i,p in enumerate(pts):s.points[i].co=(*p,1);s.points[i].radius=rad[i]if hasattr(rad,'__len__')else rad
    c.materials.append(m);o=bpy.data.objects.new('t',c);C.link(o);return o
def box(p,s,m,rot=(0,0,0),bev=.02):
    x,y,z=s;v=[(a*x/2,b*y/2,c*z/2)for a in(-1,1)for b in(-1,1)for c in(-1,1)];o=mesh('b',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,False);o.location=p;o.rotation_euler=rot
    b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;return o
def strands(P,m,r0,r1=None):
    n,k,_=P.shape;c=bpy.data.hair_curves.new('h');c.add_curves([k]*n);c.position_data.foreach_set('vector',P.astype(np.float32).ravel());r=np.tile(np.linspace(r0,r0 if r1 is None else r1,k),n).astype(np.float32)
    a=c.attributes.get('radius')or c.attributes.new('radius','FLOAT','POINT');a.data.foreach_set('value',r);c.materials.append(m);o=bpy.data.objects.new('h',c);C.link(o);return o
def surf(o,n,mask=None):
    bpy.context.view_layer.update();d=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=d.to_mesh();me.calc_loop_triangles();V=np.array([v.co for v in me.vertices]);T=np.array([t.vertices for t in me.loop_triangles]);N=np.array([v.normal for v in me.vertices]);a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]];A=np.linalg.norm(np.cross(b-a,c-a),axis=1);i=rng.choice(len(T),n,p=A/A.sum());u=rng.random((n,2));fl=u.sum(1)>1;u[fl]=1-u[fl];p=a[i]+(b[i]-a[i])*u[:,:1]+(c[i]-a[i])*u[:,1:];q=N[T[i,0]]
    if mask is not None:k=mask(p);p,q=p[k],q[k]
    M=np.array(o.matrix_world);p=p@M[:3,:3].T+M[:3,3];q=q@np.linalg.inv(M[:3,:3]);q/=np.linalg.norm(q,axis=1)[:,None]+1e-9;return p,q
def fuzz(o,n,L,m,mask=None,flow=(0,0,0),grav=0,curl=0,k=5,r=.0035,rough=.4,tip=.3,spread=1):
    p,q=surf(o,n,mask);n=len(p);d=q*spread+np.array(flow)+rng.normal(0,rough,(n,3));d/=np.linalg.norm(d,axis=1)[:,None];ln=L*rng.uniform(.6,1.15,(n,1));P=np.zeros((n,k,3));ph=rng.uniform(0,6.28,(n,1))
    for i in range(k):
        t=i/(k-1);P[:,i]=p-q*.004+d*ln*t+np.array([0,0,-1])*grav*ln*t*t+(curl*ln*np.concatenate([np.sin(t*7+ph)-np.sin(ph),np.cos(t*6+ph)-np.cos(ph),.5*(np.sin(t*5+ph*2)-np.sin(ph*2))],1))
    return strands(P,m,r,r*tip)
# ---- the land: a tray of snow with a hill at the back
def ns(x,y):return .06*math.sin(x*1.3+.6)*math.cos(y*1.1)+.035*math.sin(x*2.9+y*1.7)+.02*math.sin(y*4.3-x*2.2)
HX,HY=-2.9,4.7
FY=3.2 # face of the home
def path(y):return -.35-1.9*max(0,min(1,(y+.2)/3.3))**1.2-.15*math.sin(y*1.4)
def gh(x,y):
    z=ns(x,y);dx=(x-HX)/3.3;dy=(y-HY)/2.3;d=dx*dx+dy*dy
    hill=2.75*max(0,1-d)**.75+.25*max(0,1-((x-HX-1.6)/2.2)**2-dy*dy) if d<1.6 else 0
    f=1/(1+math.exp(-(y-FY-.12)*26))if abs(x-HX)<1.95 else 1/(1+math.exp(-(y-FY+.35)*5));z+=hill*f
    z+=1.1*math.exp(-((x-6)/3.2)**2-((y-8.5)/2.4)**2)+.9*math.exp(-((x+9)/3)**2-((y-8)/2.5)**2)
    if y<FY+.1:
        k=math.exp(-((x-path(y))/.42)**4);z-=k*(.07+ns(x,y)*.6)
    z-=.09*math.exp(-(((x-1.25)/.42)**2+((y+.25)/.32)**2)**2)
    return z
X=np.linspace(-13,13,420);Y=np.concatenate([np.linspace(-5,2.6,170),np.linspace(2.62,4,110),np.linspace(4.05,14,110)])
snow=mat('snow','#eef2fa',.65,'#dfe8f6',6,.55,70,.3,.35)
nt=snow.node_tree;b=nt.nodes['Principled BSDF'];v=nt.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=140;tc=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(tc.outputs['Object'],v.inputs['Vector']);r=nt.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.93;r.inputs[2].default_value=.95;sp=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(v.outputs['Color'],sp.inputs[0]);nt.links.new(sp.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Emission Strength']);b.inputs['Emission Color'].default_value=(.8,.9,1,1);r.inputs[4].default_value=.5
gr=mesh('snow',[(x,y,gh(x,y))for y in Y for x in X],[(j*420+i,j*420+i+1,(j+1)*420+i+1,(j+1)*420+i)for j in range(len(Y)-1)for i in range(419)],snow)
fuzz(gr,60000,.03,hairmat('cotton','#ffffff','#dce8f8'),mask=lambda p:(p[:,1]<4)&(abs(p[:,0])<5.5),curl=.5,r=.0022,rough=.9)
# ---- the home: a stone and timber face set into the hill
stone=mat('stone','#8b8078',.95,'#6c645f',7,.6,40,.1);stone2=mat('stone2','#a39789',.95,'#7f756c',7,.6,40,.1);wood=mat('wood','#6d4526',.8,'#4c2e19',9,.6,60,.1,wave=('Z',5,5,1.4));wood2=mat('wood2','#87603a',.8,'#5d3d22',9,.6,60,.1,wave=('X',5,5,1.4));mortar=mat('mortar','#574c45',.95,'#463c37',20,.6,50,.1);iron=mat('iron','#26262b',.55,'#3a3836',30,.4,60,0,metal=.6)
def outline(x):return 2.02-.26*(abs(x)/1.85)**2.6+.05*math.sin(x*3)
xs=np.linspace(-1.85,1.85,40);v=[];f=[]
for x in xs:v+=[(HX+x,FY,-.2),(HX+x,FY,outline(x)),(HX+x,FY+.5,outline(x)),(HX+x,FY+.5,-.2)]
for i in range(39):
    a=i*4;f+=[(a,a+4,a+5,a+1),(a+1,a+5,a+6,a+2)]
f+=[(0,1,2,3)];f+=[(156,159,158,157)];mesh('face',v,f,mortar,False)
DX,DZ,DR=HX+.38,.86,.72
wins=[(HX-1.02,1.12,.3,.27),(HX+1.4,1.22,.17,.24)]
for row in range(9):
    z=.02+row*.235;x=-1.8+rng.uniform(0,.2)
    while x<1.85:
        w=rng.uniform(.24,.46);cx=x+w/2
        if z<outline(cx)-.06 and math.hypot(HX+cx-DX,z-DZ)>DR+.2 and all(abs(HX+cx-a)>c+w/2+.04 or abs(z-b)>d+.17 for a,b,c,d in wins):ball((HX+cx,FY-.01,z+rng.uniform(-.02,.02)),(w*.5,.1,.112),random.choice([stone,stone2]),(0,rng.uniform(-.08,.08),0),.05,20,lambda x,y,z:tuple(math.copysign(abs(c)**.72,c)for c in(x,y,z)))
        x+=w+.02
# round door of upright planks, set right of the middle
door=[mat('door%d'%i,c,.75,d,8,.55,50,.15,wave=('X',4,4,1.2))for i,(c,d)in enumerate([('#3f6f74','#2f565c'),('#467a7c','#335f64'),('#39666d','#2b4f57')])]
n=7
for i in range(n):
    x=(i+.5)/n*2-1;hh=math.sqrt(max(0,1-(abs(x)-.0)**2))*DR;w=2*DR/n;x0,x1=(i/n*2-1)*DR,((i+1)/n*2-1)*DR;v=[];k=6
    for s in range(k+1):
        xx=x0+.008+(x1-x0-.016)*s/k;q=math.sqrt(max(0,DR*DR-xx*xx));v+=[(xx,0,-q),(xx,0,q),(xx,.08,-q),(xx,.08,q)]
    f=[]
    for s in range(k):
        a=s*4;f+=[(a,a+4,a+5,a+1),(a+1,a+5,a+7,a+3),(a+2,a,a+4,a+6)]
    f+=[(0,1,3,2),(k*4,k*4+2,k*4+3,k*4+1)];o=mesh('pl',v,f,door[i%3],False);o.location=(DX,FY-.09-rng.uniform(0,.015),DZ)
ns_=17
for i in range(ns_):
    a=2*math.pi*(i+.5)/ns_;R=DR+.09;box((DX+math.cos(a)*R,FY-.1,DZ+math.sin(a)*R),(.155,.2,2*math.pi*R/ns_*.97),wood2 if i%3 else wood,(0,-a,0),.02)
for dz in(-.3,.32):
    L=.95;box((DX-DR+.02+L/2-.02,FY-.125,DZ+dz),(L,.025,.075),iron,(0,rng.uniform(-.02,.02),0),.01)
    for q in range(4):ball((DX-DR+.12+q*.24,FY-.142,DZ+dz),.021,iron,seg=12)
ball((DX+.5,FY-.17,DZ+.02),.055,mat('brass','#c99a3a',.3,'#a87b2a',9,.1,60,0,metal=1),seg=20)
box((HX+.32,FY-.12,DZ+DR+.31),(2.2,.26,.17),wood,(0,.025,0),.03);box((HX-.62,FY-.1,.95),(.17,.2,1.9),wood,(0,-.03,0),.03)
glow=mat('glow','#ffc766',.5,'#ff9d3c',3,0,1,0,emit=5)
for a,b_,c,d in wins:
    box((a,FY-.03,b_),(c*2,.03,d*2),glow,bev=.01)
    for s in(-1,1):box((a+s*c,FY-.09,b_),(.07,.13,d*2+.1),wood2,(0,rng.uniform(-.03,.03),0));box((a,FY-.09,b_+s*d),(c*2+.12,.14,.07),wood2,(0,rng.uniform(-.03,.03),0))
    box((a,FY-.07,b_),(.03,.05,d*2),wood);box((a,FY-.07,b_+.02),(c*2,.05,.03),wood)
    ball((a,FY-.12,b_+d+.05),(c+.09,.1,.05),snow,lump=.08);l=bpy.data.lights.new('w','AREA');l.energy=34;l.color=(1,.62,.25);l.size=.5;o=bpy.data.objects.new('w',l);C.link(o);o.location=(a,FY-.2,b_);o.rotation_euler=(math.radians(75),0,0)
for x in np.linspace(-1.8,1.85,13):ball((HX+x,FY-.02,outline(x)+.05),(.24,.24,.12+rng.uniform(0,.04)),snow,lump=.07,seg=24)
# chimney of crooked stones with cotton smoke
cx,cy=HX-1.25,4.6;cz=gh(cx,cy)-.15
for i in range(6):
    for a in range(5):
        t=a/5*6.28+i*.6;ball((cx+.17*math.cos(t)+i*.018,cy+.17*math.sin(t),cz+i*.17),(.16,.15,.1),random.choice([stone,stone2]),(0,0,t),.06,18)
top=cz+1.02;ball((cx+.1,cy,top+.02),(.3,.3,.07),snow,lump=.1,seg=24);sm=hairmat('smoke','#f2f0ee','#c9cbd6')
for i in range(8):
    t=i/7;o=ball((cx+.12+t*t*1.5+rng.uniform(-.05,.05),cy,top+.16+t*1.35),(.13+t*.2,.13+t*.15,.12+t*.13),mat('sm','#e9e8ea',1,None,4,0,1,.5,.5),lump=.15,seg=24);fuzz(o,5000,.13+t*.08,sm,curl=.45,r=.0028,rough=.9)
# bench, wood pile, pots
for i in range(3):box((HX-1.15,FY-.62-i*.12,.42),(1.0,.1,.045),wood2,(0,.01*i,0),.012)
for s in(-.38,.4):box((HX-1.15+s,FY-.73,.2),(.09,.3,.42),wood)
ball((HX-1.3,FY-.72,.47),(.33,.17,.05),snow,lump=.1)
for r_ in range(3):
    for i in range(4-r_):
        x=HX+2.12+i*.23+r_*.115;z=.13+r_*.19;tube([(x,FY-.75,z),(x,FY-.2,z)],.105,wood,4);ball((x,FY-.755,z),(.09,.012,.09),mat('cut','#d3a876',.9,'#b98a58',14,.3,40,.1),seg=20)
ball((HX+2.42,FY-.5,.68),(.4,.3,.07),snow,lump=.1)
# stepping stones
for y in np.linspace(-1.9,2.7,9):x=path(y)+rng.uniform(-.05,.05);ball((x,y,gh(x,y)-.01),(.23,.17,.045),random.choice([stone,stone2]),(0,0,rng.uniform(0,3)),.07,24)
# ---- bottle brush trees
def brush(x,y,h,w,m,n=9000,lean=0):
    z0=gh(x,y);t=rng.random(n)**1.25;a=t*150+rng.uniform(-.5,.5,n);tier=.72+.28*(1-((t*7)%1));R=w*(1-t)**.85*tier+.03;b=np.stack([x+lean*t*t,np.full(n,y),z0+.28+t*(h-.3)],1);d=np.stack([np.cos(a),np.sin(a),np.full(n,-.12)+rng.normal(0,.1,n)],1);k=4;P=np.zeros((n,k,3))
    for i in range(k):s=i/(k-1);P[:,i]=b+d*(R*s)[:,None]+np.array([0,0,-1])*(R*.22*s*s)[:,None]
    strands(P,m,.0085,.006);tip=rng.choice(n,n*2//3);u=P[tip][:,2:4].copy();u[:,0]=u[:,0]*.45+u[:,1]*.55;u[:,:,2]+=.012;strands(u,frost,.013,.012);tube([(x,y,z0-.1),(x,y,z0+.5),(x+lean,y,z0+h)],[.07,.06,.012],wood,3);ball((x,y,z0),(w*.55,w*.5,.09),snow,lump=.1,seg=24)
frost=hairmat('frost','#ffffff','#e3ecf8');g1=hairmat('g1','#2f6b4a','#1f4c3a');g2=hairmat('g2','#3f7d5b','#2a5c49');g3=hairmat('g3','#517f78','#33605e')
for a in[(2.5,3.6,2.9,.95,g1,14000,.05),(3.75,4.6,3.7,1.15,g2,15000,-.05),(1.15,6.2,3.3,1.0,g3,12000),(5.1,3.3,2.5,.85,g3,10000,.06),(-6.5,4.4,3.3,1.05,g2,12000),(-5.6,7,3.9,1.2,g1,12000),(6.4,6.2,4.2,1.3,g1,12000),(2.7,8,3.6,1.1,g2,9000),(-.4,8.6,3.0,.95,g1,9000),(-8.3,5.5,3.9,1.2,g3,9000),(8.3,4.6,3.6,1.1,g2,9000)]:brush(*a)
# ---- the puppet, in the middle
G0=gh(0,0)
skin=mat('skin','#f0b48c',.85,'#e9a67d',5,.12,190,.7,.25);sk=skin.node_tree;bs=sk.nodes['Principled BSDF'];old=bs.inputs['Base Color'].links[0].from_socket
def feltspot(m,centres,col,rad):
    nt=m.node_tree;b=nt.nodes['Principled BSDF']
    for c in centres:
        src=b.inputs['Base Color'].links[0].from_socket;g=nt.nodes.new('ShaderNodeNewGeometry');d=nt.nodes.new('ShaderNodeVectorMath');d.operation='DISTANCE';d.inputs[1].default_value=c;nt.links.new(g.outputs['Position'],d.inputs[0]);r=nt.nodes.new('ShaderNodeMapRange');r.interpolation_type='SMOOTHSTEP';r.inputs[1].default_value=rad*1.15;r.inputs[2].default_value=rad*.3;r.inputs[4].default_value=.75;nt.links.new(d.outputs['Value'],r.inputs[0]);x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[7].default_value=lin(col);nt.links.new(r.outputs[0],x.inputs[0]);nt.links.new(src,x.inputs[6]);nt.links.new(x.outputs[2],b.inputs['Base Color'])
knit=mat('knit','#4a8a34',.95,'#387028',40,.75,120,1,wave=('Z',9,1.5,2.2));denim=mat('denim','#2f5c9e',.95,'#264b86',60,.45,210,.8);denim2=mat('denim2','#3a69ad',.95,'#2f5a99',60,.45,210,.8);mitt=mat('mitt','#d8952b',.95,'#b97818',40,.6,130,1,wave=('Z',10,1,1.6));boot=mat('boot','#6b4327',.6,'#523119',12,.35,60,.2);cap=mat('cap','#c4482f',.95,'#a13421',40,.8,110,1,wave=('X',7,1,2.4));bead=mat('bead','#0b0a0c',.08,None,5,0,1,0,coat=1);white=mat('eyew','#fbf6ea',.8,None,5,.1,150,.4);thread=mat('thread','#e8c77a',.9,None,5,0,1)
Z=G0
for s in(-1,1):
    ball((s*.17,-.1,Z+.085),(.135,.22,.1),boot,(0,0,s*.12),shape=lambda x,y,z:(x,y,max(z,-.75)));tube([(s*.165,0,Z+.12),(s*.16,0,Z+.3),(s*.13,.01,Z+.52)],[.125,.145,.17],denim);tube([(s*.17+.13*math.cos(t),-.02+.13*math.sin(t),Z+.19)for t in np.linspace(0,6.283,14)],.03,denim2,3)
body=ball((0,.01,Z+.72),(.36,.3,.4),knit,shape=lambda x,y,z:(x*(1-.16*z),y*(1-.16*z),z));ball((0,.005,Z+.62),(.375,.315,.33),denim,shape=lambda x,y,z:(x,y,min(z,.62)))
bib=[];bf=[]
for j in range(9):
    for i in range(11):
        a=(i/10-.5)*1.25;z=.12+j/8*.33;rr=1.035;zz=(z-.0)/.4;k=math.sqrt(max(0,1-zz*zz*.8));bib.append((math.sin(a)*.36*rr*k*(1-.12*zz),-math.cos(a)*.315*rr*k*(1-.12*zz),z))
for j in range(8):
    for i in range(10):bf.append((j*11+i,j*11+i+1,j*11+i+12,j*11+i+11))
o=mesh('bib',bib,bf,denim2);o.location=(0,.01,Z+.66);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.025
box((0,-.325,Z+.86),(.2,.02,.13),denim,(-.12,0,0),.01)
for s in(-1,1):tube([(s*.16,-.24,Z+1.06),(s*.19,-.13,Z+1.13),(s*.17,.1,Z+1.12)],.032,denim2,3);ball((s*.16,-.265,Z+1.03),(.034,.014,.034),mat('btn','#d9b45a',.35,None,5,0,1,0,metal=.9),seg=16)
# arms
armL=tube([(-.27,-.02,Z+1.02),(-.5,-.06,Z+.93),(-.62,-.17,Z+.82),(-.6,-.3,Z+.86)],[.115,.12,.108,.1],knit);armR=tube([(.27,-.02,Z+1.02),(.5,-.05,Z+.93),(.66,-.14,Z+.84),(.78,-.24,Z+.84)],[.115,.12,.108,.1],knit)
ball((-.6,-.37,Z+.89),(.115,.12,.125),mitt,(.2,0,0));ball((-.51,-.42,Z+.93),(.05,.055,.075),mitt,(.3,.5,0));ball((.87,-.29,Z+.83),(.14,.1,.09),mitt,(0,.12,-.4));ball((.82,-.31,Z+.93),(.045,.05,.075),mitt,(0,.35,0))
for p in((-.605,-.3,Z+.86),(.79,-.245,Z+.84)):fuzz(ball(p,(.115,.095,.11),white),1600,.05,frost,curl=.4,r=.003)
# shovel, stuck in the snow
tube([(-.64,-.47,Z-.02),(-.62,-.45,Z+.7),(-.6,-.43,Z+1.36)],.027,wood2,4);tube([(-.7,-.43,Z+1.36),(-.6,-.43,Z+1.37),(-.5,-.43,Z+1.36)],.027,wood2,4);ball((-.64,-.47,Z+.06),(.15,.03,.2),mat('steel','#8d979e',.4,'#6f7a82',12,.3,40,0,metal=.8))
# head
HZ=Z+1.5;head=ball((0,-.03,HZ),(.4,.36,.37),skin,shape=lambda x,y,z:(x*(1-.06*z),y,z));feltspot(skin,[(-.25,-.31,HZ-.04),(.25,-.31,HZ-.04)],'#d9523c',.14)
fuzz(head,9000,.018,hairmat('peach','#f5c3a0','#eaa77f'),r=.0016,rough=.7)
for s in(-1,1):ball((s*.385,-.02,HZ-.02),(.06,.045,.085),skin,(0,s*.2,0))
feltspot(skin,[(0,-.5,HZ-.02)],'#d9573c',.13);ball((0,-.435,HZ-.015),(.088,.085,.072),skin)
for s in(-1,1):
    ball((s*.135,-.352,HZ+.065),(.07,.03,.085),white,(-.12,0,s*.33),seg=28);ball((s*.128+.012,-.383,HZ+.058),(.036,.018,.045),bead,(-.1,0,s*.3),seg=24);ball((s*.128+.0,-.402,HZ+.078),.0095,mat('hl','#ffffff',.3,None,5,0,1,0,emit=1.5),seg=10)
wool=hairmat('wool','#c9622a','#9c421c');wool2=hairmat('wool2','#d87535','#a94d20')
# beard, moustache, hair, brows out of wool
jaw=lambda p:(p[:,2]<-.085-.35*np.maximum(0,.26-abs(p[:,0]))*0)&(p[:,1]<.14)&~((abs(p[:,0])<.09)&(p[:,2]>-.13)&(p[:,1]<0))
fuzz(head,5200,.235,wool,mask=jaw,flow=(0,-.35,-.9),grav=.35,curl=.16,k=9,r=.0058,rough=.3,spread=.8,tip=.6)
for s in(-1,1):
    n=750;t0=rng.random((n,1));P=np.zeros((n,8,3));off=rng.normal(0,1,(n,3))*np.array([.012,.018,.026])
    for i in range(8):t=i/7;P[:,i]=np.array([s*(.015+.25*t),-.43+.13*t*t,HZ-.15-.03*math.sin(t*3.1)+.035*t*t])+off*(1.25-.85*t)*(1.2)+.006*np.sin(t*9+off*300)
    strands(P,wool2,.0055,.003)
    n=170;P=np.zeros((n,5,3));off=rng.normal(0,1,(n,3))*np.array([.012,.006,.011])
    for i in range(5):t=i/4;P[:,i]=np.array([s*(.075+.13*t),-.375+.045*t,HZ+.185+.03*math.sin(t*3.1)-.012*t])+off
    strands(P,wool,.005,.003)
fuzz(head,4200,.3,wool2,mask=lambda p:((p[:,1]>.02)&(p[:,2]<.24))|((abs(p[:,0])>.3)&(p[:,1]>-.12)&(p[:,2]>-.05)&(p[:,2]<.2)),flow=(0,.15,-1.1),grav=.3,curl=.09,k=9,r=.0058,rough=.16,spread=.6,tip=.6)
# knitted cap with a turned rim, flopped to one side
ball((0,.0,HZ+.2),(.4,.37,.29),cap,(.12,0,0),shape=lambda x,y,z:(x+.12*max(0,z)**2,y,max(z,-.1)));tube([(.395*math.cos(t),.0+.375*math.sin(t),HZ+.205-.035*math.sin(t))for t in np.linspace(0,6.3,26)],.055,cap,5);fuzz(ball((.12,.02,HZ+.52),.075,white),2600,.09,hairmat('pom','#f4e9d2','#dfcfae'),curl=.25,r=.004)
# scarf
sc=mat('scarf','#a83f56',.95,'#8c3046',40,.75,110,1,wave=('Z',9,1,2));tube([(.255*math.cos(t),.0+.24*math.sin(t),Z+1.16+.02*math.sin(3*t))for t in np.linspace(0,6.3,22)],.07,sc,5)
# ---- the one plant, warm in a ring of melted snow
soil=mat('soil','#4b3021',1,'#2f1d15',14,1,40,.1);px,py=1.28,-.27;pz=gh(px,py)
ball((px,py,pz-.0),(.4,.3,.055),soil,lump=.09);leaf=mat('leaf','#5e9a3e',.85,'#3f7a32',7,.35,120,.8,.15);stem=mat('stem','#6f9a45',.85,'#527a35',9,.3,80,.5)
def fleaf(p,d,L,w,up=.4,m=leaf):
    d=Vector(d).normalized();side=d.cross(Vector((0,0,1))).normalized();v=[];f=[];N=9
    for i in range(N+1):
        t=i/N;c=Vector(p)+d*(L*t)+Vector((0,0,1))*(L*(up*t-.9*up*t*t-.25*t*t));q=w*math.sin(math.pi*min(1,t*.93+.06))**.8
        for s in(-1,-.5,0,.5,1):v.append(c+side*q*s+Vector((0,0,1))*(abs(s)*q*.35))
    for i in range(N):
        for s in range(4):a=i*5+s;f.append((a,a+1,a+6,a+5))
    o=mesh('leaf',v,f,m);x=o.modifiers.new('s','SOLIDIFY');x.thickness=.012;return o
for i in range(9):a=i/9*6.283+.3;fleaf((px,py,pz+.04+.02*(i%3)),(math.cos(a),math.sin(a),0),.34+.07*(i%3),.085,.75+.2*(i%2))
bell=mat('bell','#ffb31a',.8,'#f57f08',6,.15,120,.1,.2,emit=.75)
for(sx,sy,h,dx,dy)in[(0,0,.98,.3,-.1),(-.05,.03,.76,-.26,-.06),(.04,-.03,.58,.24,-.2)]:
    a=Vector((px+sx,py+sy,pz));e=Vector((px+sx+dx,py+sy+dy,pz+h-.12));tube([a,a+Vector((-dx*.12,0,h*.5)),a+Vector((dx*.12,dy*.2,h*1.0)),a+Vector((dx*.75,dy*.8,h*1.08)),e],[.021,.019,.016,.013,.01],stem,4);fleaf(a+Vector((0,0,h*.42)),(-dx,-.3,0),.2,.05,.5)
    v=[];f=[];K=30
    for j in range(7):
        t=j/6;R=.022+.105*t**.75+(.018*t**6)
        for i in range(K):
            q=i/K*6.283;k=1+.1*t*math.cos(q*5);v.append((R*k*math.cos(q),R*k*math.sin(q),-.15*t-.025*(t**4)*math.cos(q*5)))
    for j in range(6):
        for i in range(K):f.append((j*K+i,(j+1)*K+i,(j+1)*K+(i+1)%K,j*K+(i+1)%K))
    o=mesh('bell',v,f,bell);o.location=e+Vector((0,0,.02));o.rotation_euler=(.1,dx*.5,0);x=o.modifiers.new('s','SOLIDIFY');x.thickness=.01
    l=bpy.data.lights.new('b','POINT');l.energy=9;l.color=(1,.68,.28);l.shadow_soft_size=.05;q=bpy.data.objects.new('b',l);C.link(q);q.location=e-Vector((0,0,.13))
# ---- the goat, wool over a wire body
gx,gy=-1.95,.55;gz=gh(gx,gy);fur=mat('gfur','#e6dcc8',.95,'#d2c4aa',20,.3,90,.8);gw=hairmat('gw','#f6eedd','#d8c8ab');horn=mat('horn','#8a735a',.7,'#5f4c3a',12,.6,30,.1,wave=('Z',14,1,2));hoof=mat('hoof','#3c312b',.6)
for dx,dy in((-.27,-.1),(-.25,.12),(.24,-.11),(.26,.11)):tube([(gx+dx,gy+dy,gz+.45),(gx+dx+.01,gy+dy,gz+.24),(gx+dx,gy+dy,gz+.06)],[.07,.048,.045],fur,4);ball((gx+dx,gy+dy,gz+.035),(.058,.062,.05),hoof,seg=18)
gb=ball((gx,gy,gz+.56),(.42,.23,.235),fur);fuzz(gb,6500,.17,gw,flow=(-.15,0,-.8),grav=.4,curl=.13,k=8,r=.0055,rough=.25,spread=.6,tip=.6)
nk=tube([(gx+.3,gy-.01,gz+.62),(gx+.43,gy-.03,gz+.78),(gx+.5,gy-.06,gz+.92)],[.15,.12,.1],fur);fuzz(ball((gx+.41,gy-.02,gz+.75),(.13,.12,.17),fur,(0,.5,0)),1700,.14,gw,flow=(0,0,-.9),grav=.4,curl=.13,k=8,r=.0055,rough=.25,spread=.6,tip=.6)
gd=ball((gx+.6,gy-.1,gz+.96),(.17,.105,.11),fur,(0,.35,-.35));fuzz(gd,2500,.025,gw,r=.003);ball((gx+.715,gy-.142,gz+.91),(.075,.07,.062),mat('muz','#e0b9a2',.9,'#d3a58d',9,.2,120,.6),(0,.3,-.35),seg=24);ball((gx+.775,gy-.165,gz+.93),(.022,.03,.018),hoof,seg=12)
for s in(-1,1):
    ball((gx+.59+(.03 if s<0 else -.04),gy-.1+s*.1-(0),gz+1.0),(.03,.022,.034),bead,seg=16);tube([(gx+.5,gy-.09+s*.05,gz+1.04),(gx+.46,gy-.08+s*.09,gz+1.19),(gx+.35,gy-.06+s*.13,gz+1.25),(gx+.25,gy-.05+s*.15,gz+1.17)],[.036,.032,.024,.01],horn,4);ball((gx+.46,gy-.07+s*.15,gz+.98),(.045,.1,.025),fur,(.5*s,.2,0),seg=18)
fuzz(ball((gx+.64,gy-.12,gz+.86),(.035,.03,.03),fur,seg=12),240,.17,gw,flow=(0,0,-1.4),curl=.06,k=7,r=.005,rough=.12,spread=.3)
# ---- painted sky behind, flakes of soap in the air
sky=bpy.data.materials.new('sky');sky.use_nodes=True;n=sky.node_tree.nodes;l=sky.node_tree.links;n.clear();o=n.new('ShaderNodeOutputMaterial');e=n.new('ShaderNodeEmission');l.new(e.outputs[0],o.inputs[0]);tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Generated'],sp.inputs[0]);no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=3.2;no.inputs['Detail'].default_value=9;no.inputs['Distortion'].default_value=.6;l.new(tc.outputs['Generated'],no.inputs[0]);a=n.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=.2;l.new(no.outputs[0],a.inputs[0]);l.new(sp.outputs[2],a.inputs[2]);cr=n.new('ShaderNodeValToRGB');R=cr.color_ramp;R.elements[0].position=.2;R.elements[0].color=lin('#e8866a');R.elements[1].position=.95;R.elements[1].color=lin('#122058')
for p,c in((.33,'#c98aa6'),(.46,'#7c74b4'),(.65,'#3f539a')):x=R.elements.new(p);x.color=lin(c)
l.new(a.outputs[0],cr.inputs[0]);l.new(cr.outputs[0],e.inputs[0]);e.inputs[1].default_value=.5
mesh('sky',[(-24,15,-2),(24,15,-2),(24,15,13),(-24,15,13)],[(0,1,2,3)],sky)
st=mat('star','#fff4d2',.5,None,5,0,1,0,emit=3.5)
for i in range(70):
    x,z=rng.uniform(-15,15),rng.uniform(4.6,11);ball((x,14.6,z),rng.uniform(.018,.05),st,seg=8)
ball((4.6,14.5,7.1),(.72,.05,.72),mat('moon','#fff0c9',.8,'#f3dba4',2.5,0,1,0,emit=1.5))
fl=mat('flake','#ffffff',.8,None,5,0,1,0,emit=.25)
for i in range(330):y=rng.uniform(-3.2,7);k=(y+7.6)*.5;ball((rng.uniform(-k,k),y,rng.uniform(.3,.4+k*1.05)),rng.uniform(.009,.022),fl,seg=6)
# ---- studio lamps and the camera
def area(p,t,e,s,c):l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('a',l);C.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
area((-4.6,-5.2,6.2),(0,.4,.8),470,.9,(1,.8,.55));area((6,-3.5,4),(0,1,1),60,4,(.5,.62,1));area((3.6,6.5,6.5),(0,0,1),420,1.6,(.6,.74,1));area((-1,-2.2,7.5),(-2.5,4.5,1),90,2.5,(.8,.72,1))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.22,.29,.5,1);w.node_tree.nodes['Background'].inputs[1].default_value=.3
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);C.link(co);S.camera=co;co.location=(0,-7.4,2.05);co.rotation_euler=(Vector((0,0,1.36))-co.location).to_track_quat('-Z','Y').to_euler();cam.lens=40;cam.dof.use_dof=True;cam.dof.focus_distance=7.2;cam.dof.aperture_fstop=.35
S.render.engine='CYCLES';y=S.cycles;y.device='CPU';y.samples=SPP;y.use_adaptive_sampling=True;y.adaptive_threshold=.03;y.use_denoising=True;y.max_bounces=5;y.diffuse_bounces=3;y.transparent_max_bounces=4;y.caustics_reflective=y.caustics_refractive=False;S.render.threads_mode='FIXED';S.render.threads=3
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast';S.view_settings.exposure=.2
S.render.resolution_x,S.render.resolution_y=W,H;S.render.resolution_percentage=100;S.render.filepath=OUT;S.render.image_settings.file_format='PNG'
bpy.ops.render.render(write_still=True)
