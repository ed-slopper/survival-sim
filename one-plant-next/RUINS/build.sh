#!/bin/bash
# joined game + mine
S=/tmp/claude-0/s/948338513693/scratchpad;cd $S/RUINS
sed 's|JOIN3/game/|RUINS/game/|' $S/JOIN3/join.py > join.py;python3 join.py&&python3 patch.py $S/RUINS/game;for f in vaults ruins dress lore systems;do node --check game/src/$f.js;done
