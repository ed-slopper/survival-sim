cd /tmp/claude-0/s/948338513693/scratchpad/SETTLER; for i in $(seq 1 ${3:-570}); do [ -f jobs/$1.done ] && break; sleep 1; done; date; cat jobs/$1.done; python3 sheet.py $1_ ${2:-3}
