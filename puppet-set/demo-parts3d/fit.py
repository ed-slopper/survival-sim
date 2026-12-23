import numpy as np
d=np.load('tone.npz');c,o=d['c'].astype(float),d['o'].astype(float)
A=np.array([[.842479062253094,.0784335999999992,.0792237451477643],[.0423282422610123,.878468636469772,.0791661274605434],[.0423756549057051,.0784336,.879142973793104]])
B=np.linalg.inv(A)
def f(x,deg=6):return None
lo,hi=-12.47393,4.026069
def enc(c,M):return np.clip((np.log2(np.maximum(c@M.T,1e-10))-lo)/(hi-lo),0,1)
from itertools import product
x=enc(c,A)
# curve from greys, then matrix out by least squares, then curve again
g=np.abs(c-c.mean(1,keepdims=True)).max(1)<1e-5*c.max(1);cur=None
def V(x,n=8):return np.stack([x**i for i in range(n)],-1)
k=np.linalg.lstsq(V(x[g][:,0]),o[g][:,0],rcond=None)[0]
for it in range(1):
    y=np.clip(V(x)@k,0,None);
    for name,pw in(('direct',1),('lin2.2',2.2),('lin2.4',2.4)):
        Y=y**pw;O=o**pw;M=np.linalg.lstsq(Y,O,rcond=None)[0];p=np.clip(Y@M,0,1)**(1/pw);e=np.abs(p-o);print(name,'mean',e.mean(),'99%',np.quantile(e,.99));print(np.round(M.T,4).tolist())
print('curve',[round(float(v),4)for v in k])
i=np.argsort(c[g][:,0]);
for v in(.01,.05,.18,.5,1,2,4):print(v,round(float(np.interp(v,c[g][i,0],o[g][i,0])),3))
print('----')
gx,gy=x[g][:,0],o[g][:,0];j=np.argsort(gx);gx,gy=gx[j],gy[j];print('range',gx.min(),gx.max(),gy.min(),gy.max())
for v in np.linspace(.2,.98,14):print(round(v,2),round(float(np.interp(v,gx,gy)),4),end=' | ')
print()
yl=np.interp(x,gx,gy)
for pw in(1,2.2,2.4):
    Y=yl**pw;O=o**pw;M=np.linalg.lstsq(Y,O,rcond=None)[0];p=np.clip(Y@M,0,1)**(1/pw);e=np.abs(p-o);print(pw,'mean',e.mean(),'99%',np.quantile(e,.99),np.round(M.T,4).tolist())
# smooth curve by polynomial on [.3,1]
m=(gx>.3);k=np.polyfit(gx[m]-.6,gy[m],6);print('poly',np.round(k,4).tolist(),np.abs(np.polyval(k,gx[m]-.6)-gy[m]).max())
print('=====')
best=None
from itertools import product
X=gx[::7];Y=gy[::7];P=np.array([16.,.6,1.,1.]);
def F(P,x):a,b,cc,s=P;return np.minimum(1,s/(1+np.exp(-a*(x-b)))**cc)
q=np.random.default_rng(0);E=lambda P:np.mean((F(P,X)-Y)**2)
e=E(P);st=np.array([3,.05,.4,.03])
for i in range(40000):
    Q=P+q.normal(0,1,4)*st*(.02+.98*(1-i/40000)**3)
    if Q[2]<=0:continue
    w=E(Q)
    if w<e:e,P=w,Q
print(P.round(4).tolist(),e**.5,np.abs(F(P,X)-Y).max())
p=np.clip(F(P,x)@np.linalg.lstsq(F(P,x),o,rcond=None)[0],0,1);print(np.abs(p-o).mean(),np.round(np.linalg.lstsq(F(P,x),o,rcond=None)[0].T,4).tolist())
