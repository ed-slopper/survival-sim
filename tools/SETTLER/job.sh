# job.sh name in out "orders": put in the queue; one waiter only
cd /tmp/claude-0/s/948338513693/scratchpad/SETTLER; printf '%s %s\n%s\n' "$2" "$3" "$4" > jobs/$1.tmp; mv jobs/$1.tmp jobs/$1.job
if ! pgrep -f "SETTLER_LANE" >/dev/null; then setsid nohup bash -c 'export SETTLER_LANE=1; cd /tmp/claude-0/s/948338513693/scratchpad/SETTLER; : SETTLER_LANE; while ls jobs/*.job >/dev/null 2>&1; do bash ../POCKET/lane.sh timeout 330 node jobs.cjs >> jobs.log 2>&1; date >> jobs.log; done' >/dev/null 2>&1 & fi
