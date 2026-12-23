#!/bin/bash
# takes a new copy of the pixel game's rules: bash take.sh ../one-plant-next/JOINED/w15-food . Then node pack.mjs, then look at Stage.unknown for new things without a model
cd "$(dirname "$0")"; [ -f "$1/index.html" ] || { echo "no game in $1"; exit 1; }
mkdir -p old; rm -rf old/game; mv game old/game; mkdir game; for f in index.html style.css src data ui fonts; do [ -e "$1/$f" ] && cp -r "$1/$f" game/; done
for f in game/src/*.js; do node --check "$f" || exit 1; done
bash mk.sh; diff -rq old/game game | head -40; ls; 
