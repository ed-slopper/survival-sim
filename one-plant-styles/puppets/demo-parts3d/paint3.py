# painting by numbers: every dot of the picture knows where on the thing it lies, so cloth, seams, wrinkles and wool are plain functions of the place. closed-in shade is worked out at the corners
from mathutils.bvhtree import BVHTree
tau=2*math.pi
_LT=np.random.default_rng(9).random((32,32,32))
def vn(P,f,s=0.):# soft noise 0..1
    q=np.asarray(P,float)*np.asarray(f,float)+s*7.31+100;i=np.floor(q).astype(int);t=q-i;t=t*t*(3-2*t);i&=31;j=(i+1)&31;o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):o=o+_LT[(j if a else i)[:,0],(j if b else i)[:,1],(j if c else i)[:,2]]*(t[:,0]if a else 1-t[:,0])*(t[:,1]if b else 1-t[:,1])*(t[:,2]if c else 1-t[:,2])
    return o
def ss(a,b,x):t=np.clip((x-a)/(b-a+1e-12),0,1);return t*t*(3-2*t)
def mixc(c,k,d):k=np.broadcast_to(np.asarray(k,float),len(c))[:,None];return c*(1-k)+np.asarray(d,float)*k
def hexc(h):return np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
def one3(n,v=1.):return np.full((n,3),float(v))
def felt(P,a=1.,s=0.):return 1+a*(.13*(vn(P,7,s)-.5)+.17*(vn(P,38,s)-.5)+.22*(vn(P,(75,75,22),s+2)-.5)+.12*(vn(P,(22,80,80),s+3)-.5))
def seg(p,a,b):# distance to a piece of line and the way along it, flat
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d)+1e-9;t=np.clip(((p-a)@d)/L**2,0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1),t*L
def way(p,Q):# distance to a line of points
    D=np.full(len(p),9.);S=np.zeros(len(p));l=0
    for a,b in zip(Q,Q[1:]):d,s=seg(p,a,b);m=d<D;D[m]=d[m];S[m]=s[m]+l;l+=np.linalg.norm(np.subtract(b,a))
    return D,S
def thread(c,d,s,light=1.22,w=.0065,per=.052,groove=.62):# a sewn line: a furrow with dashes of thread in it
    c=c*(1-(1-groove)*np.exp(-(d/.013)**2))[:,None];k=(d<w)*(np.modf(s/per+50)[0]<.62);return mixc(c,k*1.,np.minimum(1.,c.mean()*light+.10))
def knit(u,v,nx,ny):# chunky stitches: u round (0..1), v height in units
    x=np.modf(u*nx+100)[0]-.5;p=v*ny-abs(x)*1.15;c=.5+.5*np.cos(tau*p);r=1-ss(.33,.5,abs(x));e=1-.75*ss(.36,.02,abs(x))*.45;return(.50+.52*(.35+.65*c**.7)*(.25+.75*r))*e+.05
def rib(u,nx):x=abs(np.modf(u*nx+100)[0]-.5)*2;return .58+.46*ss(0,.8,1-x)
KIT=[]
def part(o,name,rule,tris,far,paint,dens=1.,gl=(0,0,0),env=(),grp='T',two=0):
    KIT.append(dict(o=o,name=name,rule=rule,tris=tris,far=far,paint=paint,dens=dens,gl=gl,env=env,grp=grp,two=two));return o
def raster(V,U,T,W,H,col):# values at the corners spread over the picture
    n=V.shape[1];out=np.zeros((H,W,n));cov=np.zeros((H,W),bool);X=U[:,0]*W;Y=(1-U[:,1])*H
    for t in T:
        x=X[t];y=Y[t];x0,x1=max(0,int(x.min()-1)),min(W-1,int(x.max()+1));y0,y1=max(0,int(y.min()-1)),min(H-1,int(y.max()+1));d=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
        if abs(d)<1e-9 or x1<x0 or y1<y0:continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);a=((y[1]-y[2])*(gx-x[2])+(x[2]-x[1])*(gy-y[2]))/d;b=((y[2]-y[0])*(gx-x[2])+(x[0]-x[2])*(gy-y[2]))/d;c=1-a-b;e=.9/max(1e-6,abs(d)**.5);m=(a>-e)&(b>-e)&(c>-e)
        inn=(a>=0)&(b>=0)&(c>=0);old=cov[y0:y1+1,x0:x1+1];m&=inn|~old
        if not m.any():continue
        A=np.clip(np.stack([a[m],b[m],c[m]],1),0,1);A/=A.sum(1,keepdims=True);out[y0:y1+1,x0:x1+1][m]=A@V[t];old|=m
    return out,cov
def geo(o):
    me=o.data;me.calc_loop_triangles();M=np.array(o.matrix_world);v=np.zeros(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v);v=v.reshape(-1,3)@M[:3,:3].T+M[:3,3];n=np.zeros(len(me.vertices)*3,np.float32);me.vertices.foreach_get('normal',n);n=n.reshape(-1,3)@np.linalg.inv(M[:3,:3]);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;L=np.zeros(len(me.loops),int);me.loops.foreach_get('vertex_index',L);T=np.zeros(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('loops',T);return v,n,L,T.reshape(-1,3)
_d=np.random.default_rng(3).normal(0,1,(40,3));_d/=np.linalg.norm(_d,axis=1)[:,None]
def closed(V,N,tree,far=.55,rays=int(os.environ.get('RAYS',28))):# how open each corner lies
    out=np.ones(len(V))
    for i,(p,n)in enumerate(zip(V,N)):
        p=p+n*.008;h=w=0.
        for d in _d[:rays]:
            k=d@n;r=d if k>0 else d-2*k*n;k=abs(k);w+=k;q=tree.ray_cast(p,r,far)
            if q[0]is not None:h+=k*(1-(q[3]/far)**.7*.6)
        out[i]=1-h/w
    return out
def charts(objs,dens,margin):# few large pieces instead of many small ones: cut where a thing turns from front to back
    import bmesh
    for o in objs:
        while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name='u');b=bmesh.new();b.from_mesh(o.data);b.faces.ensure_lookup_table();R=np.array(o.matrix_world)[:3,:3];n=np.array([R@np.array(f.normal)for f in b.faces]);A=np.array([f.calc_area()for f in b.faces])
        w=(abs(n)*A[:,None]).sum(0);ax=int(np.argmax(w*np.array([1,1.35,1])));L=(n[:,ax]<0).astype(int);nb=[[g.index for e in f.edges for g in e.link_faces if g is not f]for f in b.faces]
        for _ in range(3):L=np.array([1 if(q:=sum(L[j]for j in N)+.9*L[i])>(len(N)+.9)/2 else 0 for i,N in enumerate(nb)])
        for rnd in range(3):# small islands go to their neighbours
            seen=-np.ones(len(L),int);k=0;sz=[]
            for i in range(len(L)):
                if seen[i]>=0:continue
                st=[i];seen[i]=k;a=0
                while st:
                    x=st.pop();a+=A[x]
                    for y in nb[x]:
                        if seen[y]<0 and L[y]==L[x]:seen[y]=k;st.append(y)
                sz.append(a);k+=1
            sz=np.array(sz);sm_=sz[seen]<.07*A.sum()
            if not sm_.any()or k<=2:break
            L=np.where(sm_,1-L,L)
        for e in b.edges:e.seam=bool(len(e.link_faces)==2 and L[e.link_faces[0].index]!=L[e.link_faces[1].index])
        b.to_mesh(o.data);b.free()
    ctx(objs);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=0);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT')
    for o in objs:
        k=dens(o);u=o.data.uv_layers[0].data;a=np.zeros(len(u)*2,np.float32);u.foreach_get('uv',a);u.foreach_set('uv',a*k)
    ctx(objs);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,margin=margin,shape_method='CONCAVE');bpy.ops.object.mode_set(mode='OBJECT')
def kit(name,W,H,strip_=0,locks_={},margin=.0025,ground=False,low=.40,bones=None,scale=1.,extra=None,srgb=True,ao=1.):
    """all parts: fewer corners, laid out on one picture, painted, packed. each part becomes a run of corners (near), another (far) and its locks"""
    t0=time.time();P0={}
    for i,k in enumerate(KIT):
        k['o']=freeze(k['o'],tris=k['tris'])
        if not len(k['o'].data.polygons):print('BAD nothing left of piece',i,k['name'],k['tris'],k['dens'],flush=True)
    KIT[:]=[k for k in KIT if len(k['o'].data.polygons)]
    objs=[k['o']for k in KIT];charts(objs,lambda o:next(k['dens']for k in KIT if k['o']is o)*(1.),margin);KW=W-strip_
    for k in KIT:
        k['G']=geo(k['o'])
        if not np.isfinite(k['G'][0]).all():print('BAD CORNERS',k['name'],int((~np.isfinite(k['G'][0])).any(1).sum()),k['tris'],flush=True)
    names_={}
    for k in KIT:names_.setdefault(k['name'],[]).append(k)
    trees={}
    def tree(key):
        if key not in trees:
            V=[];F=[]
            for n in key:
                for k in names_.get(n,[]):v,_,L,T=k['G'];b=len(V);V+=v.tolist();F+=(L[T]+b).tolist()
            if ground:b=len(V);V+=[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)];F+=[[b,b+1,b+2],[b,b+2,b+3]]
            trees[key]=BVHTree.FromPolygons(V,F)
        return trees[key]
    A=np.zeros((H,KW,4),np.uint8);T1=time.time()
    for k in KIT:
        v,n,L,T=k['G'];o=1-(1-closed(v,n,tree(tuple(dict.fromkeys((k['name'],)+tuple(k['env']))))))*ao*k.get('aok',1.);k['ao']=o;u=np.zeros(len(L)*2,np.float32);k['o'].data.uv_layers[0].data.foreach_get('uv',u);u=u.reshape(-1,2);R,cov=raster(np.concatenate([v,n,o[:,None]],1)[L],u,T,KW,H,None)
        q=R[cov];N=q[:,3:6]/(np.linalg.norm(q[:,3:6],axis=1)[:,None]+1e-9);c=k['paint'](q[:,:3],N);s=low+(1-low)*np.clip(q[:,6],0,1);c=np.clip(c,0,1)*(s**(1/2.2)if srgb else s)[:,None];A[cov]=np.concatenate([np.clip(c,0,1)*255,np.full((len(c),1),255.)],1).round()
        u[:,0]*=KW/W;k['o'].data.uv_layers[0].data.foreach_set('uv',u.ravel())
    np.save(OUT3+name+'_b.npy',A);print('painted',round(T1-t0,1),round(time.time()-T1,1),'filled',round(float((A[...,3]>0).mean()),2),flush=True)
    order=[];[order.append(k['name'])for k in KIT if k['name']not in order];[order.append(c['part'])for c in CARDS if c.get('part')and c['part']not in order]
    run_=[];car=[];PT={};c=0;reg=locks_
    cards=list(CARDS);NR=[];FR=[]
    for p in order:
        for k in names_.get(p,[]):r=rows(k['o'],k['rule']);r['X'][:,1:]=k['gl'];(NR if not k['two']else NR).append((p,r))
    for p in order:
        for k in names_.get(p,[]):
            if not k['far']:continue
            f=freeze(k['o'],tris=k['far'])if k['far']<len(k['G'][3])else k['o'];r=rows(f,k['rule']);r['X'][:,1:]=k['gl'];FR.append((p,r))
    sol=[]
    for tag_,LST in(('n',NR),('f',FR)):
        for p,r in LST:
            q=PT.setdefault(p,{});e=q.setdefault(tag_,[c,0]);e[1]+=len(r['T'])*3;c+=len(r['T'])*3;sol.append(r)
    cr=[]
    for p in order:
        CARDS[:]=[x for x in cards if x.get('part')==p]
        if not CARDS:continue
        rr=ribbons(lambda c_,V:c_['rule'](c_,V),reg,W,H,.85);m=sum(len(r['T'])for r in rr)*3;PT.setdefault(p,{})['c']=[c,m];c+=m;cr+=rr
    CARDS[:]=[];pack(name,sol,cr,bones,{},1,scale,dict(w=W,h=H,solid=name+'_b.png',kw=KW,locks=reg));z=dict(np.load(OUT3+name+'.npz'));m=json.loads(str(z['meta']));m['parts']=PT;m['grp']={p:names_[p][0]['grp']if p in names_ else next(x['grp']for x in cards if x.get('part')==p)for p in order};m.update(extra or{});z['meta']=json.dumps(m);np.savez_compressed(OUT3+name+'.npz',**z)
    print({p:[v.get(q,[0,0])[1]//3 for q in'nfc']for p,v in PT.items()},round(time.time()-t0,1),flush=True)
