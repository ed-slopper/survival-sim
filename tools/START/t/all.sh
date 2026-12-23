cd /tmp/claude-0/s/948338513693/scratchpad/START; R=$PWD/run$$; cp -r game $R; export GAME=$R
for t in "$@"; do set -- $t; echo "== $t"; timeout 280 node t/$1.cjs ${@:2} 2>&1; done; rm -rf $R
