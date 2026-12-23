cd /tmp/claude-0/s/948338513693/scratchpad/START
w(){ for s in "$@"; do BOT=1 STAY=1 NOCAN=1 nice -n 12 timeout 1500 node bot/bot8.cjs j $s ${D:-44} > bot/o$s.txt 2>&1; rm -f bot/sv/j${s}_d*.json; done; }
w 1 4 7 10 13 & w 2 5 8 11 14 & w 3 6 9 12 15 & wait; echo done
