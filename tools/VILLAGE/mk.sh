# mk.sh name: the live game copied over the scratch copy (nothing is removed), then FOOD, WORKS and mine
S=/tmp/claude-0/s/948338513693/scratchpad/VILLAGE; N=/home/user/game-plan/one-plant-next
mkdir -p "$S/$1"; cp -r /home/user/game-plan/one-plant/. "$S/$1/"
# FOOD's patch wants its own two files absent: use its replacements on a copy that has none
for f in food food-draw; do [ -e "$S/$1/src/$f.js" ] && mv "$S/$1/src/$f.js" "$S/$1/src/$f.old"; done
for m in FOOD WORKS VILLAGE; do python3 $N/$m/patch.py "$S/$1" >/dev/null || echo FAULT $m; done
# STORY and WORKS both hang on the same end of the list in main.js: for the test STORY's patch looks for WORKS's end
mkdir -p "$S/st" && cp -r $N/STORY/. "$S/st/" && sed -i "s/typeof Haunt!=='undefined'&&Haunt\\]/typeof Works!=='undefined'\&\&Works]/;s/typeof Haunt!=='undefined'&&Haunt,typeof Tales/typeof Works!=='undefined'\&\&Works,typeof Tales/" "$S/st/patch.py"
for f in data/lore/tales data/lore/village src/tales; do [ -e "$S/$1/$f.js" ] && mv "$S/$1/$f.js" "$S/$1/$f.old"; done
python3 "$S/st/patch.py" "$S/$1" || echo FAULT STORY
for f in village village-draw figures main food works works-draw; do node --check "$S/$1/src/$f.js"; done; du -sh "$S/$1" | cut -f1
