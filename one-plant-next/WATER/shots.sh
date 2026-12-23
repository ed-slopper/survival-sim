cd /tmp/claude-0/s/948338513693/scratchpad/WATER; while read -r sv h n x y js; do GAME=${GAME:-$PWD/game} bash ../slot.sh timeout 110 node t/s.cjs $sv $h $n $x $y "$js"; done
