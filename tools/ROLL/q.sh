# wait for the lane, then two tests one after the other
cd /tmp/claude-0/s/948338513693/scratchpad/ROLL
MAX=200 timeout 1500 bash ../POCKET/lane.sh node g/run.cjs 734x340@1 g/s12.js > g/o12.txt 2>&1
MAX=200 timeout 1500 bash ../POCKET/lane.sh node g/run.cjs 734x340@1.2 g/s9.js > g/o9.txt 2>&1
