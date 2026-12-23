for i in $(seq 118); do grep -q "waited+ran" /tmp/claude-0/s/948338513693/scratchpad/PLAYER/$1 2>/dev/null && break; sleep 5; done; cat /tmp/claude-0/s/948338513693/scratchpad/PLAYER/$1
