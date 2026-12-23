#!/bin/bash
# r.sh '<list>'  waits its turn, then has 100 s
cd /tmp/claude-0/s/948338513693/scratchpad/SHADE; exec bash ../slot.sh timeout ${TL:-100} node t/a.cjs "$1"
