bash cmp.sh 2>&1 | grep -v "^ *at" | head -12; python3 -c "
from PIL import Image
a=Image.open('o1.png');b=Image.open('o2.png');o=Image.new('RGB',(a.width+b.width+10,max(a.height,b.height)));o.paste(a,(0,0));o.paste(b,(a.width+10,0));o.save('oo.png');print(o.size)"
