import sys
from PIL import Image
o,up=sys.argv[1],int(sys.argv[2]);W,H=(393,660) if up else (734,340);c=3 if up else 2
I=[Image.open(n+'.png').convert('RGB').resize((W,H),1) for n in sys.argv[3:]]
S=Image.new('RGB',(c*(W+6),((len(I)-1)//c+1)*(H+6)));[S.paste(i,(k%c*(W+6),k//c*(H+6))) for k,i in enumerate(I)];S.save(o)
