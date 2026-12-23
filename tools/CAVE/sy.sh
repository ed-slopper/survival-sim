cd /tmp/claude-0/s/948338513693/scratchpad/CAVE; D=/home/user/game-plan/one-plant-next
bash mk.sh || exit 1
# my cave.js parts lack two lines the joined game has: merge them
cp cave_mine.js /dev/null 2>/dev/null
cp w14b/src/cave.js w14n/src/cave.js; git merge-file -q w14n/src/cave.js w14s/src/cave.js cave.js; echo merge $?
cp under.js w14n/src/; for f in cave under water gl main; do node --check w14n/src/$f.js || exit 1; done
python3 mkp.py w14b w14n patch_under.py "# the water under the farm: dig a spring free below, water comes up above; and the cave passages of Places for caves nobody has been in. For w14 as it stands on 23 December, before or after PLACES/patch.py. Use: python3 patch_under.py <game folder>" || exit 1
rm -rf chk; cp -r $D/JOINED/w14 chk; python3 $D/PLACES/patch.py chk && python3 patch_under.py chk
rm -rf chk0; cp -r $D/JOINED/w14 chk0; python3 patch_under.py chk0 && diff -rq chk0 w14n && echo identical
