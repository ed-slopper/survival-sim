#!/bin/bash
# sheet.sh out cols files...
cd /tmp/claude-0/s/948338513693/scratchpad/BREEDER/shots; o=$1;c=$2;shift 2; montage "${@/%/.png}" -tile ${c}x -geometry +3+3 $o.jpg 2>/dev/null || python3 - "$o" $c "$@" <<'P'
import sys;from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);im=[Image.open(x+'.png').convert('RGB') for x in f];w,h=im[0].size
s=Image.new('RGB',(c*(w+4),-(-len(im)//c)*(h+4)))
for i,m in enumerate(im):s.paste(m,(i%c*(w+4),i//c*(h+4)))
s.save(o+'.jpg',quality=88)
P
