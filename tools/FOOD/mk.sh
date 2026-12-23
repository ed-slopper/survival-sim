# mk.sh name : fresh patched copy
S=/tmp/claude-0/s/948338513693/scratchpad/FOOD; rm -rf $S/$1; cp -r $S/base $S/$1; python3 /home/user/game-plan/one-plant-next/FOOD/patch.py $S/$1; for f in food food-draw bag; do node --check $S/$1/src/$f.js; done
