#!/bin/bash
# puts cave.js together from its parts, merges it into w14's own cave.js and makes patch_under.py again.
# Edit here: under.js and the parts; for water.js, gl.js, main.js and index.html the files in merge/changed/
cd "$(dirname "$0")" || exit 1; W=../JOINED/w14; T=$(mktemp -d) || exit 1
cat part1.js part2.js part3.js part5.js part4.js shader.js > cave.js; node --check cave.js || exit 1
cp -r "$W" "$T/n"; C=merge/changed; cp $C/water.js $C/gl.js $C/main.js under.js "$T/n/src/"; cp $C/index.html "$T/n/"
cp merge/cave_w14.js "$T/n/src/cave.js"; git merge-file -q "$T/n/src/cave.js" merge/cave_base.js cave.js || exit 1
python3 mkp.py "$W" "$T/n" patch_under.py "# the water under the farm: dig a spring free below, water comes up above; and the cave passages of Places for caves nobody has been in. For w14, before or after PLACES/patch.py. Use: python3 patch_under.py <game folder>"
