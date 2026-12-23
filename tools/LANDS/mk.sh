#!/bin/bash
S=/tmp/claude-0/s/948338513693/scratchpad/LANDS; rm -rf $S/game; mkdir $S/game; cp -r $S/game0/{src,data,ui,fonts,index.html,style.css} $S/game/; ln -s $S/game0/audio $S/game/audio
python3 /home/user/game-plan/one-plant-next/LANDS/patch.py $S/game && for f in white ways drain quay start world main; do node --check $S/game/src/$f.js || exit 1; done
[ -n "$T" ] && python3 /home/user/game-plan/one-plant-next/STORY/patch.py $S/game
true
