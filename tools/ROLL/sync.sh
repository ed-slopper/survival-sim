# fresh copy of live plus my own files rebuilt from the originals
S=/tmp/claude-0/s/948338513693/scratchpad/ROLL; L=/home/user/game-plan/one-plant; D=${1:-m}; [ $D = m ] && cp $S/m/src/mutate.js $S/mutate.js; rm -rf $S/$D; cp -r $L $S/$D; cp $S/mutate.js $S/$D/src/
for f in genes systems ui; do [ -f $S/inst/$f.js ] && ! cmp -s $S/inst/$f.js $L/src/$f.js && echo "LIVE $f CHANGED"; cp $S/before/$f.js $S/$D/src/; done
grep -q "\.odd" $L/src/flora.js || cp $S/../BODIES/patched/*.js $S/$D/src/; [ $(grep -c danger $L/src/habits.js) = 0 ] && node --check $S/../HABITS/habits.js && cp $S/../HABITS/habits.js $S/$D/src/
[ -f $L/src/drift.js ] || { [ -f $S/../HABITS/drift.js ] && cp $S/../HABITS/drift.js $S/$D/src/; }
cd $S; sed "s#ROLL/m/#ROLL/$D/#" genes.py > g0.py; python3 g0.py; python3 patch.py $D; [ "$2" = nolead ] || python3 lead.py $D; for f in $D/src/*.js; do node --check $f||echo BAD $f; done
