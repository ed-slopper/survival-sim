# three side by side, seeds 1 to 24. The last two of each row climb by heaps alone
cd /tmp/claude-0/s/948338513693/scratchpad/START
r(){ v=$1;shift; for s in "$@"; do BOT=1 STAY=1 NOCAN=1 nice -n 10 timeout 3000 node bot/bot10.cjs $v $s ${D:-44} > bot/o$v$s.txt 2>&1; done; }
V=$1; r $V $(seq 1 3 24) & r $V $(seq 2 3 24) & r $V $(seq 3 3 24) & wait
