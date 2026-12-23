module.exports=async({p,shot,fresh,log,open})=>{
await p.evaluate(()=>{window.sp=(q,dy=-.2)=>{const W=Works.w(q);return[((q.x+W/2)*TS-Game.cam[0])*GL.scale,((q.y+.5+dy)*TS-Game.cam[1])*GL.scale]}});await fresh();
const st=n=>log(n=>[n,...Works.list(G.land).map(q=>q.t+q.x+','+q.y+(q.s?JSON.stringify(q.s):Works.state(q)+(q.id?' '+q.n+' '+q.id+(Works.ready(q)?' -> '+Works.F().name(Works.ready(q).id):''):''))),'hand '+G.tool+' '+(G.foodSel||'')+' carry '+Works.hand().map(q=>q.t+(q.id||'')),JSON.stringify(G.pantry),G.day,+G.hour.toFixed(1)],n);
const click=async(t,ms=2)=>{const[x,y]=await p.evaluate(t=>{Game.frame(.016);return sp(Works.list(G.land).find(q=>q.t===t))},t);await p.mouse.move(x,y);await p.mouse.down();await p.evaluate(n=>{for(let i=0;i<n;i++)Game.frame(.05)},ms);await p.mouse.up();await p.evaluate(()=>fast(1.6))};
await p.evaluate(()=>{fast(1);calm()});await st('yard');await shot('c1.png');
for(const t of['pot','jug','jar']){await click(t);await click(t)}await st('all three filled, 2 taps each');await shot('c2.png');
await p.evaluate(()=>{G.hour+=3;fast(2);calm()});await st('3 h');await click('pot');await st('pot taken');
await p.evaluate(()=>{G.hour=22;Game.sleep();for(let i=0;i<30;i++)Game.frame(.05);calm();const q=Works.list(G.land).find(q=>q.t==='jug');G.me.x=q.x+1.2;G.me.y=q.y+1.9;G.hour=9;fast(1);Game.cam=null;calm()});await st('one night');await shot('c3.png');
await click('jug');await click('jar');await st('taken');await click('jug',14);await st('kept pressed');
{const[x,y]=await p.evaluate(()=>{Game.frame(.016);const w=G.me;return[((w.x+1.5)*TS-Game.cam[0])*GL.scale,((w.y+1.5)*TS-Game.cam[1])*GL.scale]});await p.mouse.move(x,y);await p.evaluate(()=>run(.1));await shot('c4.png');await p.mouse.down();await p.evaluate(()=>run(.1));await p.mouse.up();await st('put down')}
await p.evaluate(()=>{const q=Works.list(G.land).find(q=>q.t==='jar');G.me.go=null;G.me.x=q.x+.5;G.me.y=q.y+1.45;G.me.dir=1;G.tool='food';run(.1)});await p.keyboard.down('e');await p.evaluate(()=>run(.1));await p.keyboard.up('e');await p.evaluate(()=>fast(.5));await st('key e at jar');
const before=await p.evaluate(()=>{Game.save();return JSON.stringify(G.land.ex.works.a)});
await log(()=>{const l=G.land,a=[];let n=0;for(let y=6;y<l.H-6&&n<300;y+=2)for(let x=6;x<l.W-6&&n<300;x+=2)if(Works.ground(l,x,y,1)){const q=Works.make('jug');Works.add(l,q,x,y);Works.put(q,'grape',3);n++}const T=k=>{const t0=performance.now();for(let i=0;i<200;i++)Works.tick(l,.41);return(performance.now()-t0)/200};T();return['300 full jugs: ms per rule step (every .4 s)',+T().toFixed(2)]});
}
