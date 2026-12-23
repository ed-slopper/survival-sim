for f in "$@"; do node -e "
const L=require('fs').readFileSync('$f','utf8').trim().split('\n').map(JSON.parse);console.log('$f');console.log(L.filter((r,i)=>r.day%5==0||i==L.length-1).map(r=>[r.day,r.pop,r.kinds,r.w.R,Object.values(r.w.ways).join('/'),r.w.night].join(' ')).join('\n'))"; done
