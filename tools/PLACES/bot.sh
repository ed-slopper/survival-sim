#!/bin/bash
cd "$(dirname "$0")"; cat d1.js d2.js d4.js d5.js d6.js d7.js d8.js > dress.js; node --check dress.js||exit 1
for a in "$@"; do echo "window.ACT=${a%-*};window.PK=${a#*-};window.SEEDS=[${SD:-1234}];window.LAY=${LAY:-3};" > a.js; cat pre.js a.js b.js > rb.js; node run.cjs rb.js 2>&1| grep -v "proxy\|hosts\|README\|cas-server\|^time"; done
