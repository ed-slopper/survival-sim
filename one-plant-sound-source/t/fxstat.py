import sys,glob,os,re;sys.path.insert(0,'t');import an,numpy as np,collections
R=collections.defaultdict(list)
for p in sorted(glob.glob('/home/user/game-plan/one-plant/audio/fx/*.ogg')):
  a=an.load(p);n=os.path.basename(p)[:-4].rsplit('_',1)[0];R[n].append((an.lufs(a),abs(a).max(),an.attack(a)[1],a.shape[1]/44100,an.spec(a)[1],abs(a[:,0]).max(),abs(a[:,-1]).max()))
print('name n lufs peak attack_ms len centroid edges');slow=[]
for n,v in R.items():
  v=np.array(v);print(n,len(v),v[:,0].round().astype(int).tolist(),'pk',round(v[:,1].max(),2),'att',v[:,2].round().astype(int).tolist(),'len',v[:,3].round(2).tolist(),'hz',int(v[:,4].mean()),'edge',round(v[:,5:].max(),3))
