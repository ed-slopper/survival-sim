# keeps only the flat pictures that are still used: repack.py out_folder name name ...
import sys,json,re,math
from PIL import Image
S='/home/user/game-plan/puppet-demo/';out=sys.argv[1];keep=set(sys.argv[2:])
t=open(S+'sheets.js').read();J=json.loads(re.search(r'\{.*\}',t[t.index('SHEETS'):],re.S).group(0)) if '"s"' in t else None
assert J,t[:200]
im=[Image.open(S+n[0]+'.webp').convert('RGBA') for n in J['n']]
s=J['s'];used={}
for k in s:
    if k in keep:used.setdefault(tuple(s[k][:5]),[]).append(k)
W=1024;x=y=h=0;pos={}
for r in sorted(used,key=lambda r:-r[4]):
    w=r[3]+4
    if x+w>W:x=0;y+=h;h=0
    pos[r]=(x+2,y+2);x+=w;h=max(h,r[4]+4)
H=y+h;H=(H+3)//4*4;o=Image.new('RGBA',(W,H));n={}
for r,p in pos.items():
    o.paste(im[r[0]].crop((r[1],r[2],r[1]+r[3],r[2]+r[4])),p)
    for k in used[r]:n[k]=[0,p[0],p[1]]+s[k][3:]
for k in s:n.setdefault(k,[0,0,0]+s[k][3:]) # the others: only their size counts (for the finger and for what hides what)
o.save(out+'/a.webp',quality=84,method=6);open(out+'/sheets.js','w').write('const SHEETS='+json.dumps(dict(s=n,n=[['a',W,H]]),separators=(',',':'))+';\n')
import os;print(W,H,os.path.getsize(out+'/a.webp'),len(n))
