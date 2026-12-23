module.exports=async({p,open,shot,log,ev})=>{
// 1 the save opened as it is; what the grass fills in, then save, reload, compare
const sig=()=>{const l=G.land;let h=0,n=0;for(let i=0;i<l.N;i++)if(l.gk&&l.gk[i]){n++;h=(h*31+i*7+l.gk[i]*13+(l.gh[i]>>4))|0}return{day:G.day,part:+(l.part*100).toFixed(2),pop:l.pop,grass:n,h,kinds:G.gk&&G.gk.length,hay:G.inv.hay,gs:JSON.stringify(G.inv.gs),heaps:l.ex.gr&&l.ex.gr.y.length,herd:Herd.land(l).a.map(a=>a.k+(a.w??'')).join()}};
await log(sig);
await ev(()=>{calm();G.inv.hay=5;G.inv.gs={2:4};G.land.ex.gr.y.push([40,40,1,3]);Game.save()});
await log(sig);const big=await ev(()=>[localStorage.getItem('oneplant').length,JSON.stringify(G.land.ex.gr).length,JSON.stringify(G.gk).length]);console.log('save length, of it grass, kinds',big+'');
await open();await log(sig);await shot(process.env.PNG||'save.png')}
