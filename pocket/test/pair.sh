# picture time, old build against new, in turns: bash test/pair.sh out out-new   (from pocket/)
for k in 1 2 3; do for o in "$@"; do echo -n "$o "; DPR=1 node test/t.cjs "$o" test/saves/old_d57.json test/cost.cjs 60 852x393 | grep -m1 "cost\|FAIL\|TIME"; done; done
