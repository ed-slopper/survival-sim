import sys;ARG=sys.argv[1:]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/lib3.py').read());exec(open(HERE+'anim.py').read());exec(open(HERE+'hand3.py').read())
g=globals();U=.86
_body=cut('ball((0,.01,Z+.74)','# thin arms').replace("ball((0,.01,Z+.74)","ball((0,.01,Z+.74)")
_scarf=cut("sc=stripes('scarf'","known={o.name");_head=cut("known={o.name for o in C};HZ=","turn(since(known)")
_wv=_head[_head.index('def wavy(o'):_head.index('wavy(head,9000')];_head=_head.replace(_wv,'')
fresh(4,True);run(_wv);_wavy=wavy;_strands=strands
fuzz=lambda*a,**k:None
LITE=int(os.environ.get('LITE',0));NAME='game/player'if LITE else'player'
BON=[('body',-1,(0,0,.52)),('head',7,(0,.02,1.24)),('beard',1,(0,-.2,1.36)),('eyeR',1,(-.083,-.305,1.655)),('eyeL',1,(.083,-.305,1.655)),('lidR',1,(-.083,-.305,1.655)),('lidL',1,(.083,-.305,1.655)),('chest',0,(0,.01,.72)),('scarf',7,(.22,-.26,1.12)),('hat',1,(0,.04,1.86))]
order=[0,7,1,2,3,4,5,6,8,9];BON=[BON[i]for i in order];BON=[(n,{-1:-1,0:0,7:1,1:2}[p],a)for n,p,a in BON]
HV,HF,HB,HW,HN=hand_shape(.30);HJ=['thA','thB','ixA','ixB','fgA','fgB']
AR=dict(sh=(.24,-.02,1.05),el=(.45,.02,.865),wr=(.63,-.06,.72));LG=dict(hi=(.13,.01,.50),kn=(.168,-.045,.30),an=(.165,.03,.115))
for sd,s in(('R',-1),('L',1)):
    k=len(BON);BON+=[('up'+sd,1,(s*AR['sh'][0],*AR['sh'][1:])),('lo'+sd,k,(s*AR['el'][0],*AR['el'][1:])),('hand'+sd,k+1,(s*AR['wr'][0],*AR['wr'][1:])),*[(n+sd,(k+2 if HB[n][0]=='hand'else k+3+HJ.index(HB[n][0])),None)for n in HJ]]
for sd,s in(('R',-1),('L',1)):
    k=len(BON);BON+=[('th'+sd,0,(s*LG['hi'][0],*LG['hi'][1:])),('sh'+sd,k,(s*LG['kn'][0],*LG['kn'][1:])),('ft'+sd,k+1,(s*LG['an'][0],*LG['an'][1:]))]
IX={b[0]:i for i,b in enumerate(BON)}
RULE={}
def ruffle(p,d,r0,r1,m,n=8):# one thin frill, drawn from both sides
    q=Vector(d).to_track_quat('Z','Y');K=20 if LITE else 32;v=[];f=[]
    for j in range(4):
        t=j/3
        for i in range(K):a=i/K*6.283;R=r0+(r1-r0)*t+.016*t*math.cos(a*8);v.append(Vector(p)+q@Vector((R*math.cos(a),R*math.sin(a),.05*t+.026*t*math.sin(a*8))))
    for j in range(3):
        for i in range(K):f.append((j*K+i,j*K+(i+1)%K,(j+1)*K+(i+1)%K,(j+1)*K+i))
    o=mesh('ruf',v,f,m);o['two']=1;return o
def tag(k0,rule):
    for o in C:
        if o.name not in k0 and o.name not in RULE:RULE[o.name]=rule
def names():return{o.name for o in C}
one=lambda b:(lambda o,P:(IX[b],0,0))
def chain(ns,ps,bl):# soft joints: ns bones, ps joints between them
    def f(o,P):
        a=np.full(len(P),IX[ns[0]]);b=np.zeros(len(P),int);w=np.zeros(len(P))
        for i,(p,d) in enumerate(ps):
            t=np.clip(((P-np.array(p))@np.array(Vector(d).normalized())+bl)/(2*bl),0,1);t=t*t*(3-2*t);m=t>0;b[m]=IX[ns[i+1]];w[m]=t[m];f1=t>=1;a[f1]=IX[ns[i+1]];w[f1]=0
        return a,b,(w*255).round()
    return f
# ---- legs, boots
for sd,s in(('R',-1),('L',1)):
    k0=names();ball((s*.17,-.11,.085),(.13,.23,.1),boot,(0,0,s*.16),shape=lambda x,y,z:(x,y,max(z,-.75)));tag(k0,one('ft'+sd))
    k0=names();tube([(s*.166,.02,.10),(s*.168,-.0,.2),(s*.168,-.02,.30),(s*.15,-.005,.40),(s*.13,.01,.54)],[.112,.122,.138,.155,.168],denim)
    J=lambda n:Vector(BON[IX[n]][2]);tag(k0,chain(['th'+sd,'sh'+sd],[(J('sh'+sd),(0,0,-1))],.09))
    k0=names();tube([(s*.17+.128*math.cos(t),.012+.128*math.sin(t),.19)for t in np.linspace(0,6.283,14)],.028,denim2,3);tag(k0,one('sh'+sd))
def torso(o,P):w=np.clip((P[:,2]-.60)/.26,0,1);return IX['body'],IX['chest'],(w*w*(3-2*w)*255).round()
Z=0.;k0=names();run(_body.replace("range(11)","range(9)").replace("i/10-.5","i/8-.5").replace("j*11","j*9").replace("i+12","i+10").replace("i+11","i+9").replace("range(10):bf","range(8):bf"));tag(k0,torso)
def drop(seed,r):pass
# ---- arms
HANDC=[];hskin=mat('hskin','#eab08e',.5,'#dd9a78',5,.06,60,.1,.2,coat=.06);nailm=mat('nail','#f3cdb4',.3,'#ecc0a6',4,.02,60,0,.1,coat=.4)
for sd,s in(('R',-1),('L',1)):
    sh,el,wr=[Vector((s*AR[k][0],*AR[k][1:]))for k in('sh','el','wr')];d=(wr-el).normalized()
    k0=names();tube([sh-Vector((s*.06,0,-.02)),sh.lerp(el,.5),el,el.lerp(wr,.5),wr+d*.01],[.11,.098,.09,.084,.078],jack);tag(k0,chain(['up'+sd,'lo'+sd],[(el,(wr-sh))],.07))
    k0=names();ruffle(wr-d*.012,d,.066,.125,lace);ruffle(wr-d*.05,d,.068,.118,lace,9);tag(k0,one('lo'+sd))
    yy=(Vector((0,1,0))-dr*dr.y).normalized()if(dr:=Vector((-(wr-el).normalized().x*s,*(wr-el).normalized().yz)))else 0# the right one, the left is its mirror image
    MR=np.array(Matrix((yy.cross(-dr),yy,-dr)).transposed());Mi=np.array([-s,1,1]);put_=lambda q:(np.asarray(q)@MR.T+np.array([-abs(wr.x),wr.y,wr.z]))*Mi
    WV=put_(HV);k0=names();o=mesh('hand'+sd,[tuple(p)for p in WV],HF if s<0 else[f[::-1]for f in HF],hskin);spot(hskin,[tuple(p)for p in put_([HN[FN[c]+'-phalanx-'+j]-np.array([.03,0,0])for c in FN for j in('proximal','intermediate')])],'#d97f62',.030,.42);spot(hskin,[tuple(p)for p in put_([HN[FN[c]+'-tip']for c in FN]+[HN['thumb-tip']])],'#dd8468',.04,.4)
    from mathutils.kdtree import KDTree
    kd=KDTree(len(WV));[kd.insert(Vector(p),i)for i,p in enumerate(WV)];kd.balance();hn=['hand']+HJ;WT=np.stack([HW[n]for n in hn],1);ib=[IX[n+sd]for n in hn]
    def hr_(o,P,kd=kd,ib=ib):
        w=np.array([WT[kd.find(Vector(p))[1]]for p in P]);q=np.argsort(-w,1);a,b=q[:,0],q[:,1];wa=w[np.arange(len(P)),a];wb=w[np.arange(len(P)),b];return np.array(ib)[a],np.array(ib)[b],(wb/(wa+wb)*255).round()
    RULE[o.name]=hr_
    for c in list(FN)+['th']:# nails, set into the tips
        nm=FN.get(c,'thumb');a,b=HN[nm+'-phalanx-distal'],HN[nm+'-tip'];dn=(b-a);Ln=np.linalg.norm(dn);dn/=Ln;t=np.array([1.,0,0])if c!='th'else np.array([.62,.78,-.1]);nn=-(t-dn*(t@dn));nn/=np.linalg.norm(nn);p=a+dn*Ln*(.72 if c!='th'else .62);r=HV-p;m=(abs(r@dn)<.012)&(np.linalg.norm(np.cross(r,nn),axis=1)<.014)&(r@nn>0);h=(r[m]@nn).max()if m.any()else .022
        M3=np.array(MR)@np.stack([np.cross(dn,nn),dn,nn],1);M3=np.diag(Mi)@M3;M3[:,0]*=np.sign(np.linalg.det(M3));k1=names();ball(tuple(put_(p+nn*(h-.0045))),(.0125 if c!='th'else .015,.0165,.0065),nailm,Matrix(M3.tolist()).to_euler(),seg=12);RULE[since(k1)[0].name]=one(('thB'if c=='th'else'ixB'if c=='ix'else'fgB')+sd)
    for n in HJ:BON[IX[n+sd]]=(n+sd,BON[IX[n+sd]][1],tuple(put_(HB[n][1])))
    HANDC.append(dict(wr=tuple(wr),M=(np.diag(Mi)@MR).tolist()))
k0=names();run(_scarf)
for o in since(k0):
    z=(o.matrix_world@Vector(o.bound_box[0])).z;RULE[o.name]=one('chest')if z>1.0 else(lambda o,P:(IX['chest'],IX['scarf'],np.clip((1.12-P[:,2])/.12,0,1)*255))
# ---- head. hair comes twice: as real strands (they give shade) and as locks
fuzzcards=[]
def wavy(o,n,L,m,mask,flow,seed,k=12,r=.0032,amp=.035,fan=.12,spread=.55):
    global rng
    st=_wavy(o,n//2,L,m,mask,flow,seed,k,r*1.4,amp,fan,spread);STR.append(st)
    main=n>5000;N=((dict(moh=182,moh2=58)if seed<3 else dict(moh=227,moh2=76))if LITE else dict(moh=430,moh2=140))[m.name.split('.')[0]];p,q=surf(o,60000,mask);sel=[0];D=np.full(len(p),9.)# evenly spread roots
    for _ in range(N-1):D=np.minimum(D,((p-p[sel[-1]])**2).sum(1));sel.append(int(D.argmax()))
    p,q=p[sel],q[sel];kk=3
    for a,nn in zip(p,q):
        up_=max(0,min(1,(a[2]-HZ+.02)/.14))
        if a[2]>HZ+(.24 if a[1]>.02 or abs(a[0])>.27 else .10):continue
        d=nn*spread*(.95-.60*up_)+np.array(flow)*.95+rng.normal(0,fan*1.3,3);d/=np.linalg.norm(d);ln=L*rng.uniform(1.0,1.4);h=math.sin(np.round(a*11)/11@np.array([12.9,78.2,37.7])+seed)*4.7;P=[]
        for i in range(kk):t=i/(kk-1);P.append(a-nn*(.012-.055*up_)+d*ln*t+np.array([0,0,-1])*ln*.28*t*t+amp*(.75-.4*up_)*t*np.array([math.sin(t*9+h)-math.sin(h)*(1-t),math.cos(t*8+h*1.7)-math.cos(h*1.7)*(1-t),.3*math.sin(t*7+h)]))
        sd=np.cross(nn,d);sd/=np.linalg.norm(sd)+1e-9;tw=rng.normal(0,.28);sd=sd*math.cos(tw)+np.cross(d,sd)*math.sin(tw)
        card(P,sd,rng.uniform(.065,.095)*(1.38 if LITE else 1),int(rng.integers(0,8)),nn+np.array([0,0,.2]),(.40,1.),m.name.split('.')[0],(1,.9))
def strands(P,m,r0,r1=None):
    s=_strands(P[::2],m,r0*1.3,r1);STR.append(s);k=P.shape[1];b=k==10;ce=P.mean(0);j=np.linspace(0,k-1,5).round().astype(int);sg=np.sign(ce[-1][0])
    rad=[.044,.046,.038,.024,.008]if b else[.022,.03,.03,.024,.010];t0=names();tube([tuple(x)for x in ce[j]],rad,m,2 if LITE else 4);RULE[since(t0)[0].name]=one('head')
    for i in range((11 if b else 6)if LITE else 24 if b else 10):
        q=P[rng.integers(0,len(P))][j].copy();q=ce[j]+(q-ce[j])*(1.04);out=(q-ce[j]);nn=out[1]/(np.linalg.norm(out[1])+1e-9);nn=nn+np.array([0,-.6,.1]);card(q,np.cross(ce[-1]-ce[0],nn),.034 if b else .024,int(rng.integers(0,8)),nn,(.75,1),m.name.split('.')[0],(1,.8))
    return s
k0=names();_h=_head
run(_h.replace('wavy(head,8000,.21','wavy(head,8000,.30').replace('wavy(head,3000,.2,','wavy(head,3000,.25,'))
def headrule(o,P):
    n=o.data.materials[0].name.split('.')[0];c=P[:,0].mean();sd='R'if c<0 else'L'
    if n in('lid','lash'):return IX['lid'+sd],0,0
    if n in('eyew','bead','hl'):return IX['eye'+sd],0,0
    if n in('felt','band','leaf','berry'):return IX['hat'],0,0
    return IX['head'],0,0
for o in since(k0):RULE.setdefault(o.name,headrule)
# under the locks: the body of the beard and hair as one soft clay mass
moh_=bpy.data.materials['moh'];under=mat('under','#8a3c1a',.9,'#5e2510',26,0,60,0);k0=names()
clay([((0,-.17,HZ-.36),(.27,.19,.17)),((0,-.2,HZ-.46),(.2,.15,.12)),((-.27,-.03,HZ-.2),(.13,.2,.22)),((.27,-.03,HZ-.2),(.13,.2,.22)),((0,.17,HZ-.1),(.34,.26,.3)),((0,.13,HZ+.12),(.365,.27,.20)),((0,.16,HZ-.27),(.3,.22,.18)),((-.33,.02,HZ+.08),(.08,.16,.2)),((.33,.02,HZ+.08),(.08,.16,.2))],under,.03,6)
RULE[since(k0)[0].name]=lambda o,P:(IX['head'],IX['beard'],np.clip((HZ-.2-P[:,2])/.3,0,1)*np.clip((.05-P[:,1])/.15,0,1)*255)
def brd(c,V):return IX['head'],IX['beard'],np.clip((HZ-.2-V[:,2])/.3,0,1)*np.clip((.05-V[:,1])/.15,0,1)*255
# ---- fewer corners
BUD={'skin':1400,'hskin':1050,'nail':24,'jack':400,'denim':400,'denim2':230,'under':380,'felt':1300,'boot':230,'nose':170,'eyew':150,'bead':60,'hl':12,'lid':190,'gold':36,'band':200,'leaf':60,'berry':50,'scarf':200,'mouth':90,'moh':0,'moh2':0}
if LITE:BUD={k:int(v*dict(hskin=.43,felt=.42,skin=.50,jack=.57,denim=.57,denim2=.5,nail=.45,gold=.55,bead=.6,nose=.62,lid=.45,under=.75,band=.6,scarf=.55,eyew=.7,boot=.8,mouth=.7,leaf=.6,berry=.5).get(k,1))for k,v in BUD.items()}
objs=[]
for o in list(meshes()):
    m=o.data.materials[0].name.split('.')[0];n0=o.name;t=BUD.get(m);big=o.dimensions.length;two=o.get('two',0);f=freeze(o,tris=t);f['two']=two;RULE[f.name]=RULE[n0];objs.append(f)
    if m=='boot':# the sole closed and all faces outwards
        import bmesh
        b=bmesh.new();b.from_mesh(f.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=.004);ho=[e for e in b.edges if len(e.link_faces)==1];bmesh.ops.holes_fill(b,edges=ho,sides=0);bmesh.ops.dissolve_degenerate(b,dist=.002,edges=b.edges);bmesh.ops.recalc_face_normals(b,faces=b.faces);print('boot, open edges',len(ho),len([e for e in b.edges if len(e.link_faces)==1]));b.to_mesh(f.data);b.free();f.data.polygons.foreach_set('use_smooth',[True]*len(f.data.polygons))
def grp(o):
    r=RULE[o.name];P=np.array([o.matrix_world@v.co for v in o.data.vertices]);a,b,w=r(o,P);a=int(np.ravel(a)[0]);return'h'if a in[IX[n]for n in('head','beard','eyeR','eyeL','lidR','lidL','hat')]else'b'if a<2 and o.data.materials[0].name[:5]!='scarf'else o.name
if __name__=='__main__':
    _g={}
    for o in objs:_g.setdefault(grp(o),[]).append(o)
    cull([v for k,v in _g.items()if k in'hb'])
    objs=[o for o in objs if len(o.data.polygons)]
tot={}
for o in objs:m=o.data.materials[0].name.split('.')[0];tot[m]=tot.get(m,0)+sum(len(p.vertices)-2 for p in o.data.polygons)
print('triangles',sum(tot.values()),tot,'cards',len(CARDS),flush=True)
W,H=1024,768;KW=896 # solids left, locks in the right strip
def dens(o):
    m=o.data.materials[0].name.split('.')[0];return{'skin':1.9,'hskin':1.5,'nail':1.6,'eyew':1.6,'bead':1.6,'lid':1.6,'nose':1.3,'lip':1.6,'tooth':1.8,'gold':1.5,'under':.45,'moh':.7,'moh2':.8,'mouth':1.2,'lash':.8,'hl':.5,'scarf':1.3,'denim2':1.1,'boot':1.0}.get(m,1.)
if __name__=='__main__':
    unwrap(objs,dens);plain();cycles(16)
    for o in objs:# the picture is wider than high and its right strip belongs to the locks
        u=o.data.uv_layers[0].data;a=np.zeros(len(u)*2,np.float32);u.foreach_get('uv',a);a=a.reshape(-1,2);o['uvm']=float(a[:,1].max());u.foreach_set('uv',a.ravel())
    live(objs,NAME,KW,H,int(os.environ.get('SPP',24)))
    for o in objs:
        u=o.data.uv_layers[0].data;a=np.zeros(len(u)*2,np.float32);u.foreach_get('uv',a);a[0::2]*=KW/W;u.foreach_set('uv',a)
    LW,LH=60,184;reg={m:[(KW+4+(i%2)*62,4+(j*2+i//2)*190,LW,LH)for i in range(4)]for j,m in enumerate(('moh','moh2'))}
    sol=[rows(o,RULE[o.name])for o in objs if not o['two']];car=[rows(o,RULE[o.name])for o in objs if o['two']]+ribbons(brd,reg,W,H,.92)
    pack(NAME,sol,car,BON,{},1,U,dict(w=W,h=H,solid=NAME+'_b.png',kw=KW,locks={m:reg[m]for m in reg}))
    if not LITE:json.dump(dict(bones=BON,hands=HANDC,U=U,HB={k:[v[0],np.asarray(v[1]).tolist()]for k,v in HB.items()}),open(OUT3+'player_rig.json','w'))
