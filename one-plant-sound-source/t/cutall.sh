cd /tmp/claude-0/s/948338513693/scratchpad/SOUND
while [ $(grep -c dit t/jvo.log 2>/dev/null || echo 0) -lt 20 ];do sleep 3;done
nice python3 t/cut.py $(python3 -c "
import sys;sys.path.insert(0,'t');from fxlist import F;print(*F,'talk_low','talk_mid','talk_high','talk_old')") > t/cutall.log 2>&1
