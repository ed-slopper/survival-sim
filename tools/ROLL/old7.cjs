const S='/tmp/claude-0/s/948338513693/scratchpad/grow/film/s71/';
require('./lib.cjs').go('s7',async p=>{console.log(process.argv[2],await p.evaluate(()=>{const names=G.species.map(s=>s.name),l=G.land;const before=JSON.stringify(G.species.map(s=>[s.name,s.genes.length,noteOf(s).length>0]));const pl=[...l.plots.values()].map(q=>q.kind+q.days+'/'+q.need+(q.mut?'M':'')+(q.ready?'R':''));
 for(const q of[...l.plots.values()])if(q.ready){Plant.open(q);run(120)}
 const kinds0=G.species.length;const t0=performance.now();
 // 400 children, forced into the list
 const free=[];for(let i=0;i<l.N;i++)if(l.live[i]&&!l.can[i])free.push(i);const T={};let worst=0;
 for(let n=0;n<90;n++){const i=R.pick(free),par=SP(l.live[i]),k=R.pick(['small','small','new','wild']);const a=performance.now();const s=Mutate.child(par,l.ctx(i),k),q=Mutate.enlist(s);worst=Math.max(worst,performance.now()-a);T[k]=(T[k]||0)+1;if(q)l.live[i]=q.id;if(n%20===0)G.day++}
 l.count();let bad=0;for(let i=0;i<l.N;i++)if(l.live[i]&&!SP(l.live[i]))bad++;const ids=G.species.every((s,k)=>s.id===k+1),par=G.species.every(s=>s.parent===-1||SP(s.parent)),fam=G.species.every(s=>!s.fam||SP(s.fam)&&!SP(s.fam).fam),nm=new Set(G.species.map(s=>s.name)).size;
 const cyc=G.species.filter(s=>{let n=0,q=s;while(q&&q.parent>0&&n++<200)q=SP(q.parent);return n>=200}).length;
 Game.save();const o=JSON.parse(localStorage.oneplant);const sz=JSON.stringify(o.species).length;UI.menu('Plants');UI.menu(null);run(30);const m0=G.species.length;Game.load();each('init');run(10);
 return JSON.stringify({day:G.day,pl,before:before.slice(0,300),kinds0,after:m0,re:G.species.length,bad,ids,par,fam,nm,cyc,sz,all:localStorage.oneplant.length,ms:Math.round(performance.now()-t0),worst:Math.round(worst),alive:G.species.filter(s=>s.count).length})}))
 console.log(await p.evaluate(()=>{const s=R.pick(G.species.filter(s=>s.fate==='wild'));return JSON.stringify([s,rulesOf(s)])+'\n'+G.species.slice(-14).map(s=>s.name+' | '+(s.tw||'')+' | '+rulesOf(s).join(' ')).join('\n')}))},{save:S+process.argv[2]+'.json'})
