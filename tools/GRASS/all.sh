cd /tmp/claude-0/s/948338513693/scratchpad/GRASS; r(){ n=$1;shift; bash ../slot.sh env "$@" > R_$n.txt 2>&1; echo "$n exit $?" >> R_done.txt; }; rm -f R_*
r past node t.cjs o1 d57.json past.cjs 170
r g77 node t.cjs o1 new grow1.cjs 170
r g5 SEED=5 PNG=g5.png node t.cjs o1 new grow1.cjs 170
r nohe node t.cjs o1 new noherd.cjs 110
r half K=4 PNG=ghalf.png node t.cjs o1h new grow1.cjs 170
r halftap TL=shovel,can,snips,seed,trim,gseed,hay node t.cjs o1h d57.json b0.cjs 170
r join K=4 PNG=gjoin.png node t.cjs ow new grow1.cjs 170
r jointap TL=shovel,can,snips,seed,gseed,hay node t.cjs ow d57.json b0.cjs 170
r taps TL=shovel,snips,gseed,hay node t.cjs o1 d57.json b0.cjs 110
r c0 node t.cjs o0 ../grow/film/s71/fin91.json cost.cjs 48
r c1 node t.cjs o1 ../grow/film/s71/fin91.json cost.cjs 48
r c0b node t.cjs o0 ../grow/film/s71/fin91.json cost.cjs 48
r c1b node t.cjs o1 ../grow/film/s71/fin91.json cost.cjs 48
r save node t.cjs o1 d57.json s0.cjs 90
echo ALL >> R_done.txt
