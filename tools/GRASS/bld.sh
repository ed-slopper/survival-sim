#!/bin/bash
# bld.sh <game> <out> [with]  : own copy of pocket; "with" puts grass.js in. Env EDITION, QUICK
D=/tmp/claude-0/s/948338513693/scratchpad/GRASS; P=$D/pk$3$EDITION; rm -rf $P; mkdir -p $P/.cache; for f in /home/user/game-plan/pocket/*; do n=$(basename $f); case $n in build.mjs|src|patches) cp -r $f $P/;; out*) ;; *) ln -s $f $P/$n;; esac; done; cp -n /home/user/game-plan/pocket/.cache/*.mp3 $P/.cache/ 2>/dev/null
[ -n "$3" ] && { cp $D/w/grass.js $P/src/; cp $D/w/touch.js $D/w/tapgo.js $P/src/; cp $D/w/*.json $P/patches/ 2>/dev/null; sed -i "s/'herd.js','touch.js'/'herd.js','grass.js','tapgo.js','touch.js'/;s/(seedbook|phone|herd)/(seedbook|phone|herd|grass)/" $P/build.mjs; }
cd $P && node build.mjs $1 $2 2>&1 | tail -4
