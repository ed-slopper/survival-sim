cd /tmp/claude-0/s/948338513693/scratchpad/START
for s in "$@"; do node t/look.js $s m >/dev/null; cp pic/qm.png pic/m$s.png; done
python3 - "$@" <<'P'
import sys
from PIL import Image
v=sys.argv[1:];o=Image.new('RGB',(3*640,((len(v)+2)//3)*420))
for i,s in enumerate(v):
    a=Image.open(f'pic/m{s}.png').convert('RGB').crop((320,120,960,540));o.paste(a,(i%3*640,i//3*420))
o.save('pic/z.png')
P
