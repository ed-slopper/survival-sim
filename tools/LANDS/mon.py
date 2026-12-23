from PIL import Image
import sys
o=sys.argv[1];f=[Image.open('pic/%s.jpg'%n) for n in sys.argv[2:]]
W=960;H=600
im=Image.new('RGB',(W*2,H*((len(f)+1)//2)))
for i,a in enumerate(f):im.paste(a.resize((W,H)),(i%2*W,i//2*H))
im.save('pic/%s.jpg'%o,quality=88)
