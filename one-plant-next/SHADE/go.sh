#!/bin/bash
# go.sh <script> <arg> <last picture>: queue, then wait up to 110 s
cd /tmp/claude-0/s/948338513693/scratchpad/SHADE
[ -n "$2" ] && { rm -f view.out; (bash ../slot.sh timeout 170 node t/$1 "$2" > view.out 2>&1 &) ; }
for i in $(seq 15); do grep -q " s \[" view.out && break; sleep 7; done; cat view.out | cut -c1-500
