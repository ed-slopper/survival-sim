#!/bin/bash
# all.sh <part>: what needs a browser, in parts that wait in the queue on their own
cd /tmp/claude-0/s/948338513693/scratchpad/SHADE; S=$PWD
case $1 in
1) timeout 280 node t/x.cjs "$(cat new.json)" > o1.out 2>&1;;
2) timeout 280 node t/x.cjs "$(cat gar.json)" s71/fin91.json > o2.out 2>&1;;
3) GAME=$S/gameC timeout 200 node t/x.cjs "$(cat cave.json)" > o3.out 2>&1;;
4) GAME=$S/../START/game timeout 100 node t/x.cjs "$(cat unch.json)" s71/fin91.json > o4.out 2>&1; mv pic/u0.png pic/uA.png; timeout 100 node t/x.cjs "$(cat unch.json)" s71/fin91.json >> o4.out 2>&1; mv pic/u0.png pic/uB.png;;
5) timeout 280 node t/speed.cjs > o5.out 2>&1; timeout 280 node t/speed.cjs s71/fin91.json >> o5.out 2>&1;;
esac; echo done$1 >> all.done
