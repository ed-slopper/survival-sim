#!/bin/bash
# build.sh [plain] : joined game, WHY, START, WATER (plain leaves WATER out)
S=/tmp/claude-0/s/948338513693/scratchpad; cd $S/WATER; O=${2:-game}
sed "s|JOIN3/game/|WATER/$O/|" $S/JOIN3/join.py > join.py; WHY=1 python3 join.py; cp $S/WHY/why.js $O/src/why.js; python3 $S/WHY/patch.py $S/WATER/$O; python3 $S/START/patch.py $S/WATER/$O
[ "$1" = plain ] || python3 patch.py $S/WATER/$O
# only in my test copy, until START's own line has it: no sunken place in the first land
sed -i "s/if(typeof Cave==='undefined'&&sunk(l)&&see/if(typeof Cave==='undefined'\&\&l.sink\&\&sunk(l)\&\&see/" $O/src/start.js
