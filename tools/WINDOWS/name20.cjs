// Last Garden at 200 plants; Last Forest when the green ground is as big as 80% of the flat ground one wakes on
module.exports=async({log,fresh})=>{if(!process.env.SAVE)await fresh();await log(()=>{const l=G.land,N=()=>Title.STEPS[Title.rank()][0],F=Title.floor(l),T=Math.ceil(F*.8),was=Title.grown(),o=[G.day,'plants',l.pop,'name',N(),'floor',F,'needed',T,'green now',was];if(G.people)for(const p of G.people){p.mate=0;p.kids=[]}G.stat.kids=0;
const t=[];for(const n of[199,200]){G.name_=0;l.pop=n;Title.check(1);t.push([n,N()])}const g=l.green.slice();
for(const n of[T-1,T]){G.name_=0;l.green.fill(0);l.green.fill(1,l.N-n);Title.check(1);t.push([n,N()])}l.green.set(g);const a=performance.now();for(let k=0;k<20;k++)Title.grown();return[...o,t,'ms',+((performance.now()-a)/20).toFixed(2)]})}
