import sys;ARG=sys.argv[1:]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/lib3.py').read());g=globals()
def curl(cols,n=150,w=.10,L=.30,r=.0021,amp=.010,tipw=.35,seed=0,straight=False,k=16):
    q=np.random.default_rng(seed)
    for c,part in cols:
        m=int(n*part);t=np.linspace(0,1,k)[None];sub=q.integers(0,5,m);cx=np.array([-.32,-.16,.0,.17,.32])[sub]*w+q.normal(0,.07*w,m);ln=L*q.uniform(.55,1.0,m)**.8*(1-.25*np.abs(cx)/w);ph=np.array([0,1.3,2.2,3.9,5.])[sub]+q.normal(0,.25,m);tx=cx*tipw+np.array([-.2,.12,-.02,.15,-.1])[sub]*w*(1 if not straight else .3)
        P=np.zeros((m,k,3));am=0 if straight else amp;P[:,:,0]=cx[:,None]*(1-t)+tx[:,None]*t+am*np.sin(t*9+ph[:,None])*t;P[:,:,1]=-ln[:,None]*t+.004;P[:,:,2]=q.uniform(-.02,.02,m)[:,None]+.012*np.sin(t*7+ph[:,None]);strands(P,c,r,r*.5)
J={}
fresh(4)
M=lambda:dict(moh=hairmat('moh','#b45321','#762d12',.55),moh2=hairmat('moh2','#cf7435','#9b461e',.55))
J['moh']=lambda i:(lambda m:curl([(m['moh'],.8),(m['moh2'],.2)],190,seed=i,tipw=.8,r=.0024))(M())
J['moh2']=lambda i:(lambda m:curl([(m['moh2'],.75),(m['moh'],.25)],190,seed=10+i,tipw=.8,r=.0024))(M())
J['gw']=lambda i:curl([(hairmat('gw','#f8f0de','#cbb996',.55),1.)],180,seed=20+i,tipw=.75,r=.0023,amp=.013)
def straws(cols,n,w,L,r,seed):
    q=np.random.default_rng(seed);k=5;t=np.linspace(0,1,k)[None]
    for c,part in cols:
        m=int(n*part);x0=q.normal(0,.17,m).clip(-.36,.36)*w;x1=(x0*1.2+q.normal(0,.17*w,m)).clip(-.48*w,.48*w);l=L*(1-q.random(m)**2*.55)*q.uniform(.86,.97,m);y0=-q.random(m)**2*.35*L*0;P=np.zeros((m,k,3));P[:,:,0]=x0[:,None]*(1-t)+x1[:,None]*t+.02*w*np.sin(t*5+q.uniform(0,6,(m,1)));P[:,:,1]=y0[:,None]-l[:,None]*t;P[:,:,2]=q.uniform(-.03,.03,m)[:,None];strands(P,c,r,r*.7)
J['ha']=lambda i:curl([(hairmat('ha','#c26a34','#8a4320',.8),1.)],120,w=.10,L=.14,r=.0026,tipw=.95,seed=40+i,amp=.006)
J['hb']=lambda i:curl([(hairmat('hb','#efdcb4','#cfa56c',.8),1.)],120,w=.10,L=.14,r=.0026,tipw=.95,seed=50+i,amp=.006)
J['thatch']=lambda i:straws([(hairmat('thatch','#dcc49c','#a58a62',.9),.65),(hairmat('thatch2','#b89c72','#7a6444',.9),.35)],110,.24,.46,.0042,30+i)
def brist(m,i):# needles of a bottle brush, white at the tips
    q=np.random.default_rng(60+i);n=150;k=4;t=np.linspace(0,1,k)[None];x0=q.uniform(-.17,.17,n);x1=x0*1.35+q.normal(0,.035,n);l=.5*(1-.30*q.random(n)**1.5-.35*np.abs(x0)/.2*.4);P=np.zeros((n,k,3));P[:,:,0]=x0[:,None]*(1-t)+x1[:,None]*t;P[:,:,1]=-l[:,None]*t;P[:,:,2]=q.uniform(-.04,.04,n)[:,None];strands(P,m,.0062,.0048);j=q.choice(n,85,replace=False);u=P[j][:,2:4].copy();u[:,0]=u[:,0]*.35+u[:,1]*.65;u[:,:,2]+=.012;strands(u,hairmat('frost','#ffffff','#eaf1fa',.8),.0085,.0075)
J['g1']=lambda i:brist(hairmat('g1','#2f7450','#235a42',.8),i)
J['g3']=lambda i:brist(hairmat('g3','#6d9aa0','#4a7682',.8),i)
def blade(cols,i,heads=None,n=17):
    q=np.random.default_rng(70+i);k=6;t=np.linspace(0,1,k)[None];x0=q.uniform(-.055,.055,n);x1=x0*1.1+q.normal(0,.04,n);x1=x1.clip(-.088,.088);l=.33*(1-.5*q.random(n)**1.4);P=np.zeros((n,k,3));P[:,:,0]=x0[:,None]*(1-t)+x1[:,None]*t+(x1-x0)[:,None]*.5*t*t*(t-1);P[:,:,1]=-l[:,None]*t;P[:,:,2]=np.linspace(-.03,.03,n)[:,None]
    for c,(a,b) in enumerate(cols):strands(P[c::len(cols)],hairmat('b%d'%c,a,b,.8),.0052,.0018)
    if heads:
        N=[]
        for p in P[::4]:
            e=p[-1];dd=p[-1]-p[-2];dd/=np.linalg.norm(dd)
            for j in range(16):c=e-dd*j*.006;o=q.normal(0,1,3)*.6+dd;o/=np.linalg.norm(o);N.append([c,c+o*.012,c+o*.022])
        strands(np.array(N),hairmat('hd',*heads),.0035,.0016)
J['gA']=lambda i:blade([('#d9c597','#a8905c'),('#c4ad78','#8f7848')],i)
J['gB']=lambda i:blade([('#ecd085','#bd9a4d'),('#d6b566','#a5843d')],i,('#cf9f4e','#96692b'))
J['gC']=lambda i:blade([('#b4d092','#79aa6e'),('#99bb7c','#64925c')],i,n=19)
def seedh(i):
    q=np.random.default_rng(80+i);n=26;a=q.uniform(-.55,.55,n);l=q.uniform(.075,.10,n);P=np.zeros((n,3,3));
    for k in range(3):t=k/2;P[:,k]=np.stack([.012*np.sin(a*5)+np.sin(a)*l*t,-np.cos(a)*l*t,q.uniform(-.01,.01,n)],1)
    strands(P,hairmat('u','#d8c096','#a08254'),.0042,.002)
J['seed']=seedh
# pale wool for people, dyed in the page: loose, smooth, springy
J['wa']=lambda i:curl([(hairmat('wa','#fbf8f4','#a59d95',.55),1.)],170,seed=220+i,tipw=.8,r=.0025,amp=.011)
J['wb']=lambda i:curl([(hairmat('wb','#fbf8f4','#a89f97',.55),1.)],150,seed=230+i,tipw=.55,r=.0026,amp=.004)
J['wc']=lambda i:curl([(hairmat('wc','#fbf8f4','#8f867e',.6),1.)],120,seed=240+i,tipw=.95,r=.0036,amp=.026,k=34)
SZ=dict(g1=(92,104,.46,.52),g3=(92,104,.46,.52),gA=(60,100,.20,.3333),gB=(60,100,.20,.3333),gC=(60,100,.20,.3333),seed=(60,44,.14,.1027),ha=(60,84,.10,.14),hb=(60,84,.10,.14),thatch=(94,92,.24,.46))
for n in ARG or J:locks('lock_'+n,J[n],4,*SZ.get(n,(60,184,.10,.10*184/60)))
