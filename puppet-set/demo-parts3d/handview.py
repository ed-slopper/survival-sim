import sys;ARG=sys.argv[1:]
exec(open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/lib3.py').read());exec(open(HERE+'hand3.py').read())
fresh(4);V,F,B,wt,N=hand_shape();print(len(V),V.min(0),V.max(0),{k:np.round(v[1],3)for k,v in B.items()});hs=mat('hskin','#eeb08c',.55,'#e29c78',5,.05,60,.1,.15)
i=0;POSE.pop('open');POSE.pop('flat');bar=mat('bar','#9a6a3e',.6);BR={}
for r_ in(.028,.022,.010):
    a_,c_=grip(V,B,wt,r_);print(r_,{k:round(float(v),2)for k,v in a_.items()},np.round(c_,3));POSE['g%g'%r_]=a_;BR['g%g'%r_]=(r_,c_)
for n,a in POSE.items():
    for r in(0,1,2):
        P=hand_pose(V,B,wt,a);R=np.array(Euler((0,0,(-1.9,1.2,.2)[r])).to_matrix());o=mesh('h',[tuple(p)for p in P@R.T+np.array([i*.36,0,-r*.36])],F,hs);
        if n in BR:q=[Vector(R@(BR[n][1]+np.array([0,y,0])))+Vector((i*.36,0,-r*.36))for y in(-.16,.16)];tube(q,BR[n][0],bar,4)
        [setattr(p,'use_smooth',True)for p in o.data.polygons]
    i+=1
shot('view_hand',480,(-.2,i*.36-.16,-1.05,.12),1,spp=16,k=1.2,el=0,floor=False)
