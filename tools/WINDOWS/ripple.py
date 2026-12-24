# strength of the lines: picture with the TV on divided by the one with it off, row by row
from PIL import Image
import math,sys
for n in sys.argv[1:]:
    for z in ['1','1.3','1.7','2.44']:
        a=Image.open(f'../pic/{n}2_{z}.png').convert('L');b=Image.open(f'../pic/{n}0_{z}.png').convert('L');w,h=a.size
        bx=(w//4,h//3,3*w//4,h//3+240);A=a.crop(bx).resize((1,240),Image.BOX);B=b.crop(bx).resize((1,240),Image.BOX);q=[x/max(1,y) for x,y in zip(A.getdata(),B.getdata())]
        best=0
        for P in (2,3,4,5,6):
            c=sum(v*math.cos(2*math.pi*i/P) for i,v in enumerate(q));s=sum(v*math.sin(2*math.pi*i/P) for i,v in enumerate(q));best=max(best,(200*math.hypot(c,s)/len(q),P))if best else (200*math.hypot(c,s)/len(q),P)
        print(n,z,'%.1f%% every %d px'%best)
