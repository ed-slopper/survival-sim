#!/bin/bash
# goa.sh <out> <script> <args...>: several can wait side by side
cd /tmp/claude-0/s/948338513693/scratchpad/SHADE; o=$1; shift; rm -f $o; (bash ../slot.sh timeout 200 node t/"$@" > $o 2>&1 &)
