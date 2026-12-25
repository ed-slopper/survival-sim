# The knitted frame round everything you glance at: toolbar, clock, hearts, cards, labels. Run: python3 knit.py [folder]
# Every stitch is drawn by hand below (0 = the dark gap, 5 = where the light falls) and laid in whole; the middle of each edge holds whole
# stitches only, so the edge can repeat for ever and never cuts one. skin.js rounds the boxes to whole tiles, so they are never stretched.
import numpy as np, os, sys, json
from PIL import Image
UI=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
hx=lambda c:[int(c[i:i+2],16) for i in(1,3,5)]
YARN={'tobacco':('#1c0f14','#341d1a','#593424','#80502f','#a56e3e','#c99359'),'rust':('#1d0d12','#3d181a','#642721','#8a3a28','#ab5333','#c97a52'),
 'moss':('#12130f','#232718','#3a4024','#555c30','#737a42','#979a5f'),'coal':('#120e18','#221d2b','#352f3f','#4d4655','#6b6370','#8f8790'),
 'ochre':('#22130f','#4c2c17','#7d4d1d','#ad7527','#d49b3a','#f0c566'),'oat':('#20151a','#43302c','#6d5543','#967b5c','#b89d74','#d6c096'),
 'ink':('#130e1e','#181226','#1d162d','#221a34','#281f3c','#2e2444'),'peat':('#160e14','#2a1c1e','#432c28','#5f4233','#7e5c44','#a07d5c')}
Y={k:np.array([hx(c) for c in v]) for k,v in YARN.items()}
T=lambda s:np.array([[int(c) if c!='.' else -1 for c in r] for r in s.split()])
# stocking stitch: two arms, tips tucked under the row above, point lying over the row below
V8=T('32131221 44020331 35313421 14534311 11443111')
V6=T('313121 430331 353421 134311')
class Rag:
    def __init__(s,w,h):s.w,s.h=w,h;s.p=np.zeros((h,w,4),np.uint8);s.t=np.full((h,w),-1);s.y=np.zeros((h,w),int);s.n=[]
    def yi(s,n):
        if n not in s.n:s.n.append(n)
        return s.n.index(n)
    def put(s,t,x,y,yarn,v=0):
        """one stitch. v: -1 a duller bit of yarn, 1 a brighter one"""
        t=t.copy();
        if v>0:t[t==3]=4
        if v<0:t[t>=4]-=1
        for j in range(t.shape[0]):
            for i in range(t.shape[1]):
                a,b=y+j,x+i
                if t[j,i]>=0 and 0<=a<s.h and 0<=b<s.w:s.t[a,b]=t[j,i];s.y[a,b]=s.yi(yarn)
    def fill(s,x0,y0,x1,y1,t,yarn):s.t[y0:y1,x0:x1]=t;s.y[y0:y1,x0:x1]=s.yi(yarn)
    def img(s):
        o=np.zeros((s.h,s.w,4),np.uint8)
        for i,n in enumerate(s.n):m=(s.t>=0)&(s.y==i);o[m,:3]=Y[n][np.clip(s.t[m],0,5)];o[m,3]=255
        return o
def vary(i,j,s=0):return[0,0,1,0,-1,0,0,1,-1,0,0][(i*7+j*4+s)%11]
def fin(o,c,sh=3,cut=2):
    """round the corners off, dark line round the outside, thickness below, shadow under it"""
    h,w=o.shape[:2];r=np.zeros((h+sh,w,4),np.uint8);r[:h]=o
    def off(x,y,k):
        a,b=min(x,w-1-x),min(y,h-1-y)
        return a+b<k if k<5 else a<k and b<k and (k-a-.5)**2+(k-b-.5)**2>k*k
    ins=lambda x,y:0<=x<w and 0<=y<h and not off(x,y,cut)
    for y in range(h):
        for x in range(w):
            if off(x,y,cut):r[y,x]=0
            elif not(ins(x-1,y) and ins(x+1,y) and ins(x,y-1) and ins(x,y+1)):r[y,x]=(24,13,20,255)
    for y in range(h+sh):
        for x in range(w):
            if r[y,x,3]==0:
                for d,a in((1,150),(2,115),(3,60)):
                    if 0<=y-d<h and d<=sh and r[y-d,x,3]==255 and not(ct:=(c[0]<=x<w-c[0] and c[1]<=y<h-c[1])):r[y,x]=(18,9,24,a);break
    return r
def light(o,c):
    """the band is thick: a little light along the top, a little shade along the bottom and the inner foot"""
    h,w=o.shape[:2];f=o.astype(float)
    for d,k in((1,1.14),(2,1.06)):f[d,:,:3]*=k
    for d,k in((1,.66),(2,.84)):f[h-1-d,:,:3]*=k
    f[1:h-1,1,:3]*=1.06;f[1:h-1,w-2,:3]*=.8
    return np.clip(f,0,255).astype(np.uint8)
def hollow(R,c):R.t[c[1]:R.h-c[1],c[0]:R.w-c[0]]=-1
# ---- the knits. each: c=(side,top) thickness, m=(mid width, mid height)
def stocking(m,yarn=lambda i,j,n,k:'tobacco',rows=2,V=V8,cols=1,cord=0,cyarn='tobacco'):
    # cord: the outer edge is finished with a thin twisted cord, this many px thick
    ph,pw=V.shape;e=1+cord;c=(e+pw*cols,e+ph*rows);w,h=2*c[0]+m[0],2*c[1]+m[1];R=Rag(w,h);n,k=(w-2*e)//pw,(h-2*e)//ph
    if cord:
        R.fill(0,0,w,h,1,cyarn)
        for y in range(h):
            for x in range(w):
                a,b=min(x,w-1-x),min(y,h-1-y);d=min(a,b)-1
                if 0<=d<cord:
                    hor=b<=a;u,L=(x-e,4) if hor else (y-e,ph);far=(y>h/2) if hor else (x<w/2)
                    q=(u+(d if far else -d))%L;R.t[y,x]=[1,3,4,3,2][q] if L==5 else [1,3,4,3][q]
    for j in range(k):
        for i in range(n):R.put(V,e+i*pw,e+j*ph,yarn(i,j,n,k),vary(i,j))
    hollow(R,c);return R,c
R8=T('13130211 04403301 13534201 00343001')   # a raised rib and the sunk rib beside it
R8[:,0]=R8[:,6]=[1,0,1,0];R8[:,7]=[0,1,0,1]
G8=T('.')
def tipped(m,main='coal',tip='ochre',rows=2):
    # the first row in, all the way round, is a second yarn
    return stocking(m,lambda i,j,n,k:tip if min(j,k-1-j)==0 or (min(i,n-1-i)==0) else main,rows)
def ribbed(m,rows=2,yarn='moss',edge=1):
    return stocking(m,lambda *a:yarn,rows,R8)
def rope(m,yarn='oat',P=8,th=8,bed='peat',rim=2):
    """two strands twisted round each other, lying on a sunk bed, carried round each corner in one piece"""
    c=(rim*2+th,)*2;w,h=2*c[0]+m[0],2*c[1]+m[1];R=Rag(w,h);n=c[0];mid=rim+th/2;rad=n-mid;arc=P*max(1,round(rad*np.pi/2/P+.15))
    A=[m[0],arc,m[1],arc,m[0],arc,m[1],arc];S=np.cumsum([0]+A)
    for y in range(h):
        for x in range(w):
            X,Yy=x+.5,y+.5;L,Ri,U,D=X<n,X>w-n,Yy<n,Yy>h-n
            if not(L or Ri or U or D):continue
            if (L or Ri)and(U or D):
                cx=n if L else w-n;cy=n if U else h-n;dx,dy=X-cx,Yy-cy;r=np.hypot(dx,dy);v=n-r
                a=np.arctan2(dy,dx);q={(0,1):0,(1,1):1,(1,0):2,(0,0):3}[(int(Ri),int(U))]
                f={0:(a+np.pi)/(np.pi/2),1:(a+np.pi/2)/(np.pi/2),2:a/(np.pi/2),3:(a-np.pi/2)/(np.pi/2)}[q];u=S[[7,1,3,5][q]]+f*arc
            elif U:u=S[0]+X-n;v=Yy
            elif Ri:u=S[2]+Yy-n;v=w-X
            elif D:u=S[4]+w-n-X;v=h-Yy
            else:u=S[6]+h-n-Yy;v=X
            k=(v-rim)/th                    # 0 outside .. 1 inside, across the rope
            if v<-.2:continue
            if k<0 or k>1:           # purl bumps of the ground it lies on
                R.t[y,x]=3 if int(u)%2==0 and (0<=v<rim-.9 or k>1) else 1;R.y[y,x]=R.yi(bed);continue
            b=2*k-1;ph=(u/P+.5*np.sin(b*1.35)*1.05)%1;i=int(np.floor(u/P+.5*np.sin(b*1.35)*1.05))
            e=2*ph-1;ro=np.sqrt(max(0,1-e*e))*np.sqrt(max(0,1-b*b*.86))   # how high the strand stands here
            # which way the top of the strand faces, on the screen
            nu,nv=e,b
            if (L or Ri)and(U or D):out=(dx/r,dy/r)
            else:out=(0,-1) if U else (1,0) if Ri else (0,1) if D else (-1,0)
            al=(-out[1],out[0]);N=(al[0]*nu-out[0]*nv,al[1]*nu-out[1]*nv);l=-(N[0]*.45+N[1]*.8)
            t=1.0+2.6*ro+l*1.5
            if int(np.floor((ph*P)-(.5 if 0 else 0)+k*2))%3==0 and ro>.45:t-=.8   # the ply of the yarn
            if ro<.36:t=0
            t+=[0,.25,-.25,.1,-.15,.2][i%2+0]
            R.t[y,x]=int(np.clip(round(t),0,5));R.y[y,x]=R.yi(yarn)
    return R,c

# ---- the knits on offer: name -> (big for toolbar and cards, small for labels, corner cut)
CB,CS=[int(c) for c in os.environ.get('CORD','2,2').split(',')]
KN=dict(
 stocking=(lambda m:stocking(m,cord=CB),lambda m:stocking(m,rows=1,cord=CS),3),
 cable=(lambda m:rope(m,'oat',8,8),lambda m:rope(m,'oat',6,5,rim=2),7),
 rib=(lambda m:ribbed(m,2,'rust'),lambda m:ribbed(m,1,'rust'),2),
 twocolour=(lambda m:stocking(m,lambda i,j,n,k:'rust' if (i+j)%2 else 'peat'),lambda m:stocking(m,lambda i,j,n,k:'rust' if (i+j)%2 else 'peat',1),2),
 tipped=(lambda m:tipped(m),lambda m:tipped(m,rows=1),2))
def lining():  # the quiet dark knit inside, 24 x 25
    R=Rag(24,25)
    for j in range(5):
        for i in range(3):R.put(V8,i*8,j*5,'ink',vary(i,j,3))
    o=R.img();return o
def slot(lit):
    """a pocket let into the knitting, 22 x 22. lit: the one in your hand, 30 x 30 with a collar of bright yarn"""
    n=30 if lit else 22;o=np.zeros((n,n,4),np.uint8);q=4 if lit else 0
    def inn(x,y,m,k):return m<=x<n-m and m<=y<n-m and min(x-m,n-m-1-x)+min(y-m,n-m-1-y)>=k
    for y in range(n):
        for x in range(n):
            if inn(x,y,q,2):
                if lit:
                    r=((x-14.5)**2+(y-14)**2)**.5;c=hx('#fbd98a') if r<5.2 else hx('#efb653') if r<8.2 else hx('#d18a35') if r<10.8 else hx('#a7622a')
                    if (x+y)%2 and 4.6<r<5.8:c=hx('#f6c96f')
                    if (x+y)%2 and 7.6<r<8.8:c=hx('#e2a244')
                else:
                    c=hx('#100b1a') if y<q+3 else hx('#17111f') if y<q+6 else hx('#1d1628')
                    if y<n-4 and y>4 and (x-y)%4==0:c=[v+4 for v in c]
                edge=not(inn(x-1,y,q,2) and inn(x+1,y,q,2) and inn(x,y-1,q,2) and inn(x,y+1,q,2))
                if edge:c=hx('#0b0713') if y<n//2 or x<n//2 and y<n-4 else hx('#3b3050')
                if lit and edge:c=hx('#5c2f16')
                o[y,x]=(*c,255)
    if lit:   # the collar: a cord of bright yarn, twisted, all the way round in one piece
        R,c=rope((18,18),'ochre',6,4,'ochre',1);R.t[R.t==0]=1;R.t[(R.t>1)&(R.t<5)]+=1;f=fin(R.img(),c,0,4)[:n,:n];m=(R.t>=0)&(f[:,:,3]>0)
        for y in range(n):
            for x in range(n):
                if m[y,x] and not inn(x,y,5,1):o[y,x]=f[y,x]
    return o
def main(out):
    os.makedirs(out,exist_ok=True);css=[];S=lambda n,a:Image.fromarray(a).save(out+n+'.png',optimize=True)
    S('lining',lining());S('slot',slot(0));S('slot_on',slot(1))
    for n,(big,small,cut) in KN.items():
        p=5 if n in('stocking','twocolour','tipped') else 8 if n=='cable' else 4;P2=2 if n=='twocolour' else 1;v=[]
        for tag,f,m in(('',big,(24 if n!='twocolour' else 48,p*5 if p==5 else 24)),('c',big,(24 if n!='twocolour' else 48,p*2)),('s',small,(16,p*P2) if n!='cable' else (12,6))):
            R,c=f(m);S(n+tag,fin(light(R.img(),c),c,3,cut if not(tag=='s' and cut>5) else 6))
            v.append(f"--k{tag}:url(mix/knit/{n}{tag}.png);--k{tag}w:{m[0]};--k{tag}h:{m[1]}"+('' if tag=='c' else f";--k{tag}x:{c[0]};--k{tag}y:{c[1]}"))
        css.append((n,';'.join(v)))
    return css
def dial(src='dug',out=UI+'/mix/'):
    """the clock: same faces and hands as before, a cord round the outside, a solid edge round the face (it used to be broken into dashes)"""
    im=np.array(Image.open(f'{UI}/{src}/dial.png').convert('RGBA'));W=np.array([hx(c) for c in('#1c0f14','#4a2b18','#7a4c1f','#a87329','#cf9a3f','#eac272')])
    for q in range(24):
        f=im[:,q*32:q*32+32]
        for y in range(32):
            for x in range(32):
                r,g,b,a=[int(v) for v in f[y,x]]
                if a and g>r and b>=r and r<60 and g<80:k=(g+b)/90;f[y,x,:3]=[min(255,34*k),min(255,26*k),min(255,52*k)]
        o=f.copy()
        for y in range(32):
            for x in range(32):
                dx,dy=x-15.5,y-15.5;d=np.hypot(dx,dy)
                if 11.9<d<=16.1:
                    v=(d-12)/3.2;u=(np.arctan2(dy,dx)/(2*np.pi)*20+v*.75)%1
                    t=0 if d>15.2 or u<.17 else 2.2+1.5*np.sin(np.pi*(u-.17)/.83)+(-(dx*.45+dy*.8)/d)*(v-.45)*2.4
                    o[y,x]=(*[int(c) for c in W[int(np.clip(round(t),0,5))]],255)
                elif d>16.1:o[y,x]=0
                elif 7.4<d<=8.5:
                    hand=max(int(f[y,x,0]),1)>200 and int(f[y,x,2])>200 or (int(f[y,x,0])<60 and d<8.3 and q>5 and q<20 and int(f[y,x,2])<40)
                    if not hand:o[y,x]=(*((122,74,38) if dx+dy<0 else (88,50,30)),255)
        im[:,q*32:q*32+32]=o
    Image.fromarray(im).save(out+'dial.png',optimize=True)
if __name__=='__main__':
    for n,v in main(sys.argv[1] if len(sys.argv)>1 else UI+'/mix/knit/'):print(f'html[data-ui=mix][data-knit={n}]{{{v}}}')
    dial()
