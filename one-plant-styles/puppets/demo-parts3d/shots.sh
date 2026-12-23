#!/bin/bash
# view several models one after another onto one sheet: shots.sh out "PPU=.. SX=.. HI=.." "model a:b:c ..." ...
cd $(dirname $0);P=/tmp/claude-0/s/948338513693/scratchpad/P3D;o=$1;shift;i=0;rm -f $P/s_*.png
exec 9>$P/lock; flock 9
while [ $# -gt 0 ];do env $1 T=200 bash look3.sh $2 |tail -n 1;cp $P/z.png $P/s_$i.png;i=$((i+1));shift 2;done
python3 -c "
from PIL import Image
import glob
I=[Image.open(f)for f in sorted(glob.glob('$P/s_*.png'))];W=max(i.width for i in I);o=Image.new('RGB',(W,sum(i.height for i in I)),(205,215,232));y=0
for i in I:o.paste(i,(0,y));y+=i.height
o.thumbnail((1900,1900));o.save('$P/$o.png')"
