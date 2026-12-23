# see.sh script args : patch, pictures q0..q3 -> sh/m.jpg
R=/tmp/claude-0/s/948338513693/scratchpad/ROLL;cd $R/p3 && python3 patch.py && cd .. && timeout 118 bash ../slot.sh node run3.cjs ${SZ:-734x340@1.5} p3/$1 ${2:-0};cd sh;python3 -c "
from PIL import Image
I=[Image.open(f'q{i}.jpg') for i in range(${N:-4})];w,h=I[0].size
o=Image.new('RGB',(w,h*len(I)));[o.paste(m,(0,h*i)) for i,m in enumerate(I)];o.save('m.jpg',quality=80)"
