#!/bin/bash
cd "$(dirname "$0")"; cat d1.js d2.js d4.js d5.js d6.js d7.js d8.js > dress.js; node --check dress.js||exit 1
echo "window.ACT=$1;window.PK=$2;window.FROM=${FROM:-0};window.CNT=${CNT:-12};" > a.js; cat pre.js a.js v3.js > r.js; node run.cjs r.js
