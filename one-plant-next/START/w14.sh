# the whole chain: my parts, everybody's join, the tester's repairs, this round's. $1 absolute target
cd /tmp/claude-0/s/948338513693/scratchpad/START; N=/home/user/game-plan/one-plant-next
bash go.sh | grep -v "faults 0"; bash join.sh $1 | grep -v "faults 0"; python3 $N/TEST13/fix.py $1 | grep "^MISS\|^nothing"
# cave.js as it was handed over with w14, then the two released patches: the working folder moves on
cp pin/cave_w14.js $1/src/cave.js
[ -f last.py ] && python3 last.py $1 | grep -v "faults 0"; python3 pin/patch_rider.py $1 | grep '!!'; python3 pin/patch_light.py $1; python3 pin/patch_seen.py $1; for f in $1/src/*.js; do node --check $f || echo BAD $f; done
