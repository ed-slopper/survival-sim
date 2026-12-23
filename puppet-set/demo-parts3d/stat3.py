# things that never turn: the whole light of the studio is baked in
LAMPS=[((-3.4,-4.6,4.6),(0,.2,1.1),530.,.46,(1,.988,.965)),((4.5,-3,2.4),(0,.3,1),135.,1.75,(.935,.965,1)),((3.2,4.6,4.8),(0,0,1.2),270.,.95,(.875,.935,1))]
def lamps(foot=(0,0,0),k=1.,amb=.4,fz=-.05):
    f=Vector(foot);o=mesh('fl',[(-40,-40,f.z+fz),(40,-40,f.z+fz),(40,40,f.z+fz),(-40,40,f.z+fz)],[(0,1,2,3)],mat('flo','#e8eef8',.9,bump=0));o.visible_camera=False
    for p,t,e,s,c in LAMPS:l=bpy.data.lights.new('a','AREA');l.energy=e*k*k;l.size=s*k;l.color=c;q=bpy.data.objects.new('a',l);C.link(q);p=Vector(p)*k+f;t=Vector(t)*k+f;q.location=p;q.rotation_euler=(t-p).to_track_quat('-Z','Y').to_euler()
    cycles(32,amb,(.62,.72,.85));return o
def film(a):# linear picture to the colours of the approved picture
    h,w=a.shape[:2];im=bpy.data.images.new('t',w,h,alpha=False,float_buffer=True);im.colorspace_settings.name='Linear Rec.709';b=np.ones((h,w,4),np.float32);b[...,:3]=a[...,:3];im.pixels.foreach_set(b[::-1].ravel());im.update();v=S.view_settings;v.view_transform='AgX';v.look='AgX - High Contrast';v.exposure=.38;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB';im.save_render(OUT3+'film.png',scene=S)
    j=bpy.data.images.load(OUT3+'film.png');j.colorspace_settings.name='Non-Color';o=np.zeros(h*w*4,np.float32);j.pixels.foreach_get(o);bpy.data.images.remove(j);bpy.data.images.remove(im);c=o.reshape(h,w,4)[::-1][...,:3];l=c.mean(-1,keepdims=True);return np.clip(l+(c-l)*1.14+np.array([.008,.008,.012])*(1-l),0,1)
def studio(objs,name,W,H,spp,hid=0):
    _,a=bake(objs,name,W,H,spp,'COMBINED',{'DIRECT','INDIRECT','DIFFUSE','GLOSSY','TRANSMISSION','EMIT'},fl=True);cov=a[...,3]>.5;c=a[...,:3];dark=cov&(c.max(-1)<hid)if hid else None
    if hid:_,q=bake(objs,name+' colour',W,H,4,filt={'COLOR'},fl=True);k=np.clip(c.max(-1)/hid,0,1)[...,None];k=np.where(dark[...,None],k,1);c=c*k+q[...,:3]*.55*(1-k)
    # what lies inside another piece is black: the colour beside it is carried over
    l=c/(c.max(-1,keepdims=True)+.2);c=film(c);c=smooth_bake(c,cov,2);np.save(OUT3+name+'_b.npy',(np.concatenate([c,cov[...,None]],-1)*255).round().astype(np.uint8))
def front(objs,lim=.3,up=.75):# what looks away from the only side one ever sees it from goes
    import bmesh
    for o in objs:
        R=o.matrix_world.inverted().transposed().to_3x3();b=bmesh.new();b.from_mesh(o.data);bmesh.ops.delete(b,geom=[f for f in b.faces if(R@f.normal).normalized().y>lim and(R@f.normal).normalized().z<up],context='FACES');b.to_mesh(o.data);b.free()
    return[o for o in objs if len(o.data.polygons)]
def lightcards(objs,car,foot=(0,0,0),k=1.,amb=.4,full=1.6,own=None):
    """how much light falls on each corner of the cards: 0..255 in the first spare byte"""
    from mathutils.bvhtree import BVHTree
    V=[];F=[]
    for o in objs:
        q=len(V);V+=[tuple(o.matrix_world@v.co)for v in o.data.vertices];F+=[tuple(q+i for i in f.vertices)for f in o.data.polygons]
    T=BVHTree.FromPolygons(V,F);f=Vector(foot);q=np.random.default_rng(1);D=[Vector(x)/np.linalg.norm(x)for x in q.normal(0,1,(28,3))]
    for c in car:
        for i in range(len(c['P'])):
            n=Vector(c['N'][i]);p=Vector(c['P'][i])+n*.03;L=0
            for lp,_,e,s,_c in LAMPS:
                d=Vector(lp)*k+f-p;r=d.length;d/=r;w=.45*max(0,n.dot(d))+.55*max(0,(n.dot(d)+.6)/1.6)
                if w>0 and T.ray_cast(p,d,r)[0]is None:L+=w*e*k*k/(9.87*r*r)
            a=sum((amb*.72 if d.z>0 else .75)for d in D if T.ray_cast(p,d,4*k)[0]is None)/len(D);L+=a
            c['X'][i,0]=255*min(1,(L/full)**.55*(c['X'][i,0]/255))
def snap(name,draw,n,w,h,wu,hu,spp=40,exp=.38,tilt=0):
    """locks photographed under the lamps: hanging or lying strands, root at y 0, tip at -hu"""
    for i in range(n):
        for o in list(C):bpy.data.objects.remove(o)
        draw(i);turn(list(C),Matrix.Rotation(math.radians(90),4,'X'));shot(name+'_%d'%i,w/wu,(-wu/2,wu/2,-hu,0),1,el=math.radians(tilt),spp=spp,floor=False,exp=exp)# hangs down before the camera
