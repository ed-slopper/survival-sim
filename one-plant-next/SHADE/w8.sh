#!/bin/bash
cd /tmp/claude-0/s/948338513693/scratchpad/SHADE; for i in $(seq 15); do grep -q " s \[" $1 2>/dev/null && break; sleep 7; done; cut -c1-500 $1; echo; ps -eo pid,etimes,args | grep -v grep | grep "slot.sh" | grep -v "bash -c" | wc -l
