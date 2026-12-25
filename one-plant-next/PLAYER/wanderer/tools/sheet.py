import sys
from PIL import Image
out=sys.argv[1];cols=int(sys.argv[2]);w=int(sys.argv[3]);n=sys.argv[4:]
ims=[Image.open('shots/%s.jpg'%k).convert('RGB') for k in n]
h=int(w*ims[0].height/ims[0].width)
W=Image.new('RGB',(cols*w,((len(ims)+cols-1)//cols)*h))
for i,m in enumerate(ims): W.paste(m.resize((w,h),Image.LANCZOS),(i%cols*w,i//cols*h))
W.save(out)
