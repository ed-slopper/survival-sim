const o=require('./off.js'),fs=require('fs');const s=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const r=(f,...a)=>o.run('('+f+')(...'+JSON.stringify(a)+')');
console.log(r(t=>{Game.demo=false;Game.read(t);const l=G.land;try{each('init')}catch(e){}for(let k=0;k<12;k++)l.step();for(let k=0;k<4;k++)Game.newDay()},s.oneplant))
