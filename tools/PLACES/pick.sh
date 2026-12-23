#!/bin/bash
cd "$(dirname "$0")"; cat d1.js d2.js d4.js d5.js d6.js d7.js d8.js > dress.js; node --check dress.js||exit 1
(echo "window.PICK='$2'.split(',');window.OUT='$1';"; cat sheet.js)>rp.js; LITE=1 node run.cjs rp.js
