import json,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
P='pc/'
old=json.loads(open('old_sheets.js').read()[len('const SHEETS='):].strip().rstrip(';'));ob=[Image.open('old_big.png'),Image.open('old_small.png')]
def grade(im,mul=(1,.9,.72),sat=.62,dark=.9):
  a=np.asarray(im.convert('RGBA')).astype(np.float32);c=a[...,:3]/255;l=(c*[.3,.59,.11]).sum(-1,keepdims=True);c=(l+(c-l)*sat)*np.array(mul)*dark;a[...,:3]=np.clip(c,0,1)*255;return Image.fromarray(a.astype(np.uint8),'RGBA')
def size(im,k):
  w,h=max(1,round(im.width*k)),max(1,round(im.height*k));a=np.asarray(im).astype(np.float32);al=a[...,3:]/255;pm=np.concatenate([a[...,:3]*al,a[...,3:]],-1)
  ch=[np.asarray(Image.fromarray(pm[...,i]).resize((w,h),Image.LANCZOS)) for i in range(4)];A=np.clip(ch[3],0,255);o=np.stack([np.clip(ch[i]/np.maximum(A/255,1/255),0,255) for i in range(3)]+[A],-1);return Image.fromarray(o.astype(np.uint8),'RGBA')
class S:pass
def piece(name,f,ppt,k,ax,ay,im=None,fadeB=0):
  s=S();im=im or Image.open(P+f+'.png').convert('RGBA');a=np.asarray(im).copy();a[a[...,3]<6]=0;im=Image.fromarray(a,'RGBA');b=im.getbbox();b=(max(0,b[0]-2),max(0,b[1]-2),min(im.width,b[2]+2),min(im.height,b[3]+2));c=im.crop(b)
  if fadeB:
    a=np.asarray(c).copy().astype(np.float32);n=fadeB;a[-n:,:,3]*=np.linspace(1,0,n)[:,None];c=Image.fromarray(a.astype(np.uint8),'RGBA')
  s.name=name;s.im=size(c,k);s.ax=(ax-b[0])*k;s.ay=(ay-b[1])*k;s.p=ppt*k;return s
def was(n,new=None,g={},k=1,ppt=1):
  f,x,y,w,h,ax,ay,p=old['s'][n];s=S();s.name=new or n;s.im=size(grade(ob[f].crop((x,y,x+w,y+h)),**g),k);s.ax=ax*k;s.ay=ay*k;s.p=p*k*ppt;return s
big=[piece('green','tree green',218,.55,905,1790),piece('rust','tree rust',200,.57,950,1640),piece('grey','tree grey',160,.62,600,1220),piece('bare','tree bare',200,.72,590,985),piece('ship','ship',160,.98,400,800)]
wg=dict(mul=(.95,.8,.68),sat=.8,dark=.82)
sm=[was('wall0',g=wg),was('wall1',g=wg)]
for i in(1,2,3,4):sm.append(piece('under%d'%i,'undergrowth %d'%i,270,.62,319,312))
sm+=[piece('fern','fern',280,.62,382,362),piece('dry','dry grass',300,.6,255,262),piece('lamp','lamp plant',480,.62,620,770),piece('leaf1','near leaves 1',300,.62,490,590,fadeB=60),piece('leaf2','near leaves 2',330,.62,580,510,fadeB=60),piece('grow0','sprout',480,.5,125,190)]
gg=dict(mul=(1,.88,.66),sat=.6,dark=.86)
for n in('rock0','rock1'):sm.append(was(n,g=dict(mul=(.98,.84,.68),sat=.7,dark=.9)))
for n in('stone0','stone1','stone2'):sm.append(was(n,g=dict(mul=(.9,.76,.62),sat=.6,dark=.8)))
for n in('tuft0','tuft1','tuft2','tuft3','tuftB','reed','curl','shroom','shroomR','flowV','flowW','flowB','grow1','cab'):sm.append(was(n,g=gg))
for n in('flowR','flowO','spark'):sm.append(was(n,g=dict(mul=(1,.88,.7),sat=.8,dark=.95)))
sm.append(was('drop',g=dict(sat=.7)));ic=Image.open('i_can.png').convert('RGBA');sm.append(piece('can','',330,1,80,130,im=ic))
f=[]
for v in('front','back','side'):
  for i in range(4):f.append(piece(v+str(i),'player %s step %d'%(v,i+1),328,.62,341,668))
  f.append(piece(v+'S','player '+v,328,.62,341,668))
f.append(piece('sideA','player side holding',328,.62,341,668))
g=np.asarray(Image.open(P+'goat.png').convert('RGBA'))
H,W=g.shape[:2]
for i in range(4):
  o=np.zeros_like(g);sh=[1,0,-1,0][i];lift=[0,1,0,1][i]
  for y in range(H):
    t=max(0,(y-300)/148);fr=sh*26*t;xs=np.arange(W);w=1/(1+np.exp(-(xs-270)/14.));dx=fr*(1-2*w);yy=min(H-1,int(y+lift*0));src=np.clip(xs-dx,0,W-1).astype(int);o[y]=g[yy,src]
  f.append(piece('goat%d'%i,'',292,.6,250,444,im=Image.fromarray(o,'RGBA')))
f.append(piece('goatS','goat',292,.6,250,444))
meta={'s':{},'n':[]}
def pack(L,W,H,name,fi):
  sheet=Image.new('RGBA',(W,H));L.sort(key=lambda s:-s.im.height);sh=[];top=0
  for s in L:
    w,h=s.im.size;r=next((q for q in sh if q[2]+w+6<=W and h<=q[1]),None)
    # look for room under lower neighbours too
    if r is None:
      r=[top,h+6,0];sh.append(r);top+=h+6
      if top>H:print('FULL',name,s.name,top)
    sheet.paste(s.im,(r[2]+3,r[0]+3));meta['s'][s.name]=[fi,r[2]+3,r[0]+3,w,h,round(s.ax,1),round(s.ay,1),round(s.p,2)];r[2]+=w+6
  print(name,top);meta['n'].append([name,W,H]);sheet.save(name+'.png')
pack(big,2048,2048,'big',0);pack(sm,2048,1280,'small',1);pack(f,2048,1152,'folk',2)
open('out/sheets.js','w').write('const SHEETS='+json.dumps(meta,separators=(',',':'))+';\n')
# ---- the colour of the land, soft. The fine drawing comes from the two repeating pictures
import subprocess
w=json.loads(subprocess.check_output(['node','-e',"const W=require('./out/world.js');console.log(JSON.stringify({path:W.path,pond:W.pond,beds:W.beds,big:W.things.filter(t=>t.c>.4).map(t=>[t.x,t.y,t.s]),ship:W.ship}))"]))
Z=3072;k=Z/60;rng=np.random.default_rng(4)
def noise(n,b):
  a=rng.random((n,n)).astype(np.float32);i=Image.fromarray(a).resize((Z,Z),Image.BICUBIC);a=np.asarray(i);return (a-a.mean())/a.std()
n1=noise(14,0);n2=noise(40,0);n3=noise(150,0);n4=noise(420,0);nn=n1*.55+n2*.35+n3*.2
base=np.empty((Z,Z,3),np.float32);A=np.array
def mixm(c,col,m):return c+(A(col,np.float32)-c)*m[...,None]
base[:]=[.655,.585,.355]
base=mixm(base,[.80,.70,.43],np.clip(nn*.5+.12,0,1)*.8);base=mixm(base,[.42,.42,.25],np.clip(-nn*.6-.18,0,1)*.85);base=mixm(base,[.60,.44,.26],np.clip(n2*.6-n1*.3-.55,0,1)*.6);base=mixm(base,[.40,.46,.36],np.clip(n1*.4-n2*.5-.6,0,1)*.6)
yy,xx=np.mgrid[0:Z,0:Z].astype(np.float32)/k
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
clay=ss(.9,-.9,yy-9.6-nn*.8);base=mixm(base,[.86,.63,.42],clay);base=mixm(base,[.72,.43,.28],clay*np.clip(n2*.5-.1,0,1)*.7)
im=Image.new('L',(Z,Z));d=ImageDraw.Draw(im)
def spl(p):
  o=[]
  for i in range(len(p)-1):
    a,b,c,e=[A(p[min(max(j,0),len(p)-1)]) for j in(i-1,i,i+1,i+2)]
    for t in np.linspace(0,1,40,endpoint=False):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t**3))
  return o
for x,y in spl(w['path']):
  r=.78+.16*math.sin(y*1.7);d.ellipse([(x-r)*k,(y-r)*k,(x+r)*k,(y+r)*k],fill=255)
pm=np.asarray(im.filter(ImageFilter.GaussianBlur(20))).astype(np.float32)/255;pm=ss(.3,.75,pm+n3*.07+n4*.05);base=mixm(base,[.83,.65,.43],pm*.92);base=mixm(base,[.66,.46,.30],pm*np.clip(n3*.4+.05,0,1)*.6)
s=w['ship'];m=ss(1.25,.7,np.hypot((xx-s['x'])/3,(yy-s['y']-.4)/1.4)+n3*.07);base=mixm(base,[.72,.54,.35],m*.8)
for x,y,sc in w['big']:
  if x<-2 or x>62:continue
  x0,x1,y0,y1=[int(np.clip(v*k,0,Z)) for v in(x-3.2,x+3.2,y-2.4,y+2.4)]
  if x1<=x0 or y1<=y0:continue
  sl=np.s_[y0:y1,x0:x1];r=np.hypot((xx[sl]-x)/(2.7*sc),(yy[sl]-y)/(1.8*sc))+n3[sl]*.08;base[sl]=mixm(base[sl],[.36,.28,.18],ss(1.05,.25,r)*.62)
og=grade(Image.open('old_ground.png').convert('RGBA').resize((Z,Z),Image.LANCZOS),mul=(1,.88,.74),sat=.62,dark=.86);o=np.asarray(og)[...,:3].astype(np.float32)/255
def take(m,gain=1):
  global base;base=base+(np.clip(o*gain,0,1)-base)*m[...,None]
for b in w['beds']+[dict(x=22.43,y=44.25+j*1.5,a=2.75,b=.62) for j in range(3)]:take(ss(1.12,.93,np.hypot((xx-b['x'])/(b['a']+.3),(yy-b['y'])/(b['b']+.03))),.86)
p=w['pond'];take(ss(1.16,1.04,np.hypot((xx-p['x'])/p['a'],(yy-p['y'])/p['b'])),1.0)
Image.fromarray((np.clip(base,0,1)*255).astype(np.uint8)).save('ground.png')
# sky: amber light that comes from the left
W2,H2=1024,512;rng=np.random.default_rng(8);Z=1024
q=lambda n,m:np.asarray(Image.fromarray(rng.random((n,m)).astype(np.float32)).resize((W2,H2),Image.BICUBIC))-.5
yy,xx=np.mgrid[0:H2,0:W2].astype(np.float32);u=xx/W2;v=yy/H2;c=np.empty((H2,W2,3),np.float32);c[:]=[.63,.62,.50];cl=q(9,5)*.5+q(26,12)*.35+q(80,60)*.12
c=mixm(c,[.86,.74,.50],ss(-.1,.75,v+cl*.35));c=mixm(c,[.99,.87,.55],np.clip(np.exp(-(((u-.25)/.2)**2+((v-.36)/.3)**2))*1.05+cl*.12,0,1));dd=np.hypot((u-.234)*2,v-.36);c=mixm(c,[1,.95,.75],ss(.085,.07,dd+q(40,40)*.004)*.85);pass
Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save('sky.png')
for a,b in(('ground grass, repeats','tgrass'),('ground clay, repeats','tclay')):
  i=Image.open(P+a+'.png').convert('RGB');print(a,(np.asarray(i).reshape(-1,3).mean(0)/255).round(3));i.save('out/'+b+'.webp',quality=84,method=6)
O='out/'
Image.open('ground.png').save(O+'ground.webp',quality=66,method=6);Image.open('sky.png').save(O+'sky.webp',quality=82,method=6)
for n,qq in(('big',74),('small',78),('folk',80)):Image.open(n+'.png').save(O+n+'.webp',quality=qq,alpha_quality=80,method=6)
import os
print({f:os.path.getsize(O+f)//1024 for f in sorted(os.listdir(O))},sum(os.path.getsize(O+f) for f in os.listdir(O))//1024)
