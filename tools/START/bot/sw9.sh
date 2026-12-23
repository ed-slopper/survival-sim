cd /tmp/claude-0/s/948338513693/scratchpad/START
r(){ v=$1;shift; for s in "$@"; do BOT=1 STAY=1 NOCAN=1 nice -n 10 timeout 2400 node bot/bot9.cjs $v $s ${D:-36} > bot/o$v$s.txt 2>&1; done; }
V=$1; r $V 1 4 7 & r $V 2 5 8 & r $V 3 6 & wait
