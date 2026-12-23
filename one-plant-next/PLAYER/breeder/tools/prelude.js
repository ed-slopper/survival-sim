const {p,log,step,key,press,click,at,go,pos}=t;let n=0;
const S=async()=>{await t.shot("z"+String(n++).padStart(2,"0"))};
const M=async n=>log(n,(await pos()).map(v=>+v.toFixed(1)),await t.txt(),await p.evaluate(()=>JSON.stringify([G.day,+G.hour.toFixed(1),G.water,G.hp])));
