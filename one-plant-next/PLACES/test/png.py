import sys,glob,os
from PIL import Image
for a in sys.argv[1:]:
    b=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/pp_'+a
    w,h=map(int,open(b+'.txt').read().split());Image.frombytes('RGB',(w,h),open(b+'.raw','rb').read()).save(b+'.png')
