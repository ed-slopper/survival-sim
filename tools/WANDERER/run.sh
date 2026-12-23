#!/bin/bash
# run.sh in out  (script from stdin)
cat > $(dirname $0)/cur.js
exec bash /tmp/claude-0/s/948338513693/scratchpad/POCKET/lane.sh timeout ${TMO:-500} node $(dirname $0)/drv.cjs $1 $2 $(dirname $0)/cur.js $3 $4
