# all.sh dir days seeds... : two at a time
cd /tmp/claude-0/s/948338513693/scratchpad/FOOD/bot; d=$1; D=$2; shift 2
export GAME=/tmp/claude-0/s/948338513693/scratchpad/FOOD/$d BOT=1 STAY=1 NOCAN=1
printf '%s\n' "$@" | xargs -P 2 -I{} nice -n 12 timeout 900 node bot.cjs $d {} $D > o_$d.txt 2>&1; echo done >> o_$d.txt
