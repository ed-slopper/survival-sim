const o=require('./off.js');for(let i=0;i<4;i++){const t=performance.now();o.run('new Land(0,5000+'+i+')');console.log('gen ms',performance.now()-t|0)}
