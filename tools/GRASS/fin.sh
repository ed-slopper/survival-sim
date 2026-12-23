cd /tmp/claude-0/s/948338513693/scratchpad/GRASS; r(){ n=$1;shift; bash ../slot.sh env "$@" > F_$n.txt 2>&1; echo "$n exit $?" >> F_done.txt; }; rm -f F_*
r shovel DESK=1 TL=can,shovel,shovel node t.cjs w11c d57.json b0j.cjs 100
r half K=4 PNG=ghalf.png node t.cjs o1h new grow1.cjs 170
r halfold PNG=halfold.png node t.cjs o1h ../grow/film/s71/fin91.json s0.cjs 90
r halftap TL=shovel,can,snips,seed,trim,gseed,hay node t.cjs o1h d57.json b0.cjs 170
r save node t.cjs o1 d57.json s0.cjs 90
r old node t.cjs o1 ../grow/film/s71/fin91.json s0.cjs 90
r taps TL=shovel,can,snips,seed,trim,charm,gseed,hay,axe,rod node t.cjs o1 d57.json b0.cjs 170
r v3 node t.cjs w11c new v3l.cjs 900
echo ALL >> F_done.txt
