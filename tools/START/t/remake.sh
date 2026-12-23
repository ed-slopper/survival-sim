# $1: tag. Food's build plus the pace, checked
cd /tmp/claude-0/s/948338513693/scratchpad/START; K=pace/$1; rm -rf $K $K.*; cp -r /home/user/game-plan/one-plant-next/JOINED/w15-food $K; python3 /home/user/game-plan/one-plant-next/START/patch_pace.py $K||exit 1; for f in $K/src/*.js; do node --check $f||echo BAD; done
