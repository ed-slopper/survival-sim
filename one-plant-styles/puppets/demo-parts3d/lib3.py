# from the approved set to small solid models: fewer corners, colours baked from the same cloths, hair as locks on cards
import sys,os,math,time,json
import bpy,numpy as np
from mathutils import Vector,Matrix,Euler,Quaternion
HERE='/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/';OUT3='/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/out/';os.makedirs(OUT3,exist_ok=True)
_l=open(HERE+'../demo-parts/lib.py').read().replace("OUTD=os.path.dirname(os.path.abspath(__file__))+'/raw/'","OUTD='"+OUT3+"'");exec(_l.replace("transparent_max_bounces=4","transparent_max_bounces=24").replace("S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast';S.view_settings.exposure=exp","S.view_settings.view_transform=VT[0];S.view_settings.look=VT[1];S.view_settings.exposure=exp if VT[0]=='AgX'else 0"));VT=['AgX','AgX - High Contrast']
SIL=[(.02,7),(.04,9),(.08,12),(.16,16),(9,22)]
_help=_help.replace("def ball(p,r,m,rot=(0,0,0),lump=0,seg=40,shape=None):\n    r=(r,)*3 if not hasattr(r,'__len__')else r;","def ball(p,r,m,rot=(0,0,0),lump=0,seg=40,shape=None):\n    r=(r,)*3 if not hasattr(r,'__len__')else r;seg=SEG(max(r),seg);")
_help=_help.replace("c.bevel_resolution=res","c.bevel_resolution=TRES(rad)").replace("s.resolution_u=8","s.resolution_u=3 if len(pts)<=5 else 1").replace("b.segments=3;return o","b.segments=1;return o")
def SEG(r,seg):return min(seg,next(n for a,n in SIL if r<=a))
def TRES(rad):r=max(rad)if hasattr(rad,'__len__')else rad;return 2 if r>.05 else 1 if r>.012 else 0
CARDS=[];STR=[]
def card(P,side,w,var,nrm,occ=(.4,1.),mat='',taper=(1,1)):CARDS.append(dict(P=np.array(P,float),side=np.array(side,float),w=w,var=var,n=np.array(nrm,float),occ=occ,mat=mat,taper=taper))
def meshes():return[o for o in C if o.type in('MESH','CURVE')]
def freeze(o,ratio=None,tris=None):# the object with all its shaping done, still in its own axes
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg);mw=o.matrix_world.copy();m=o.data.materials[0];n=bpy.data.objects.new('f_'+o.name,me);C.link(n);n.matrix_world=mw
    if not me.materials:me.materials.append(m)
    cnt=sum(len(p.vertices)-2 for p in me.polygons)
    if tris and cnt>tris:
        d=n.modifiers.new('d','DECIMATE');d.ratio=tris/cnt;bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();m2=bpy.data.meshes.new_from_object(n.evaluated_get(dg),depsgraph=dg);n.modifiers.clear();n.data=m2;me=m2
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));n['src']=o.name;bpy.data.objects.remove(o);return n
def ctx(objs):
    bpy.context.view_layer.update()
    for o in list(bpy.context.view_layer.objects):
        if o:o.select_set(False)
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
def unwrap(objs,dens,margin=.004,ang=80):
    ctx(objs)
    for o in objs:
        while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='u')
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(ang),island_margin=0,area_weight=.3,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT')
    for o in objs:
        k=dens(o);u=o.data.uv_layers[0].data;a=np.zeros(len(u)*2,np.float32);u.foreach_get('uv',a);u.foreach_set('uv',a*k)
    ctx(objs);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,margin=margin,shape_method='AABB');bpy.ops.object.mode_set(mode='OBJECT')
def cycles(spp,world=1.,col=(1,1,1)):
    S.render.engine='CYCLES';y=S.cycles;y.device='CPU';y.samples=spp;y.use_adaptive_sampling=False;y.use_denoising=False;y.max_bounces=4;y.diffuse_bounces=3;y.transparent_max_bounces=6;y.caustics_reflective=y.caustics_refractive=False;S.render.threads_mode='FIXED';S.render.threads=3
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(*col,1);b.inputs[1].default_value=world
LIGHTEN={}
def cull(groups,rays=48):# faces nobody can ever see are taken away
    from mathutils.bvhtree import BVHTree
    q=np.random.default_rng(3);d=q.normal(0,1,(rays,3));d/=np.linalg.norm(d,axis=1)[:,None];n0=n1=0
    for G in groups:
        V=[];F=[]
        for o in G:
            k=len(V);V+=[tuple(o.matrix_world@v.co)for v in o.data.vertices];F+=[tuple(k+i for i in f.vertices)for f in o.data.polygons]
        if not F:continue
        T=BVHTree.FromPolygons(V,F)
        for o in G:
            M=o.matrix_world;R=M.inverted().transposed().to_3x3();gone=[]
            for f in o.data.polygons:
                n=(R@f.normal).normalized();c=M@f.center;see=False
                for p in[c]+[c.lerp(M@o.data.vertices[i].co,.8)for i in f.vertices]:
                    p=p+n*.004
                    for r in d:
                        r=Vector(r);k=r.dot(n)
                        if k<0:r=r-n*(2*k)
                        if T.ray_cast(p,r,3)[0]is None:see=True;break
                    if see:break
                n0+=1
                if not see:gone.append(f.index);n1+=1
            if gone:
                import bmesh
                b=bmesh.new();b.from_mesh(o.data);b.faces.ensure_lookup_table();bmesh.ops.delete(b,geom=[b.faces[i]for i in gone],context='FACES');b.to_mesh(o.data);b.free()
    print('unseen faces',n1,'of',n0,flush=True)
def smooth_bake(a,cov,r=1):# the grains of a short bake, evened out inside the painted parts only
    k=cov.astype(float);out=a.copy()
    for _ in range(r):
        W=np.zeros(k.shape);A=np.zeros(out.shape)
        for dy in(-1,0,1):
            for dx in(-1,0,1):
                w=(2-abs(dx))*(2-abs(dy));kk=np.roll(k,(dy,dx),(0,1));aa=np.roll(out,(dy,dx),(0,1));df=np.abs(aa-out).mean(-1);w=w*kk*np.exp(-(df/.12)**2);W+=w;A+=aa*w[...,None]
        out=np.where(k[...,None]>0,A/np.maximum(W,1e-6)[...,None],out)
    return out
def plain(keep_emit=False):
    for m in bpy.data.materials:
        if not m.use_nodes:continue
        for b in m.node_tree.nodes:
            if b.type=='BSDF_PRINCIPLED':
                for k in('Metallic','Sheen Weight','Coat Weight','Subsurface Weight','Specular IOR Level'):b.inputs[k].default_value=0
                if m.name.split('.')[0]in('jack','band','rim'):
                    for l in list(b.inputs['Normal'].links):m.node_tree.links.remove(l)
                f=LIGHTEN.get(m.name.split('.')[0]);i=b.inputs['Base Color']
                if f and i.links and not m.get('li'):
                    m['li']=1;sc=i.links[0].from_socket;x=m.node_tree.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[0].default_value=f;m.node_tree.links.new(sc,x.inputs[6]);x.inputs[7].default_value=(.8,.8,.95,1);m.node_tree.links.new(x.outputs[2],i)
                if not keep_emit:
                    for l in list(b.inputs['Emission Strength'].links):m.node_tree.links.remove(l)
                    b.inputs['Emission Strength'].default_value=0
def bake(objs,name,W,H,spp=24,kind='DIFFUSE',filt={'COLOR','DIRECT','INDIRECT'},fl=False,im=None):
    fresh_=im is None
    if fresh_:
        im=bpy.data.images.new('bake',W,H,alpha=True,float_buffer=fl)
        if fl:im.colorspace_settings.name='Linear Rec.709'
    for m in{s.material for o in objs for s in o.material_slots if s.material}:
        n=m.node_tree.nodes;t=n.get('BK')or n.new('ShaderNodeTexImage');t.name='BK';t.image=im;n.active=t;t.select=True
    ctx(objs);sp=S.cycles.samples;S.cycles.samples=spp;t0=time.time();kw=dict(pass_filter=filt)if kind in('DIFFUSE','COMBINED')else{}
    bpy.ops.object.bake(type=kind,margin=0,use_clear=fresh_,**kw);S.cycles.samples=sp;a=np.zeros(W*H*4,np.float32);im.pixels.foreach_get(a);print('BAKE',name,W,H,round(time.time()-t0,1),flush=True);return im,a.reshape(H,W,4)[::-1].copy()
def live(objs,name,W,H,spp,low=.45):# plain colour with soft closed-in shade, for things that turn in the light. thin frills: colour alone
    two=[o for o in objs if o.get('two')];one_=[o for o in objs if not o.get('two')]
    _,A=bake(objs,name+' colour',W,H,4,filt={'COLOR'});_,B=bake(objs,name+' shade',W,H,spp)
    from8=lambda x:x
    lin=lambda x:np.where(x<.04045,x/12.92,((x+.055)/1.055)**2.4)
    cov=A[...,3]>.5;la,lb=lin(A[...,:3]),lin(B[...,:3]);k=np.clip((lb.mean(-1)+1e-4)/(la.mean(-1)+1e-4),0,1.1);k=smooth_bake(np.repeat(k[...,None],3,-1),cov,2)[...,:1];k=np.maximum(k,low)
    if two:_,T=bake(two,name+' frills',W,H,4,filt={'COLOR'});k[T[...,3]>.5]=.92
    c=la*k;c=np.where(c<.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055);o=np.concatenate([np.clip(c,0,1),cov[...,None]],-1);np.save(OUT3+name+'_b.npy',(o*255).round().astype(np.uint8))
def save(im,name):im.filepath_raw=OUT3+name;im.file_format='PNG';im.save()
GL={'hskin':(45,0,210),'nail':(150,0,150),'under':(0,0,200),'gfur':(0,0,160),'hf':(0,0,160),'boot':(200,0,0),'nose':(255,0,150),'eyew':(255,0,40),'bead':(255,0,0),'hl':(0,0,0),'gold':(255,60,0),'skin':(70,0,200),'lid':(70,0,200),'glove':(40,0,190),'lip':(90,0,170),'mouth':(90,0,60),'tooth':(200,0,60),'berry':(230,0,60),'band':(120,255,0),'jack':(60,255,0),'scarf':(0,0,40),
 'gsk':(70,0,200),'glid':(60,0,200),'gn':(220,0,60),'horn':(90,0,0),'hoof':(150,0,0),'tin':(190,0,0),'blade':(170,30,0),'beak':(110,0,80),'red':(40,0,170)}
def rows(o,rule):
    """vertices split at seams: position, normal, uv, bones, spare; triangles"""
    me=o.data;me.calc_loop_triangles();M=np.array(o.matrix_world);nl=len(me.loops);v=np.zeros(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(-1,3)@M[:3,:3].T+M[:3,3];N=np.zeros(nl*3,np.float32);me.corner_normals.foreach_get('vector',N);N=N.reshape(-1,3)@np.linalg.inv(M[:3,:3]);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    u=np.zeros(nl*2,np.float32);me.uv_layers[0].data.foreach_get('uv',u);u=u.reshape(-1,2);li=np.zeros(nl,np.int32);me.loops.foreach_get('vertex_index',li);T=np.zeros(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('loops',T)
    if np.linalg.det(M[:3,:3])<0:T=T.reshape(-1,3)[:,::-1].ravel()
    key=np.concatenate([li[:,None],np.round(u*8192),np.round(N*24)],1).astype(np.int64);_,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    P=v[li[ix]];a,b,w=rule(o,P);g=GL.get(me.materials[0].name.split('.')[0],(0,0,0));n=len(ix)
    return dict(P=P,N=N[ix],U=np.stack([u[ix,0],1-u[ix,1]],1),A=np.broadcast_to(a,n).copy(),B=np.broadcast_to(b,n).copy(),Wt=np.broadcast_to(w,n).copy(),X=np.tile(np.array([255,*g]),(n,1)),T=inv[T].reshape(-1,3),big=o.name)
def ribbons(rule,reg,W,H,soft=.65):
    """cards as ribbons. reg: material -> list of (x,y,w,h) dots in the picture, root of the lock at the top"""
    out=[]
    for c in CARDS:
        P=c['P'];k=len(P);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;s=c['side']-d*(d@c['side'])[:,None];s/=np.linalg.norm(s,axis=1)[:,None]+1e-9;f=np.cross(s,d);f*=np.sign((f@c['n']).mean()or 1)
        t=np.linspace(0,1,k);w=c['w']*(c['taper'][0]*(1-t)+c['taper'][1]*t)/2;V=np.stack([P-s*w[:,None],P+s*w[:,None]],1).reshape(-1,3);N=f*(1-soft)+c['n']*soft;N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;N=np.repeat(N,2,0);R=reg[c['mat']];x,y,rw,rh=R[c['var']%len(R)];fl=c['var']//len(R)%2
        U=np.zeros((2*k,2));U[0::2,0]=(x+(rw-1 if fl else 1))/W;U[1::2,0]=(x+(1 if fl else rw-1))/W;U[:,1]=(y+1+np.repeat(t,2)*(rh-2))/H
        o=np.repeat(c['occ'][0]+(c['occ'][1]-c['occ'][0])*np.minimum(1,t*1.5),2);T=[]
        for i in range(k-1):q=2*i;T+=[(q,q+1,q+2),(q+1,q+3,q+2)]
        a,b,wt=rule(c,V);n=2*k;X=np.zeros((n,4));X[:,0]=np.clip(o,0,1)*255;X[:,3]=90
        T=np.array(T);g_=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);T=T if (g_*N[T[:,0]]).sum()>0 else T[:,::-1]
        out.append(dict(P=V,N=N,U=U,A=np.broadcast_to(a,n).copy(),B=np.broadcast_to(b,n).copy(),Wt=np.broadcast_to(wt,n).copy(),X=X,T=T))
    return out
def pack(name,solids,cards,bones,moves,lit,scale,tex):
    def cat(L):
        n=0;R={k:[]for k in('P','N','U','A','B','Wt','X','T')}
        for q in L:
            for k in R:R[k].append(q[k]+(n if k=='T'else 0))
            n+=len(q['P'])
        return R,n
    R,n=cat(solids+cards);ns=sum(len(q['T'])for q in solids);D={k:np.concatenate(v)for k,v in R.items()};D['P']=D['P']*scale
    np.savez_compressed(OUT3+name+'.npz',**D,ns=ns,meta=json.dumps(dict(name=name,lit=lit,bones=[dict(n=b[0],p=b[1],at=[x*scale for x in b[2]])for b in bones],tex=tex,moves={k:{q:w for q,w in v.items()if q not in('Q','R')}for k,v in moves.items()})),**{'Q_'+k:v['Q']for k,v in moves.items()},**{'R_'+k:v['R']*scale for k,v in moves.items()})
    print('MODEL',name,'corners',n,'triangles',ns,'+',len(D['T'])-ns,flush=True)
def locks(name,draw,n,w,h,wu,hu,spp=48):
    """pictures of locks: draw(i) makes the strands of lock i in x -wu/2..wu/2, y 0 (root) .. -hu, seen from above, under even light"""
    from array import array
    A=[]
    for i in range(n):
        keep={o.name for o in C};draw(i);cycles(spp);plain();S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.view_settings.look='None';S.view_settings.exposure=0
        cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);C.link(co);S.camera=co;cam.type='ORTHO';cam.ortho_scale=max(wu,hu);co.location=(0,-hu/2,5);S.render.resolution_x,S.render.resolution_y=w,h;S.render.resolution_percentage=100;S.render.filepath=OUT3+'%s_%d.png'%(name,i);S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
        for o in C:
            if o.name in keep:o.hide_render=True
        bpy.ops.render.render(write_still=True)
        for o in list(C):
            if o.name not in keep:bpy.data.objects.remove(o)
    print('LOCKS',name,flush=True)
