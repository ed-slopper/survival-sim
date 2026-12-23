S=/tmp/claude-0/s/948338513693/scratchpad/WHY; cat $S/why1.js $S/why2.js $S/why3.js $S/why4.js > $S/why.js && node --check $S/why.js || exit 1
sed "s#JOIN3/game/#WHY/game/#" $S/../JOIN3/join.py > $S/join.py; WHY=1 python3 $S/join.py || echo JOINFAULT; cp $S/why.js $S/game/src/why.js; python3 $S/patch.py $S/game || echo MYFAULT
for f in main ui family vaults why trip; do node --check $S/game/src/$f.js || exit 1; done
