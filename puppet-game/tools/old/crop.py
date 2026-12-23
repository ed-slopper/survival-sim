import sys
from PIL import Image
o=sys.argv[1]
W=Image.new('RGB',(1500,1000))
for k,n in enumerate(['buds','r1','r3','r4','r5','r6']):
  im=Image.open('%s_%s.png'%(o,n)); W.paste(im.crop((440,250,1015,505)).resize((750,333)),((k%2)*750,(k//2)*333))
W.save('z.png')
