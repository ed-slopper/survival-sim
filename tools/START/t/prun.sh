# all three kinds of player on seeds $3.. for tag $1 (folder pace/$1), $2 days, four side by side
cd /tmp/claude-0/s/948338513693/scratchpad/START; T=$1; D=$2; shift 2
for w in ${W:-idle tidy eager}; do for s in "$@"; do echo "$w $s"; done; done | TAG=$T GAME=$PWD/pace/$T xargs -P ${P:-3} -L 1 sh -c 'nice -n 10 timeout 900 node t/pace.js $0 $1 '$D' > pace/log.'$T'.$0.$1 2>&1'
echo done > pace/$T.done
