L="bash ../POCKET/lane.sh"; rm -f w-*.png; ($L node shot.cjs 393x660@3 story t0.png "30,43";$L node field.cjs) & ($L node shot.cjs 1280x720@1 story w.png "33,41.5" .075 1 0 5; $L node shot.cjs 734x340@3 planet t2.png "31,22.5" .4 0 -1 1)& wait
python3 - <<'P'
from PIL import Image
b=Image.new('RGB',(1900,1500))
b.paste(Image.open('t0.png').convert('RGB').resize((500,840)),(0,0));b.paste(Image.open('t2.png').convert('RGB').resize((1390,644)),(505,0))
for i in range(5):b.paste(Image.open(f'w-{i}.png').convert('RGB').crop((540,240,740,500)),(505+i*205,650))
for i,n in enumerate((1,2,3,6)):b.paste(Image.open(f'f{n}.png').convert('RGB').resize((470,218)),(i*475,1270))
b.paste(Image.open('f5.png').convert('RGB').resize((700,324)),(505,920));b.paste(Image.open('f0.png').convert('RGB').resize((680,315)),(1210,920))
b.save('strip.png')
P
