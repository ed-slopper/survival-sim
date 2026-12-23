import sys;from PIL import Image
o,c,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);f=sys.argv[5:];s=Image.new('RGB',(c*w+(c-1)*6,((len(f)+c-1)//c)*(h+6)),(240,230,200))
for i,n in enumerate(f):s.paste(Image.open(n+'.png').convert('RGB').resize((w,h),Image.LANCZOS),(i%c*(w+6),i//c*(h+6)))
s.save(o)
