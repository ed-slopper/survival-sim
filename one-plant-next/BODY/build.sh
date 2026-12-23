#!/bin/bash
# build.sh [plain]  : joined game, WHY's lines, mine
S=/tmp/claude-0/s/948338513693/scratchpad; cd $S/BODY
sed 's|JOIN3/game/|BODY/game/|' $S/JOIN3/join.py > join.py; WHY=1 python3 join.py; cp $S/WHY/why.js game/src/why.js; python3 $S/WHY/patch.py $S/BODY/game

[ "$1" = plain ] || { cp $S/START/start.js /dev/null; sed "s|^|\t|" /dev/null; (cd $S/START && python3 patch.py $S/BODY/game); [ "$1" = base ] || python3 $S/BODY/patch.py $S/BODY/game; }
