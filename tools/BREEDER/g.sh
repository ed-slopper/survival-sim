#!/bin/bash
# g.sh in out cols <<JS ; shots via S() are tiled into shots/A.jpg
cd /tmp/claude-0/s/948338513693/scratchpad/BREEDER; rm -f shots/z*.png
{ echo 'module.exports=async t=>{const {p,log,step,key,press,click,at,go,pos}=t;let n=0;const wet=async(x,y,sx=209.6,sy=187.4)=>{const q=await pos();if(Math.hypot(q[0]-sx,q[1]-sy)>.8)await go(sx,sy);await at(211,185);const w=await p.evaluate(()=>G.water);const d=Math.hypot(x-sx,y-sy);if(d>2.2)await go(x+(sx>x?1.1:-.2),y+1.2,12);await at(x,y);return 'w'+w+'>'+await p.evaluate(()=>G.water)};
const bed=async()=>{await go(199,183);await go(196.3,178.2,8);await press('e');await step(3);return JSON.stringify(await p.evaluate(()=>[G.day,+G.hour.toFixed(1)]))};
const M=async n=>log(n,(await pos()).map(v=>+v.toFixed(1)),await t.txt(),await p.evaluate(()=>JSON.stringify([G.day,+G.hour.toFixed(1),G.water,G.hp])));const S=async()=>{await t.shot("z"+String(n++).padStart(2,"0"))};'; cat; echo '
log(await t.txt());const N=await t.num();log(N);}'; } > acts/cur.js
bash r.sh $1 $2 acts/cur.js; bash sheet.sh A $3 $(cd shots; ls z*.png | sed 's/.png//')
