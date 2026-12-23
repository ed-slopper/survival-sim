import sys,os
from PIL import Image
f=sys.argv[2:];n=2;W=Image.new('RGB',(1600*n,1000*((len(f)+1)//n)))
for i,x in enumerate(f):
    if os.path.exists('pic/'+x+'.png'): W.paste(Image.open('pic/'+x+'.png').convert('RGB'),((i%n)*1600,(i//n)*1000))
W.resize((1600,500*((len(f)+1)//n)),Image.LANCZOS).save('pic/'+sys.argv[1]+'.png')
