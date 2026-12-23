#!/bin/bash
cd /tmp/claude-0/s/948338513693/scratchpad/SHADE; rm -f all.done; while [ $(date -u +%H%M) -lt 0510 ]; do sleep 20; done
for i in 1 2 3 4 5; do bash ../slot.sh bash all.sh $i & sleep 1; done; wait
