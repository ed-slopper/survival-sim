import sys
from PIL import Image
P='/tmp/claude-0/s/948338513693/scratchpad/START/pic/';c=int(sys.argv[1]);w=int(sys.argv[2]);h=w*9//16;L=sys.argv[3:]
o=Image.new('RGB',(c*w,-(-len(L)//c)*h))
for k,n in enumerate(L):o.paste(Image.open(P+n).convert('RGB').resize((w,h),Image.LANCZOS),(k%c*w,k//c*h))
o.save(P+'z.png')
