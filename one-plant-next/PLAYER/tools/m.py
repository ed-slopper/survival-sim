import sys
from PIL import Image
n=sys.argv[1:];im=[Image.open('s/%s.png'%i).convert('RGB') for i in n]
k=len(im)
if k==1:o=im[0]
else:
 w,h=(960,540) if k==2 else (800,450)
 c=1 if k==2 else 2
 o=Image.new('RGB',(w*c,h*((k+c-1)//c)))
 for i,m in enumerate(im):o.paste(m.resize((w,h),1),((i%c)*w,i//c*h))
o.save('s/m.png')
