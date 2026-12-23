import fs from 'fs';const P='/home/user/game-plan/pocket/src/seedbook.js';if(!fs.existsSync('head.js'))fs.copyFileSync(P,'head.js');const r=f=>fs.readFileSync(f,'utf8').trim();
let s=r('head.js').replace('/*WORDS*/',()=>r('words2.js').replace('@@HAND@@',()=>r('hand4.txt'))+'\n'+r('names.js')+'\n'+r('sent.js')).replace('/*HOOKS*/',()=>r('hooks.js'));
fs.writeFileSync(P,s+'\n');console.log(Buffer.byteLength(s));
