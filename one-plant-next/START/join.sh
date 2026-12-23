# everything joined, in its order, into the folder named
cd /tmp/claude-0/s/948338513693/scratchpad/START; T=$1; rm -rf $T; cp -r game $T
for f in WATER RUINS CAVE HAUNT SHADE BODY GUILD; do printf "$f: "; if [ -f ../$f/patch.py ]; then (cd ../$f; python3 patch.py $T 2>&1 | grep -i "fault\|!!" | tr '\n' ' '); else printf "no patch.py"; fi; echo; done
python3 ../SPEED/patch.py $T | grep -i 'fault\|!!' | tr '\n' ' '; python3 /home/user/game-plan/one-plant-next/nosigns.py $T
python3 herd.py $T
python3 grass.py $T $K
python3 slices.py $T
for f in $T/src/*.js; do node --check $f || echo BAD $f; done
