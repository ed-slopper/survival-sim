import json,struct,numpy as np
from PIL import Image
D='/home/user/game-plan/puppet-game-models/'
b=open(D+'models.bin','rb').read();n=struct.unpack('<I',b[:4])[0];J=json.loads(b[4:4+n]);d=b[4+n:]
T=[np.asarray(Image.open(D+t).convert('RGB')).astype(np.float32)/255 for t in J['tex']]
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def icon(k,R,out,S=384,O=96):
    m=J['models'][k];nv=m['nv'];v=np.frombuffer(d[m['v']:m['v']+nv*20],np.uint8).reshape(nv,20)
    P=np.frombuffer(v[:,:6].tobytes(),'<i2').reshape(nv,3)*np.array(m['scale'],np.float64)/ (32767 if max(m['scale'])>.001 else 1)+np.array(m['off'])
    N=np.frombuffer(v[:,8:11].tobytes(),np.int8).reshape(nv,3)/127.;UV=np.frombuffer(v[:,12:16].tobytes(),'<u2').reshape(nv,2)/65535.
    parts=[m[q] for q in('solid','cards') if m.get(q)];I=np.concatenate([np.frombuffer(d[m['i']+a*2:m['i']+(a+c)*2],'<u2') for a,c in parts]).reshape(-1,3)
    P=P@R.T;N=N@R.T;lo,hi=P[I.ravel()].min(0),P[I.ravel()].max(0);sc=S*.84/max(hi[0]-lo[0],hi[2]-lo[2]);X=(P[:,0]-(lo[0]+hi[0])/2)*sc+S/2;Y=S/2-(P[:,2]-(lo[2]+hi[2])/2)*sc;Z=P[:,1]
    zb=np.full((S,S),1e9);im=np.zeros((S,S,4),np.float32);t=T[m.get('tex',0)];h,w=t.shape[:2];L=np.array([-.5,-.6,.65]);L/=np.linalg.norm(L)
    for a,b_,c in I:
        x=X[[a,b_,c]];y=Y[[a,b_,c]];ar=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
        if abs(ar)<1e-6:continue
        x0,x1=max(0,int(x.min())),min(S-1,int(x.max())+1);y0,y1=max(0,int(y.min())),min(S-1,int(y.max())+1)
        if x1<x0 or y1<y0:continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);w1=((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/ar;w2=((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/ar;w0=1-w1-w2
        z=w0*Z[a]+w1*Z[b_]+w2*Z[c];ok=(w0>=-1e-4)&(w1>=-1e-4)&(w2>=-1e-4)&(z<zb[y0:y1+1,x0:x1+1])
        if not ok.any():continue
        u=w0*UV[a,0]+w1*UV[b_,0]+w2*UV[c,0];vv=w0*UV[a,1]+w1*UV[b_,1]+w2*UV[c,1];nn=w0[...,None]*N[a]+w1[...,None]*N[b_]+w2[...,None]*N[c]
        col=t[np.clip((vv*h).astype(int),0,h-1),np.clip((u*w).astype(int),0,w-1)];l=(.5+.7*np.clip(nn@L,0,1))[...,None]
        zb[y0:y1+1,x0:x1+1][ok]=z[ok];im[y0:y1+1,x0:x1+1][ok]=np.concatenate([np.clip(col*l*1.08,0,1),np.ones_like(l)],-1)[ok]
    q=Image.fromarray((im*255).astype(np.uint8)).resize((O,O),Image.LANCZOS);q.save(out,quality=82,method=6);return q
if __name__=='__main__':
    m=J['models']['bag'];print({k:m[k] for k in('scale','off','tex','v','i') if k in m})
    E=np.eye(3);A=[]
    for k,R in dict(bag=rot('x',.25)@rot('z',.5),spade=rot('y',-2.4)@rot('x',.1),can=rot('x',.3)@rot('z',1.1),cutting=rot('y',.4)@rot('x',.2),scrap=rot('y',.7)@rot('x',.3)@rot('z',.5),torch=rot('y',.5)@rot('x',.2),lantern=rot('x',.25)@rot('z',.4),gourd0=rot('x',.4),gourd1=rot('x',.4),gourd2=rot('x',.4),sprig=rot('x',.2),dung=rot('x',.5)).items():
        A.append(icon(k,R,'/tmp/ic1.webp'))
    s=Image.new('RGBA',(96*len(A),96));[s.paste(a,(96*i,0)) for i,a in enumerate(A)];s.save('/home/user/game-plan/puppet-game/ic.webp',quality=80,method=6)
