from PIL import Image
import sys
n=sys.argv[1];se=sys.argv[2:]
k=2 if n=='1' else 1
f=[Image.open('pic/m%s_%s.ppm'%(n,s)) for s in se]
f=[a.resize((a.width*k,a.height*k),0) for a in f];w,h=f[0].size
o=Image.new('RGB',(w*2,h*((len(f)+1)//2)))
for i,a in enumerate(f):o.paste(a,(i%2*w,i//2*h))
o.save('pic/maps%s.png'%n)
