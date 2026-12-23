cd /tmp/claude-0/s/948338513693/scratchpad/START; export GAME=$PWD/${G:-whole/w14}; timeout ${W:-600} bash ../POCKET/lane.sh timeout ${T:-110} node t/$1 ${@:2} 2>&1 | cut -c1-900
