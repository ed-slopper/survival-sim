cd /tmp/claude-0/s/948338513693/scratchpad/WATER; export GAME=$PWD/game
timeout 150 node t/dig.cjs > out/dig.txt 2>&1
cd bot; export STAY=1 NOCAN=1; for i in 1 2 3 4 5; do node bot8.cjs dry 11 26 | cut -c1-300; [ -f sv/dry11.json.done ] && break; done; cd ..
timeout 110 node t/s.cjs bot/sv/dry11_d15.json 6.6 r15 4 1 ""
