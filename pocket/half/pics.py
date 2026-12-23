# The frame pictures of the default look as letters: one letter a dot, one line a row, few colours. The strong squeezer likes that better than png.
# PYTHONPATH=<pillow> python3 pics.py   writes half/pics.json: {name:[palette,rows]}   half.json "pics" says {picture: colours | [colours, crop width, crop height]}
import os,json,sys
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));U=D+'/../../one-plant/ui/';H=json.load(open(D+'/../half.json'));out={};MODE=sys.argv[1] if len(sys.argv)>1 else 'plain'
L='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
for n,o in H['pics'].items():
 o=o if isinstance(o,list) else [o]
 im=Image.open(U+n).convert('RGBA')
 if len(o)>1:im=im.crop((0,0,o[1],o[2]))
 w,h=im.size;px=list(im.getdata());real=len(set(p if p[3]>7 else (0,0,0,0) for p in px))
 clear=any(p[3]<8 for p in px)
 if real>o[0]:
  k=o[0]-(1 if clear else 0);solid=[p for p in px if p[3]>7];t=Image.new('RGBA',(len(solid),1));t.putdata(solid);semi=any(p[3]<248 for p in solid)
  q=(t.quantize(k,method=Image.Quantize.FASTOCTREE) if semi else t.convert('RGB').quantize(k,method=Image.Quantize.MEDIANCUT,kmeans=3)).convert('RGBA');it=iter(q.getdata());px=[next(it) if p[3]>7 else (0,0,0,0) for p in px]
 px=[p if p[3]>7 else (0,0,0,0) for p in px]
 cnt={}
 for p in px:cnt[p]=cnt.get(p,0)+1
 pal=sorted(cnt,key=lambda p:-cnt[p]);ix={p:L[i] for i,p in enumerate(pal)}
 rows=[''.join(ix[px[y*w+x]] for x in range(w)) for y in range(h)]
 out[n]=[' '.join('' if p[3]==0 else '%02x%02x%02x'%p[:3]+('' if p[3]>247 else '%02x'%p[3]) for p in pal),rows]
 print(n,w,h,real,'->',len(pal),os.path.getsize(U+n))
json.dump(out,open(D+'/pics.json','w'))
