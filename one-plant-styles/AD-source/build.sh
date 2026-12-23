# bash build.sh  ->  ../AD.js (one plain script, needs core.js)
D=$(dirname $0); O=$D/../AD.js; { echo "'use strict';"; echo "// Built from AD-source by build.sh. Do not edit here."; echo "const StyleAD=(()=>{"; cat $D/0*.js $D/10.tail.js; } > $O.tmp && node --check --input-type=commonjs - < $O.tmp && mv $O.tmp $O

# and the copy the game loads (gallery.html too)
G=$D/../../one-plant/src; [ -d $G ] && { sed -e '2s/.*/\/\/ ---------- people, as the game draws them. Built from ..\/one-plant-styles\/AD-source by build.sh, so change them there. StyleAD.lean is the one dial: -1 plainer .. 0 .. 1 longer and grander./' $O > $G/figures.js; }
