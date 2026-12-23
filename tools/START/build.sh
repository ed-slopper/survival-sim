#!/bin/bash
# build.sh [plain]  : joined game, WHY's lines, mine
S=/tmp/claude-0/s/948338513693/scratchpad; cd $S/START
sed 's|JOIN3/game/|START/game/|' $S/JOIN3/join.py > join.py; WHY=1 python3 join.py; cp $S/WHY/why.js game/src/why.js; python3 $S/WHY/patch.py $S/START/game
[ "$1" = plain ] || python3 patch.py $S/START/game
