# new copy <tag> of the live game with the pace patch, then the three players on seeds 1..n
cd /tmp/claude-0/s/948338513693/scratchpad/START; rm -rf pace/$1 pace/$1.*; cp -r /home/user/game-plan/one-plant pace/$1; python3 /home/user/game-plan/one-plant-next/START/patch_pace.py pace/$1||exit 1; for f in soil grass systems start mutate water pale herd; do node --check pace/$1/src/$f.js||exit 1; done
(P=${P:-3} D=30 setsid nohup bash t/prun.sh $1 30 ${2:-1 2 3 4} >/dev/null 2>&1 &)
