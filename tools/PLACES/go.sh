#!/bin/bash
# go.sh act place rooms
cd "$(dirname "$0")"; echo "window.ACT=$1;window.PK=$2;window.RM='$3';" > a.js; cat pre.js a.js v2.js > r.js; node run.cjs r.js
