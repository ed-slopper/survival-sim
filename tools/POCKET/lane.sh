#!/bin/bash
# usage: bash lane.sh node test.cjs   two browsers at a time, only for the phone version
D=/tmp/claude-0/s/948338513693/scratchpad/POCKET
while :; do for n in "" 2; do exec 8>"$D/.lane$n"; if flock -n 8; then "$@" 8>&- 7>&-; exit $?; fi; done; sleep 1; done
