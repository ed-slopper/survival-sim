import sys
from PIL import Image
o=sys.argv[1];n=sys.argv[2:];b=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/pp_'
import subprocess;subprocess.run(['python3',__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/png.py']+n)
c=3 if len(n)>4 else 2;r=(len(n)+c-1)//c;S=Image.new('RGB',(c*644,r*364))
for i,a in enumerate(n):S.paste(Image.open(b+a+'.png'),(i%c*644,i//c*364))
S.save(b+o+'.png')
