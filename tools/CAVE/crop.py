import sys
from PIL import Image
n=sys.argv[1:];o=Image.new('RGB',(1500,840*((len(n)+1)//2)))
for i,k in enumerate(n):
    im=Image.open(f'pic/{k}.png').convert('RGB').crop((390,120,890,540)).resize((750,630),Image.NEAREST); o.paste(im,((i%2)*750,(i//2)*640))
o.crop((0,0,1500,640*((len(n)+1)//2))).save('pic/_c.png')
