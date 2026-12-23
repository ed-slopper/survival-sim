# build and check
cd /tmp/claude-0/s/948338513693/scratchpad/START; cat part1.js partp.js partw.js partg.js partv.js partc.js parth.js parts.js partr.js parto.js part2.js > start.js; bash build.sh; for f in game/src/*.js; do node --check $f || echo BAD $f; done
