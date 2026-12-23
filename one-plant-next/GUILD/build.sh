#!/bin/bash
# build.sh [plain]: the joined game in GUILD/game (plain: GUILD/plain, without guild.js)
S=/tmp/claude-0/s/948338513693/scratchpad; cd $S/GUILD; O=${1:-game}
sed "s|JOIN3/game/|GUILD/$O/|" $S/JOIN3/join.py > join_$O.py; WHY=1 python3 join_$O.py; cp $S/WHY/why.js $O/src/why.js; python3 $S/WHY/patch.py $S/GUILD/$O; python3 $S/START/patch.py $S/GUILD/$O; python3 $S/WATER/patch.py $S/GUILD/$O
sed -i "s/if(typeof Cave==='undefined'&&sunk(l)&&see/if(typeof Cave==='undefined'\&\&l.sink\&\&sunk(l)\&\&see/" $O/src/start.js
[ "$O" = plain ] || python3 patch.py $S/GUILD/$O
