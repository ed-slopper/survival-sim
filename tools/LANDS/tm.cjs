const c=require('./sim.cjs').ctx();require('vm').runInContext('this.tm=(n,o)=>{reset(1);const a=[];for(let i=0;i<6;i++){const t=D8.now();mkl(n,900+i,o);a.push(D8.now()-t)}return a.slice(1).sort((x,y)=>x-y)[2]}',Object.assign(c,{D8:Date}));
for(let n=0;n<5;n++)console.log(n,'old',c.tm(n,1),'new',c.tm(n,0));
