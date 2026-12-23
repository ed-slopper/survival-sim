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
HX,HY=-.5,3.95
FY=2.4 # face of the home
def path(y):return -.3-1.15*max(0,min(1,(y+.2)/2.5))**1.2-.15*math.sin(y*1.4)
def gh(x,y):
    z=ns(x,y);dx=(x-HX)/3.3;dy=(y-HY)/2.3;d=dx*dx+dy*dy
    hill=2.75*max(0,1-d)**.75+.25*max(0,1-((x-HX-1.6)/2.2)**2-dy*dy) if d<1.6 else 0
    f=1/(1+math.exp(-(y-FY-.12)*26))if abs(x-HX)<1.95 else 1/(1+math.exp(-(y-FY+.35)*5));z+=hill*f
    z+=1.1*math.exp(-((x-6)/3.2)**2-((y-8.5)/2.4)**2)+.9*math.exp(-((x+9)/3)**2-((y-8)/2.5)**2)
    if y<FY+.1:
        k=math.exp(-((x-path(y))/.42)**4);z-=k*(.07+ns(x,y)*.6)
    z-=.09*math.exp(-(((x-1.12)/.36)**2+((y+.25)/.32)**2)**2)
    return z
X=np.linspace(-13,13,420);Y=np.concatenate([np.linspace(-5,1.8,150),np.linspace(1.82,3.1,120),np.linspace(3.15,14,120)])
snow=mat('snow','#eef2fa',.65,'#dfe8f6',6,.55,70,.3,.35)
nt=snow.node_tree;b=nt.nodes['Principled BSDF'];v=nt.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=140;tc=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(tc.outputs['Object'],v.inputs['Vector']);r=nt.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.93;r.inputs[2].default_value=.95;sp=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(v.outputs['Color'],sp.inputs[0]);nt.links.new(sp.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Emission Strength']);b.inputs['Emission Color'].default_value=(.8,.9,1,1);r.inputs[4].default_value=.5
gr=mesh('snow',[(x,y,gh(x,y))for y in Y for x in X],[(j*420+i,j*420+i+1,(j+1)*420+i+1,(j+1)*420+i)for j in range(len(Y)-1)for i in range(419)],snow)
fuzz(gr,60000,.03,hairmat('cotton','#ffffff','#dce8f8'),mask=lambda p:(p[:,1]<4)&(abs(p[:,0])<5.5),curl=.5,r=.0022,rough=.9)

def glitter(name,col,col2,sc=260,metal=.55,rough=.28):
    m=mat(name,col,rough,col2,20,0,1,.3,metal=metal);nt=m.node_tree;n=nt.nodes;l=nt.links;b=n['Principled BSDF'];v=n.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=sc;tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],v.inputs['Vector']);g=n.new('ShaderNodeNewGeometry')
    q=n.new('ShaderNodeVectorMath');q.operation='SUBTRACT';q.inputs[1].default_value=(.5,.5,.5);l.new(v.outputs['Color'],q.inputs[0]);k=n.new('ShaderNodeVectorMath');k.operation='SCALE';k.inputs['Scale'].default_value=1.5;l.new(q.outputs[0],k.inputs[0]);d=n.new('ShaderNodeVectorMath');l.new(g.outputs['Normal'],d.inputs[0]);l.new(k.outputs[0],d.inputs[1]);z=n.new('ShaderNodeVectorMath');z.operation='NORMALIZE';l.new(d.outputs[0],z.inputs[0]);l.new(z.outputs[0],b.inputs['Normal']);return m
def stripes(name,c1,c2,axis,sc,rough=.9):
    m=mat(name,c1,rough,c1,30,.6,130,.8,wave=(axis,sc*6,.6,.7));nt=m.node_tree;n=nt.nodes;l=nt.links;b=n['Principled BSDF'];tc=n.new('ShaderNodeTexCoord');w=n.new('ShaderNodeTexWave');w.bands_direction=axis;w.inputs['Scale'].default_value=sc;l.new(tc.outputs['Object'],w.inputs[0]);r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.46;r.inputs[2].default_value=.54;l.new(w.outputs[1],r.inputs[0]);x=n.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=lin(c1);x.inputs[7].default_value=lin(c2);l.new(r.outputs[0],x.inputs[0]);l.new(x.outputs[2],b.inputs['Base Color']);return m
def spot(m,centres,col,rad,amt=.75):
    nt=m.node_tree;b=nt.nodes['Principled BSDF']
    for c in centres:
        src=b.inputs['Base Color'].links[0].from_socket;g=nt.nodes.new('ShaderNodeTexCoord');d=nt.nodes.new('ShaderNodeVectorMath');d.operation='DISTANCE';d.inputs[1].default_value=c;nt.links.new(g.outputs['Object'],d.inputs[0]);r=nt.nodes.new('ShaderNodeMapRange');r.interpolation_type='SMOOTHSTEP';r.inputs[1].default_value=rad*1.2;r.inputs[2].default_value=rad*.25;r.inputs[4].default_value=amt;nt.links.new(d.outputs['Value'],r.inputs[0]);x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[7].default_value=lin(col);nt.links.new(r.outputs[0],x.inputs[0]);nt.links.new(src,x.inputs[6]);nt.links.new(x.outputs[2],b.inputs['Base Color'])
def clay(parts,m,vox=.013,smooth=7):
    # lumps pressed into one another and smoothed with the thumb
    V=[];F=[];b0=[]
    for p in parts:
        o=ball(*p[:2],m,p[2]if len(p)>2 else(0,0,0),seg=28);bpy.context.view_layer.update();k=len(V);V+=[tuple(o.matrix_world@v.co)for v in o.data.vertices];F+=[tuple(k+i for i in f.vertices)for f in o.data.polygons];bpy.data.objects.remove(o)
    o=mesh('clay',V,F,m);r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vox;r.use_smooth_shade=True;q=o.modifiers.new('q','SMOOTH');q.iterations=smooth;q.factor=.5;return o
def turn(objs,M):
    bpy.context.view_layer.update()
    for o in objs:o.matrix_world=M@o.matrix_world
    bpy.context.view_layer.update()
def about(p,rot):return Matrix.Translation(p)@Euler(rot).to_matrix().to_4x4()@Matrix.Translation(-Vector(p))
def since(k):return[o for o in C if o.name not in k]
def eye(c,r,look,lid,tilt,skin,s,lower=.0):
    ball(c,r,white,seg=36);d=Vector(look).normalized();p=Vector(c)+d*r*.80;q=d.to_track_quat('Z','Y').to_euler();ball(p,(r*.44,r*.44,r*.235),bead,q,seg=28);ball(p+d*r*.2+Vector((-.25*r,-.02,.22*r)),r*.085,hl,seg=10)
    h=ball(c,r*1.13,skin,(lid,tilt*s,0),seg=40,shape=lambda x,y,z:(x,y,max(z,.12)));tube([(Vector(c)+Euler((lid,tilt*s,0)).to_matrix()@Vector((r*1.13*math.cos(t),r*1.13*math.sin(t),r*.14)))for t in np.linspace(math.pi,2*math.pi,14)],.007,lash,3)
    if lower:ball(c,r*1.1,skin,(-.2,0,0),seg=36,shape=lambda x,y,z:(x,y,min(z,-.55)))
def hand(w,d,up,m,s=1,curl=(.35,.25,.3,.5),L=.15,spread=.42):
    d=Vector(d).normalized();up=Vector(up);side=d.cross(up).normalized();up=side.cross(d).normalized();w=Vector(w);R=Matrix((side,d,up)).transposed();ball(w+d*.055,(.058,.075,.034),m,R.to_euler(),seg=24)
    for i in range(4):
        a=(i-1.5)/1.5*spread;b=w+d*.1+side*(i-1.5)*.027;f=d*math.cos(a)+side*math.sin(a);l=L*(.86,1.02,1,.78)[i];c=curl[i];tube([b,b+f*l*.36,b+f*l*.72-up*l*c*.35,b+f*l*.96-up*l*c*.95],[.0185,.0175,.016,.013],m,5)
    b=w+d*.03-side*s*.045;f=(d*.55-side*s*.85+up*.25).normalized();tube([b,b+f*.055,b+f*.1+d*.02],[.021,.019,.015],m,5)
def ruffle(p,d,r0,r1,m,n=11):
    q=Vector(d).to_track_quat('Z','Y');K=132;v=[];f=[]
    for j in range(7):
        t=j/6
        for i in range(K):a=i/K*6.283;R=r0+(r1-r0)*t+.014*t*math.cos(a*n)+(.007*abs(math.cos(a*n*1.5))if j==6 else 0);v.append(Vector(p)+q@Vector((R*math.cos(a),R*math.sin(a),.05*t+.022*t*math.sin(a*n))))
    for j in range(6):
        for i in range(K):f.append((j*K+i,j*K+(i+1)%K,(j+1)*K+(i+1)%K,(j+1)*K+i))
    o=mesh('ruf',v,f,m);x=o.modifiers.new('s','SOLIDIFY');x.thickness=.006;return o
# ---- the home: lumpy plaster, a shaggy straw roof edge, timber, a round door
wood=mat('wood','#5d3a20',.75,'#38210f',9,.7,60,.1,wave=('Z',5,5,1.4));wood2=mat('wood2','#7a5430',.75,'#4a2e18',9,.7,60,.1,wave=('X',5,5,1.4));iron=mat('iron','#26262b',.5,'#3a3836',30,.4,60,0,metal=.6);stone=mat('stone','#8b8078',.95,'#6c645f',7,.6,40,.1)
plaster=mat('plaster','#e6d9c2',.95,'#cdbb9d',3.2,1,16,.1)
DX,DZ,DR=-1.5,.86,.7;WX,WZ=1.06,1.28
v=[];f=[];nx,nz=150,80
for j in range(nz):
    for i in range(nx):
        x=-2.75+i/(nx-1)*4.35;z=-.15+j/(nz-1)*2.45;v.append((x,FY+.045*math.sin(x*3.1+z*2)*math.sin(z*3.7-x)+.02*math.sin(x*9+z*4)*math.sin(z*11)-.10*max(0,1-z/.5)+.12*(max(0,abs(x+.57)-1.75)/.4)**2,z))
for j in range(nz-1):
    for i in range(nx-1):a=j*nx+i;f.append((a,a+1,a+nx+1,a+nx))
mesh('wall',v,f,plaster)
door=[mat('door%d'%i,c,.6,d,8,.6,50,.15,wave=('X',4,4,1.2))for i,(c,d)in enumerate([('#2f6f78','#1f4f58'),('#38808a','#26606a'),('#2a646e','#1c4852')])]
n=7
for i in range(n):
    x0,x1=(i/n*2-1)*DR,((i+1)/n*2-1)*DR;v=[];k=6
    for s in range(k+1):
        xx=x0+.008+(x1-x0-.016)*s/k;q=math.sqrt(max(0,DR*DR-xx*xx));v+=[(xx,0,-q),(xx,0,q),(xx,.08,-q),(xx,.08,q)]
    f=[]
    for s in range(k):a=s*4;f+=[(a,a+4,a+5,a+1),(a+1,a+5,a+7,a+3),(a+2,a,a+4,a+6)]
    f+=[(0,1,3,2),(k*4,k*4+2,k*4+3,k*4+1)];o=mesh('pl',v,f,door[i%3],False);o.location=(DX,FY-.1-rng.uniform(0,.015),DZ)
for i in range(15):
    a=2*math.pi*(i+.5)/15;R=DR+.09;box((DX+math.cos(a)*R,FY-.12,DZ+math.sin(a)*R),(.17,.22,2*math.pi*R/15*.96),wood2 if i%3 else wood,(0,-a+rng.uniform(-.04,.04),0),.03)
for dz in(-.3,.32):
    box((DX-.2,FY-.14,DZ+dz),(.95,.025,.075),iron,(0,rng.uniform(-.02,.02),0),.01)
    for q in range(4):ball((DX-DR+.12+q*.24,FY-.158,DZ+dz),.021,iron,seg=12)
gold=mat('gold','#d8a53a',.28,'#b98322',9,.1,60,0,metal=1);ball((DX+.48,FY-.19,DZ+.02),.055,gold,seg=20)
glow=mat('glow','#fbe8b6',0.55,'#f6d590',3,0,1,0,emit=1.85);c,d=.25,.25;box((WX,FY-.03,WZ),(c*2,.03,d*2),glow,bev=.01)
for s in(-1,1):box((WX+s*c,FY-.1,WZ),(.08,.15,d*2+.12),wood2,(0,.05*s,0));box((WX,FY-.1,WZ+s*d),(c*2+.14,.16,.08),wood2,(0,.04,0))
box((WX,FY-.08,WZ),(.03,.05,d*2),wood,(0,.03,0));box((WX,FY-.08,WZ+.02),(c*2,.05,.03),wood);ball((WX,FY-.16,WZ-d+.06),(.3,.1,.05),snow,lump=.08)
l=bpy.data.lights.new('w','AREA');l.energy=4.5;l.color=(1,0.925,0.81);l.size=.5;o=bpy.data.objects.new('w',l);C.link(o);o.location=(WX,FY-.25,WZ);o.rotation_euler=(math.radians(75),0,0)
box((-.42,FY-.08,1.0),(.17,.2,2.1),wood,(0,.05,0),.03);box((-.55,FY-.1,1.86),(4.3,.24,.18),wood,(0,.012,0),.04)
def straw(x0,x1,z,y,n,L,out=.4):
    x=rng.uniform(x0,x1,n);t=rng.random(n);b=np.stack([x,y+.35-.5*t,z+.3-.34*t+.05*np.sin(x*3)],1);d=np.stack([rng.normal(0,.22,n),np.full(n,-out)+rng.normal(0,.12,n),np.full(n,-.75)+rng.normal(0,.12,n)],1);ln=L*rng.uniform(.6,1.2,(n,1));k=5;P=np.zeros((n,k,3))
    for i in range(k):s=i/(k-1);P[:,i]=b+d*ln*s+np.array([0,0,-1])*ln*.3*s*s
    strands(P,thatch,.009,.003)
thatch=hairmat('thatch','#a8916a','#5e4a34');straw(-2.8,1.65,2.02,FY-.05,17000,.42)
a_=rng.uniform(.25,2.9,5200);t=rng.random(5200);R=DR+.2+.13*t;b=np.stack([DX+np.cos(a_)*R,FY-.12-.2*(1-t),DZ+np.sin(a_)*R+.05],1);d=np.stack([np.cos(a_)*.6+rng.normal(0,.2,5200),np.full(5200,-.75),-.55+rng.normal(0,.15,5200)],1);P=np.stack([b+d*.24*s+np.array([0,0,-.1])*s*s for s in np.linspace(0,1,5)],1);strands(P,thatch,.008,.003)
clay([((x,FY+.2-.05*math.sin(x*5),2.33+.05*math.sin(x*2.3)),(rng.uniform(.3,.5),.38,rng.uniform(.13,.21)))for x in np.linspace(-2.7,1.55,16)],snow,.03,14)
for y in np.linspace(-1.6,2.0,8):x=path(y)+rng.uniform(-.05,.05);ball((x,y,gh(x,y)-.01),(.23,.17,.045),stone,(0,0,rng.uniform(0,3)),.07,24)
# ---- bottle brush trees
def brush(x,y,h,w,m,n=9000,lean=0):
    z0=gh(x,y);t=rng.random(n)**1.25;a=t*150+rng.uniform(-.5,.5,n);tier=.72+.28*(1-((t*7)%1));R=w*(1-t)**.85*tier+.03;b=np.stack([x+lean*t*t,np.full(n,y),z0+.28+t*(h-.3)],1);d=np.stack([np.cos(a),np.sin(a),np.full(n,-.12)+rng.normal(0,.1,n)],1);k=4;P=np.zeros((n,k,3))
    for i in range(k):s=i/(k-1);P[:,i]=b+d*(R*s)[:,None]+np.array([0,0,-1])*(R*.22*s*s)[:,None]
    strands(P,m,.0085,.006);tip=rng.choice(n,n*2//3);u=P[tip][:,2:4].copy();u[:,0]=u[:,0]*.45+u[:,1]*.55;u[:,:,2]+=.012;strands(u,frost,.013,.012);tube([(x,y,z0-.1),(x,y,z0+.5),(x+lean,y,z0+h)],[.07,.06,.012],wood,3);ball((x,y,z0),(w*.55,w*.5,.09),snow,lump=.1,seg=24)
frost=hairmat('frost','#ffffff','#e3ecf8');g1=hairmat('g1','#2f6b4a','#1f4c3a');g2=hairmat('g2','#3f7d5b','#2a5c49');g3=hairmat('g3','#517f78','#33605e')
for a in[(2.2,3.9,2.9,.9,g1,9000,.05),(3.2,4.9,3.6,1.1,g2,10000,-.05),(4.2,3.6,2.7,.9,g3,8000,.06),(-4.4,4.8,3.3,1.05,g2,8000),(1.6,6.9,3.6,1.1,g3,7000),(5.4,6,4,1.3,g1,8000)]:brush(*a)

# ---- the puppet: painted, sculpted, dressed in cloth
Z=gh(0,0);bead=mat('bead','#0b0a0c',.06,None,5,0,1,0,coat=1);white=mat('eyew','#fdf9ee',.16,None,5,0,150,0,coat=.6);hl=mat('hl','#ffffff',.3,None,5,0,1,0,emit=2);lash=mat('lash','#4a2416',.7,None,5,0,1,.2)
FACE=dict(rough=.42,bump=.05,bscale=60,sheen=.1,sss=.18,coat=.12);skin=mat('skin','#eeb696',0.46,'#e6a785',4,.06,60,.1,.18,coat=.15)
denim=mat('denim','#2a5596',.9,'#1f4178',60,.5,210,.7);denim2=mat('denim2','#3565a8',.9,'#2b5593',60,.5,210,.7);jack=glitter('jack','#2f8a3c','#1f6a2c');boot=mat('boot','#6b3a1c',.3,'#4a2410',12,.25,40,0,coat=.5);lace=mat('lace','#f7f2e6',.85,'#e6decb',60,.7,120,.6);glove=mat('glove','#daa07c',0.65,'#c68d6d',14,.25,90,.5)
for s in(-1,1):
    ball((s*.17,-.11,Z+.085),(.13,.23,.1),boot,(0,0,s*.16),shape=lambda x,y,z:(x,y,max(z,-.75)));tube([(s*.165,0,Z+.12),(s*.16,0,Z+.3),(s*.13,.01,Z+.52)],[.11,.13,.16],denim);tube([(s*.17+.125*math.cos(t),-.02+.125*math.sin(t),Z+.2)for t in np.linspace(0,6.283,14)],.028,denim2,3)
ball((0,.01,Z+.74),(.35,.29,.4),jack,shape=lambda x,y,z:(x*(1-.2*z),y*(1-.16*z),z));ball((0,.005,Z+.63),(.375,.315,.34),denim,shape=lambda x,y,z:(x,y,min(z,.6)))
bib=[];bf=[]
for j in range(9):
    for i in range(11):a=(i/10-.5)*1.3;z=.1+j/8*.36;zz=z/.4;k=math.sqrt(max(0,1-zz*zz*.78));bib.append((math.sin(a)*.37*k*(1-.12*zz),-math.cos(a)*.33*k*(1-.12*zz),z))
for j in range(8):
    for i in range(10):bf.append((j*11+i,j*11+i+1,j*11+i+12,j*11+i+11))
o=mesh('bib',bib,bf,denim2);o.location=(0,.01,Z+.68);x=o.modifiers.new('s','SOLIDIFY');x.thickness=.025
for z in(.80,.94):ball((0,-.335+.05*(z-.8),Z+z),(.037,.018,.037),gold,seg=20)
for s in(-1,1):tube([(s*.17,-.23,Z+1.09),(s*.2,-.12,Z+1.14),(s*.18,.1,Z+1.13)],.032,denim2,3);ball((s*.17,-.265,Z+1.05),(.036,.015,.036),gold,seg=16)
# thin arms, both up and talking
A=[(-.24,-.02,Z+1.05),(-.46,-.05,Z+.88),(-.6,-.15,Z+.8),(-.6,-.29,Z+.93)];B=[(.24,-.02,Z+1.05),(.44,-.04,Z+.9),(.58,-.12,Z+.83),(.74,-.22,Z+.95)]
for P,d,up,s in((A,(-.12,-.35,.93),(.25,-.95,.2),1),(B,(.8,-.3,.42),(-.2,-.75,.6),-1)):
    tube(P,[.105,.09,.082,.078],jack);w=Vector(P[-1]);d=Vector(d).normalized();ruffle(w-d*.02,d,.055,.125,lace);ruffle(w-d*.055,d,.06,.115,lace,9);tube([w-d*.03,w+d*.07],.036,glove,4);hand(w+d*.06,d,up,glove,s)
sc=stripes('scarf','#b5232f','#f0d9a8','Z',3.4);tube([(.25*math.cos(t),.0+.235*math.sin(t),Z+1.17+.02*math.sin(3*t))for t in np.linspace(0,6.3,22)],.075,sc,5);tube([(.2,-.2,Z+1.17),(.245,-.31,Z+1.02),(.27,-.335,Z+.85),(.275,-.35,Z+.68)],[.05,.062,.066,.07],sc,4)
known={o.name for o in C};HZ=Z+1.55
head=clay([((0,.0,HZ+.1),(.36,.34,.34)),((0,-.06,HZ-.13),(.37,.31,.25)),((-.2,-.2,HZ-.085),(.165,.15,.125)),((.2,-.2,HZ-.085),(.165,.15,.125)),((0,-.2,HZ-.27),(.19,.15,.1)),((-.125,-.29,HZ+.235),(.12,.055,.04),(0,-.22,0)),((.125,-.29,HZ+.255),(.12,.055,.04),(0,.22,0)),((0,-.3,HZ+.03),(.06,.08,.12)),((-.385,.02,HZ-.0),(.07,.045,.1)),((.385,.02,HZ-.0),(.07,.045,.1)),((0,-.325,HZ+.3),(.16,.03,.014)),((0,-.31,HZ+.345),(.13,.03,.012))],skin)
spot(skin,[(-.25,-.31,HZ-.06),(.25,-.31,HZ-.06)],'#db5a5e',.17,0.75);spot(skin,[(-.4,-.02,HZ),(.4,-.02,HZ)],'#d2583a',.12,.6)
nose=mat('nose','#d12e2a',0.22,'#bf2725',4,.03,60,0,.15,coat=.7);ball((0,-.43,HZ-.015),(.098,.1,.08),nose,(.1,0,0));ball((-.062,-.375,HZ-.045),(.045,.05,.038),nose,seg=20);ball((.062,-.375,HZ-.045),(.045,.05,.038),nose,seg=20)
lidm=mat('lid','#de987a',0.46,'#d58b6e',4,.05,60,.1,.15,coat=.15)
for s in(-1,1):eye((s*.083,-.305,HZ+.105),.088,(.5,-1,-.18),-.42 if s<0 else -.3,.16,lidm,s,1)
# the mouth, a crooked half smile with a gap
mth=mat('mouth','#4a0f12',.4,'#2c080a',6,0,1,0,coat=.3);lip=mat('lip','#c76755',0.425,'#bb5b4a',5,.05,60,.1,.1,coat=.2);tooth=mat('tooth','#fff6df',.2,'#f3e6c4',6,0,1,0,coat=.6)
ball((.015,-.335,HZ-.215),(.14,.06,.066),mth,(0,-.1,0));tube([(-.13,-.335,HZ-.215),(-.07,-.385,HZ-.268),(.03,-.39,HZ-.272),(.115,-.375,HZ-.24),(.155,-.33,HZ-.185)],[.012,.024,.027,.022,.011],lip,5)
for i,x in enumerate((-.075,-.028,.04,.085)):box((x+.012,-.375+.10*abs(x),HZ-.187+x*.09),(.042,.02,.05-.006*(i%2)),tooth,(0,-.08+.05*(i%2),-x*1.4),.009)
moh=hairmat('moh','#b45321','#762d12',.55);moh2=hairmat('moh2','#cf7435','#9b461e',.55)
bm=lambda p:(p[:,2]<HZ-.19)&(p[:,1]<.16)&~((abs(p[:,0]-.015)<.165)&(p[:,2]>HZ-.285)&(p[:,1]<0))|((abs(p[:,0])>.3)&(p[:,2]<HZ-.02)&(p[:,1]<.1))
def wavy(o,n,L,m,mask,flow,seed,k=12,r=.0032,amp=.035,fan=.12,spread=.55):
    p,q=surf(o,n,mask);n=len(p);d=q*spread+np.array(flow)+rng.normal(0,fan,(n,3));d/=np.linalg.norm(d,axis=1)[:,None];ln=L*rng.uniform(.65,1.12,(n,1));g=np.round(p*11)/11;h=(np.sin(g@np.array([12.9,78.2,37.7])+seed)*4.7)[:,None];P=np.zeros((n,k,3))
    for i in range(k):t=i/(k-1);w=amp*t;P[:,i]=p-q*.006+d*ln*t+np.array([0,.0,-1])*ln*.28*t*t+w*np.concatenate([np.sin(t*9+h)-np.sin(h)*(1-t),np.cos(t*8+h*1.7)-np.cos(h*1.7)*(1-t),.3*np.sin(t*7+h)],1)
    return strands(P,m,r,r*.45)
wavy(head,9000,.215,moh,bm,(0,-.25,-1),1);wavy(head,3500,.2,moh2,bm,(0,-.35,-1),2)
hm=lambda p:((p[:,1]>-.02)&(p[:,2]>HZ-.2))|((abs(p[:,0])>.3)&(p[:,2]>HZ+.0)&(p[:,1]>-.14))
wavy(head,8000,.21,moh,hm,(0,.1,-.8),3,spread=.8);wavy(head,3000,.2,moh2,hm,(0,.1,-.7),4,spread=.9)
for s in(-1,1): # moustache with turned up ends, bushy brows
    n=1300;off=rng.normal(0,1,(n,3))*np.array([.012,.018,.022]);P=np.zeros((n,10,3))
    for i in range(10):t=i/9;P[:,i]=np.array([s*(.012+.33*t),-.415+.13*t*t,HZ-.098-.035*math.sin(t*3.0)+.12*t**3])+off*(1.35-1.15*t)
    strands(P,moh2,.0036,.002)
    n=420;off=rng.normal(0,1,(n,3))*np.array([.01,.008,.014]);P=np.zeros((n,7,3));up=.025 if s>0 else 0
    for i in range(7):t=i/6;P[:,i]=np.array([s*(.03+.185*t),-.365+.055*t*t,HZ+.262+up+.05*math.sin(t*2.6)-.055*t])+off*(1.2-.6*t)+np.array([0,-.012,.02])*t*(off[:,2:]*20)
    strands(P,moh,.0036,.002)
# a floppy hat of felt with a band and a sprig
felt=mat('felt','#6a4a8c',.95,'#523673',30,.5,150,1);K=72;v=[];f=[]
prof=[(.63,.01),(.6,.0),(.5,.02),(.41,.05),(.385,.1),(.37,.2),(.33,.31),(.25,.38),(.12,.41),(.002,.415)]
for j,(R,z)in enumerate(prof):
    for i in range(K):a=i/K*6.283;wv=(.05*math.sin(a*3+.6)+.035*math.sin(a*2))*max(0,(R-.4)/.23);v.append((R*math.cos(a)*(1.02),R*math.sin(a)*.95+.01,HZ+.30+z+wv+.03*math.sin(a+.4)*(z>.2)-(.03 if z>.35 and abs(math.cos(a))>.6 else 0)))
for j in range(len(prof)-1):
    for i in range(K):f.append((j*K+i,j*K+(i+1)%K,(j+1)*K+(i+1)%K,(j+1)*K+i))
o=mesh('hat',v,f,felt);x=o.modifiers.new('s','SOLIDIFY');x.thickness=.022;x=o.modifiers.new('u','SUBSURF');x.levels=x.render_levels=1;fuzz(o,14000,.02,hairmat('ff','#8462a8','#5c3f7e'),r=.0016,rough=.8)
tube([(.392*math.cos(t),.01+.368*math.sin(t),HZ+.40)for t in np.linspace(0,6.3,26)],.026,glitter('band','#e0b13a','#c08a1c'),4)
leaf=mat('leaf','#4f9a2e',.75,'#2f7422',7,.35,120,.6,.12);berry=mat('berry','#d0221c',.15,None,5,0,1,0,coat=.8)
def fleaf(p,d,L,w,up=.4,m=leaf):
    d=Vector(d).normalized();side=d.cross(Vector((0,0,1))).normalized();v=[];f=[];N=9
    for i in range(N+1):
        t=i/N;c=Vector(p)+d*(L*t)+Vector((0,0,1))*(L*(up*t-.9*up*t*t-.25*t*t));q=w*math.sin(math.pi*min(1,t*.93+.06))**.8
        for s in(-1,-.5,0,.5,1):v.append(c+side*q*s+Vector((0,0,1))*(abs(s)*q*.35))
    for i in range(N):
        for s in range(4):a=i*5+s;f.append((a,a+1,a+6,a+5))
    o=mesh('leaf',v,f,m);x=o.modifiers.new('s','SOLIDIFY');x.thickness=.012;return o
for a in((-.7,-.4,.9),(-.2,-.6,.5),(-1,-.1,.4)):fleaf((-.26,-.27,HZ+.41),a,.21,.05,.9)
for q in((-.27,-.33,HZ+.42),(-.225,-.35,HZ+.405),(-.25,-.34,HZ+.455)):ball(q,.024,berry,seg=16)
turn(since(known),about((0,0,HZ-.2),(.0,-.06,.2)))
# ---- the one plant, taller, the lamp of the scene
soil=mat('soil','#4b3021',1,'#2f1d15',14,1,40,.1);px,py=1.12,-.27;pz=gh(px,py);ball((px,py,pz),(.36,.28,.055),soil,lump=.09);stem=mat('stem','#6f9a45',.8,'#527a35',9,.3,80,.4)
for i in range(9):a=i/9*6.283+.3;fleaf((px,py,pz+.04+.02*(i%3)),(math.cos(a),math.sin(a),0),.34+.07*(i%3),.085,.75+.2*(i%2))
bell=mat('bell','#fbcd36',0.725,'#f7ae24',6,0.175,120,0.25,0.075,emit=0.21);rim=glitter('rim','#ffd76a','#ffc23a')
for(sx,sy,h,dx,dy)in[(0,0,1.22,.2,-.12),(-.05,.03,.98,-.16,-.06),(.04,-.03,.72,.24,-.16),(.02,.05,1.12,.36,.05)]:
    a=Vector((px+sx,py+sy,pz));e=Vector((px+sx+dx,py+sy+dy,pz+h-.12));tube([a,a+Vector((-dx*.12,0,h*.5)),a+Vector((dx*.12,dy*.2,h*1.0)),a+Vector((dx*.75,dy*.8,h*1.08)),e],[.021,.019,.016,.013,.01],stem,4);fleaf(a+Vector((0,0,h*.42)),(-dx,-.3,0),.2,.05,.5);fleaf(a+Vector((0,0,h*.62)),(dx,-.4,0),.16,.045,.5);v=[];f=[];K=40
    for j in range(8):
        t=j/7;R=.022+.11*t**.75+.02*t**6
        for i in range(K):q=i/K*6.283;k=1+.1*t*math.cos(q*5);v.append((R*k*math.cos(q),R*k*math.sin(q),-.155*t-.028*(t**4)*math.cos(q*5)))
    for j in range(7):
        for i in range(K):f.append((j*K+i,(j+1)*K+i,(j+1)*K+(i+1)%K,j*K+(i+1)%K))
    k0={o.name for o in C};o=mesh('bell',v,f,bell);x=o.modifiers.new('s','SOLIDIFY');x.thickness=.01;tube([Vector(v[7*K+i%K])for i in range(0,K+1,2)],.007,rim,2);ball((0,0,-.13),(.017,.017,.03),rim,seg=12)
    turn(since(k0),Matrix.Translation(e+Vector((0,0,.02)))@Euler((.1,dx*.5,0)).to_matrix().to_4x4());l=bpy.data.lights.new('b','POINT');l.energy=1.5;l.color=(1,0.925,0.75);l.shadow_soft_size=.05;q=bpy.data.objects.new('b',l);C.link(q);q.location=e-Vector((0,0,.14))
# ---- the goat, who has heard all this before
k0={o.name for o in C};fur=mat('gfur','#dccfb6',.6,'#cdbd9f',12,.15,60,.3);gsk=mat('gsk','#d9c3a4',.42,'#cbb08c',5,.06,60,.1,.12,coat=.12);gw=hairmat('gw','#f8f0de','#cbb996',.55);horn=mat('horn','#8a6a48',.4,'#5b4229',12,.7,30,0,coat=.3,wave=('Z',14,1,2));hoof=mat('hoof','#2f2622',.3,None,5,0,1,0,coat=.4)
for dx,dy in((-.27,-.1),(-.25,.12),(.24,-.11),(.26,.11)):tube([(dx,dy,.45),(dx+.01,dy,.24),(dx,dy,.06)],[.062,.042,.04],fur,4);ball((dx,dy,.035),(.055,.06,.05),hoof,seg=18)
gb=ball((0,0,.58),(.4,.22,.225),fur);nk=clay([((.27,-.01,.68),(.16,.15,.16)),((.36,-.03,.82),(.125,.12,.16)),((.4,-.05,.96),(.105,.1,.13))],fur)
k1={o.name for o in C} # the head faces forward first, then turns
gh_=clay([((0,0,0),(.125,.13,.125)),((0,-.12,-.05),(.1,.12,.085)),((0,-.235,-.085),(.095,.085,.07)),((-.075,-.215,-.095),(.05,.07,.055)),((.075,-.215,-.095),(.05,.07,.055)),((0,-.2,-.15),(.062,.08,.032)),((-.07,-.085,.07),(.055,.035,.022),(0,.45,0)),((.07,-.085,.085),(.055,.035,.022),(0,-.15,0))],gsk,.009,6)
spot(gsk,[(0,-.31,-.07)],'#c9786a',.07,.8);spot(gsk,[(-.12,-.15,-.06),(.12,-.15,-.06)],'#d9836a',.09,.6)
ball((0,-.312,-.058),(.045,.022,.027),mat('gn','#5a2f2a',.2,None,5,0,1,0,coat=.7),seg=20);glid=mat('glid','#b99a74',.42,'#ab8a63',5,.05,60,.1,.1,coat=.1)
for s in(-1,1):eye((s*.066,-.105,.035),.055,(.9,-1,.1),-.45,-.1,glid,s,1)
tube([(-.085,-.26,-.135),(-.03,-.312,-.128),(.04,-.31,-.122),(.095,-.25,-.095)],[.006,.008,.008,.006],mth,3)
for x in(-.012,.018):box((x,-.306,-.142),(.027,.012,.034),tooth,(0,.05,0),.007)
for s in(-1,1):
    tube([(s*.05,.02,.1),(s*.085,.05,.24),(s*.15,.13,.31),(s*.21,.2,.24),(s*.235,.2,.15)],[.038,.034,.028,.019,.007],horn,5);e=ball((s*.18,.03,.02),(.095,.022,.045),gsk,(0,s*.45,s*.15),seg=24)
    n=260;off=rng.normal(0,1,(n,3))*np.array([.008,.006,.009]);P=np.zeros((n,6,3));u=.02 if s>0 else 0
    for i in range(6):t=i/5;P[:,i]=np.array([s*(.025+.11*t),-.125+.05*t,.105+u+.03*math.sin(t*2.6)])+off*(1.2-.6*t)
    strands(P,gw,.0028,.0015)
hd=since(k1);
gbb=ball((0,-.16,-.17),(.035,.035,.02),gsk,seg=14);tf=ball((0,.02,.105),(.07,.07,.04),gsk,seg=16);hd+=[gbb,tf];turn(hd,Matrix.Translation((.46,-.1,1.08))@Euler((.05,.08,.62)).to_matrix().to_4x4())
gx,gy=-1.66,.12;S_=1.12;turn(since(k0),Matrix.Translation((gx,gy,gh(gx,gy)))@Euler((0,0,-.18)).to_matrix().to_4x4()@Matrix.Scale(S_,4))
for o in C: # strands carry on being drawn in place after the turn
    pass
wavy(gb,11000,.24,gw,None,(-.1,0,-1),5,amp=.03,spread=.6);wavy(nk,4500,.2,gw,None,(0,0,-1),6,amp=.028,spread=.6);wavy(gbb,500,.24,gw,None,(0,-.1,-1.3),7,amp=.02,fan=.08,spread=.2);wavy(tf,900,.13,gw,None,(.1,-.7,.3),8,amp=.02,spread=.5)
bl=ball((gx+.42,gy-.29,gh(gx,gy)+.86),(.055,.055,.06),gold,seg=24)
# ---- painted sky behind, flakes of soap in the air
sky=bpy.data.materials.new('sky');sky.use_nodes=True;n=sky.node_tree.nodes;l=sky.node_tree.links;n.clear();o=n.new('ShaderNodeOutputMaterial');e=n.new('ShaderNodeEmission');l.new(e.outputs[0],o.inputs[0]);tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Generated'],sp.inputs[0]);no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=3.2;no.inputs['Detail'].default_value=9;no.inputs['Distortion'].default_value=.6;l.new(tc.outputs['Generated'],no.inputs[0]);a=n.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=.2;l.new(no.outputs[0],a.inputs[0]);l.new(sp.outputs[2],a.inputs[2]);cr=n.new('ShaderNodeValToRGB');R=cr.color_ramp;R.elements[0].position=.2;R.elements[0].color=lin('#87b7cb');R.elements[1].position=.95;R.elements[1].color=lin('#264877')
for p,c in((.33,'#679ebd'),(.46,'#487ba7'),(.65,'#315d8e')):x=R.elements.new(p);x.color=lin(c)
l.new(a.outputs[0],cr.inputs[0]);l.new(cr.outputs[0],e.inputs[0]);e.inputs[1].default_value=.5
mesh('sky',[(-24,15,-2),(24,15,-2),(24,15,13),(-24,15,13)],[(0,1,2,3)],sky)
st=mat('star','#fff4d2',.5,None,5,0,1,0,emit=3.5)
for i in range(70):
    x,z=rng.uniform(-15,15),rng.uniform(4.6,11);ball((x,14.6,z),rng.uniform(.018,.05),st,seg=8)
ball((7.4,14.5,5.6),(.72,.05,.72),mat('moon','#fff0c9',.8,'#f3dba4',2.5,0,1,0,emit=1.5))
fl=mat('flake','#ffffff',.8,None,5,0,1,0)
for i in range(330):y=rng.uniform(-3.2,7);k=(y+7.6)*.5;ball((rng.uniform(-k,k),y,rng.uniform(.3,.4+k*1.05)),rng.uniform(.009,.022),fl,seg=6)
# ---- studio lamps and the camera
def area(p,t,e,s,c):l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('a',l);C.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
area((-3.4,-4.6,4.6),(0,.2,1.1),530.0,0.46,(1,0.988,0.965));area((4.5,-3,2.4),(0,.3,1),135.0,1.75,(0.935,0.965,1));area((3.2,4.6,4.8),(0,0,1.2),270.0,0.95,(0.875,0.935,1));area((-.5,-1.2,4.6),(-.8,FY,1.1),75,1.8,(1,.99,.97))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.72,.85,1);w.node_tree.nodes['Background'].inputs[1].default_value=0.36
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);C.link(co);S.camera=co;co.location=(.02,-5.6,1.5);co.rotation_euler=(Vector((-.03,0,1.17))-co.location).to_track_quat('-Z','Y').to_euler();cam.lens=44;cam.dof.use_dof=True;cam.dof.focus_distance=5.25;cam.dof.aperture_fstop=0.96
S.render.engine='CYCLES';y=S.cycles;y.device='CPU';y.samples=SPP;y.use_adaptive_sampling=True;y.adaptive_threshold=.03;y.use_denoising=True;y.max_bounces=5;y.diffuse_bounces=3;y.transparent_max_bounces=4;y.caustics_reflective=y.caustics_refractive=False;S.render.threads_mode='FIXED';S.render.threads=3
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast';S.view_settings.exposure=.38
S.render.resolution_x,S.render.resolution_y=W,H;S.render.resolution_percentage=100;S.render.filepath=OUT;S.render.image_settings.file_format='PNG'
bpy.ops.render.render(write_still=True)
