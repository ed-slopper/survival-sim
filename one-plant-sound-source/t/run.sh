cd /tmp/claude-0/s/948338513693/scratchpad/SOUND
for j in jfx jvo jm0 jamb jm1 jm2;do nice python3 t/gen.py t/$j.json > t/$j.log 2>&1;done
