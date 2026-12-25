# all.sh <game folder, absolute> <name> <last day> seeds... : bots play without a browser, two at a time. Results in sv/<name><seed>.log, then: node an.js <name>
cd "$(dirname "$0")"; mkdir -p sv; export GAME=$1 BOT=1 STAY=1 NOCAN=1; d=$2; D=$3; shift 3
printf '%s\n' "$@" | xargs -P 2 -I{} timeout 900 node bot.cjs $d {} $D
