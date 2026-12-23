import fs from'fs';import{squeeze}from'/home/user/game-plan/pocket/squeeze/squeeze.mjs';
const P=JSON.parse(fs.readFileSync('/home/user/game-plan/pocket/half/pics.json'));const Z=t=>squeeze(Buffer.from(t)).length;
const up=r=>r.map((s,y)=>y?[...s].map((c,x)=>c===r[y-1][x]?'.':c).join(''):s),rle=s=>s.replace(/(.)\1{2,}/g,(m,c)=>{let o='';for(let n=m.length;n;){const k=Math.min(n,35);o+=k<3?c.repeat(k):c+k.toString(36)+'';n-=k}return o});
const all=f=>Object.entries(P).map(([k,[p,r]])=>p+'\n'+f(r).join('\n')).join('\n');
console.log('plain',Z(all(r=>r)),'up',Z(all(up)));for(const[k,[p,r]]of Object.entries(P)){const a=Z(r.join('\n')),b=Z(up(r).join('\n'));if(a>150)console.log(k,a,b)}
