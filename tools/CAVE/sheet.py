import sys
from PIL import Image
pre,out,cols,*n=sys.argv[1:];c=int(cols);w,h=1600//c,900//c;W=Image.new('RGB',(w*c,h*((len(n)+c-1)//c)))
for i,k in enumerate(n): W.paste(Image.open(pre+k+'.jpg').resize((w,h),Image.LANCZOS),(i%c*w,i//c*h))
W.save(out,quality=82)
