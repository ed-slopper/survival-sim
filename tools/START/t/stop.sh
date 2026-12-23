# stops my own pace runs of one tag
for p in $(ps -eo pid,args | grep "prun.sh $1 \|pace/log.$1\." | grep -v "grep\|stop.sh" | awk '{print $1}') $(pgrep -f "node t/pace.js"); do tr '\0' '\n' </proc/$p/environ 2>/dev/null | grep -qx "TAG=$1" && kill $p; ps -o args= -p $p 2>/dev/null | grep -q "prun.sh $1 " && kill $p; done
