cd /tmp/claude-0/s/948338513693/scratchpad/START
r(){ v=$1;shift; for s in "$@"; do BOT=1 STAY=1 NOCAN=1 nice -n 12 timeout 1500 node bot/bot8.cjs $v $s ${D:-36} > bot/o$v$s.txt 2>&1; mkdir -p saves/$v$s; mv bot/sv/$v${s}_d{5,10,15,20,25}.json saves/$v$s/; rm -f bot/sv/$v${s}_d*.json; done; }
r g 1 6 9 12 & r g 3 7 10 13 & r g 5 8 11 14 & wait
