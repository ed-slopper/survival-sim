# The three faces of the default look: only the signs the game writes, and outlines with fewer points where the eye cannot tell.
# PYTHONPATH=<fonttools, brotli> python3 fonts.py
import os,subprocess,sys,math
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
D=os.path.dirname(os.path.abspath(__file__));F=D+'/../../one-plant/ui/fonts/'
ALL='U+0020-007E,U+00D7,U+2018,U+2019,U+201C,U+201D,U+2026,U+2039,U+203A,U+00B7';HEAD='U+0020-0022,U+0025-0029,U+002B-003B,U+003F,U+0041-005A,U+0061-007A,U+00D7,U+2019,U+2039,U+203A'
at=lambda s,t:tuple((1-t)**2*s[0][i]+2*t*(1-t)*s[1][i]+t*t*s[2][i] for i in(0,1))
def near(p,s):
 pts=[at(s,k/12) for k in range(13)];b=1e9
 for a,c in zip(pts,pts[1:]):
  dx,dy=c[0]-a[0],c[1]-a[1];L=dx*dx+dy*dy;t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L)) if L else 0;b=min(b,math.hypot(a[0]+t*dx-p[0],a[1]+t*dy-p[1]))
 return b
def join(run,tol):
 a,b=run[0],run[-1];p0,p2=a[0],b[2];best=None;pts=[at(s,k/6) for s in run for k in range(7)]
 c=[((p0[0]+p2[0])/2,(p0[1]+p2[1])/2)];d0=(a[1][0]-p0[0],a[1][1]-p0[1]);d1=(p2[0]-b[1][0],p2[1]-b[1][1]);k=d0[0]*d1[1]-d0[1]*d1[0]
 if abs(k)>1e-6:
  t=((p2[0]-p0[0])*d1[1]-(p2[1]-p0[1])*d1[0])/k;q=(p0[0]+t*d0[0],p0[1]+t*d0[1])
  if t>0 and math.hypot(q[0]-c[0][0],q[1]-c[0][1])<600:c.append(q)
 m=min(pts,key=lambda p:abs(math.hypot(p[0]-p0[0],p[1]-p0[1])-math.hypot(p[0]-p2[0],p[1]-p2[1])));c.append((2*m[0]-c[0][0],2*m[1]-c[0][1]))
 for q in c:
  s=(p0,(round(q[0]),round(q[1])),p2);e=max(near(p,s) for p in pts)
  if e<=tol and(best is None or e<best[0]):best=(e,s)
 return best and best[1]
def slim(path,tol):
 f=TTFont(path);gs=f.getGlyphSet();new={};n0=n1=0
 for g in f.getGlyphOrder():
  pen=DecomposingRecordingPen(gs);gs[g].draw(pen);out=TTGlyphPen(None);cur=[];p=None
  def flush():
   global cnt
   if not cur:return
   run,res=[],[]
   for s in cur:
    t=run+[s];j=join(t,tol) if run else s
    if j:run=t;last=j
    else:res.append(last);run=[s];last=s
   res.append(last)
   if len(res)<2:res=cur
   out.moveTo(res[0][0])
   for q in res:
    mx,my=(q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2
    if math.hypot(q[1][0]-mx,q[1][1]-my)<2:out.lineTo(q[2])
    else:out.qCurveTo(q[1],q[2])
   out.closePath()
  for op,a in pen.value:
   if op=='moveTo':cur=[];p=a[0];st=p
   elif op=='lineTo':
    if a[0]!=p:cur.append((p,((p[0]+a[0][0])/2,(p[1]+a[0][1])/2),a[0]));p=a[0]
   elif op=='qCurveTo':
    a=list(a)
    if a[-1] is None:a=a[:-1];st=p=((a[0][0]+a[-1][0])/2,(a[0][1]+a[-1][1])/2);a.append(p)
    for i,c in enumerate(a[:-1]):
     e=a[-1] if i==len(a)-2 else ((c[0]+a[i+1][0])/2,(c[1]+a[i+1][1])/2);cur.append((p,c,e));p=e
   elif op in('closePath','endPath'):
    if p!=st:cur.append((p,((p[0]+st[0])/2,(p[1]+st[1])/2),st))
    flush();cur=[]
  new[g]=out.glyph()
 G=f['glyf']
 for g in new:n0+=len(getattr(G[g],'coordinates',()) or ());G[g]=new[g];n1+=len(getattr(new[g],'coordinates',()) or ())
 for t in('VDMX','gasp','GPOS','GSUB','GDEF','post','hdmx'):
  if t in f and t!='post':del f[t]
 f['post'].formatType=3.0;f.flavor='woff2';f.save(path);print(n0,'->',n1,'points',os.path.getsize(path),path)
for f,u,tol in(('kreon-latin-400-normal',ALL,3),('covered-by-your-grace-latin-400-normal',HEAD,7),('sansita-swashed-latin-700-normal',HEAD,4)):
 o=D+'/'+f+'.woff2';subprocess.check_call([sys.executable,'-m','fontTools.subset',F+f+'.woff2','--unicodes='+u,'--flavor=woff2','--no-hinting','--layout-features=','--name-IDs=','--output-file='+o]);slim(o,tol)
