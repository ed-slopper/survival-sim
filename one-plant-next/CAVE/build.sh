#!/bin/bash
# build.sh : joined game + WHY + (START WATER RUINS if ALL=1) + CAVE
S=/tmp/claude-0/s/948338513693/scratchpad; cd $S/CAVE
sed 's|JOIN3/game/|CAVE/game/|' $S/JOIN3/join.py > join.py; WHY=1 python3 join.py; cp $S/WHY/why.js game/src/why.js; python3 $S/WHY/patch.py $S/CAVE/game
if [ -n "$ALL" ]; then python3 $S/START/patch.py $S/CAVE/game; [ -f game/src/start.js ] || cp $S/START/start.js game/src/; python3 $S/WATER/patch.py $S/CAVE/game; [ -f game/src/water.js ] || cp $S/WATER/water.js game/src/; python3 $S/RUINS/patch.py $S/CAVE/game; [ -f game/src/ruins.js ] || cp $S/RUINS/ruins.js game/src/; fi
python3 patch.py $S/CAVE/game; for f in game/src/*.js; do node --check $f || echo BAD $f; done
