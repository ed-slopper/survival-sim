# run.sh log args.. : background job + wait
cd /tmp/claude-0/s/948338513693/scratchpad/PLAYER; L=$1; shift; setsid nohup bash go.sh "$@" > $L 2>&1 & 
