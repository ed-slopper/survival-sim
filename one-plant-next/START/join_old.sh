# everything joined, in its order, into the folder named
cd /tmp/claude-0/s/948338513693/scratchpad/START; T=$1; rm -rf $T; cp -r game $T
for f in WATER RUINS CAVE HAUNT SHADE BODY GUILD; do printf "$f: "; if [ -f ../$f/patch.py ]; then (cd ../$f; python3 patch.py $T 2>&1 | grep -i "fault\|!!" | tr '\n' ' '); else printf "no patch.py"; fi; echo; done
true
for f in $T/src/*.js; do node --check $f || echo BAD $f; done
