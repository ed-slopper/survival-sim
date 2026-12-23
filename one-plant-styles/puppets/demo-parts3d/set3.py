# pieces of the first part of the game: clay in layers, stones, dead wood, small things. all in plain colour + closed-in shade (lit 1). set3.py NAME ...
import sys;ARG3=sys.argv[1:];sys.argv=sys.argv[:1]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/things3.py').read().split("if __name__")[0])
tau=2*math.pi
def nets(d,lo,h):# surface of a field of distances (inside < 0) as four-cornered faces
    s=d<0;nx,ny,nz=d.shape;I=np.stack(np.meshgrid(*[np.arange(n-1)for n in d.shape],indexing='ij'),-1);cn=[(a,b,c)for a in(0,1)for b in(0,1)for c in(0,1)];g=lambda a,c:a[c[0]:c[0]+nx-1,c[1]:c[1]+ny-1,c[2]:c[2]+nz-1]
    cnt=sum(g(s,c).astype(int)for c in cn);act_=(cnt>0)&(cnt<8);acc=np.zeros(act_.shape+(3,));w=np.zeros(act_.shape)
    for i,a in enumerate(cn):
        for b in cn[i+1:]:
            if sum(abs(p-q)for p,q in zip(a,b))!=1:continue
            A,B=g(d,a),g(d,b);x=(A<0)!=(B<0);t=np.where(x,A/np.where(x,A-B,1),0)
            for k in range(3):acc[...,k]+=np.where(x,a[k]+(b[k]-a[k])*t,0)
            w+=x
    ix=-np.ones(act_.shape,int);ix[act_]=np.arange(act_.sum());V=(acc[act_]/w[act_][:,None]+I[act_])*h+np.array(lo);F=[]
    for ax in range(3):
        u,v=[k for k in range(3)if k!=ax];sl=lambda o:tuple(slice(o if k==ax else 0,(None if o else -1)if k==ax else None)for k in range(3));A,B=s[sl(0)],s[sl(1)];x=A!=B;q=np.argwhere(x);q=q[(q[:,u]>0)&(q[:,v]>0)&(q[:,u]<d.shape[u]-1)&(q[:,v]<d.shape[v]-1)]
        du=np.zeros(3,int);du[u]=1;dv=np.zeros(3,int);dv[v]=1;f=np.stack([ix[tuple((q-e).T)]for e in(du+dv,dv,0*du,du)],1);fl=A[tuple(q.T)]
        if ax==1:fl=~fl
        f[~fl]=f[~fl][:,::-1];F.append(f)
    F=np.concatenate(F);F=F[(F>=0).all(1)];return V,F
def vox(name,f,lo,hi,h,m):
    ax=[np.arange(a,b+h,h)for a,b in zip(lo,hi)];d=f(*np.meshgrid(*ax,indexing='ij'));V,F=nets(d,lo,h);return mesh(name,V.tolist(),[tuple(int(i)for i in q)for q in F],m)
smin=lambda a,b,k:np.minimum(a,b)-np.maximum(k-abs(a-b),0)**2/(4*k);smax=lambda a,b,k:-smin(-a,-b,k)
def wob(q,n=5,f=1.):# soft uneven field
    K=q.normal(0,f,(n,3));p=q.uniform(0,tau,n);a=q.uniform(.5,1,n)/n**.5
    return lambda x,y,z:sum(A*np.sin(k[0]*x+k[1]*y+k[2]*z+o)for A,k,o in zip(a,K,p))
CLAY=[('#8f8a80','#78746d'),('#c19a5b','#a9844b'),('#96634a','#7c4d38'),('#746b73','#5f5761'),('#b9b1a2','#a29a8c'),('#cbb083','#b49a70'),('#8b6248','#76533e'),('#99918a','#837c77')]
def cuts(q,z0,z1,a,b):# heights where the layers meet
    Z=[z0-.3]
    while Z[-1]<z1+.2:Z.append(Z[-1]+q.uniform(a,b)*q.choice([.55,1,1,1.5]))
    return Z
def strata(name,q,Z,first=0,wv=(.05,1.3),crack=1.3,dark=None):
    """clay in layers of different colour, a thin dark line where they meet. dark=(y0,y1): fades to black further in"""
    m=mat(name,'#888888',.95,None,5,0,60,0);nt=m.node_tree;n=nt.nodes;l=nt.links;b=n['Principled BSDF'];tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Object'],sp.inputs[0])
    def M(op,*a):
        o=n.new('ShaderNodeMath');o.operation=op
        for i,v in enumerate(a):
            if hasattr(v,'node'):l.new(v,o.inputs[i])
            else:o.inputs[i].default_value=v
        return o.outputs[0]
    def N(s,d=3):o=n.new('ShaderNodeTexNoise');o.inputs['Scale'].default_value=s;o.inputs['Detail'].default_value=d;l.new(tc.outputs['Object'],o.inputs['Vector']);return o.outputs[0]
    z=M('ADD',sp.outputs[2],M('MULTIPLY',M('SUBTRACT',N(wv[1]),.5),wv[0]*2));T=Z[-1]-Z[0];t=M('DIVIDE',M('SUBTRACT',z,Z[0]),T)
    def ramp(cols,mode,src):
        r=n.new('ShaderNodeValToRGB');r.color_ramp.interpolation=mode;e=r.color_ramp.elements
        while len(e)>1:e.remove(e[0])
        for i,(p,c)in enumerate(cols):
            k=e[0]if i==0 else e.new(p);k.position=p;k.color=c
        l.new(src,r.inputs[0]);return r.outputs[0]
    order=[];i=first
    for k in range(len(Z)-1):order.append(i%8);i+=int(q.choice([1,3,5,2]))
    A=ramp([(max(0,(a-Z[0])/T),lin(CLAY[o][0]))for a,o in zip(Z,order)],'CONSTANT',t);B=ramp([(max(0,(a-Z[0])/T),lin(CLAY[o][1]))for a,o in zip(Z,order)],'CONSTANT',t)
    ln=[];w=.012/T*max(.8,T**.5)
    for a in Z[1:-1]:p=(a-Z[0])/T;ln+=[(p-w,(1,1,1,1)),(p,(.42,.38,.36,1)),(p+w,(1,1,1,1))]
    L=ramp([(0,(1,1,1,1))]+ln[:28],'LINEAR',t)
    def mix(f,a,b_,bl='MIX'):
        o=n.new('ShaderNodeMix');o.data_type='RGBA';o.blend_type=bl
        for i,v in((0,f),(6,a),(7,b_)):
            if hasattr(v,'node'):l.new(v,o.inputs[i])
            else:o.inputs[i].default_value=v
        return o.outputs[2]
    r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.38;r.inputs[2].default_value=.62;l.new(N(3.2,5),r.inputs[0]);c=mix(r.outputs[0],A,B);c=mix(1.,c,L,'MULTIPLY')
    g=n.new('ShaderNodeMapRange');g.inputs[1].default_value=.3;g.inputs[2].default_value=.7;g.inputs[3].default_value=.86;g.inputs[4].default_value=1.12;l.new(N(26,2),g.inputs[0]);cc=n.new('ShaderNodeCombineXYZ');[l.new(g.outputs[0],cc.inputs[i])for i in range(3)];c=mix(1.,c,cc.outputs[0],'MULTIPLY')
    mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.,1.,.42);wv_=n.new('ShaderNodeVectorMath');wv_.operation='ADD';l.new(tc.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],wv_.inputs[0]);nz_=n.new('ShaderNodeTexNoise');nz_.inputs['Scale'].default_value=4.;l.new(tc.outputs['Object'],nz_.inputs['Vector']);sc_=n.new('ShaderNodeVectorMath');sc_.operation='SCALE';sc_.inputs[3].default_value=.35;l.new(nz_.outputs[1],sc_.inputs[0]);l.new(sc_.outputs[0],wv_.inputs[1]);vo=n.new('ShaderNodeTexVoronoi');vo.feature='DISTANCE_TO_EDGE';vo.inputs['Scale'].default_value=crack;l.new(wv_.outputs[0],vo.inputs['Vector']);k_=n.new('ShaderNodeMapRange');k_.inputs[1].default_value=.006;k_.inputs[2].default_value=.045;k_.inputs[3].default_value=.68;l.new(vo.outputs[0],k_.inputs[0]);cc=n.new('ShaderNodeCombineXYZ');[l.new(k_.outputs[0],cc.inputs[i])for i in range(3)];c=mix(1.,c,cc.outputs[0],'MULTIPLY')
    s2=M('SINE',M('MULTIPLY',z,38/max(1,T**.55)));k2=n.new('ShaderNodeMapRange');k2.inputs[1].default_value=.55;k2.inputs[2].default_value=1.;k2.inputs[4].default_value=.80;k2.inputs[3].default_value=1.;l.new(s2,k2.inputs[0]);cc=n.new('ShaderNodeCombineXYZ');[l.new(k2.outputs[0],cc.inputs[i])for i in range(3)];c=mix(.8,c,cc.outputs[0],'MULTIPLY')
    if dark:d=n.new('ShaderNodeMapRange');d.interpolation_type='SMOOTHSTEP';d.inputs[1].default_value,d.inputs[2].default_value=dark;l.new(sp.outputs[1],d.inputs[0]);c=mix(d.outputs[0],c,(.004,.003,.004,1))
    l.new(c,b.inputs['Base Color']);return m
def layered(q,Z,amp):# each layer stands out a little more or less than its neighbours, rounded at the joints
    O=q.uniform(-1,1,len(Z));O[::2]=abs(O[::2]);O[1::2]=-abs(O[1::2])
    A1,A2,A3=q.uniform(0,6,len(Z)),q.uniform(.9,1.5,len(Z)),q.uniform(1.1,2.3,len(Z));L0=np.diff(Z).mean()
    def f(z,x=0.):
        k=np.clip(np.searchsorted(Z,z)-1,0,len(Z)-2);Za=np.array(Z);a,b=Za[k],Za[k+1];t=(z-a)/(b-a);e=np.minimum(t,1-t)*(b-a);u=x/(L0*A3[k])+A1[k]+.10*np.sin(z*5/L0*.4+k);c=np.floor(u);r=np.modf(abs(np.sin(c*12.9+k*78.2)*437.58))[0]-.5;g=np.minimum(u-c,1-u+c)*L0*A3[k];return amp*(O[k]-1.3*np.exp(-e/(amp*.8))+1.3*r-.8*np.exp(-g/(amp*.7)))
    return f
def rock_(q,w,d,h,Z=None,amp=.05,planes=9,top=None,sink=.25,rnd=.10):
    """a lump of clay cut by planes. distances for vox"""
    P=[]
    for i in range(planes):a=i/planes*tau+q.uniform(-.25,.25);n=np.array([math.cos(a),math.sin(a),q.uniform(-.12,.45)]);n/=np.linalg.norm(n);r=math.hypot(w/2*math.cos(a),d/2*math.sin(a))*q.uniform(.82,1.02);P.append((n,r))
    n=np.array([q.normal(0,.10),q.normal(-.05,.08),1])if top is None else np.array(top,float);n/=np.linalg.norm(n);P.append((n,None))
    for s in range(2):a=q.uniform(0,tau);m_=np.array([math.cos(a)*.8,math.sin(a)*.8,.8]);m_/=np.linalg.norm(m_);P.append((m_,(w/2*abs(math.cos(a))*.8+h*.8)*q.uniform(.68,.80)))
    W=wob(q,6,2.2/max(w,1)*2);lay=layered(q,Z,amp)if Z is not None else(lambda z,x:0)
    def f(x,y,z):
        D=None
        for n,r in P:e=n[0]*x+n[1]*y+n[2]*z-(r if r is not None else h*n[2]);D=e if D is None else smax(D,e,rnd*h)
        return np.maximum(D-lay(z+.03*W(x,y,z),x+.6*y)+.05*h*W(x*1.3,y*1.3,z),-sink-z)
    return f
def tilt(o,rx,ry,rz=0,p=(0,0,0)):o.matrix_world=Matrix.Translation(p)@Euler((rx,ry,rz)).to_matrix().to_4x4();return o
def block(i):
    w=(2,3,4,5)[i];q=np.random.default_rng(60+i);h=w*.72;Z=cuts(q,-h,h*1.2,.16*w,.30*w);m=strata('st',q,Z,i*3+1,(.03*w,1.4/w**.5));s=1.28;f=rock_(q,w*.98,w*.72,h*.98,Z,.022*w,7,(.16*(-1)**i,-.10,1),h*.6,.05)
    o=vox('b',f,(-w*.62,-w*.5,-h*.65),(w*.62,w*.5,h*1.25),w/62,m);tilt(o,(.16,-.12,.2,-.14)[i],(.34,-.30,.24,-.36)[i],(.2,-.3,.15,.35)[i],(0,0,-.03*w))
    for k in range(4):# crumbs at the foot
        a=(3.5,4.3,5.9,.4)[k]+q.uniform(-.2,.2);r=(.10,.045,.075,.06)[k]*w;c=vox('c',rock_(q,r*2,r*1.7,r*1.1,None,0,6,None,.1,.1),(-r*1.4,-r*1.4,-.12),(r*1.4,r*1.4,r*1.6),r/6,m);c['t']=44;tilt(c,0,0,q.uniform(0,6),(math.cos(a)*w*.55,math.sin(a)*w*.42,0))
def boulder(i):# worn smooth, flat on top
    q=np.random.default_rng(80+i);w,h=((1.45,.62),(1.15,.50))[i];Z=cuts(q,-.4,1.2,.12,.26);m=strata('st',q,Z,(0,4)[i],(.05,1.2));vox('b',rock_(q,w,w*.78,h,Z,.020,8,(.06,-.05,1),.2,.30),(-w*.62,-w*.5,-.2),(w*.62,w*.5,h*1.3),w/50,m)
def small_(i=0):q=np.random.default_rng(90+i);m=strata('st',q,cuts(q,-.2,.6,.2,.5),7,(.08,2));vox('b',rock_(q,.46,.36,.20,None,0,7,None,.06,.3),(-.3,-.25,-.06),(.3,.25,.32),.018,m)
def box_(x,y,z,c,r):a=[abs(v-p)-s for v,p,s in zip((x,y,z),c,r)];o=np.sqrt(sum(np.maximum(v,0)**2 for v in a));return o+np.minimum(np.maximum(np.maximum(a[0],a[1]),a[2]),0)
def hole(q,cx,w,h,lop,flr=0.):# low, wide, lopsided: a floor, uneven roof cut by three planes. distances across the front
    def f(x,z):
        u=(x-cx)/w;R=h*np.interp(u,[-.52,-.47,-.40,-.30,-.05,.02,.24,.30,.40,.52],[-.1,.50,.86,1.,.95,.88,.88-lop*.35,.80-lop*.8,.62-lop*.8,-.1]);return np.maximum(z-R,flr-z)*.8
    return f
def ledge_():
    q=np.random.default_rng(5);Z=[-.6,.30,1.15,2.55,3.5,3.95,5.05,5.6,6.6];m=strata('st',q,Z,2,(.16,.42),dark=None);lay=layered(q,Z,.13);W=wob(q,7,.75);W2=wob(q,6,2.6);H=hole(q,-3.4,5.4,2.45,.34,.10)
    def f(x,y,z):
        zz=z+.12*W(x,y*.3,z)+.018*x;over=np.interp(zz,[-.5,0,2.3,2.7,3.5,4.0,5.2,6.2],[-.85,-.62,-.48,-1.30,-1.42,-1.15,-.90,-.45]);fr=over+.40*np.sin(x*.42+.6)*np.sin(x*.21+2)-.20*W(x,0*y,z*.4)-lay(zz,x)
        fr=np.maximum(fr,-1.50);bay=.42*np.clip(1-abs(x+3.4)/4.6,0,1)*(z<2.7);d=fr+bay-y;d=np.maximum(d,-.8-.0*x+y-.7);top=6.0+.18*np.sin(x*.5+1)+.12*W(x,y,0*z)-.55*np.maximum(0,abs(x-.4)-5.2)**1.25*.5;d=smax(d,z-top,.22);ends=abs(x-.05+.10*W(0*x,y,z*2.1))-(7.72-.30*np.clip(z,0,6)**.8*.55);d=smax(d,ends*.9,.35)
        cave=np.maximum(H(x+.10*W2(x*0,y,z),z+.05*W2(x,y,z*0)-np.clip(y-.2,0,2)*.35),y-(.92-.35*np.clip(abs(x+3.2)-1.2,0,9)));return smax(d+.045*W2(x,y,z),-cave,.10)
    vox('l',f,(-8.1,-1.75,-.35),(8.1,1.62,6.7),.10,m);s=mat('sand','#c9b083',.95,'#b2986d',3,0,60,0);n=22;mesh('sd',[(-6.15+5.5*i/n,y+.0,(-.10 if j==0 else .06)+.13*math.exp(-((i/n-.45)/.28)**2)*(1-abs(j-1.5)/3)+.03*math.sin(i*1.7+j*2))for j,y in enumerate((-.30,-.1,.2,.6,1.0))for i in range(n+1)],[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i)for j in range(4)for i in range(n)],s)
def mouth_():
    q=np.random.default_rng(12);Z=[-.6,.42,1.05,1.55,2.45,2.75,3.4,4.];m=strata('st',q,Z,6,(.10,.6),dark=(-.55,.55));lay=layered(q,Z,.13);W=wob(q,7,1.1);W2=wob(q,6,3.2);H=hole(q,0,5.9,1.70,.62,-.05)
    def f(x,y,z):
        fr=np.interp(z+.08*W(x,y*0,z),[-.4,0,1.5,1.7,2.4,2.8,3.4],[-.75,-.62,-.50,-1.0,-1.08,-.62,-.35])-.22*W(x,0*y,z*.3)-lay(z+.06*W(x,y*0,z),x);d=np.maximum(np.maximum(fr,-1.35)-y,y-1.25);top=3.0+.16*W(x,0*y,0*z)-.55*np.maximum(0,abs(x+.3)-2.9)**1.2;d=smax(d,(z-top)*.8,.16);d=smax(d,abs(x+.08*W(0*x,y,z*2))-4.35+.12*z,.25);c=np.maximum(H(x+.09*W2(0*x,y,z),z+.05*W2(x,y,0*z)),y-1.05);return smax(d+.035*W2(x,y,z),-c,.05)
    vox('m',f,(-4.8,-1.6,-.35),(4.8,1.4,3.7),.075,m);bl=mat('blk','#030203',1,None,5,0,60,0);mesh('bk',[(-3.3,1.0,-.2),(3.3,1.0,-.2),(3.3,1.0,1.9),(-3.3,1.0,1.9)],[(0,1,2,3)],bl);mesh('bf',[(-3.2,-.3,.02),(3.2,-.3,.02),(3.2,1.1,.02),(-3.2,1.1,.02)],[(0,1,2,3)],bl)
    m2=strata('st2',q,cuts(q,-.4,.8,.12,.2),6,(.03,1.5))
    for k,(x,y,w,rx,ry,rz)in enumerate(((2.7,-1.50,1.7,.42,-.20,.3),(4.05,-1.35,1.15,.10,.62,-.5),(1.55,-1.85,.8,-.12,.22,1.0),(3.3,-2.25,.62,.10,-.30,.2))):o=vox('p',rock_(q,w,w*.72,.26,None,0,6,(0,0,1),.10,.12),(-w*.6,-w*.5,-.14),(w*.6,w*.5,.42),w/26,m2);tilt(o,rx,ry,rz,(x,y,.16))
def trunk_():
    b=mat('bark','#8d8780',.95,'#6a645f',5,.6,30,.05,wave=('X',2.2,6,1.4));c=mat('cut_','#b3a58f',.9,'#91836e',9,.3,40,0);q=np.random.default_rng(3);n=16;K=11;A=[]
    for i in range(n):
        t=i/(n-1);x=-2.2+4.4*t;r=.44-.17*t+.10*math.exp(-t*9);cz=r*.86+.10*math.sin(t*3)+.02;cy=.16*math.sin(t*4+.5)
        for k in range(K):a=k/K*tau;rr=r*(1+.13*math.sin(a*3+t*5)+.07*math.sin(a*5-t*9));A.append((x+.05*math.sin(a*2+1)*(i in(0,n-1)),cy+rr*math.cos(a),cz+rr*math.sin(a)))
    mesh('tk',A,[(i*K+(k+1)%K,(i+1)*K+(k+1)%K,(i+1)*K+k,i*K+k)for i in range(n-1)for k in range(K)],b);k0=len(A)
    for e in(0,n-1):
        R=[Vector(A[e*K+k])for k in range(K)];o=sum(R,Vector())/K;s=1 if e else -1;R2=[o+(p-o)*.55+Vector((-s*.12,0,0))for p in R];mesh('ce',[tuple(p)for p in R]+[tuple(p)for p in R2],[((k,(k+1)%K,K+(k+1)%K,K+k)if e else(k,K+k,K+(k+1)%K,(k+1)%K))for k in range(K)]+[tuple(range(K,2*K))if e else tuple(range(K,2*K))[::-1]],c)
    def limb(P,R,forks=()):# angular, knotted, the end torn open in splinters
        K=6;v=[];P=[Vector(p)for p in P]
        for i,p in enumerate(P):
            d=(P[min(i+1,len(P)-1)]-P[max(0,i-1)]).normalized();a=d.cross(Vector((.3,.2,1))).normalized();c_=d.cross(a);last=i==len(P)-1
            for k in range(K):u=k/K*tau+i*.35;r=R[i]*(1+q.uniform(-.22,.22));v.append(p+a*r*math.cos(u)+c_*r*math.sin(u)+d*(R[i]*(2.2 if k%2 else -.2)*q.uniform(.6,1.1)if last else 0))
        mesh('lb',v,[(i*K+k,i*K+(k+1)%K,(i+1)*K+(k+1)%K,(i+1)*K+k)for i in range(len(P)-1)for k in range(K)],b,False);o=mesh('le',[P[-1]-(P[-1]-P[-2]).normalized()*R[-1]*.3]+v[-K:],[(0,1+(k+1)%K,1+k)[::-1]for k in range(K)],c,False)
        for a in forks:limb(*a)
    limb([(-.7,.05,.72),(-.45,-.02,1.02),(-.62,-.10,1.22),(-.40,-.16,1.40)],[.15,.10,.085,.05],[([(-.5,-.02,1.0),(-.22,.03,1.14),(-.16,0,1.34)],[.08,.05,.03])])
    limb([(.8,-.2,.5),(1.05,-.50,.62),(1.02,-.72,.50),(1.32,-.92,.52)],[.13,.09,.07,.035],[([(1.04,-.6,.58),(1.36,-.62,.78),(1.58,-.72,.74)],[.06,.04,.02])])
    limb([(1.55,.08,.45),(1.85,.12,.78),(1.72,.18,.98)],[.10,.06,.03],[([(1.8,.12,.72),(2.05,.06,.86),(2.10,.1,1.05)],[.05,.03,.015])])
    for a,l in((-2.7,.50),(-1.9,.62),(-1.0,.52),(-.1,.66),(.7,.48),(1.5,.60),(2.4,.55)):y0,z0=.30*math.cos(a),.46+.30*math.sin(a);y1,z1=math.cos(a),math.sin(a);limb([(-2.05,y0,z0),(-2.28,y0+y1*l*.45,max(.06,z0+z1*l*.4)),(-2.30-.2*l,y0+y1*l*.95,max(.03,z0+z1*l*.75-.05))],[.12,.065,.022])
def ringstones(n,r,q,m,s=(.26,.36)):
    for k in range(n):a=k/n*tau+q.uniform(-.08,.08);w=q.uniform(*s);tilt(vox('s',rock_(q,w*1.25,w,w*.78,None,0,7,None,.05,.22),(-w*.8,-w*.7,-.06),(w*.8,w*.7,w*1.1),w/11,m),q.uniform(-.1,.1),q.uniform(-.1,.1),a+1.57,(r*math.cos(a),r*.92*math.sin(a),-.01))
def hearth_():
    q=np.random.default_rng(8);m=strata('st',q,[-.3,.1,.22,.5],0,(.12,2.2));ringstones(9,.64,q,m);a=mat('ash','#a7a29c',1,'#77726e',6,0,60,0);c=mat('coal','#2a2524',.9,'#3a3230',8,0,60,0);n=16;v=[(0,0,.10)]+[(r*math.cos(k/n*tau),r*.92*math.sin(k/n*tau),z+.015*math.sin(k*2.7))for r,z in((.3,.085),(.62,.02))for k in range(n)];mesh('as',v,[(0,1+k,1+(k+1)%n)for k in range(n)]+[(1+k,1+n+k,1+n+(k+1)%n,1+(k+1)%n)for k in range(n)],a)
    for P,r in(([(-.34,-.10,.10),(.02,.02,.14),(.26,.10,.12)],(.05,.055,.035)),([(-.05,-.30,.09),(.08,-.05,.18),(.06,.2,.12)],(.04,.045,.03))):tube(P,r,c,2)
def gourd_(i):# squat and ribbed like a pumpkin-squash, never bottle-shaped
    a,b,s,wr=(('#6f8f3e','#54702f',1.,.0),('#b59a4d','#8d7a3c',.92,.05),('#a5743f','#855a30',.86,.10))[i];q=np.random.default_rng(i+30);m=mat('gd',a,.6,b,5,0,60,0);st=mat('stem','#6d5a36',.9,'#54452a',9,0,60,0);R,H=.21*s,.15*s;K=24;L=11;v=[]
    for j in range(L):
        t=math.pi*j/(L-1)
        for k in range(K):u=k/K*tau;c=1-.10*abs(math.cos(u*3.5))**.6*math.sin(t)+wr*.6*math.sin(u*5+j)*math.sin(t);dip=.35*math.exp(-(t/.34)**2);v.append((R*math.sin(t)*math.cos(u)*c*1.06,R*math.sin(t)*math.sin(u)*c,H+H*(math.cos(t)-dip)*(1-.03*i*math.sin(u*2))))
    mesh('gd',v,[(j*K+k,(j+1)*K+k,(j+1)*K+(k+1)%K,j*K+(k+1)%K)for j in range(L-1)for k in range(K)],m);tube([(0,0,H*1.55),(.015,-.01,H*2.05),(.06,-.03,H*2.25)],[.026,.018,.022],st,2)
def scrap_():# a bent piece of sheet metal: the grip is rolled up, the end is worn flat. lies in the fist like the spade, tip down
    m=mat('blade','#7d7469',.5,'#9a5a3a',5,0,60,0);n=10;K=6;v=[]
    for i in range(n):
        t=i/(n-1);z=.12-.60*t;w=.030+.085*max(0,(t-.35)/.65)**.8+(.012*math.sin(t*9));b=.024*(1-min(1,max(0,(t-.25)/.35)))+.012;y=-.05*math.sin(max(0,t-.3)*2.6)
        for k in range(K):u=k/(K-1)*2-1;v.append((w*u,y+b*(1-u*u)*1.6-.010+.01*math.sin(i*2+k),z-.03*(1-u*u)*(i==n-1)+.02*(k%2)*(i==n-1)))
    o=mesh('sm',v,[(i*K+k,(i+1)*K+k,(i+1)*K+k+1,i*K+k+1)for i in range(n-1)for k in range(K-1)],m);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.014;s.offset=0
def clod_(s=1,p=(0,0,0),seed=1,mt=None):q=np.random.default_rng(seed);m=mt or mat('soil','#7a5a41',.95,'#5b4331',9,0,60,0);w=.26*s;tilt(vox('cl',rock_(q,w,w*.9,.19*s,None,0,7,None,.06*s,.35),(-w*.7,-w*.7,-.08*s),(w*.7,w*.7,.27*s),w/13,m),0,0,q.uniform(0,6),p)
def dung_():
    m=mat('soil','#4d3a2a',.95,'#6a5238',6,0,60,0);q=np.random.default_rng(4)
    for k,(x,y,z,r)in enumerate(((0,0,.05,.17),(.16,.04,.04,.12),(-.15,.05,.04,.13),(.05,-.12,.03,.11),(-.08,-.08,.10,.10),(.03,.06,.15,.10))):tilt(vox('d',rock_(q,r*2,r*1.8,r*.95,None,0,7,None,.05,.4),(-r*1.4,-r*1.4,-.07),(r*1.4,r*1.4,r*1.5),r/6.5,m),0,0,k,(x,y,z-.04))
    st=mat('straw','#c2a35c',.9,'#a3864a',5,0,60,0)
    for k in range(7):a=q.uniform(0,6);r=q.uniform(.02,.2);p=Vector((r*math.cos(a),r*math.sin(a),.19-.45*r));tube([p,p+Vector((q.normal(0,.05),q.normal(0,.05),.05))],[.006,.005],st,1)
def sprig_():
    clod_(1.15,(0,0,.02),3);run(_leaf);run(_pm);tube([(0,0,.16),(.012,-.004,.27),(-.006,0,.38),(.02,-.01,.46)],[.016,.014,.012,.008],stem,3);fleaf((.015,-.01,.44),(.80,-.50,.35),.27,.085,.5);fleaf((.0,0,.30),(-.85,-.3,.55),.10,.034,.4);q=mat('root_','#c8b490',.9,None,5,0,60,0)
    for a,r in((.6,.15),(2.4,.14),(4.4,.15)):tube([(r*.8*math.cos(a),r*.8*math.sin(a),.10),(r*1.15*math.cos(a),r*1.15*math.sin(a),.05),(r*1.2*math.cos(a+.3),r*1.2*math.sin(a+.3),-.0)],[.009,.007,.004],q,1)
def torch_():# held in the fist: grip at 0, head up
    w=mat('wood2','#80604a',.9,'#5f4636',8,0,60,0,wave=('Z',9,3,1));c=mat('rag','#5a4a3c',.95,'#3a2f28',7,0,60,0);g_=mat('glow','#ff9a2e',.6,'#ffd66a',7,0,60,0);tube([(0,0,-.32),(.008,.004,0),(0,-.004,.34)],[.024,.028,.027],w,3)
    for k in range(4):z=.32+.05*k;r=.058+.012*math.sin(k*1.3+1);tube([(r*math.cos(t),r*math.sin(t),z+.012*math.sin(t*2+k))for t in np.linspace(0,tau,9)],.030,c,2)
    clay([((0,0,.55),(.062,.060,.055)),((.018,-.01,.62),(.044,.042,.065)),((-.016,.01,.69),(.026,.026,.065)),((.012,0,.755),(.014,.014,.05))],g_,.012,3)
def lantern_():# hangs from the fist: handle at 0
    i=mat('iron','#4c4540',.6,'#6d4b38',7,0,60,0);g_=mat('glow','#ffb347',.6,'#ffe08a',6,0,60,0);tube([(-.10,0,-.16),(-.085,0,-.05),(0,0,0),(.085,0,-.05),(.10,0,-.16)],[.010,.010,.013,.010,.010],i,2)
    def ring(R,z,K=10):return[(r*math.cos(k/K*tau),r*math.sin(k/K*tau),y)for r,y in zip(R,z)for k in range(K)],[(j*K+k,j*K+(k+1)%K,(j+1)*K+(k+1)%K,(j+1)*K+k)for j in range(len(R)-1)for k in range(K)]
    for R,z,m in(((.0,.105,.125,.12,.0),(-.43,-.43,-.415,-.39,-.385),i),((.0,.122,.125,.075,.045,.0),(-.175,-.175,-.16,-.11,-.085,-.08),i),((.0,.060,.082,.080,.050,.0),(-.385,-.38,-.32,-.25,-.185,-.18),g_)):mesh('rg',*ring(R,z),m)
    for k in range(5):a=(k+.5)/5*tau;tube([(.108*math.cos(a),.108*math.sin(a),-.40),(.114*math.cos(a+.1),.114*math.sin(a+.1),-.28),(.108*math.cos(a),.108*math.sin(a),-.165)],.009,i,1)
# name: build, scale, dots, triangles by cloth, own density, only seen from the front?
SET={'ledge':(ledge_,1.,(512,320),{'st':3300,'sand':170},{},1),'mouth':(mouth_,1.,(448,256),{'st':2700,'st2':150},{'blk':.05},1),
 **{'block%d'%i:(lambda i=i:block(i),1.,((192,160),(256,192),(256,224),(320,224))[i],{'st':(700,950,1200,1400)[i]},{},0)for i in range(4)},
 'rock0':(lambda:boulder(0),1.,(160,128),{'st':420},{},0),'rock1':(lambda:boulder(1),1.,(160,128),{'st':360},{},0),'stone0':(small_,1.,(64,64),{'st':120},{},0),'trunk':(trunk_,1.,(256,192),{'bark':230,'cut_':60},{},0),'hearth':(hearth_,1.,(192,160),{'st':80,'coal':50},{},0),
 **{'gourd%d'%i:(lambda i=i:gourd_(i),1.,(96,64),{'gd':260,'stem':30},{},0)for i in range(3)},'scrap':(scrap_,U,(64,64),{'blade':150},{},0),'clod':(clod_,1.,(48,48),{'soil':90},{},0),'dung':(dung_,1.,(96,64),{'soil':52,'straw':6},{},0),'sprig':(sprig_,1.,(96,64),{'soil':90,'stem':50,'leaf':40,'root_':12},{'leaf':1.6,'stem':1.4},0),
 'torch':(torch_,U,(96,80),{'wood2':70,'rag':56,'glow':130},{},0),'lantern':(lantern_,U,(128,96),{'iron':56,'glow':80},{},0)}
def make(n,job,view=None):
    global S_
    t0=time.time();CARDS.clear();fresh(4);f,u,(w,h),bud,den,fr=job;f();_m=lambda o:o.data.materials[0].name.split('.')[0];ob=[]
    for o in list(meshes()):ob.append(freeze(o,tris=o.get('t')or bud.get(_m(o))))
    ob=[o for o in ob if len(o.data.polygons)];ob=front(ob,.55,.7)if fr==1 else ob;import bmesh
    for o in ob:# nobody looks from below
        if n in('torch','lantern','scrap'):break
        b=bmesh.new();b.from_mesh(o.data);M=o.matrix_world;R=M.inverted().transposed().to_3x3();bmesh.ops.delete(b,geom=[f for f in b.faces if max((M@v.co).z for v in f.verts)<-.02 or(R@f.normal).normalized().z<-.93 and(M@f.calc_center_median()).z<.06],context='FACES');b.to_mesh(o.data);b.free()
    ob=[o for o in ob if len(o.data.polygons)]
    if not fr and n not in('deadtree','trunk','seats0','seats1','ladder','hut','room'):cull([ob],160);ob=[o for o in ob if len(o.data.polygons)]
    ob.sort(key=lambda o:_m(o)=='glow');tot={}
    for o in ob:tot[_m(o)]=tot.get(_m(o),0)+sum(len(p.vertices)-2 for p in o.data.polygons)
    unwrap(ob,lambda o:den.get(_m(o),1.),margin=.006 if w>=200 else .015);plain();cycles(16);live(ob,n,w,h,int(os.environ.get('SPP',48)),.30);z=lambda o,P:(0,0,0);sol=[rows(o,z)for o in ob];pack(n,sol,[],[('all',-1,(0,0,0))],{},1,u,dict(w=w,h=h,solid=n+'_b.png',locks={}))
    k=sum(len(s['T'])for s,o in zip(sol,ob)if _m(o)!='glow');K_=sum(len(s['T'])for s in sol)
    if k<K_:d=dict(np.load(OUT3+n+'.npz'));m=json.loads(str(d['meta']));m['glow']=[k*3,(K_-k)*3];d['meta']=json.dumps(m);np.savez_compressed(OUT3+n+'.npz',**d)
    print(n,tot,round(time.time()-t0,1),flush=True)
if __name__=='__main__':
    OUT3=HERE+'out/game/';os.makedirs(OUT3,exist_ok=True)
    for n in ARG3 or SET:make(n,SET[n])
