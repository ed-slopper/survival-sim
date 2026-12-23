#!/bin/bash
# g.sh in out cols <<JS ; shots via S() are tiled into shots/A.jpg
cd /tmp/claude-0/s/948338513693/scratchpad/BREEDER; rm -f shots/z*.png
{ echo 'module.exports=async t=>{const {p,log,step,key,press,click,at,go,pos}=t;let n=0;const M=async n=>log(n,(await pos()).map(v=>+v.toFixed(1)),await t.txt(),await p.evaluate(()=>JSON.stringify([G.day,+G.hour.toFixed(1),G.water,G.hp])));const S=async()=>{await t.shot("z"+String(n++).padStart(2,"0"))};'; cat; echo '
log(await t.txt());const N=await t.num();log(N);}'; } > acts/cur.js
bash r.sh $1 $2 acts/cur.js; bash sheet.sh A $3 $(cd shots; ls z*.png | sed 's/.png//')
