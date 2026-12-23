#!/bin/bash
# h.sh NAMES: builds things of house5.py, short log
cd $(dirname $0);T=${T:-500} bash run3.sh ${S:-house5.py} $1 2>&1| grep "MODEL\|Error\|BAD\|home5\|house5\|ruin6\|string"|cut -c1-260; for n in $1;do [ -f out/game/$n.npz ]&&python3 texp.py game/$n>/dev/null;done
