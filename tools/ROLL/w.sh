f=/home/user/game-plan/puppet-3d/models.bin; S=/tmp/claude-0/s/948338513693/scratchpad/ROLL/p3/last; [ -f $S ] || stat -c %s%Y $f > $S; for i in $(seq 1 114); do [ "$(stat -c %s%Y $f)" != "$(cat $S)" ] && { sleep 3; stat -c %s%Y $f > $S; ls -la /home/user/game-plan/puppet-3d | grep -v 07:04; python3 -c "
import json,struct
b=open('$f','rb').read();n=struct.unpack('<I',b[:4])[0]
for k,m in json.loads(b[4:4+n])['models'].items():print(k,m['lit'],m['solid'][1]//3,(m.get('cards') or [0,0])[1]//3,[[round(v,2) for v in q] for q in m.get('box',[])],m.get('held') or '')"; exit; }; sleep 5; done; echo nothing new
