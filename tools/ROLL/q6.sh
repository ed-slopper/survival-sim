MAX=110 node run.cjs 734x340@2 s6.js; for s in 734x340@3 393x660@3; do MAX=110 node run.cjs $s touch.js; done; MAX=100 node run.cjs 734x340@2 s2.js 013; node run.cjs 1280x720@1 s2.js 2; echo ALLDONE
