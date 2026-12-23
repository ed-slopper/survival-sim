# all finished models into models.bin and one or two pictures
import json,os,struct,sys,numpy as np
from PIL import Image
O='/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/out/';D=os.environ['D'];os.makedirs(D,exist_ok=True);PICK=os.environ.get('PICK','').split()# D: folder to write to, must be named, PICK: names of the models
LIVE=[n for n in PICK if json.loads(str(np.load(O+n+'.npz')['meta']))['lit']==1]if PICK else['player','goat','hen','spade','can','cutting','bag'];Q=int(os.environ.get('Q',82))
DEMO='bag bare berry can cutting dry goat green grey grow0 grow1 grow2 heap1 heap2 hen home lamp player reed rock0 rock1 snow1 spade stone0 tuftA tuftB tuftC tuftE tuftL wall0 wall1'.split()
names=PICK or DEMO
groups=[[n for n in names if n in LIVE],[n for n in names if n not in LIVE]]
BE='player spade can cutting bag scrap torch lantern sprig goat hen horse cow donkey pig dog fox rabbit hare frog owl bird bee spoon ladle stick'.split()
if PICK:groups=[[n for n in names if n.split('/')[-1]in BE],[n for n in names if n.split('/')[-1]not in BE+['folk']],[n for n in names if n.split('/')[-1]=='folk']]# one picture for all that lives and what it holds, one for the set
tex=[];where={}
def fit(G,W):# shelves, tall ones first
    G=sorted(G,key=lambda n:-Image.open(O+n+'_t.png').height);free=[(0,0,W,4096)];pos={};H=0
    for n in G:
        w,h=Image.open(O+n+'_t.png').size;c=[(y,x,i)for i,(x,y,a,b)in enumerate(free)if a>=w and b>=h]
        if not c:raise SystemExit('no room '+n)
        y,x,i=min(c);X,Y,a,b=free.pop(i);pos[n]=(X,Y);H=max(H,Y+h);free+=[(X+w,Y,a-w,h),(X,Y+h,a,b-h)]
    return pos,H
for G in groups:
    if not G:continue
    k=len(tex);ws=[Image.open(O+n+'_t.png').size for n in G];best=None
    for W in(1024,1536,2048):
        try:p,H=fit(G,W)
        except SystemExit:continue
        if H<=2048 and(best is None or W*H<best[1]*best[2]):best=(p,W,H)
    p,W,H=best;H=-(-H//4)*4;im=Image.new('RGBA',(W,H),(120,110,100,255))
    for n in G:im.paste(Image.open(O+n+'_t.png'),p[n]);where[n]=(k,p[n],Image.open(O+n+'_t.png').size,W,H)
    f='m%d.webp'%k;im.save(D+f+'.tmp',format='WEBP',quality=Q,method=6,alpha_quality=80,exact=True);os.replace(D+f+'.tmp',D+f);tex.append(f);print(f,W,H,os.path.getsize(D+f))
HELD=json.load(open(O+'held.json'))
data=bytearray();models={}
def add(a):
    while len(data)%4:data.append(0)
    o=len(data);data.extend(a.tobytes());return o
def order(T,n):# neighbours close together, good for the vertex cache
    return T
for n in where:
    k,(x,y),(w,h),W,H=where[n];z=dict(np.load(O+n+'.npz'));m=json.loads(str(z['meta']))
    if os.path.exists(O+n.split('/')[-1]+'_moves.npz'):q=dict(np.load(O+n.split('/')[-1]+'_moves.npz'));m['moves']=json.loads(str(q.pop('meta')));m['bones']=[dict(n=a,p=b,at=c)for a,b,c in json.loads(str(q.pop('bones')))]if'bones'in q else m['bones'];z.update(q)
    P=z['P'];lo,hi=P.min(0),P.max(0);off=(lo+hi)/2;sc=np.maximum((hi-lo)/2,1e-4);nv=len(P);assert nv<65536
    V=np.zeros(nv,np.dtype([('p','<i2',3),('a','u1'),('b','u1'),('n','i1',3),('w','u1'),('uv','<u2',2),('x','u1',4)]));assert V.itemsize==20
    V['p']=np.round((P-off)/sc*32767);V['a']=z['A'];V['b']=z['B'];V['n']=np.clip(np.round(z['N']*127),-127,127);V['w']=np.clip(z['Wt'],0,255)
    U=z['U'];V['uv']=np.stack([np.clip((x+U[:,0]*w)/W,0,1)*65535,np.clip((y+U[:,1]*h)/H,0,1)*65535],1).round();V['x']=np.clip(z['X'],0,255);T=z['T'].astype('<u2');ns=int(z['ns'])
    e=dict(tex=k,v=add(V),nv=nv,i=add(T.ravel()),solid=[0,ns*3],cards=[ns*3,(len(T)-ns)*3],scale=[round(float(q),6)for q in sc],off=[round(float(q),6)for q in off],lit=m['lit'],bones=[dict(n=b['n'],p=b['p'],at=[round(q,5)for q in b['at']])for b in m['bones']],moves={},box=[[round(float(q),3)for q in lo],[round(float(q),3)for q in hi]])
    for q,v in m['moves'].items():e['moves'][q]=dict(v,q=add(np.round(z['Q_'+q]*32767).astype('<i2')),root=add(np.round(z['R_'+q]*8192).astype('<i2')))
    n=n.split('/')[-1]
    if n in HELD:e['held']=HELD[n]
    if m.get('glow'):e['glow']=m['glow']
    if m.get('parts'):e['parts']=m['parts'];e['rig']='player';e.update({a:m[a]for a in('kinds','eyes','grp')if a in m})
    if m.get('seat'):e['mount']=m['seat']
    if m.get('mouth'):e['mouth']=[round(v,3)for v in m['mouth']]
    models[n]=e;print(n,'corners',nv,'triangles',len(T))
j=json.dumps(dict(tex=tex,models=models),separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4+0)
open(D+'models.bin.tmp','wb').write(struct.pack('<I',len(j))+j+bytes(data));os.replace(D+'models.bin.tmp',D+'models.bin');print('models.bin',4+len(j)+len(data))

