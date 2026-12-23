# do.sh N prefix "orders"  (waits for the answer; makes a sheet of the pictures)
cd /tmp/claude-0/s/948338513693/scratchpad/SETTLER; N=$1; rm -f shots/x*.jpg; echo "$2" > io/$N.tmp; mv io/$N.tmp io/$N.txt; for i in $(seq 1 1100); do [ -f io/$N.out ] && break; [ -f io/closed ] && { echo CLOSED; break; }; sleep .1; done; cat io/$N.out; python3 sheet.py x ${3:-2} 2>/dev/null
