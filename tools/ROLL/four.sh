L="bash ../POCKET/lane.sh"; ($L node shot.cjs 1280x720@1 story t0.png "29.8,46.5"; $L node shot.cjs 1280x720@1 story t1.png "31,31.5" .3 0 -1 1)& ($L node shot.cjs 1280x720@1 story t2.png "36,45" .3 1 0 1;$L node shot.cjs 1280x720@1 story t3.png "32,13" )& wait; python3 - <<'P'
from PIL import Image
b=Image.new('RGB',(1604,904))
for i in range(4):b.paste(Image.open(f't{i}.png').convert('RGB').resize((800,450)),((i%2)*804,(i//2)*454))
b.save('strip.png')
P
