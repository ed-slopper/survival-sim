// Ctrl and the left button: real clicks wait their turn. Walks, planting, watering, picking, with a change of tool in between; an ordinary click or a walking key forgets the rest
module.exports=async({p,log,shot,fresh})=>{const N=process.env.NAME;if(!process.env.SAVE)await fresh();
const ok=await p.evaluate(()=>{try{calm()}catch(e){}Game.manual=true;if(G.deep)Game.toTop();UI.untalk&&UI.untalk();const l=G.land,m=G.me;if(G.sprig)for(let i=0;i<l.N;i++)if(Start.takes(l,i)){Start.plant(i);break}G.tools=G.tools||{hands:1,scrap:0,gourd:0,shovel:0,can:0,snips:0};G.hour=11;l.rain=0;l.beasts.length=0;window.run=t=>{for(let i=0;i<t/.05;i++)Game.frame(.05)};run(4);
const clear=(x,y)=>{const j=l.I(x,y);return l.in(x,y)&&Game.free(l,x,y)&&!l.live[j]&&!l.plots.has(j)&&!l.busy[j]&&!l.keep[j]&&!l.can[j]&&!l.finds.some(f=>Math.abs(f.x-x)<2&&Math.abs(f.y-y)<2)};let c=0;for(let r=2;r<30&&!c;r++)for(let a=0;a<60&&!c;a++){const x=Math.round(m.x+Math.cos(a/9.5)*r),y=Math.round(m.y+Math.sin(a/9.5)*r);let k=1;for(let v=-4;v<5&&k;v++)for(let u=-6;u<7;u++)if(!clear(x+u,y+v)){k=0;break}if(k)c=[x,y]}if(!c)return 0;window.C=c;for(let v=-4;v<5;v++)for(let u=-6;u<7;u++){const j=l.I(c[0]+u,c[1]+v);l.floor[j]=0;l.soil[j]=.6}
m.x=c[0]+.5;m.y=c[1]+.7;m.go=null;G.cup=0;G.inv.trims=[];const id=G.species[0].id;G.inv.seeds={[id]:9};G.seedSel=id;G.sit=0;Game.cam=null;G.tool='';UI.sig='';UI.bar();G.tool='';window.WAY=[];run(1.5);return 1});if(!ok)return log(()=>'no room');
const sc=(u,v)=>p.evaluate(([u,v])=>[GL.sx((C[0]+u+.5)*TS-Game.cam[0]),GL.sy((C[1]+v+.6)*TS-Game.cam[1])],[u,v]);
const hit=async(u,v,ctrl=1)=>{await p.mouse.move(...await sc(u,v));if(ctrl)await p.keyboard.down('Control');await p.mouse.down();await p.mouse.up();if(ctrl)await p.keyboard.up('Control')};
const tool=k=>p.evaluate(k=>{G.tool=k;UI.sig='';UI.bar();G.tool=k},k),run=t=>p.evaluate(t=>run(t),t);
const st=n=>log(n=>{const l=G.land,o=[];for(let v=-4;v<5;v++)for(let u=-6;u<7;u++)if(l.plots.has(l.I(C[0]+u,C[1]+v)))o.push(u+','+v+(l.plots.get(l.I(C[0]+u,C[1]+v)).wet?' wet':''));return[n,'waiting',Queue.n,'me',(G.me.x-C[0]-.5).toFixed(1)+','+(G.me.y-C[1]-.7).toFixed(1),'tool',G.tool||'hand','planted',o.join(' | ')||'none']},n);
// where the feet go
await hit(3,-2);await hit(3,2);await hit(-3,2);await st('3 walks clicked');await run(.1);
const path=await p.evaluate(()=>{const o=[],P=[[3,-2],[3,2],[-3,2]];let k=0;for(let i=0;i<200&&k<3;i++){Game.frame(.05);if(Math.floor(G.me.x)-C[0]===P[k][0]&&Math.floor(G.me.y)-C[1]===P[k][1]){o.push((i*.05).toFixed(1)+' s at '+P[k]);k++}}return o});await log(o=>['corners in order',o],path);await run(1);await st('after');
// plant five, then with the belt changed walk away; the seeds still go down
await tool('seed');for(const[u,v]of[[-4,-2],[-2,-2],[0,-2],[2,-2],[4,-2]])await hit(u,v);await tool('');await hit(4,2);await run(.4);await st('5 seeds and a walk clicked');await shot(N+'1.png');await run(16);await st('done');
// an ordinary click forgets
await tool('');await hit(-4,3);await hit(4,3);await run(.3);await hit(0,1,0);await run(.1);await st('ordinary click');await run(3);await st('after it');
await hit(-4,3);await hit(4,3);await run(.3);await p.keyboard.down('d');await run(.3);await p.keyboard.up('d');await st('walking key');
// water for two of them, then empty hands pick; the spring is moved here
await log(()=>{const l=G.land;l.water[l.I(C[0],C[1]+3)]=1;l.flow&&l.flow();l.dirty=true;for(const p of l.plots.values())p.wet=0;run(.2);for(const p of l.plots.values())p.wet=0;return'water put in'});
await tool('');for(const u of[-4,4]){await hit(0,3);await hit(u,-2)}await st('water, plant, water, plant');await run(16);await log(()=>['got water',[-4,-2,0,2,4].map(u=>{const l=G.land,i=l.I(C[0]+u,C[1]-2);return u+':'+(l.plots.get(i)?l.plots.get(i).wet:'-')+'/'+l.wet[i].toFixed(1)}),'near by itself',[-4,4].map(u=>Math.hypot(u,5).toFixed(1))]);await st('end');await shot(N+'2.png')}
