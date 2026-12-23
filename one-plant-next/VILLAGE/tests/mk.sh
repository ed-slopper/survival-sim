# bash mk.sh g2 : a patched copy of the live game in tests/g2 (not to be committed). Order FOOD, WORKS, VILLAGE, STORY
# On Windows run it in Git Bash. Needs python3 and node.
S="$(cd "$(dirname "$0")" && pwd)"; N="$S/../.."; L="$N/../one-plant"; D="$S/${1:-g2}"
mkdir -p "$D" "$S/st" && cp -r "$L/." "$D/" || exit 1
off(){ [ -e "$D/$1.js" ] && mv "$D/$1.js" "$D/$1.old"; return 0; }
off src/food; off src/food-draw   # FOOD's patch wants its own files absent
for m in FOOD WORKS VILLAGE; do python3 "$N/$m/patch.py" "$D" || echo FAULT $m; done
# STORY and WORKS hang on the same end of the list in main.js: STORY's patch is pointed at WORKS's end
cp -r "$N/STORY/." "$S/st/" && sed -i "s/typeof Haunt!=='undefined'&&Haunt\\]/typeof Works!=='undefined'\&\&Works]/;s/typeof Haunt!=='undefined'&&Haunt,typeof Tales/typeof Works!=='undefined'\&\&Works,typeof Tales/" "$S/st/patch.py"
off data/lore/tales; off data/lore/village; off src/tales
python3 "$S/st/patch.py" "$D" || echo FAULT STORY
for f in village village-draw figures main food works tales; do node --check "$D/src/$f.js" || echo FAULT $f; done
