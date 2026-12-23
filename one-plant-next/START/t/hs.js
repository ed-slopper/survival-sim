// every heap that can come to be: is it on walkable ground, and does it carry whoever stands before it?
const S=require('./off.js');const fs=require('fs');for(const[k,v]of Object.entries(JSON.parse(fs.readFileSync(process.argv[2]))))localStorage.setItem(k,v);
console.log(S.run(`(()=>{Game.manual=true;Game.draw=()=>{};Game.demo=false;Game.read(localStorage.getItem('oneplant'));Game.begin&&Game.begin();for(let i=0;i<9;i++)Game.frame(.03);const l=G.land,W=l.W,F=Start.flood(l),st=Start.stOf(l);let n=0,sol=0,none=0,ok=0,no=[];const id=l.live.find(v=>v);const c=[];for(let i=W*9;i<l.N-W*9;i++)if(F[i]&&!l.solid[i]&&!l.water[i]&&Start.against(l,i))c.push(i);
for(let q=0;q<60;q++){const i=c[(q+.5)*c.length/60|0];st.hp=[];const live=l.live[i];l.live[i]=0;for(let k=0;k<5;k++)Start.layLeaves(l,i,id);const h=st.hp;if(!h.length){none++;l.live[i]=live;continue}n++;for(const a of h)if(l.solid[a[0]]||!F[a[0]])sol++}
return JSON.stringify({againstWall:c.length,tried:60,heaps:n,inRock:sol,none})})()`))
