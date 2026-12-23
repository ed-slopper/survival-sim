#!/bin/bash
# people, then the pictures
cd $(dirname $0);L=/tmp/claude-0/s/948338513693/scratchpad/P3D
(T=900 bash run3.sh people.py | grep -v "BAKE\|INFO"|tail -20|cut -c1-700; python3 texp.py game/folk; python3 -c "
from PIL import Image
i=Image.open('out/game/folk_t.png').convert('RGB');i.thumbnail((1000,1000));i.save('$L/folk_t.jpg')"
 for h in $1;do T=500 bash run3.sh house5.py $h| grep -v "BAKE\|INFO"|tail -20|cut -c1-400;python3 texp.py game/$h;done) > $L/run.log 2>&1
