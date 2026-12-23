# look at the finished small model, bent by its own bones, under the lamps of the approved picture
import sys;A=sys.argv[1:]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/lib3.py').read())
def load(n):
    z=dict(np.load(OUT3+n+'.npz'));m=json.loads(str(z['meta']))
    if os.path.exists(OUT3+n.split('/')[-1]+'_moves.npz'):q=dict(np.load(OUT3+n.split('/')[-1]+'_moves.npz'));m['moves']=json.loads(str(q.pop('meta')));m['bones']=[dict(n=a,p=b,at=c)for a,b,c in json.loads(str(q.pop('bones')))]if'bones'in q else m['bones'];z.update(q)
    return z,m
def sheet(n,meta):# the baked part and the locks on one picture, as they will be in the page
    from subprocess import run as sh
    t=meta['tex'];return OUT3+n+'_t.png'
def mats(bones,q,off):
    R=[]
    for i,b in enumerate(bones):
        x,y,z,w=q[i];m=Matrix.Translation(b['at'])@Quaternion((w,x,y,z)).to_matrix().to_4x4()@Matrix.Translation(-Vector(b['at']));R.append(R[b['p']]@m if b['p']>=0 else Matrix.Translation(off)@m)
    return np.array([np.array(m)for m in R])
_IM={}
HELD=json.load(open(OUT3+'held.json'));HAND={}
def put(n,move=None,t=0.,yaw=0.,at=(0,0,0),held=False):
    z,meta=load(n)
    if not meta['lit']:VT[:]=['Standard','None']
    P,N=z['P'].astype(float),z['N'].astype(float)
    if move:
        M=meta['moves'][move];Q,Rt=z['Q_'+move],z['R_'+move];k=len(Q);f=t*k if M['loop']else t*(k-1);i=int(f)%k;j=(i+1)%k if M['loop']else min(k-1,i+1);u=f-int(f);q=Q[i]*(1-u)+Q[j]*np.sign((Q[i]*Q[j]).sum(-1,keepdims=True))*u;q/=np.linalg.norm(q,axis=1)[:,None]
        B=mats(meta['bones'],q,Rt[i]*(1-u)+Rt[j]*u);HAND[0]=(B[[b['n']for b in meta['bones']].index('handR')],[b['at']for b in meta['bones']if b['n']=='handR'][0])if n.split('/')[-1]=='player'else None;w=z['Wt'][:,None,None]/255;X=B[z['A'].astype(int)]*(1-w)+B[z['B'].astype(int)]*w;P=np.einsum('nij,nj->ni',X[:,:3,:3],P)+X[:,:3,3];N=np.einsum('nij,nj->ni',X[:,:3,:3],N)
    if held:
        h=HELD[n.split('/')[-1]];q=h['q'];r=np.array(Quaternion((q[3],q[0],q[1],q[2])).to_matrix());B0,pv=HAND[0];P=P@r.T+np.array(h['at'])+np.array(pv);N=N@r.T;P=P@B0[:3,:3].T+B0[:3,3];N=N@B0[:3,:3].T
    c,s=math.cos(yaw),math.sin(yaw);R=np.array([[c,-s,0],[s,c,0],[0,0,1]]);P=P@R.T+np.array(at);N=N@R.T;N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    T=z['T'];me=bpy.data.meshes.new(n);me.from_pydata(P.tolist(),[],T.tolist());me.update();o=bpy.data.objects.new(n,me);C.link(o);uv=me.uv_layers.new(name='u');li=np.zeros(len(me.loops),int);me.loops.foreach_get('vertex_index',li);U=z['U'].copy();U[:,1]=1-U[:,1];uv.data.foreach_set('uv',U[li].astype(np.float32).ravel());ca=me.color_attributes.new('occ','FLOAT_COLOR','POINT');X=z['X']/255.;X=X if meta['lit']else X**2.2;ca.data.foreach_set('color',np.concatenate([np.repeat(X[:,:1],3,1),X[:,1:2]],1).astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.normals_split_custom_set(N[li].tolist())
    if n not in _IM:_IM[n]=bpy.data.images.load(OUT3+n+'_t.png')
    m=bpy.data.materials.new('v');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];tx=nt.nodes.new('ShaderNodeTexImage');tx.image=_IM[n];oc=nt.nodes.new('ShaderNodeVertexColor');oc.layer_name='occ';mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;nt.links.new(tx.outputs[0],mx.inputs[6]);nt.links.new(oc.outputs[0],mx.inputs[7]);nt.links.new(tx.outputs[1],b.inputs['Alpha'])
    if meta['lit']:nt.links.new(mx.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.75;b.inputs['Specular IOR Level'].default_value=.3;b.inputs['Sheen Weight'].default_value=.0;b.inputs['Sheen Roughness'].default_value=.6;nt.links.new(oc.outputs[1],b.inputs['Coat Weight']);b.inputs['Coat Roughness'].default_value=.15
    else:
        e=nt.nodes.new('ShaderNodeEmission');tr=nt.nodes.new('ShaderNodeBsdfTransparent');ms=nt.nodes.new('ShaderNodeMixShader');nt.links.new(mx.outputs[2],e.inputs[0]);nt.links.new(tx.outputs[1],ms.inputs[0]);nt.links.new(tr.outputs[0],ms.inputs[1]);nt.links.new(e.outputs[0],ms.inputs[2]);nt.links.new(ms.outputs[0],nt.nodes['Material Output'].inputs[0])
    me.materials.append(m);return o
if __name__=='__main__':
    name=A[0];spec=[a.split(':')for a in A[1:]];run(_help);bpy.data.objects.remove(bpy.data.objects[0])if len(bpy.data.objects)else None
    n=len(spec);sx=float(os.environ.get('SX',1.7))
    for i,s in enumerate(spec):put(name,s[0]if s[0]!='-'else None,float(s[1]),math.radians(float(s[2])),((i-(n-1)/2)*sx,0,0))
    hi=float(os.environ.get('HI',2.2));shot('view_'+name,float(os.environ.get('PPU',230)),(-n*sx/2,n*sx/2,-.2,hi),1,spp=int(os.environ.get('SPP',16)),k=.86*float(os.environ.get('K',1)),el=math.radians(float(os.environ.get('EL',9))))
