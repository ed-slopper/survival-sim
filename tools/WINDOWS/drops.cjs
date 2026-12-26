module.exports=async({p})=>{const P=process.env.PIC,N=process.env.NAME;await p.waitForFunction(()=>Game.ready&&G.me,null,{timeout:30000});
const count=()=>p.evaluate(()=>{const l=G.land,g=GL.sprite;let d=[];GL.sprite=(s,X,Y,o)=>{if(s&&/^thirst/.test(s.name))d.push(1);return g(s,X,Y,o)};Game.frame(.05);GL.sprite=g;const W=l.W,cx=Game.cam;let want=0,seen=0;for(let i=0;i<l.N;i++)if(l.live[i]||l.plots.has(i)){const x=i%W,y=i/W|0;if(Math.abs(x-G.me.x)<17&&Math.abs(y-G.me.y)<8){seen++;if(Tend.thirsty(l,i))want++}}return{land:l.n,seen,want,drops:d.length}});
await p.evaluate(()=>{calm();UI.menu(null);G.hour=11;const l=G.land;l.rain=0;Start.resume({x:l.homeI%l.W+3,y:(l.homeI/l.W|0)+4});Game.cam=null;l.ex&&(l.ex.wt={});for(const q of l.plots.values())q.wet=0;run(1.2)});
console.log(N,'nothing watered',JSON.stringify(await count()));await p.screenshot({path:P+'/dr_'+N+'.png'});
console.log('water first',JSON.stringify(await p.evaluate(()=>{const l=G.land,i=l.homeI;Water.pour(i%l.W+.5,(i/l.W|0)+.5,1);return[Tend.thirsty(l,i)]})),JSON.stringify(await count()));
await p.evaluate(()=>{const l=G.land;for(let i=0;i<l.N;i++)if(l.live[i])Tend.mark(l,i);for(const q of l.plots.values())q.wet=1;run(1)});console.log('all watered',JSON.stringify(await count()));
await p.evaluate(()=>{const l=G.land;l.ex.wt={};G.day++;run(.3)});console.log('next day',JSON.stringify(await count()));
console.log('rain',JSON.stringify(await p.evaluate(()=>{const l=G.land;l.rain=1;let n=0;for(let i=0;i<l.N;i++)if(l.live[i]&&Tend.thirsty(l,i))n++;l.rain=0;return n})))}
