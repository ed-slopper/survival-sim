#!/bin/bash
# sends the javascript on stdin to a running ses.cjs and waits for the answer
cd "$(dirname "$0")"; [ -f up ] || { echo "no session"; exit 1; }
rm -f out.txt; cat > cmd.tmp; mv cmd.tmp cmd.js
for i in $(seq 1100); do [ -f out.txt ] && { cat out.txt; exit; }; sleep .1; done; echo TIMEOUT
