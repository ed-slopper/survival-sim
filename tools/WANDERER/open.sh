#!/bin/bash
# open.sh in out [W H]
cd $(dirname $0); rm -f up out.txt
exec bash ../POCKET/lane.sh timeout 700 node ses.cjs $1 $2 - $3 $4
