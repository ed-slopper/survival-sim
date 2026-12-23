cd /tmp/claude-0/s/948338513693/scratchpad/START; for d in 20 32 50; do (GAME=$PWD/x KK="$1" node t/grow.js 3 $d gd$d.ppm > gd$d.txt)& done; wait; cat gd50.txt; python3 -c "
from PIL import Image
z=Image.new('RGB',(1230,364))
for i,d in enumerate((20,32,50)): z.paste(Image.open(f'gd{d}.ppm'),(i*410,0))
z.save('pic/z.png')"
