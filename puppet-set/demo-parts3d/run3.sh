#!/bin/bash
s=$1; shift; cd $(dirname $0); timeout ${T:-900} /tmp/claude-0/s/948338513693/scratchpad/PUPPET/v/bin/python -u $PWD/$s "$@" 2>&1 | grep --line-buffered -v '^Fra\|^Saved\|^ Time\|^$\|^Info: Bak'
