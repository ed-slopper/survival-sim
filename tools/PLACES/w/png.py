import sys,glob,os
from PIL import Image
for a in sys.argv[1:]:
    b='/tmp/claude-0/s/948338513693/scratchpad/PLACES/w/pp_'+a
    w,h=map(int,open(b+'.txt').read().split());Image.frombytes('RGB',(w,h),open(b+'.raw','rb').read()).save(b+'.png')
