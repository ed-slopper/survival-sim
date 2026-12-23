cd /tmp/claude-0/s/948338513693/scratchpad/SOUND
while pgrep -f "gen.py t/jamb.json" >/dev/null || pgrep -f t/score.py >/dev/null;do sleep 2;done
nice python3 t/gen.py t/jamb.json >> t/jamb.log 2>&1
for i in 1 2 3;do nice python3 t/gen.py t/jm.json 15 > t/jm_$i.log 2>&1;done
