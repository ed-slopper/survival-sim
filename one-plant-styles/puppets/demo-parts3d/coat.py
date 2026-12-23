# wool, feathers and hair as evenly spread locks on a body
def coat(o,N,L,w,mat_,flow,seed=0,spread=.5,occ=(.45,1.),amp=.02,kk=4,tw=.28,mask=None,grav=.25,wild=.14,var=8,nsoft=.8,up=.25,taper=(1,.9)):
    q=np.random.default_rng(seed);p,n=surf(o,30000,mask);sel=[0];D=np.full(len(p),9.)
    for _ in range(N-1):D=np.minimum(D,((p-p[sel[-1]])**2).sum(1));sel.append(int(D.argmax()))
    for a,nn in zip(p[sel],n[sel]):
        fl=np.array(flow(a)if callable(flow)else flow,float);fl/=np.linalg.norm(fl)+1e-9;fl=fl-nn*min(0,fl@nn);d=nn*spread+fl/(np.linalg.norm(fl)+.25)+q.normal(0,wild,3);d/=np.linalg.norm(d);l=L*q.uniform(.85,1.2);h=q.uniform(0,6.28);P=[]
        for i in range(kk):t=i/(kk-1);P.append(a-nn*.012+d*l*t+np.array([0,0,-1])*l*grav*t*t+amp*t*np.array([math.sin(t*8+h),math.cos(t*7+h),.3*math.sin(t*6+h)]))
        s=np.cross(nn,d);s/=np.linalg.norm(s)+1e-9;k=q.normal(0,tw);s=s*math.cos(k)+np.cross(d,s)*math.sin(k)
        card(P,s,w*q.uniform(.85,1.15),int(q.integers(0,var)),nn*nsoft+np.array([0,0,up]),occ,mat_,taper)
