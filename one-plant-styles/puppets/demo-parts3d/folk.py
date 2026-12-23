# people: one kit on the player's own bones. every piece is a range of its own that can be drawn or left out; cloth, skin and hair are pale and get their colour in the page
import sys,re
_s=open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/player.py').read()
_a=_s.index("Z=0.;k0=names();run(_body");_b=_s.index("def drop(");_c=_s.index("k0=names();run(_scarf)")
_t=_s[:_a]+_s[_b:_c]
_t=_t.replace("ruffle(wr-d*.012,d,.066,.125,lace);ruffle(wr-d*.05,d,.068,.118,lace,9)","tube([wr-d*.045+Vector(d).to_track_quat('Z','Y')@Vector((.082*math.cos(t),.082*math.sin(t),0))for t in np.linspace(0,6.283,12)],.022,top_,3)")
_t=_t.replace("[.11,.098,.09,.084,.078],jack)","[.11,.098,.092,.090,.088],top_)").replace(".168],denim)",".168],pant_)").replace(",.028,denim2,3)",",.026,pant_,3)")
_t=_t.replace("sh-Vector((s*.06,0,-.02))","sh-Vector((s*.10,0,.05))").replace("[.11,.098,.092,.090,.088],top_)","[.075,.112,.094,.090,.088],top_)")
_t=re.sub(r"spot\(hskin,.*?\)(?=\n)","pass",_t)
_t=_t.replace("fresh(4,True)","fresh(4,True);top_=mat('top','#e9e6e0',.95,'#c9c4bc',4,0,60,0);pant_=mat('pant','#e6e3de',.95,'#c4bfb8',4,0,60,0);sk_=mat('skn','#efe9e4',.6,'#dcd3cc',4,0,60,0)")
_t=_t.replace("hskin=mat('hskin','#eab08e',.5,'#dd9a78',5,.06,60,.1,.2,coat=.06);nailm=mat('nail','#f3cdb4',.3,'#ecc0a6',4,.02,60,0,.1,coat=.4)","hskin=mat('hskin','#efe9e4',.6,'#dcd3cc',4,0,60,0);nailm=mat('nail','#fbf6f2',.4,None,4,0,60,0)")
exec(_t);exec(open(HERE+'set3.py').read().split("CLAY=[")[0].split("tau=2*math.pi")[1]);tau=2*math.pi
exec(open(HERE+'beasts4.py').read().split("def ell(")[1].join(["def ell(",""]).split("def bez(")[0])
GL.update(skn=(45,0,210),top=(8,0,40),pant=(8,0,40),hair=(20,0,60),hat=(8,0,40),boot=(150,0,0),iris=(200,0,0),straw=(10,0,60),apron=(8,0,40),glass=(255,40,0))
PART={}
def put_in(part,k0,rule=None,t=None):
    for o in C:
        if o.name not in k0:
            PART[o.name]=part
            if rule:RULE[o.name]=rule
            if t:o['t']=t
for o in C:n=o.data.materials[0].name.split('.')[0];PART[o.name]={'hskin':'skin','nail':'skin','top':'top','pant':'pants','boot':'boots'}[n];o['t']=dict(hskin=430,nail=14,top=110 if o.dimensions.length>.2 else 60,pant=150 if o.dimensions.z>.2 else 60,boot=130).get(n)
H1=one('head');HT=one('hat')
def sdf(part,f,lo,hi,h,m,t,rule):k0=names();o=vox('v',f,lo,hi,h,m);put_in(part,k0,rule,t);return o
# trousers' seat, three bodies, a skirt, an apron
sdf('pants',melt([ell((0,.01,.50),(.27,.22,.17)),ell((-.12,.0,.44),(.17,.19,.15)),ell((.12,.0,.44),(.17,.19,.15))],.05),(-.35,-.28,.25),(.35,.28,.72),.03,pant_,150,torso)
for i,(b,bz,ch) in enumerate(((.225,.72,.235),(.285,.69,.26),(.36,.66,.29))):
    f0=melt([ell((0,.01,.95),(ch,.185+.02*i,.21)),ell((0,-.015-.03*i,bz),(b,b*.90,.25)),ell((0,.0,1.135),(.145,.135,.10)),ell((-.2,-.01,1.035),(.125,.115,.105)),ell((.2,-.01,1.035),(.125,.115,.105))],.08);sdf('body%d'%i,lambda x,y,z,f0=f0:np.maximum(f0(x,y,z),.47+.012*np.sin(np.arctan2(y,x)*7)-z),(-.46,-.46,.42),(.46,.42,1.25),.030,top_,330,torso)
n=20;v=[];sk=mat('top.s','#e9e6e0',.95,'#c9c4bc',4,0,60,0);k0=names()
for j,(z,r)in enumerate(((.80,.25),(.66,.31),(.48,.365),(.30,.40),(.17,.43))):
    for k in range(n):a=k/n*tau;R=r*(1+(.05+.02*j)*math.cos(a*6)*(j>1));v.append((R*math.cos(a),R*.92*math.sin(a),z))
mesh('sk',v,[(j*n+k,(j+1)*n+k,(j+1)*n+(k+1)%n,j*n+(k+1)%n)for j in range(4)for k in range(n)],sk)
def skr(o,P):w=np.clip((.50-P[:,2])/.40,0,1)*np.clip(abs(P[:,0])/.22,0,1)*.62;return np.full(len(P),IX['body']),np.where(P[:,0]<0,IX['thR'],IX['thL']),(w*255).round()
put_in('skirt',k0,skr);k0=names();ap=mat('apron','#efe6d2',.95,'#d8ccb2',4,0,60,0);v=[]
for j in range(6):
    z=.92-.60*j/5;w=(.13,.17,.25,.27,.28,.27)[j];y=(-.245,-.32,-.355,-.385,-.41,-.435)[j]
    for k in range(5):x=(k/2-1)*w;v.append((x,y+.55*x*x*1.6,z))
mesh('ap',v,[(j*5+k,(j+1)*5+k,(j+1)*5+k+1,j*5+k+1)for j in range(5)for k in range(4)],ap);put_in('apron',k0,torso)
# neck, head, ears
k0=names();tube([(0,.02,1.08),(0,.015,1.24),(0,-.0,1.40)],[.115,.10,.11],sk_,3);put_in('skin',k0,H1,60);HC=(0,.0,1.625)
hf=melt([ell(HC,(.305,.295,.33)),ell((0,-.05,1.44),(.235,.225,.17)),ell((-.15,-.17,1.52),(.12,.11,.10)),ell((.15,-.17,1.52),(.12,.11,.10))],.07);sdf('skin',hf,(-.4,-.4,1.2),(.4,.4,2.05),.024,sk_,560,H1)
k0=names()
for s in(-1,1):ball((s*.312,.015,1.585),(.040,.055,.085),sk_,(.1,0,s*.25),seg=12);ball((s*.334,-.004,1.585),(.018,.030,.050),mat('skn.i','#d5c6bd',.7,None,5,0,60,0),(.1,0,s*.25),seg=8)
put_in('skin',k0,H1)
def on(x,z):ys=np.linspace(-.5,0,300);d=hf(np.full(300,float(x)),ys,np.full(300,float(z)));return Vector((x,ys[np.argmax(d<0)],z))
# eyes on the player's own eye and lid bones
ir=mat('iris','#e6e0dc',.2,None,5,0,60,0);lidm=mat('skn.l','#e6dcd5',.6,None,5,0,60,0)
for sd,s in(('R',-1),('L',1)):
    e=Vector((s*.105,-.268,1.655));r=.076;w=Vector((s*.02,-.02,0));lk=Vector((s*.10,-1,-.04)).normalized();qe=lk.to_track_quat('Z','Y').to_euler();k0=names();ball(tuple(e),r,white,seg=18);ball(tuple(e+lk*.050),(r*.47,r*.47,r*.40),bead,qe,seg=14);ball(tuple(e+lk*r*1.02+Vector((-.016,0,.022))),.0095,hl,seg=6);put_in('face',k0,one('eye'+sd));k0=names();ball(tuple(e+lk*.0425),(r*.68,r*.68,r*.46),ir,qe,seg=16);put_in('iris',k0,one('eye'+sd))
    k0=names();ball(tuple(e),r*1.10,lidm,(-.32,.10*s,0),seg=18,shape=lambda x,y,z:(x,y,max(z,.10)));put_in('skin',k0,one('lid'+sd));k0=names();tube([(e+Euler((-.32,.10*s,0)).to_matrix()@Vector((r*1.11*math.cos(t),r*1.11*math.sin(t),r*.13)))for t in np.linspace(math.pi*1.02,math.pi*1.98,8)],.0085,lash,1);put_in('lash',k0,one('lid'+sd))
    BONe=None
# noses, mouths, brows
for i,(z,r,l)in enumerate(((1.575,(.040,.045,.038),.0),(1.565,(.062,.075,.058),.02),(1.575,(.038,.085,.045),.04))):k0=names();p=on(0,z);ball((0,p.y-l,z),r,sk_,(.25,0,0),seg=16);put_in('nose%d'%i,k0,H1)
lip=mat('lip','#9a4b40',.6,None,5,0,60,0)
for nm,P in(('mouth0',((-.095,1.478),(-.05,1.452),(0,1.445),(.05,1.452),(.095,1.478))),('mouth1',((-.07,1.462),(-.03,1.458),(0,1.456),(.03,1.458),(.07,1.462)))):k0=names();tube([tuple(on(x,z)+Vector((0,-.002,0)))for x,z in P],[.007,.012,.013,.012,.007],lip,2);put_in(nm,k0,H1)
hr=mat('hair','#ddd8d2',.9,'#8f8983',14,0,60,0);k0=names()
for s in(-1,1):tube([tuple(on(s*x,z)+Vector((0,-.012,0)))for x,z in((.045,1.768),(.10,1.795),(.165,1.772))],[.013,.019,.008],hr,2)
put_in('brows',k0,H1)
# hair as cut and combed clay
hd=ell(HC,(.305,.295,.33));A_=lambda x,y:np.arctan2(x,y)# 0 at the back
def comb(x,y,z,n=19,a=.012):return a*np.sin(A_(x,y)*n+2.2*np.sin(z*9))
def cap(x,y,z,th=.045,line=1.80,back=1.42,side=1.55):
    d=hd(x,y,z)-th-comb(x,y,z);fr=np.clip((-y-.02)/.20,0,1);low=np.where(y>-.02,back+(side-back)*np.clip(abs(x)/.30,0,1)**2,side+(line-side)*fr**.7);edge=.02*np.sin(A_(x,y)*13);return smax(d,low+edge-z,.02)
LH=(-.55,-.50,.75);HH=(.55,.62,2.12);hair=lambda i,f,t,rule=H1,lo=LH,hi=HH:sdf('hair%d'%i,f,lo,hi,.028,hr,t,rule)
hair(0,lambda x,y,z:cap(x,y,z),330)# short
hair(1,lambda x,y,z:np.minimum(cap(x,y,z,.055,1.79),smax(ell((0,.05,1.56),(.385,.315,.27))(x,y,z)-comb(x,y,z,17,.016),np.maximum(-.115-y,1.36+.02*np.sin(A_(x,y)*9)-z),.03)),380)# to the chin
hair(2,lambda x,y,z:np.minimum(cap(x,y,z,.055,1.79),smax(ell((0,.10,1.36),(.36,.24,.50))(x,y,z)-comb(x,y,z,15,.018),np.maximum(-.075-y,.98+.05*np.sin(A_(x,y)*6)-z),.03)),460)# long
k0=names();hair(3,lambda x,y,z:np.minimum(cap(x,y,z,.045,1.80,1.50),np.minimum(ell((0,.335,1.80),(.13,.10,.115))(x,y,z)-.013*np.sin(z*60+x*25),ell((0,.29,1.78),(.075,.06,.07))(x,y,z))),400)# knot at the back
hair(4,lambda x,y,z:cap(x,y,z,.045,1.80,1.46),300);k0=names()
for s in(-1,1):# two plaits, lumps like twisted cord
    P=[Vector((s*(.30+.035*math.sin(j*.7)),.06-.035*j,1.50-.082*j))for j in range(6)]
    for j,p in enumerate(P):ball(tuple(p),(.058-.004*j,.050,.055),hr,(.0,s*.6*(1 if j%2 else -1),0),seg=8)['t']=36
    tube([tuple(P[-1]+Vector((0,0,-.02))),tuple(P[-1]+Vector((0,-.01,-.11)))],[.036,.012],hr,1)
put_in('hair4',k0,H1)
CU=np.random.default_rng(5).normal(0,1,(90,3));CU/=np.linalg.norm(CU,axis=1)[:,None]
def curls(x,y,z):
    d=smax(hd(x,y,z)-.095,np.where(y>-.05,1.44,1.70)-z,.05);m=np.full(np.shape(x),9.)
    for c in CU:
        p=np.array(HC)+c*np.array([.365,.355,.385])
        if p[2]<1.50 or(p[1]<-.12 and p[2]<1.86):continue
        m=np.minimum(m,np.sqrt((x-p[0])**2+(y-p[1])**2+(z-p[2])**2)-.082)
    return smin(d,m,.02)
hair(5,curls,520)
hair(6,lambda x,y,z:np.minimum(cap(x,y,z,.045,1.80,1.50),smin(ell((0,.37,1.66),(.075,.075,.13),(.35,0,0))(x,y,z),ell((0,.42,1.44),(.062,.06,.17),(.05,0,0))(x,y,z),.05)-comb(x,y,z,9,.006)),400)# tied at the back
hair(7,lambda x,y,z:smax(hd(x,y,z)-.035-comb(x,y,z),np.maximum(np.where(y>-.02,1.44,1.56)-z,np.maximum(z-1.72-.0*x,-.02-y)),.02),220)# a ring round a bald crown
BR=lambda o,P:(np.full(len(P),IX['head']),np.full(len(P),IX['beard']),(np.clip((1.45-P[:,2])/.15,0,1)*255).round())
bd=lambda bot,w:(lambda x,y,z:smax(np.minimum(ell((0,-.06,1.44),(.275,.265,.215))(x,y,z),ell((0,-.14,(1.40+bot)/2),(w,.13,(1.50-bot)/2))(x,y,z))-comb(x,-y,z,13,.012),np.maximum(np.maximum(z-1.53-.35*np.clip(abs(x)-.13,0,1),y-.06),-np.minimum(ell((0,-.34,1.468),(.115,.14,.042))(x,y,z),9)),.02))
sdf('beard0',bd(1.27,.19),(-.4,-.5,.95),(.4,.2,1.75),.026,hr,300,BR);sdf('beard1',bd(.96,.18),(-.4,-.5,.85),(.4,.2,1.75),.026,hr,360,BR)
k0=names()
for s in(-1,1):tube([tuple(on(s*x,z)+Vector((0,-.022,0)))for x,z in((.004,1.512),(.05,1.515),(.105,1.492),(.15,1.507))],[.020,.028,.020,.005],hr,2)
put_in('tache',k0,H1)
# hats sit on the hat bone
hm=mat('hat','#e6e1da',.95,'#bdb7ae',6,0,60,0);bn=mat('hat.b','#8d857c',.95,None,6,0,60,0);sw=mat('straw','#ecdcae',.95,'#c9b47e',22,0,60,0,wave=('Z',16,1.5,1))
def lathe(prof,m,wv=0,K=26,cx=0,cy=.02,sq=1.):v=[(cx+R*math.cos(k/K*tau),cy+R*sq*math.sin(k/K*tau),z+wv*max(0,R-.36)*2.4*math.sin(k/K*tau*2+.7))for R,z in prof for k in range(K)];return mesh('ht',v,[(j*K+k,j*K+(k+1)%K,(j+1)*K+(k+1)%K,(j+1)*K+k)for j in range(len(prof)-1)for k in range(K)],m)
for nm,m,P,b in(('hat0',hm,[(.375,1.80),(.56,1.775),(.575,1.79),(.56,1.805),(.392,1.83),(.375,1.93),(.33,2.04),(.22,2.10),(.10,2.085),(.0,2.07)],1),('hat4',sw,[(.375,1.80),(.62,1.76),(.635,1.775),(.62,1.79),(.392,1.83),(.36,1.98),(.27,2.03),(.0,2.045)],1)):
    k0=names();lathe(P,m,.035);lathe([(.400,1.825),(.402,1.86),(.392,1.885)],bn);put_in(nm,k0,HT,330)
k0=names();lathe([(.385,1.76),(.395,1.80),(.40,1.88),(.36,1.99),(.25,2.05),(.0,2.07)],hm);v=[]
for j in range(4):
    for k in range(9):a=-math.pi*.5+(k/8-.5)*2.0;R=.385+.055*j;v.append((R*math.cos(a)*(1-.03*j),.02+R*math.sin(a),1.80-.012*j*j+(.018 if j==3 else 0)))
mesh('pk',v+[(x,y,z-.02)for x,y,z in v],[(j*9+k,j*9+k+1,(j+1)*9+k+1,(j+1)*9+k)for j in range(3)for k in range(8)]+[(36+j*9+k,36+(j+1)*9+k,36+(j+1)*9+k+1,36+j*9+k+1)for j in range(3)for k in range(8)]+[(27+k,28+k,64+k,63+k)for k in range(8)],hm);put_in('hat1',k0,HT,200)# cap
k0=names();lathe([(.395,1.74),(.412,1.77),(.412,1.84),(.395,1.86),(.395,1.90),(.35,2.02),(.22,2.11),(.0,2.14)],hm);clay([((0,.02,2.18),(.075,.075,.07))],bn,.025,2);put_in('hat2',k0,HT,230)# knitted
sdf('hat3',lambda x,y,z:np.minimum(smax(hd(x,y,z)-.075-.006*np.sin(z*40+x*8),np.where(y>.0,1.36+.0*y,1.36+np.clip((-y)/.16,0,1)**.6*.47)-z,.03),ell((0,-.20,1.265),(.075,.05,.05))(x,y,z)),(-.5,-.5,1.1),(.5,.5,2.15),.03,hm,300,H1)# headscarf, knotted under the chin
k0=names();sc=mat('hat.c','#e6e1da',.95,'#bdb7ae',6,0,60,0);tube([(.165*math.cos(t),.01+.155*math.sin(t),1.20+.012*math.sin(3*t))for t in np.linspace(0,6.3,14)],.052,sc,3);put_in('scarf',k0,one('chest'),130);k0=names();tube([(.10,-.17,1.17),(.13,-.24,1.03),(.15,-.27,.88)],[.04,.05,.055],sc,3);put_in('scarf',k0,lambda o,P:(IX['chest'],IX['scarf'],np.clip((1.12-P[:,2])/.12,0,1)*255),50)
k0=names();gm=mat('glass','#3b3431',.4,None,5,0,60,0)
for s in(-1,1):tube([(s*.108+.082*math.cos(t),-.362,1.65+.075*math.sin(t))for t in np.linspace(0,tau,11)],.0085,gm,1)
tube([(-.028,-.365,1.66),(.028,-.365,1.66)],.008,gm,1);[tube([(s*.19,-.355,1.66),(s*.30,-.10,1.65),(s*.315,.02,1.63)],.007,gm,1)for s in(-1,1)];put_in('glasses',k0,H1)
# ---- packing: every part one run of corners
objs=[];BU=dict(eyew=80,bead=44,hl=8,lash=20,lip=40,iris=60,skn=110,hair=60,glass=30)
for o in list(meshes()):m=o.data.materials[0].name.split('.')[0];n0=o.name;f=freeze(o,tris=o.get('t')or BU.get(m));RULE[f.name]=RULE[n0];PART[f.name]=PART[n0];objs.append(f)
ORD=[];[ORD.append(PART[o.name])for o in objs if PART[o.name]not in ORD];ORD.sort();objs.sort(key=lambda o:ORD.index(PART[o.name]));W=H=512
unwrap(objs,lambda o:dict(eyew=1.2,bead=1.2,hskin=.9,iris=1.2,hair=.7,top=.75,pant=.7,boot=.8,hat=.7,straw=.7).get(o.data.materials[0].name.split('.')[0],1.35));plain();cycles(16)
# shade: hats and hairs would darken one another, so each group is baked with only what it is always worn with
_L=None
def grp_(p):return p if p[:4]in('hair','hat0','hat1','hat2','hat3','hat4')or p[:4]in('body','bear','skir','apro','nose','mout','tach','scar','glas')else'base'
def live_groups(name,spp,low):
    base=[o for o in objs if grp_(PART[o.name])=='base'or PART[o.name]=='body1'];col=None;out=np.zeros((H,W,4))
    for gname in dict.fromkeys(grp_(PART[o.name])for o in objs):
        G=[o for o in objs if grp_(PART[o.name])==gname]
        for o in objs:o.hide_render=not(o in G or(o in base and not(gname[:4]=='body'and PART[o.name]=='body1')))
        live(G,'game/_f',W,H,4 if gname[:3]=='hat'else spp,low);a=np.load(OUT3+'game/_f_b.npy').astype(float);m=a[...,3]>127;out[m]=a[m]
    np.save(OUT3+name+'_b.npy',out.astype(np.uint8));os.remove(OUT3+'game/_f_b.npy')
live_groups('game/folk',int(os.environ.get('SPP',16)),.45)
R_=[rows(o,RULE[o.name])for o in objs];pack('game/folk',R_,[],BON,{},1,U,dict(w=W,h=H,solid='game/folk_b.png',locks={}))
P_={};c=0
for o,r in zip(objs,R_):p=PART[o.name];P_.setdefault(p,[c,0]);P_[p][1]+=len(r['T'])*3;c+=len(r['T'])*3
d=dict(np.load(OUT3+'game/folk.npz'));m=json.loads(str(d['meta']));m['parts']=P_;d['meta']=json.dumps(m);np.savez_compressed(OUT3+'game/folk.npz',**d);print({k:v[1]//3 for k,v in P_.items()},flush=True)
