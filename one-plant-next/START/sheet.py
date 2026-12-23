import sys
from PIL import Image
P='/tmp/claude-0/s/948338513693/scratchpad/START/pic/'
c=int(sys.argv[1]);w=int(sys.argv[2]);h=w*9//16;n=sys.argv[3:]
o=Image.new('RGB',(c*w,-(-len(n)//c)*h))
for k,f in enumerate(n):
  try:o.paste(Image.open(P+f+'.png').resize((w,h)),(k%c*w,k//c*h))
  except Exception as e:print(e)
o.save(P+'z.png')
