#!/bin/bash
# one job after another: go.sh "script args" ...   waits for an earlier queue
cd $(dirname $0); L=/tmp/claude-0/s/948338513693/scratchpad/P3D/lock; exec 9>$L; flock 9
for j in "$@"; do set -- $j; echo "== $j"; T=900 bash run3.sh $j 2>&1 | grep -v ^Time; done
