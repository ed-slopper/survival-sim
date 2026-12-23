import fs from'fs';const b=fs.readFileSync('MINI/q/game.wasm');import zlib from'zlib';
// find the deflated text: try every offset near the start
for(let o=8;o<60;o++){try{const t=zlib.inflateRawSync(b.subarray(o)).toString();if(t.length>1e5){fs.writeFileSync('MINI/text.js',t);console.log(o,t.length);break}}catch(e){}}
const[l,c]=process.argv.slice(2).map(Number),L=fs.readFileSync('MINI/text.js','utf8').split('\n');console.log(L[l-1]?.slice(Math.max(0,c-500),c+150))
