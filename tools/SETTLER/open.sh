# open.sh in out "first orders"
cd /tmp/claude-0/s/948338513693/scratchpad/SETTLER; rm -f io/*; t=$(date +%s); bash ../POCKET/lane.sh timeout 320 node ses.cjs "$1" "$2" x "$3"; echo "exit $? $(( $(date +%s)-t ))s"
