D=/tmp/claude-0/s/948338513693/scratchpad/LANDS; bash $D/build.sh; mkdir -p $D/g; cp -r /home/user/game-plan/one-plant/* $D/g/
cp $D/world.js $D/lands.js $D/g/src/
for f in lands world main; do node --check $D/g/src/$f.js; done
