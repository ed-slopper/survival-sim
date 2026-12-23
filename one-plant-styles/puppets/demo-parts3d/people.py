# people with the craft of the player: heads, wool hair, felt and knitted clothes, all as pieces of one kit on the player's bones. children are the same pieces in other proportions (see KINDS)
import sys,re
_s=open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/player.py').read()
_t=_s[:_s.index("Z=0.;k0=names();run(_body")]+_s[_s.index("def drop("):_s.index("k0=names();run(_scarf)")]
_t=_t.replace("k0=names();tube([sh-Vector((s*.06,0,-.02)),sh.lerp(el,.5),el,el.lerp(wr,.5),wr+d*.01],[.11,.098,.09,.084,.078],jack);tag(k0,chain(['up'+sd,'lo'+sd],[(el,(wr-sh))],.07))","ARM_[sd]=(sh,el,wr,d)").replace("k0=names();ruffle(wr-d*.012,d,.066,.125,lace);ruffle(wr-d*.05,d,.068,.118,lace,9);tag(k0,one('lo'+sd))","").replace("# ---- arms","ARM_={}")
_t=re.sub(r"spot\(hskin,.*?\)(?=\n)","pass",_t);exec(_t);assert len(ARM_)==2
exec(open(HERE+'set3.py').read().split("CLAY=[")[0].split("tau=2*math.pi")[1]);exec(open(HERE+'paint3.py').read())
exec(open(HERE+'beasts4.py').read().split("def ell(")[1].join(["def ell(",""]).split("def bez(")[0]);exec(open(HERE+'coat.py').read())
q0=np.random.default_rng(12);M0=mat('m0','#cccccc',.9,None,5,0,60,0);H1=one('head');HT=one('hat');A_=lambda x,y:np.arctan2(x,y)
CL=(0,0,45);SK=(50,0,205);WX=(110,0,190)
EN=os.environ.get('ONLY','')# only heads, only clothes: for quick looks
# ---- cloth colours are shares of the colour the page gives
def pfelt(a=1.,s=0.,base=.90,hem=None,lines=(),shade=None):
    def f(P,N):
        c=one3(len(P),base)*felt(P,a,s)[:,None]
        if hem:c*=(1-.25*np.exp(-((P[:,2]-hem)/.012)**2))[:,None]
        for L in lines:d,t=L(P,N);c=thread(c,d,t)
        if shade:c=shade(P,N,c)
        return c
    return f
def zline(z,amp=0,n=6):return lambda P,N:(abs(P[:,2]-z-amp*np.sin(np.arctan2(P[:,1],P[:,0])*n)),np.arctan2(P[:,1],P[:,0])*np.hypot(P[:,0],P[:,1]))
def fline(Q,front=1):# a seam drawn from the front (x,z)
    def f(P,N):d,s=way(P[:,[0,2]],Q);d=np.where((N[:,1]<.15)if front>0 else(N[:,1]>-.15),d,9.);return d,s
    return f
def ang(P):return np.arctan2(P[:,0],-P[:,1])/tau# 0 in front
# ---- boots and trousers (on the legs)
LEG=[]
for o in list(C):
    n=o.data.materials[0].name.split('.')[0];r=RULE[o.name];sd=0 if o.matrix_world@Vector(o.bound_box[0])and(sum((o.matrix_world@Vector(b)).x for b in o.bound_box)<0)else 1
    if n=='boot':
        def pboot(P,N):
            c=one3(len(P),.86)*(1+.5*(vn(P,14,3)-.5)+.25*(vn(P,45,4)-.5))[:,None];c=mixc(c,.75*ss(.040,.030,P[:,2]),[.30,.26,.24]);x=abs(P[:,0])-.17
            for k in range(3):d=abs(P[:,1]+.155+.032*k-.0*x);c=mixc(c,(d<.008)*(abs(x)<.055)*(N[:,2]>.35)*1.,[1.,.93,.75])
            c=thread(c,abs(P[:,1]+.215+.9*x*x*0+x*x*4),x,.9);return mixc(c,.35*ss(.55,.8,vn(P,9,8))*ss(.14,.05,P[:,2]),[.62,.55,.48])
        part(o,'boots',r,150,30,pboot,1.0,(120,0,0),grp='L')
    elif n=='denim':
        def ppant(P,N):
            s=np.sign(P[:,0]);c=one3(len(P),.90)*felt(P,1.1,5)[:,None];xx=P[:,0]*s-.165;d=np.where(P[:,0]*s>.17,abs(P[:,1]-.0),9.);c=thread(c,d,P[:,2])
            if 1:c=mixc(c,.0+.30*np.exp(-(((xx)/.075)**2+((P[:,2]-.30)/.07)**2))*(N[:,1]<0),[1.,.98,.94]);m=(abs(P[:,0]-.175)<.062)&(abs(P[:,2]-.305)<.060)&(N[:,1]<-.1);e=np.maximum(abs(P[:,0]-.175)/.062,abs(P[:,2]-.305)/.060);c[m]*=np.array([.80,.74,.66])*1.0;b=m&(e>.80)&(np.modf((P[:,0]+P[:,2]*1.0)*22+50)[0]<.5);c[b]=[1.,.95,.85]
            return c
        part(o,'pants',r,170,44,ppant,.9,CL,grp='L')
    elif n=='denim2':part(o,'pants',r,84,0,pfelt(1.,6,.98),.7,CL,grp='L')
    elif n=='hskin':
        kn=[tuple(p)for p in np.concatenate([np.array(HANDC[k_]['M'])@0*np.zeros((3,1))for k_ in()])]if 0 else 0
        def phand(P,N,o=o):c=skin_(P,1.);return mixc(c,.42*ss(.62,.42,P[:,2])*ss(.40,.62,vn(P,26,2)),[1.,.70,.60])
        part(o,'hands',r,400,44,phand,1.1,SK,grp='T')
    elif n=='nail':part(o,'hands',r,10,0,lambda P,N:one3(len(P),1.)*[1.,.90,.84],1.,(120,0,150),grp='T')
def skin_(P,s=0.):return one3(len(P))*np.array([.955,.935,.92])*(1+.10*(vn(P,8,s)-.5)+.08*(vn(P,30,s+1)-.5)+.05*(vn(P,60,s+2)-.5))[:,None]
def sdf(f,lo,hi,h):return vox('v',f,lo,hi,h,M0)
TB=((-.46,-.50,.28),(.46,.46,1.30))
o=sdf(melt([ell((0,.01,.50),(.27,.22,.17)),ell((-.12,.0,.44),(.17,.19,.15)),ell((.12,.0,.44),(.17,.19,.15))],.05),(-.35,-.28,.25),(.35,.28,.72),.03)
part(o,'pants',one('body'),150,50,pfelt(1.1,5,.90,lines=(fline([(0,.62),(0,.34)]),fline([(0,.62),(0,.34)],-1))),.7,CL,grp='L')
# ---- the upper body
def torso_(b,bz,ch,cz=.95,by=-.02,arm=.115,dep=.90):return melt([ell((0,.01,cz),(ch,.19,.21)),ell((0,by,bz),(b,b*dep,.25)),ell((0,.0,1.135),(.145,.135,.10)),ell((-.2,-.01,1.035),(arm+.01,arm,.105)),ell((.2,-.01,1.035),(arm+.01,arm,.105))],.08)
TS=dict(m=torso_(.255,.72,.245),s=torso_(.205,.70,.225),l=torso_(.345,.68,.285,by=-.055))
def front(f,x,z,y0=-.85,y1=.1):
    x,z=np.broadcast_arrays(np.asarray(x,float),np.asarray(z,float));Y=np.linspace(y0,y1,260);d=f(np.repeat(x.reshape(-1,1),260,1),np.repeat(Y[None],x.size,0),np.repeat(z.reshape(-1,1),260,1));i=np.argmax(d<0,1);return np.where((d<0).any(1),Y[i],np.nan).reshape(x.shape)
def patch(f,x0,x1,z0,z1,off=.014,nx=5,nz=5,cut=None):# a piece of cloth lying on a body
    X,Zz=np.meshgrid(np.linspace(x0,x1,nx),np.linspace(z0,z1,nz));X=X*(cut(Zz)if cut else 1);Y=front(f,X,Zz)-off;V=[(x,y,z)for x,y,z in zip(X.ravel(),Y.ravel(),Zz.ravel())];n=len(V);r=[(j,i)for j in range(nz)for i in range(nx)];E_=[(0,i)for i in range(nx)]+[(j,nx-1)for j in range(1,nz)]+[(nz-1,i)for i in range(nx-2,-1,-1)]+[(j,0)for j in range(nz-2,0,-1)];F=[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i)for j in range(nz-1)for i in range(nx-1)]
    for j,i in E_:v=V[j*nx+i];V.append((v[0]*1.02,v[1]+off+.012,v[2]))
    m=len(E_)
    for k in range(m):a=E_[k];b=E_[(k+1)%m];F.append((n+k,n+(k+1)%m,b[0]*nx+b[1],a[0]*nx+a[1]))
    return mesh('pa',V,F,M0)
def button(f,x,z,nm,r=.030,col=(.86,.66,.40),env=(),gl=(150,0,0),grp='T',rule=None):
    y=float(front(f,x,z));p=Vector((x,y-.012,z));e=.01;n=Vector((float(front(f,x+e,z)-front(f,x-e,z))/(2*e),-1,float(front(f,x,z+e)-front(f,x,z-e))/(2*e))).normalized();n=Vector((n.x,-1,n.z)).normalized();o=ball(tuple(p),(r,r,r*.42),M0,n.to_track_quat('Z','Y').to_euler(),seg=10)
    def pb(P,N,p=np.array(p),r=r,col=col):
        q=P-p;rr=np.hypot(q[:,0],q[:,2]);c=one3(len(P))*np.array(col)*(1-.35*np.exp(-((rr-.68*r)/(.10*r))**2))[:,None]
        for a,b in((1,1),(1,-1),(-1,1),(-1,-1)):c=mixc(c,(np.hypot(q[:,0]-a*r*.27,q[:,2]-b*r*.27)<r*.16)*1.,[.16,.10,.07])
        return c
    part(o,nm,rule or torso,34,0,pb,1.9,gl,env,grp)
def torso(o,P):w=np.clip((P[:,2]-.60)/.26,0,1);return IX['body'],IX['chest'],(w*w*(3-2*w)*255).round()
def sleeves(nm,R,paint,cuff=None,end=.01,tris=130,cpaint=None):
    for sd in'RL':
        sh,el,wr,d=ARM_[sd];s=-1 if sd=='R'else 1;P=[sh-Vector((s*.10,0,.05)),sh+Vector((s*.02,0,.0)),sh.lerp(el,.55),el,el.lerp(wr,.5),wr+d*end];o=tube(P,R,M0,3);part(o,nm,chain(['up'+sd,'lo'+sd],[(el,(wr-sh))],.07),tris,30,(lambda P_,N,p0=np.array(sh),p1=np.array(wr),s=s:paint(P_,N,p0,p1)),1.,CL,())
        if cuff:
            q=Vector(d).to_track_quat('Z','Y');c_=wr+d*(end-.022);o=tube([c_+q@Vector((cuff[0]*math.cos(t),cuff[0]*math.sin(t),0))for t in np.linspace(0,tau,11)],cuff[1],M0,2);part(o,cuff[2]if len(cuff)>2 else nm,one('lo'+sd),50,0,cpaint or pfelt(1,8,.98),.9,CL)
def along(P,p0,p1):d=(p1-p0)/np.linalg.norm(p1-p0);r=P-p0;v=r@d;r=r-v[:,None]*d;return v,np.arctan2(r[:,1],r[:,2])/tau
psl=lambda a=1.,s=0.,b=.92:(lambda P,N,p0,p1:one3(len(P),b)*felt(P,a,s)[:,None]*(1-.25*ss(.03,.0,abs(along(P,p0,p1)[0]+.0)))[:,None])
def kn_(P,N,p0,p1,bands=0):v,u=along(P,p0,p1);return one3(len(P))*(knit(u,v,9,15)*(1+.3*(vn(P,30)-.5)))[:,None]
def pknit(nx=22,ny=15,ribs=None,band=None):
    def f(P,N):
        c=knit(ang(P),P[:,2],nx,ny)*(1+.3*(vn(P,30)-.5))
        if ribs:k=ss(ribs+.012,ribs-.012,P[:,2]);c=c*(1-k)+rib(ang(P),nx*1.4)*k
        c=one3(len(P))*c[:,None]
        if band:# a row of little figures in pale wool
            z=(P[:,2]-band)/.022;u=np.modf(ang(P)*nx/2+100)[0]-.5;m=(abs(z)<3.2)&((abs(abs(z)-abs(u)*5.2)<.62)|(abs(abs(z)-2.9)<.35));c=mixc(c,m*.85,[1.25,1.2,1.1])
        return c
    return f
def ring(nm,z,r,ry,th,paint,tris=80,tilt_=.0,y0=.01,rule=None,grp='T',n=16,wob_=.0,far=0):o=tube([(r*math.cos(t),y0+ry*math.sin(t),z+tilt_*math.sin(t)+wob_*math.sin(3*t+1))for t in np.linspace(0,tau,n+1)],th,M0,3);part(o,nm,rule or one('chest'),tris,far,paint,.9,CL,grp=grp);return o
hem_=lambda z0,a=.012,n=7:(lambda x,y,z:z0+a*np.sin(np.arctan2(y,x)*n)-z)
def body(nm,f,z0,paint,tris=330,far=110,hh=.028):o=sdf(lambda x,y,z:np.maximum(f(x,y,z),hem_(z0)(x,y,z)),*TB,hh);return part(o,nm,torso,tris,far,paint,1.,CL)
# 0 waistcoat over a shirt
f=TS['m'];V_=lambda z:.045+.16*np.clip((z-.80)/.30,0,1)
body('top0',f,.47,pfelt(.8,1,.95,lines=(fline([(0,1.15),(0,.5)]),)));sleeves('top0',[.080,.112,.098,.094,.090,.082],psl(.8,1,.95),(.084,.026))
ov=lambda x,y,z:np.maximum(np.maximum(np.maximum(f(x,y,z)-.026,-9+0*x),np.maximum(.50+.05*np.clip(abs(x)/.12,0,1)-.03*(y>0)-z,z-1.10)),np.where(y<0,V_(z)-abs(x)-.0,-9))
def pvest(P,N):
    c=one3(len(P),.90)*felt(P,1.25,11)[:,None];x=abs(P[:,0]);z=P[:,2];w=V_(z);c=np.where(((P[:,1]<0))[:,None],thread(c,np.where(P[:,1]<0,abs(x-w-.028),9),z),c);c=thread(c,np.where(P[:,1]>0,abs(P[:,0]),9.),z);return thread(c,np.where(P[:,1]<0,abs(z-.565-.05*np.clip(x/.12,0,1)),abs(z-.535)),P[:,0])
part(sdf(ov,*TB,.022),'trim0',torso,560,120,pvest,1.1,CL,('top0',));fo=lambda x,y,z:f(x,y,z)-.026
for z in(.60,.70,.80):button(fo,-.082,z,'det0',.027)
for s in(-1,1):o=patch(fo,s*.125-.052,s*.125+.052,.60,.69,.012,4,3);part(o,'trim0',torso,40,0,pfelt(1.2,12,.99,lines=(lambda P,N:(abs(P[:,2]-.672),P[:,0]),)),1.1,CL)
def flaps(nm,z=1.115,k=1.,paint=None):
    for s in(-1,1):
        v=[(0.012*s,-.140,z+.012),(.075*s,-.125,z+.045),(.135*s,-.03,z+.055),(.145*s,.06,z+.05),(.185*s*k,-.03,z-.02),(.125*s*k,-.200*k,z-.075),(.170*s*k,.075,z-.01)];o=mesh('fl',v,[(0,1,5),(1,2,4,5),(2,3,6,4)]if s<0 else[(0,5,1),(1,5,4,2),(2,4,6,3)],M0);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.022;q.offset=0;part(o,nm,one('chest'),40,0,paint or pfelt(.8,3,1.),.9,CL)
flaps('top0')
# 1 thick knitted jumper with a rolled neck and a row of figures
f1=lambda x,y,z:TS['m'](x,y,z)-.022;body('top1',lambda x,y,z:f1(x,y,z)-.018*np.exp(-((z-.50)/.05)**2),.45,pknit(22,15,.555,.86),380);sleeves('top1',[.09,.122,.112,.106,.102,.088],kn_,(.088,.038),cpaint=lambda P,N:one3(len(P))*rib(P[:,1]*6+P[:,2]*4,4)[:,None]);ring('top1',1.165,.125,.120,.056,lambda P,N:one3(len(P))*rib(ang(P),22)[:,None],110)
# 2 bodice with gathered shoulders, small round collar, buttons; 3 long smock coat with toggles
f=TS['s'];puf=[.095,.128,.108,.086,.078,.070];body('top2',lambda x,y,z:f(x,y,z)-.006*np.cos(np.arctan2(x,-y)*22)*np.clip((.80-z)/.2,0,1),.50,pfelt(1.,14,.93,lines=(fline([(-.10,1.08),(-.055,.80),(-.075,.55)]),fline([(.10,1.08),(.055,.80),(.075,.55)]),zline(.665))));sleeves('top2',puf,psl(1.,14,.93),(.073,.024,'trim2'));flaps('trim2',1.115,.92,pfelt(.8,15,1.));[button(f,0,z,'det2',.020,(.96,.92,.84))for z in(.72,.80,.88,.96)]
f=TS['s'];sm_=lambda x,y,z:melt([f,lambda x,y,z:np.maximum((np.sqrt((x/(.225+.15*np.clip(.80-z,0,1)))**2+((y+.005)/(.205+.15*np.clip(.80-z,0,1)))**2)-1)*.21-.007*np.sin(np.arctan2(y,x)*8+1)*np.clip(.8-z,0,1)*3,np.maximum(.245-z,z-.86))],.05)(x,y,z)-.012
def smrule(o,P):w=np.clip((.50-P[:,2])/.40,0,1)*np.clip(abs(P[:,0])/.22,0,1)*.62;a,b,u=torso(o,P);l=P[:,2]<.5;return np.where(l,IX['body'],a),np.where(l,np.where(P[:,0]<0,IX['thR'],IX['thL']),b),np.where(l,(w*255).round(),u)
part(sdf(sm_,(-.46,-.5,.22),(.46,.46,1.30),.030),'top3',smrule,520,150,pfelt(1.3,17,.88,lines=(fline([(.03,1.12),(.035,.7),(.045,.26)]),zline(.30))),1.05,CL);sleeves('top3',[.09,.124,.112,.106,.102,.094],psl(1.3,17,.88),(.092,.034))
for z in(.62,.76,.90):o=tube([(-.045,float(front(sm_,-.045,z))-.014,z+.004),(.045,float(front(sm_,.045,z))-.014,z-.004)],[.016,.014],M0,2);part(o,'det3',torso,30,0,lambda P,N:one3(len(P))*np.array([.80,.58,.34])*(1+.5*(vn(P,40)-.5))[:,None],1.5,(120,0,0))
o=sdf(lambda x,y,z:np.maximum(np.maximum(abs(melt([ell((0,.03,1.19),(.215,.21,.15))],.02)(x,y,z))-.022,z-1.235+.10*np.clip(-y/.2,0,1)),1.075-z),(-.3,-.3,1.0),(.3,.33,1.36),.022);part(o,'top3',one('chest'),190,30,pfelt(1.3,18,.92),.9,CL)# the hood lies on the back
# 4 shirt with braces and mended elbows, 5 open cardigan
f=TS['l'];chk=lambda P,N,c:c*(1-.20*(np.modf(ang(P)*16+50)[0]<.5)-.20*(np.modf(P[:,2]*10+50)[0]<.5))[:,None]
body('top4',f,.46,pfelt(.8,20,1.,shade=chk,lines=(fline([(0,1.15),(0,.5)]),)),360)
def pelb(P,N,p0,p1):
    v,u=along(P,p0,p1);c=one3(len(P),1.)*felt(P,.8,20)[:,None]*(1-.20*(np.modf(u*7+50)[0]<.5)-.20*(np.modf(v*10+50)[0]<.5))[:,None];e=np.array(ARM_['L'][1]);q=P.copy();q[:,0]=abs(q[:,0]);r=np.linalg.norm(q-(e+np.array([.05,.09,0])),axis=1);c=mixc(c,(r<.085)*1.,np.array([.62,.50,.38]));return mixc(c,(abs(r-.075)<.007)*(np.modf(np.arctan2(P[:,2]-e[2],P[:,1])*4+20)[0]<.6),[1,.95,.85])
sleeves('top4',[.095,.124,.112,.104,.10,.094],pelb,(.096,.032));flaps('top4',1.12,1.05,pfelt(.8,20,1.))
def braces(nm,f,x0,x1,col,off=.02):
    for s in(-1,1):
        Q=[(s*x1,z)for z in np.linspace(.50,.62,2)]+[(s*(x1+(x0-x1)*t),.62+.46*t)for t in(.35,.7,1.)];P=[(x,float(front(f,x,z))-off,z)for x,z in Q];P+=[(s*x0,-.02,1.165),(s*x0*.8,.12,1.10)];g_=lambda x,z:-float(front(lambda a,b,c:f(a,-b,c),x,z));P+=[(s*x0*.55,g_(s*x0*.55,.9)+off,.90),(s*.05,g_(s*.05,.62)+off,.62)]
        v=[];w=.026
        for i,p in enumerate(P):a=Vector(P[max(0,i-1)]);b=Vector(P[min(len(P)-1,i+1)]);d=(b-a).normalized();n=Vector((0,-1,0)).lerp(Vector((0,0,1)),1.-min(1,abs(p[1])*6)).normalized()if p[1]<0 else Vector((0,1,.3)).normalized();q=d.cross(n).normalized()*w;v+=[tuple(Vector(p)-q),tuple(Vector(p)+q)]
        o=mesh('br',v,[(2*i,2*i+1,2*i+3,2*i+2)for i in range(len(P)-1)],M0);q=o.modifiers.new('s','SOLIDIFY');q.thickness=.016;q.offset=0;part(o,nm,torso,90,20,pfelt(1.,22,.95),1.,CL,grp='T')
braces('trim4',f,.15,.17,0);[button(f,s*.165,.56,'det4',.026)for s in(-1,1)]
body('top5',TS['l'],.46,pfelt(.7,24,1.),300);fc=lambda x,y,z:TS['l'](x,y,z)-.034;Vc=lambda z:.09+.05*np.clip((z-.8)/.3,0,1)+.05*np.clip((.75-z)/.25,0,1)
part(sdf(lambda x,y,z:np.maximum(np.maximum(fc(x,y,z),np.maximum(.40-z,z-1.12)),np.where(y<0,Vc(z)-abs(x),-9)),*TB,.024),'trim5',torso,560,130,pknit(26,15,.47),1.1,CL,('top5',));sleeves('trim5',[.10,.130,.118,.110,.106,.09],kn_,(.094,.036),cpaint=lambda P,N:one3(len(P))*rib(P[:,1]*6+P[:,2]*4,4)[:,None])
for s in(-1,1):Q=[(s*(Vc(z)+.012),float(front(fc,s*(Vc(z)+.03),max(z,.50)))-.004,z)for z in np.linspace(.42,1.0,5)]+[(s*.155,-.115,1.12),(s*.12,.06,1.19),(0,.135,1.20)];o=tube(Q,[.022,.022,.022,.024,.034,.042,.046,.046],M0,2);part(o,'trim5',torso,90,0,lambda P,N:one3(len(P))*rib(P[:,2]*2,8)[:,None],.9,CL)
[button(TS['l'],0,z,'det5',.020,(.95,.90,.80))for z in(.66,.78,.90,1.0)]
# 6 child's smock, 7 child's striped jumper (drawn on the small trunk)
f=TS['m'];sk6=lambda x,y,z:np.minimum(TS['s'](x,y,z)-.016,np.maximum((np.sqrt((x/(.25+.14*np.clip(.85-z,0,1)))**2+((y+.01)/(.24+.14*np.clip(.85-z,0,1)))**2)-1)*.24-.008*np.sin(np.arctan2(y,x)*9),np.maximum(.36-z,z-.90)))
part(sdf(sk6,(-.46,-.5,.32),(.46,.46,1.30),.030),'top6',smrule,430,120,pfelt(1.1,31,.95,lines=(zline(.41),zline(.84)),shade=lambda P,N,c:mixc(c,(np.hypot(np.modf(ang(P)*14+50+.5*(np.floor(P[:,2]*9)%2))[0]-.5,np.modf(P[:,2]*9+50)[0]-.5)<.20)*(P[:,2]<.82)*.8,[1.25,1.2,1.08])),1.,CL);sleeves('top6',[.09,.128,.115,.095,.088,.078],psl(1.1,31,.95),(.080,.026));flaps('trim6',1.115,.95)
stripe=lambda P,N,c:c
def pst(P,N):c=pknit(20,14,.54)(P,N);return mixc(c,(np.modf(P[:,2]/.17+50)[0]<.42)*.9*(P[:,2]>.55),(np.array([1.3,1.25,1.12])*c.mean(1,keepdims=True)).clip(0,1))
def kst(P,N,p0,p1):c=kn_(P,N,p0,p1);v,u=along(P,p0,p1);return mixc(c,(np.modf(v/.17+50)[0]<.42)*.9,(np.array([1.3,1.25,1.12])*c.mean(1,keepdims=True)).clip(0,1))
body('top7',lambda x,y,z:TS['m'](x,y,z)-.020,.45,pst,360);sleeves('top7',[.09,.124,.114,.108,.106,.09],kst,(.092,.036),cpaint=lambda P,N:one3(len(P))*rib(P[:,1]*6+P[:,2]*4,4)[:,None]);ring('top7',1.150,.128,.122,.042,lambda P,N:one3(len(P))*rib(ang(P),20)[:,None],90)
# bib of dungarees, belongs to the trousers' colour
fb=lambda x,y,z:TS['m'](x,y,z)-.022;o=patch(fb,-.145,.145,.52,.96,.018,6,6,lambda z:1-.18*(z-.52)/.44);part(o,'bib',torso,110,30,pfelt(1.1,5,.92,lines=(lambda P,N:(abs(P[:,2]-.935),P[:,0]),lambda P,N:(abs(abs(P[:,0])-.123+.055*(P[:,2]-.52)),P[:,2]))),1.,CL,('top1',));o=patch(lambda x,y,z:fb(x,y,z)-.018,-.07,.07,.72,.86,.012,4,3);part(o,'bib',torso,40,0,pfelt(1.1,6,1.,lines=(lambda P,N:(abs(P[:,2]-.842),P[:,0]),)),1.,CL);braces('bib',lambda x,y,z:fb(x,y,z)-.012,.115,.110,0,.016);[button(lambda x,y,z:fb(x,y,z)-.03,s*.105,.925,'bibdet',.026,(.98,.80,.36),gl=(255,60,0))for s in(-1,1)]
# ---- skirts, apron, shawl, scarf
def skirt(nm,rows_,paint,n=28,tris=230,f=.045):
    v=[]
    for j,(z,r)in enumerate(rows_):
        for k in range(n):a=k/n*tau;R=r*(1+f*min(1,j/2.5)*math.cos(a*7+.5*math.sin(a*2)));v.append((R*math.cos(a),R*.92*math.sin(a)-.01,z+.008*math.sin(a*5)*(j==len(rows_)-1)))
    m=len(rows_);v+=[(x*.95,y*.95,z+.012)for x,y,z in v[-n:]];o=mesh('sk',v,[(j*n+k,(j+1)*n+k,(j+1)*n+(k+1)%n,j*n+(k+1)%n)for j in range(m)for k in range(n)],M0);part(o,nm,smrule,tris,70,paint,.8,CL,grp='T')
def pskirt(P,N):a=np.arctan2(P[:,1],P[:,0]);c=one3(len(P),.93)*felt(P,1.1,41)[:,None]*(.90+.14*np.cos(a*7+.5*np.sin(a*2)))[:,None];c=mixc(c,(abs(P[:,2]-.235)<.016)*.9,[1.25,1.2,1.1]);return thread(c,abs(P[:,2]-.172),a*.42)
skirt('skirt0',((.71,.222),(.62,.30),(.46,.355),(.28,.405),(.135,.435)),pskirt)
def pplaid(P,N):a=ang(P);u=np.modf(a*12+50)[0];w=np.modf(P[:,2]*8+50)[0];c=one3(len(P),.95)*felt(P,1.,43)[:,None];c*=(1-.26*(u<.42)-.26*(w<.42))[:,None];return mixc(c,((abs(u-.72)<.05)|(abs(w-.72)<.05))*.75,[1.2,1.1,.8])
skirt('skirt1',((.71,.232),(.61,.315),(.48,.375),(.36,.41)),pplaid,tris=180,f=.06)
bod=lambda x,y,z:np.minimum(TS['m'](x,y,z),np.where((z<.71)&(z>.10),(np.sqrt(x*x+((y+.01)/.92)**2)-np.interp(z,[.135,.28,.46,.62,.71],[.45,.42,.37,.31,.235])),9))
def papr(P,N):
    c=one3(len(P))*np.array([.93,.88,.76])*felt(P,.9,51)[:,None];x=abs(P[:,0]);w=.225;c=thread(c,abs(P[:,2]-.262),P[:,0],.8);c=mixc(c,(abs(P[:,2]-.30-.012*np.sin(P[:,0]*60))<.007)*.9,[.62,.22,.18]);c=mixc(c,(abs(P[:,2]-.335+.012*np.sin(P[:,0]*60))<.007)*.9,[.30,.42,.30]);return mixc(c,.45*ss(.60,.75,vn(P,7,53)),[.74,.62,.44])
o=patch(bod,-.225,.225,.235,.96,.020,7,9,lambda z:np.interp(z,[.235,.62,.72,.96],[1.,.95,.62,.54]));part(o,'apron',smrule,170,40,papr,1.,CL,('skirt0',));o=patch(lambda x,y,z:bod(x,y,z)-.02,-.10,.10,.42,.54,.012,4,3);part(o,'apron',smrule,40,0,papr,1.,CL)
ring('apron',.70,.262,.250,.022,papr,80,y0=-.0,rule=torso);[part(tube([(s*.115,float(front(bod,s*.115,.95))-.02,.95),(s*.135,-.10,1.13),(s*.10,.10,1.17),(0,.15,1.15)],[.018,.018,.018,.018],M0,1),'apron',one('chest'),36,0,papr,.8,CL)for s in(-1,1)]
sh_=lambda x,y,z:np.maximum(abs(TS['m'](x,y,z)-.055)-.020,np.maximum(np.where(y<0,.90+.55*np.maximum(0,abs(x)-.02)-.10*np.exp(-(x/.07)**2),.66+.95*abs(x)*.9)-z,np.maximum(z-1.20,np.hypot(x/.135,(y-.01)/.125)*.13-.13+0*z if 0 else z-1.21)))
def pshawl(P,N):c=one3(len(P))*(.55+.45*np.cos(tau*(P[:,2]*13+abs(P[:,0])*9))**2*(.6+.4*np.cos(tau*(P[:,2]*13-abs(P[:,0])*9))**2))[:,None];return c*felt(P,1.,61)[:,None]
part(sdf(sh_,(-.5,-.5,.5),(.5,.5,1.30),.026),'shawl',torso,460,100,pshawl,.9,CL)
for x in np.linspace(-.30,.30,13):# fringe behind
    f_=lambda a,b,c:TS['m'](a,-b,c);z=.67+.86*abs(x);y=-float(np.nan_to_num(front(f_,x,min(z,1.0)),nan=-.1))+.07;CARDS.append(dict(P=np.array([(x,y,z+.02),(x*1.02,y+.015,z-.04),(x*1.03,y+.01,z-.10)]),side=np.array([1.,0,0]),w=.055,var=int(q0.integers(8)),n=np.array([x,1,.2]),occ=(.7,1),mat='wb',taper=(1,1),part='shawl',grp='T',rule=lambda c,V:torso(None,V)))
ring('scarf',1.185,.158,.150,.050,lambda P,N:one3(len(P))*(rib(ang(P),26)*(1-.30*(np.modf(ang(P)*9+50)[0]<.4)))[:,None],120,wob_=.012);o=tube([(.10,-.17,1.17),(.13,-.25,1.05),(.145,-.275,.92),(.15,-.28,.80)],[.034,.050,.052,.050],M0,2);o.scale=(1,1,1);part(o,'scarf',lambda o,P:(IX['chest'],IX['scarf'],(np.clip((1.12-P[:,2])/.12,0,1)*255).round()),70,16,lambda P,N:one3(len(P))*(rib(P[:,0]*3+.2,8)*(1-.30*(np.modf(P[:,2]*9+50)[0]<.4)))[:,None],.9,CL)
exec(open(HERE+'faces.py').read())
