cd /tmp/claude-0/s/948338513693/scratchpad/SETTLER; t=$(date +%s); bash ../POCKET/lane.sh timeout ${T:-240} node p.cjs "$@"; echo "exit $? waited+ran $(( $(date +%s)-t ))s"
