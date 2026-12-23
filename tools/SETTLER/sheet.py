# sheet.py prefix cols  -> all shots of the prefix in time order
import sys,glob,os
from PIL import Image,ImageDraw
p=sys.argv[1];c=int(sys.argv[2]);k=int(sys.argv[3]) if len(sys.argv)>3 else 640
fs=sorted(glob.glob('shots/'+p+'*.jpg'),key=os.path.getmtime);w=k;h=k*9//16
r=(len(fs)+c-1)//c;S=Image.new('RGB',(w*c,h*r))
for i,f in enumerate(fs):
    S.paste(Image.open(f).resize((w,h)),((i%c)*w,(i//c)*h));ImageDraw.Draw(S).text(((i%c)*w+4,(i//c)*h+h-14),os.path.basename(f)[len(p):-4],fill='white')
S.save('shots/S.jpg',quality=80)
