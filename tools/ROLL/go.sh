cd /tmp/claude-0/s/948338513693/scratchpad/ROLL/p3 && python3 patch.py && node --check /home/user/game-plan/puppet-3d/game.js && node --check /home/user/game-plan/puppet-3d/solid.js && cd .. && timeout 118 bash ../slot.sh node run3.cjs ${2:-734x340@1.5} p3/a.js $1;cd sh;python3 -c "
from PIL import Image
I=[Image.open(f'q{i}.jpg') for i in '$1'];w,h=I[0].size
o=Image.new('RGB',(w,h*len(I)));[o.paste(m,(0,h*i)) for i,m in enumerate(I)];o.save('m.jpg',quality=80)"
