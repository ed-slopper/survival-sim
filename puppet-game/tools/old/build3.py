import json,os,sys,glob,numpy as np
from PIL import Image
exec(open('build2.py').read().split("big=[piece(")[0])
B='/home/user/game-plan/one-plant-styles/ink/pieces/book/';OUT='/home/user/game-plan/picture-book/'
bj=json.load(open(B+'book.json'));FP=json.load(open('/home/user/game-plan/one-plant-styles/ink/pieces/foot points.json'))
def fp(new,f,ppt,k,ax=None,ay=None,**o):
  a,b=FP[f]['foot'];return piece(new,f,ppt,k,a if ax is None else ax,b if ay is None else ay,**o)
def book(new,f,ppt):
  m=bj[f];im=Image.open(B+f+'.webp').convert('RGBA');return piece(new,'',m['pxPerTile'],min(1,ppt/m['pxPerTile']),m['foot'][0],m['foot'][1],im=im)
L=[fp('green','tree green',218,.42),fp('rust','tree rust',200,.46),fp('grey','tree grey',160,.56),fp('bare','tree bare',200,.5)]
L+=[book('home','home',104),book('wall0','wall 1',76),book('wall1','wall 2',76)]
for a,b,p in(('kT0','foot tree wide',96),('kT1','foot tree wide 2',96),('kT2','foot tree small',96),('kTd','foot tree dry',96),('kW0','foot wall 1',76),('kW1','foot wall 2',76),('kR0','foot rock',110),('kR1','foot rock dry',110),('gT','ground under tree',64),('gTd','ground under dead tree',64),('gW','ground under wall',46),('gY','ground yard',64)):L.append(book(a,b,p))
q=.5
for i in(1,2,3,4):L.append(fp('under%d'%i,'undergrowth %d'%i,270,q))
L+=[fp('fern','fern',280,q),fp('dry','dry grass',300,.45),fp('lamp','lamp plant',480,.42),fp('leaf1','near leaves 1',300,.36,fadeB=60),fp('leaf2','near leaves 2',330,.33,fadeB=60),fp('grow0','sprout',480,.42)]
gg=dict(mul=(1,.88,.66),sat=.6,dark=.86)
for n in('rock0','rock1'):L.append(was(n,g=dict(mul=(.98,.84,.68),sat=.7,dark=.9),k=.8))
for n in('stone0','stone1','stone2'):L.append(was(n,g=dict(mul=(.9,.76,.62),sat=.6,dark=.8),k=.75))
gr=[f for f in bj if 'grass' in f];print('book pieces',list(bj))
for n in('tuftB','flowV','flowW','grow1','cab'):L.append(was(n,g=gg,k=.8))
for i,g in enumerate(('meadow','gold','clover','blue','silver')):
  for a,b in(('e','eaten'),('l','low'),('t','tall')):L.append(book('g%d%s'%(i+1,a),'grass %s %s'%(g,b),130))
for a,b in(('reed','reed plumes'),('toad','toadstools'),('heap1','earth heap small'),('heap2','earth heap')):L.append(book(a,b,130))
for a,b in(('iHand','icon hand'),('iSpade','icon spade'),('iCut','icon cutting'),('iWater','icon water'),('iSeed','icon grass seed')):L.append(book(a,b,96))
for n in('flowR','flowO','spark'):L.append(was(n,g=dict(mul=(1,.88,.7),sat=.8,dark=.95),k=.8))
L.append(was('drop',g=dict(sat=.7),k=.8));L.append(piece('can','',330,.5,80,130,im=Image.open('i_can.png').convert('RGBA')))
pk=.45
for v in('front','back','side'):
  for i in range(4):L.append(piece(v+str(i),'player %s step %d'%(v,i+1),328,pk,341,668))
  L.append(piece(v+'S','player '+v,328,pk,341,668))
L+=[piece('sideA','player side holding',328,pk,341,668),piece('sideD','player side shovel',328,pk,341,668)]
def steps(name,im,ppt,k,ax,ay,mid,knee):
  g=np.asarray(im);H,W=g.shape[:2]
  for i in range(4):
    o=np.zeros_like(g);sh=[1,0,-1,0][i]
    for y in range(H):
      t=max(0,(y-knee)/(H-knee));fr=sh*.052*W*t;xs=np.arange(W);w=1/(1+np.exp(-(xs-mid)/14.));dx=fr*(1-2*w);src=np.clip(xs-dx,0,W-1).astype(int);o[y]=g[y,src]
    L.append(piece(name+str(i),'',ppt,k,ax,ay,im=Image.fromarray(o,'RGBA')))
  L.append(piece(name+'S','',ppt,k,ax,ay,im=im))
steps('goat',Image.open(P+'goat.png').convert('RGBA'),292,.44,*FP['goat']['foot'],270,300)
if os.path.exists('beasts.py'):exec(open('beasts.py').read())
# tight packing: best short side fit among free rectangles
SH=[(2048,int(sys.argv[1]) if len(sys.argv)>1 else 1664),(2048,int(sys.argv[2]) if len(sys.argv)>2 else 1024)]
free=[[(0,0,w,h)] for w,h in SH];sheets=[Image.new('RGBA',s) for s in SH];meta={'s':{},'n':[[n,*s] for n,s in zip(('a','b'),SH)]}
L.sort(key=lambda s:-(max(s.im.size)*2+min(s.im.size)));area=0
for s in L:
  w,h=s.im.width+6,s.im.height+6;area+=w*h;best=None
  for fi in(0,1):
    for r in free[fi]:
      if r[2]>=w and r[3]>=h:
        c=(fi,min(r[2]-w,r[3]-h),max(r[2]-w,r[3]-h),r[0],r[1])
        if best is None or c[1:]<best[1:]:best=c
  if best is None:print('FULL',s.name,s.im.size);continue
  fi,_,_,x,y=best;sheets[fi].paste(s.im,(x+3,y+3));n=[]
  for r in free[fi]:
    if x>=r[0]+r[2] or x+w<=r[0] or y>=r[1]+r[3] or y+h<=r[1]:n.append(r);continue
    if x>r[0]:n.append((r[0],r[1],x-r[0],r[3]))
    if x+w<r[0]+r[2]:n.append((x+w,r[1],r[0]+r[2]-x-w,r[3]))
    if y>r[1]:n.append((r[0],r[1],r[2],y-r[1]))
    if y+h<r[1]+r[3]:n.append((r[0],y+h,r[2],r[1]+r[3]-y-h))
  n=list(dict.fromkeys(n))
  free[fi]=[a for i,a in enumerate(n) if not any(j!=i and b[0]<=a[0] and b[1]<=a[1] and b[0]+b[2]>=a[0]+a[2] and b[1]+b[3]>=a[1]+a[3] for j,b in enumerate(n))]
  meta['s'][s.name]=[fi,x+3,y+3,s.im.width,s.im.height,round(s.ax,1),round(s.ay,1),round(s.p,2)]
print('fill',area/sum(a*b for a,b in SH));Q=int(os.environ.get('Q',70))
open(OUT+'sheets.js','w').write('const SHEETS='+json.dumps(meta,separators=(',',':'))+';\n')
for n,s in zip('ab',sheets):s.save('pb/'+n+'.png');s.save(OUT+n+'.webp',quality=Q,alpha_quality=int(os.environ.get('AQ',55)),method=6)
# grounds, hills and sky in one picture: two grey drawings (the colour is given by the land itself), the hills, the sky
bg=Image.new('RGBA',(1536,1024),(0,0,0,255));T=768
for i,a in enumerate(('ground grass, repeats','ground clay, repeats')):
  c=np.asarray(Image.open(P+a+'.png').convert('RGB').resize((T,T),Image.LANCZOS)).astype(np.float32)/255;l=(c*[.3,.59,.11]).sum(-1);l=l/l.mean()*.5;print('tile',a,l.std());g=(np.clip(l,0,1)*255).astype(np.uint8);bg.paste(Image.fromarray(g).convert('RGBA'),(i*T,0))
O='/home/user/game-plan/roll/'
bg.paste(Image.open(O+'hills.webp').convert('RGBA').resize((512,256),Image.LANCZOS),(0,768));bg.paste(Image.open(O+'sky.webp').convert('RGBA').resize((512,256),Image.LANCZOS),(512,768))
bg.save(OUT+'c.webp',quality=62,alpha_quality=70,method=6)
for f in('big','small','folk','ground','detail','tgrass','tclay','hills','sky','i_can','i_sprout','i_star'):
  f=OUT+f+'.webp'
  if os.path.exists(f):os.remove(f)
print({f:os.path.getsize(OUT+f)//1024 for f in sorted(os.listdir(OUT))},sum(os.path.getsize(OUT+f) for f in os.listdir(OUT))//1024)
