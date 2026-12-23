import sys
from PIL import Image
N=sys.argv[1:];o=Image.new('RGB',(2*800,(len(N)+1)//2*460))
for i,k in enumerate(N):
    im=Image.open(f'pic/{k}.png').convert('RGB');w=im.width/1280;o.paste(im.crop((int(240*w),int(130*w),int(1040*w),int(580*w))).resize((795,450),0),((i%2)*800,i//2*460))
o.save('pic/_w.png')
