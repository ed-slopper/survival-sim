cd /tmp/claude-0/s/948338513693/scratchpad/PLAYER; A=$(date +%s); bash ../POCKET/lane.sh timeout 200 node p.cjs "$@" 2>&1; echo "waited+ran $(( $(date +%s)-A ))s"
