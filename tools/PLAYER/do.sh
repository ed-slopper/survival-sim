# do.sh "script" : play in the open session, or queue for a new one going on from cur.json
cd /tmp/claude-0/s/948338513693/scratchpad/PLAYER
[ -s dolog ] || : > dolog
if ! { [ -e spid ] && kill -0 $(cat spid) 2>/dev/null; }; then echo "$1" > cmd; : > dolog
 N=$(cat n 2>/dev/null||echo 0);N=$((N+1));echo $N>n
 [ -e cur.json ] && I=cur.json || I=new
 [ -e cur.json ] && cp cur.json saves/$N.json
 setsid nohup bash ../POCKET/lane.sh timeout 260 node p.cjs $I cur.json "" > dolog 2>&1 & echo $! > spid; A=0
elif [ -n "$1" ]; then A=$(grep -c "^DONE\|^END\|^ERR" dolog); echo "$1" > cmd; else A=0; fi
L=$(cat seenl 2>/dev/null||echo 0); [ $A = 0 ] && L=0
for i in $(seq 1150); do [ $(grep -c "^DONE\|^END\|^ERR" dolog) -gt $A ] && break; kill -0 $(cat spid) 2>/dev/null || break; sleep .5; done
tail -n +$((L+1)) dolog; wc -l < dolog > seenl; [ -e cmd ] && echo "(cmd not taken yet)"
S=$(tail -n +$((L+1)) dolog | grep -a "^shot" | awk '{print $2}' | tail -4); [ -n "$S" ] && python3 m.py $S
true
