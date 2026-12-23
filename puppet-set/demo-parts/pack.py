import json,os,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
D='/home/user/game-plan/puppet-demo/';Q=int(sys.argv[1])if len(sys.argv)>1 else 80
fade={'home':(.16,.02),'green':(.12,.03),'grey':(.12,.03),'bare':(.12,.03),'wall0':(.42,.04),'wall1':(.42,.04)}
def grade(a):# colours of the finished picture: a little more of each colour
    c=a[...,:3];l=c.mean(2,keepdims=True);c=l+(c-l)*1.14+np.array([.008,.008,.012])*(1-l);a[...,:3]=np.clip(c,0,1);return a
pics={}
for f in sorted(os.listdir('raw')):
    if not f.endswith('.json'):continue
    n=f[:-5];j=json.load(open('raw/'+f))
    if n[:5]in('tsnow','tsoil'):continue
    a=np.asarray(Image.open(f'raw/{n}.png').convert('RGBA'),float)/255;a=grade(a.copy());fx,fy=j['fx'],j['fy'];ppt=j['ppt']
    if n=='home':ppt/=1.3**2
    if n in('green','grey','bare'):ppt/=(3.4/1.8)**2
    al=a[...,3];al[al<.02]=0
    snowy=n in('gA','gB','gC','gAl','gCl','gE','berry','berr2','dry','reed','fir','rock0','rock1','stone0','stone1','heap1','heap2','snow1')or n in fade
    if snowy:# the snow it stands in runs out softly into the snow of the land
        ys=np.arange(a.shape[0]);low=fade.get(n,(.07,0))[0]*ppt;bot=np.nonzero(al.max(1)>.1)[0].max();k=np.clip((bot-ys)/max(low,4),0,1);k=k*k*(3-2*k)
        w=np.clip((a[...,:3].min(2)-.45)/.2,0,1)if n[:4]!='heap'else np.zeros(al.shape)
        side=np.ones(a.shape[1])
        a[...,3]=al*(1-(1-k[:,None])*np.maximum(w,.0 if n[0]=='g' or n[:4]=='heap'else .85))
        # cotton in shade goes blue grey on the raw picture: lift it to the snow of the land
        if n not in fade or 1:
            z=np.clip((fy+.02*ppt-ys)/( .25*ppt),0,1)[:,None];m=w*(1-z)*.55
            a[...,:3]=a[...,:3]*(1-m[...,None])+np.array([.90,.93,.975])*m[...,None]
    im=Image.fromarray((np.clip(a,0,1)*255).round().astype('uint8'))
    if j['mirror']:im=im.transpose(0);fx=im.width-fx
    b=Image.fromarray(((np.asarray(im)[...,3]>5)*255).astype('uint8')).getbbox();im=im.crop(b);fx-=b[0];fy-=b[1];pics[n]=[im,fx,fy,ppt]
def small(n,w,h,draw,ppt,fx=.5,fy=.5):
    s=6;i=Image.new('RGBA',(w*s,h*s),(0,0,0,0));draw(ImageDraw.Draw(i),s);i=i.resize((w,h),3);pics[n]=[i,w*fx,h*fy,ppt]
def blob(c,d,h):return lambda g,s:(g.ellipse([2*s,3*s,20*s,19*s],fill=d),g.ellipse([3*s,2*s,18*s,16*s],fill=c),g.ellipse([5*s,4*s,11*s,8*s],fill=h))
small('bit0',22,21,blob((236,241,250,255),(184,198,224,255),(255,255,255,255)),130);small('bit1',22,21,blob((92,60,42,255),(56,34,24,255),(122,84,60,255)),130);small('bit2',22,21,blob((206,176,110,255),(150,118,66,255),(236,214,160,255)),130)
small('flake',14,14,lambda g,s:g.ellipse([s,s,13*s,13*s],fill=(255,255,255,245)),130)
small('drop',16,24,lambda g,s:(g.polygon([(8*s,1*s),(2.6*s,13*s),(13.4*s,13*s)],fill=(120,184,226,255)),g.ellipse([2*s,9*s,14*s,22*s],fill=(120,184,226,255)),g.ellipse([4*s,12*s,8*s,17*s],fill=(232,246,255,255))),130)
def star(g,s):
    import math;P=[]
    for i in range(8):r=(13 if i%2==0 else 4.2)*s;a=i*math.pi/4;P.append((14*s+r*math.cos(a),14*s+r*math.sin(a)))
    g.polygon(P,fill=(226,178,52,255));g.polygon([(14*s,14*s),P[6],P[7]],fill=(250,222,130,255));g.polygon([(14*s,14*s),P[4],P[5]],fill=(250,222,130,255))
small('spark',28,28,star,128)
need=json.load(open('need.json'));A={}
al=dict(under1='berry',under4='berr2',under3='fir',fern='fir',under2='dry',toad='dry',flowV='berry',flowR='dry',flowO='dry',tuftB='gB',stone2='stone0',leaf1='gA',leaf2='gA',g1t='gA',g2t='gB',g3t='gC',g4t='gC',g5t='gA',g1l='gAl',g2l='gAl',g3l='gCl',g4l='gCl',g5l='gAl',g1e='gE',g2e='gE',g3e='gE',g4e='gE',g5e='gE',wall1='wall0',rock1='rock0',grey='green',grow2='lamp',grow1='grow0')
for t in('front','back','side'):
    for k in'T0123':al[t+k]=t+'S'
    if t+'S'not in pics:al[t+'S']='frontS'
for b in('goat','hen'):
    for k in'T0123EF':al[b+k]=b+'S'
# pack: two sheets of 2048
S=2048;ims=sorted(pics,key=lambda n:-pics[n][0].height);place={};sheets=[]
class Sky:
    def __init__(s):s.h=[(0,0,S)]
    def put(s,w,h,lim):
        best=None
        for i in range(len(s.h)):
            x=s.h[i][0]
            if x+w>S:continue
            y=0;j=i
            while j<len(s.h)and s.h[j][0]<x+w:y=max(y,s.h[j][1]);j+=1
            if y+h<=lim and(best is None or(y+h,x)<(best[1]+h,best[0])):best=(x,y)
        if not best:return None
        x,y=best;n=[]
        for a,b,c in s.h:
            e=a+c
            if e<=x or a>=x+w:n.append((a,b,c));continue
            if a<x:n.append((a,b,x-a))
            if e>x+w:n.append((x+w,b,e-x-w))
        n.append((x,y+h,w));n.sort();s.h=n;return best
L=[1792,2048];sk=[Sky(),Sky()]
for n in ims:
    w,h=pics[n][0].size
    for k in(0,1):
        p=sk[k].put(w+6,h+6,L[k])
        if p:place[n]=(k,p[0]+3,p[1]+3);break
    else:raise SystemExit('full '+n)
H=[0,0]
for n,(k,x,y)in place.items():H[k]=max(H[k],y+pics[n][0].height+3)
H=[max(64,-(-h//64)*64)for h in H];out={};tot=0
for k,f in enumerate('ab'):
    o=Image.new('RGBA',(S,H[k]))
    for n,(q,x,y)in place.items():
        if q==k:o.paste(pics[n][0],(x,y))
    a=np.asarray(o).copy();a[a[...,3]==0]=0;o=Image.fromarray(a);o.save(D+f+'.webp',quality=Q,method=6,alpha_quality=70);tot+=os.path.getsize(D+f+'.webp')
for n,(im,fx,fy,ppt)in pics.items():k,x,y=place[n];out[n]=[k,x,y,im.width,im.height,round(fx,1),round(fy,1),round(ppt,2)]
for _ in range(2):
    for a,b in al.items():
        if a not in out and b in out:out[a]=out[b]
miss=[n for n in need if n not in out]
for n in miss:out[n]=out['gA']
print('missing',miss,'sheets',H,'bytes',tot,'pics',len(pics))
open(D+'sheets.js','w').write('const SHEETS='+json.dumps(dict(s=out,n=[['a',S,H[0]],['b',S,H[1]]]),separators=(',',':'))+';\n')
# ground: cotton snow and earth, made to repeat
def seam(n):
    g=np.asarray(Image.open(f'raw/{n}.png').convert('L').resize((640,640),3),float)
    g-=np.asarray(Image.fromarray(g.astype('uint8')).filter(ImageFilter.GaussianBlur(90)),float)-128
    m=128;t=np.clip(np.arange(m)/m,0,1);t=t*t*(3-2*t);a=g[:512,:].copy();a[:m]=g[:m]*t[:,None]+g[512:640]*(1-t[:,None]);b=a[:,:512].copy();b[:,:m]=a[:,:m]*t+a[:,512:640]*(1-t);b-=b.mean();return b
if os.path.exists('raw/tsoil.png'):
    a=seam('tsnow');b=seam('tsoil');a*=11/max(1,a.std());b*=26/max(1,b.std());print('ground std',a.std(),b.std());c=np.clip(np.concatenate([a,b],1)+128,0,255).astype('uint8')
else:c=np.full((512,1024),128,'uint8')
Image.fromarray(c).convert('RGB').save(D+'c.webp',quality=62,method=6);print('c',os.path.getsize(D+'c.webp'))
