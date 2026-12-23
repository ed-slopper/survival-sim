import sys
from PIL import Image
o=sys.argv[1];I=[Image.open(f+'.png').convert('RGB') for f in sys.argv[2:]]
W=1480;x=y=h=0;pos=[]
for i in I:
  if x+i.width>W:x=0;y+=h+6;h=0
  pos.append((x,y));x+=i.width+6;h=max(h,i.height)
S=Image.new('RGB',(W,y+h));[S.paste(i,p) for i,p in zip(I,pos)];S.save(o)
