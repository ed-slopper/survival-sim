cd /tmp/claude-0/s/948338513693/scratchpad/CAVE; rm -f pic/v_*.jpg
for i in 1 2 3; do GAME=${GAME:-$PWD/chk} bash ../POCKET/lane.sh timeout 400 node t/un3.cjs $1 > un.log 2>&1; [ -f pic/v_rest.jpg ] && break; done; tail -2 un.log | cut -c1-300; python3 sh8.py
