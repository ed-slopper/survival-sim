#!/bin/bash
# sh.sh cols width names...  -> shots/S.jpg
cd /tmp/claude-0/s/948338513693/scratchpad/WANDERER; c=$1;w=$2;shift 2; python3 sheet.py shots/S.jpg $c $w $(for n in "$@"; do (cd shots; ls -v $n.jpg 2>/dev/null | sed 's/.jpg//'); done)
