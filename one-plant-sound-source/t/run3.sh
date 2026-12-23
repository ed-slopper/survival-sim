cd /tmp/claude-0/s/948338513693/scratchpad/SOUND; K=/home/user/game-plan/one-plant-sound-source/t
(nice python3 $K/make.py title > new/a.log 2>&1) & (nice python3 $K/make.py green dust > new/b.log 2>&1) & wait
O=old
cat new/a.log new/b.log; python3 $K/notes.py new/dust.json new/green.json new/title.json
nice python3 $K/alarm.py $O/title.ogg new/title.wav $O/green.ogg new/green.wav $O/dust.ogg new/dust.wav
