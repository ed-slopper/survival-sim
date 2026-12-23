#!/bin/bash
# look3.sh model pose:time:yaw ...
cd $(dirname $0);T=${T:-110} bash run3.sh sheet.py "$@" | grep -v ^Time;python3 -c "
import sys
from PIL import Image
i=Image.open('/home/user/game-plan/one-plant-styles/puppets/demo-parts3d/out/view_sheet.png');b=Image.new('RGBA',i.size,(205,215,232,255));b.alpha_composite(i);b.convert('RGB').save('/tmp/claude-0/s/948338513693/scratchpad/P3D/z.png');print(b.size)"
