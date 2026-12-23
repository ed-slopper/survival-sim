cd /tmp/claude-0/s/948338513693/scratchpad/START; bash t/mouths.sh 1 2 3 4 5 6; cp pic/z.png pic/mA.png; bash t/mouths.sh 7 8 9 10 11 12; cp pic/z.png pic/mB.png; python3 -c "
from PIL import Image
a=Image.open('pic/mA.png');b=Image.open('pic/mB.png');o=Image.new('RGB',(1920,1680));o.paste(a,(0,0));o.paste(b,(0,840));o.save('pic/m12.png');o.resize((480,420),1).save('pic/m12s.png')"
