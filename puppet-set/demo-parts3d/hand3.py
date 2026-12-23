# soft puppet hands. shape and joints come from the openly licensed hand in ../hands (MIT, see its LICENSE.md): fingers shorter and thicker, palm padded, nails set in
# hand axes: wrist at 0, fingers -z, palm +x, thumb -y (the player's right hand). left = mirrored in x
FN=dict(ix='index-finger',md='middle-finger',rg='ring-finger',pk='pinky-finger')
def hand_source():
    pre=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=HERE+'../hands/right.glb');new=[o for o in bpy.data.objects if o not in pre];arm=[o for o in new if o.type=='ARMATURE'][0];me=[o for o in new if o.type=='MESH'and o.vertex_groups][0]
    J={b.name:np.array(arm.matrix_world@b.head_local)for b in arm.data.bones};V=np.array([me.matrix_world@v.co for v in me.data.vertices]);F=[tuple(p.vertices)for p in me.data.polygons];G=[g.name for g in me.vertex_groups];W=np.zeros((len(V),len(G)))
    for v in me.data.vertices:
        for g_ in v.groups:W[v.index,g_.group]=g_.weight
    for o in new:bpy.data.objects.remove(o,do_unlink=True)
    J0=J['wrist'].copy();f=lambda p:np.stack([-(p[...,0]-J0[0]),-(p[...,1]-J0[1]),p[...,2]-J0[2]],-1);J={k:f(p)for k,p in J.items()};V=f(V)
    return V,F,G,W/W.sum(1,keepdims=True),J
def hand_shape(size=.265,fat=1.62,short=.76,palm=(1.30,1.10,.92)):
    """V,F, bones {name:(parent,pivot)}, weights per bone, joints"""
    V,F,G,W,J=hand_source();unit=.178;Pm=np.array(palm);N={'wrist':np.zeros(3)};X={}
    for c in list(FN.values())+['thumb']:
        k=[c+'-metacarpal']+([c+'-phalanx-proximal',c+'-phalanx-intermediate',c+'-phalanx-distal',c+'-tip']if c!='thumb'else[c+'-phalanx-proximal',c+'-phalanx-distal',c+'-tip']);N[k[0]]=J[k[0]]*Pm;N[k[1]]=J[k[1]]*Pm if c!='thumb'else N[k[0]]+(J[k[1]]-J[k[0]])*.95
        for a,b in zip(k[1:],k[2:]):N[b]=N[a]+(J[b]-J[a])*(short if c!='thumb'else .86)
        for i,a in enumerate(k):
            b=k[min(i+1,len(k)-1)];p=J[k[i-1]]if i==len(k)-1 else J[a];ax=J[b]-p;ax/=np.linalg.norm(ax)+1e-9;X[a]=(ax,i,c)
    U=np.zeros_like(V)
    for g_,n in enumerate(G):
        w=W[:,g_:g_+1]
        if n=='wrist'or n.endswith('metacarpal')and n[:5]!='thumb':U+=w*(V*Pm);continue
        ax,i,c=X[n];r=V-J[n];al=(r@ax)[:,None];ra=r-al*ax;fr=fat*(1.0 if c!='thumb'else .98)*(1.12 if c[:5]=='pinky'else 1);sl=short if c!='thumb'else .88
        U+=w*(N[n]+al*ax*sl+ra*fr)
    s=size/unit;V=U*s;N={k:p*s for k,p in N.items()}
    for c,k in(('ix',-.10),('md',-.02),('rg',.05),('pk',.10)):# a little apart, so that the thick fingers do not melt together
        nm=FN[c];q=N[nm+'-phalanx-proximal'].copy();w=sum(W[:,G.index(x)]for x in G if x.startswith(nm)and'metacarpal'not in x)[:,None];R=np.array(Matrix.Rotation(k,3,'X'));V=V*(1-w)+((V-q)@R.T+q)*w
        for x in N:
            if x.startswith(nm)and'metacarpal'not in x:N[x]=R@(N[x]-q)+q
    for c in FN:# last joints rest slightly bent
        nm=FN[c];q=N[nm+'-phalanx-distal'];w=(W[:,G.index(nm+'-phalanx-distal')]+W[:,G.index(nm+'-tip')])[:,None];R=np.array(Matrix.Rotation(-.30,3,'Y'));V=V*(1-w)+((V-q)@R.T+q)*w;N[nm+'-tip']=R@(N[nm+'-tip']-q)+q
    g_=lambda *n:sum(W[:,G.index(x)]for x in n);wt={}
    wt['hand']=W[:,[i for i,x in enumerate(G)if x=='wrist'or x.endswith('metacarpal')and x[:5]!='thumb']].sum(1)
    wt['thA']=g_('thumb-metacarpal');wt['thB']=g_('thumb-phalanx-proximal','thumb-phalanx-distal','thumb-tip');wt['ixA']=g_(FN['ix']+'-phalanx-proximal');wt['ixB']=g_(*[FN['ix']+x for x in('-phalanx-intermediate','-phalanx-distal','-tip')]);wt['fgA']=g_(*[FN[c]+'-phalanx-proximal'for c in('md','rg','pk')]);wt['fgB']=g_(*[FN[c]+x for c in('md','rg','pk')for x in('-phalanx-intermediate','-phalanx-distal','-tip')])
    P=lambda n:N[n];B=dict(thA=('hand',P('thumb-metacarpal')),thB=('thA',P('thumb-phalanx-proximal')),ixA=('hand',P(FN['ix']+'-phalanx-proximal')),ixB=('ixA',P(FN['ix']+'-phalanx-intermediate')),fgA=('hand',(P(FN['md']+'-phalanx-proximal')+P(FN['pk']+'-phalanx-proximal'))/2),fgB=('fgA',(P(FN['md']+'-phalanx-intermediate')+P(FN['pk']+'-phalanx-intermediate'))/2))
    return V,F,B,wt,N
def finger_axis():
    y=np.array([0,1.,0]);c=dict(ixA=y,ixB=y,fgA=np.array([0,1.,-.10]),fgB=np.array([0,1.,-.12]),thA=np.array([-.15,-.45,1.]),thB=np.array([-.10,.92,.45]));return{k:v/np.linalg.norm(v)for k,v in c.items()}
AXH=None
def hand_turns(ang):
    A=AXH or finger_axis();Q={}
    for n in('thA','thB','ixA','ixB','fgA','fgB'):
        a=ang.get(n,0);a,sp=a if hasattr(a,'__len__')else(a,0);Q[n]=Quaternion(Vector(A[n]),-a if n[:2]!='th'else a)@Quaternion(Vector((1,0,0)),sp)
    return Q
def hand_pose(V,B,wt,ang):# ang: joint -> angle towards the palm, or (angle, spread)
    Q=hand_turns(ang);T={'hand':np.eye(4)}
    for n in Q:p,q=B[n];q=Vector(q);T[n]=T[p]@np.array(Matrix.Translation(q)@Q[n].to_matrix().to_4x4()@Matrix.Translation(-q))
    H=np.concatenate([V,np.ones((len(V),1))],1);O=np.zeros((len(V),3))
    for n,M in T.items():O+=wt[n][:,None]*(H@M.T)[:,:3]
    return O
POSE=dict(relaxed=dict(ixA=.30,ixB=.45,fgA=.42,fgB=.60,thA=.15,thB=.15),open=dict(ixA=-.12,ixB=0,fgA=-.10,fgB=.02,thA=-.35,thB=-.1),flat=dict(ixA=.02,ixB=.02,fgA=.02,fgB=.02,thA=-.05,thB=.0),point=dict(ixA=.05,ixB=.05,fgA=1.25,fgB=1.45,thA=1.14,thB=1.4),pinch=dict(ixA=.85,ixB=.65,fgA=.55,fgB=.55,thA=.35,thB=.75),cup=dict(ixA=.45,ixB=.40,fgA=.50,fgB=.45,thA=.20,thB=.25),fist=dict(ixA=1.35,ixB=1.5,fgA=1.4,fgB=1.55,thA=1.14,thB=1.4))

def grip(V,B,wt,r,z=None,tilt=0.):
    """closes the fingers round a bar of radius r lying across the palm. returns joint angles and the middle of the bar"""
    zk=B['fgA'][1][2];z=zk+.022-r*.3 if z is None else z;pm=(wt['hand']>.8)&(V[:,1]>-.012);ax=np.array([0,math.cos(tilt),math.sin(tilt)])
    def dist(P,c):q=P-c;return np.linalg.norm(q-np.outer(q@ax,ax),axis=1)
    x=0.
    while dist(V[pm],np.array([x,0,z])).min()<r-min(.009,r*.35) or x<.02:x+=.001
    c=np.array([x,0,z]);ang={}
    for a_,b_ in(('ixA','ixB'),('fgA','fgB'),('thA','thB')):
        best=None;th=a_=='thA';m=(wt[b_]if th else wt[a_]+wt[b_])>.7;mb=wt[b_]>.85;ma=wt[a_]>.6
        for a in np.arange(-.3 if th else .2,1.9,.08):
            for b in np.arange(-.2 if th else .2,1.9,.08):
                P=hand_pose(V[m],B,{k:v[m]for k,v in wt.items()},{a_:a,b_:b});d=dist(P,c)
                if d[mb[m]].min()<r*(.93 if not th else .86)or d.min()<r*.55:continue
                cl=np.sort(d[mb[m]])[:mb.sum()//3].mean()+(np.sort(d[ma[m]])[:10].mean()if ma[m].any()else 0)*.6
                if th:cl+=.25*abs(P[mb[m]].mean(0)[1]-(-.05))+.6*max(0,c[0]+r*.7-P[mb[m]][:,0].mean())
                if best is None or cl<best[0]:best=(cl,a,b)
        ang[a_],ang[b_]=best[1:]if best else(.5,.5)
    return ang,c
