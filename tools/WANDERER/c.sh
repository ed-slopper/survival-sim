#!/bin/bash
# send command from stdin, wait for answer
cd /tmp/claude-0/s/948338513693/scratchpad/WANDERER
[ -f up ] || { echo "NO SESSION"; exit 1; }
rm -f out.txt; cat > cmd.tmp; mv cmd.tmp cmd.js
for i in $(seq 1100); do [ -f out.txt ] && { cat out.txt; exit; }; [ -f up ] || { echo closed; exit 1; }; sleep .1; done; echo TIMEOUT
