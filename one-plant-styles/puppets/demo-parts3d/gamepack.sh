#!/bin/bash
# all models of the game into puppet-game-models
cd $(dirname $0); G="game/player spade can cutting bag goat hen $(cd out/game; ls *.npz | grep -v '^player' | sed 's/.npz//;s/^/game\//')"
D=/home/user/game-plan/puppet-game-models/ PICK="$G" Q=78 python3 build3.py | grep -v corners
