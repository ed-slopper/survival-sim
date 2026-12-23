# run.sh dir seed days
cd /tmp/claude-0/s/948338513693/scratchpad/START/bot; for i in $(seq 40); do [ -f sv/$1$2.json.done ] && break; bash ../../slot.sh node bot8.cjs $1 $2 $3 | cut -c1-600 >> run_$1$2.txt; done
