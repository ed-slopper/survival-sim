module.exports=async({p,shot,fresh,log,open})=>{await fresh();
await p.evaluate(()=>{window.yard=(X,Y)=>{const l=G.land;for(let y=-3;y<8;y++)for(let x=-3;x<16;x++)if(l.in(X+x,Y+y)){const i=l.I(X+x,Y+y);l.solid[i]=0;l.live[i]=0;l.water[i]=0;l.keep[i]=0;l.busy[i]=0}l.ex.works.a.length=0;l._wks=null;l.dirty=true};
window.sp=(q,dy=-.2)=>{const W=Works.w(q);return[((q.x+W/2)*TS-Game.cam[0])*GL.scale,((q.y+.5+dy)*TS-Game.cam[1])*GL.scale]};
window.pt=(x,y)=>[(x*TS-Game.cam[0])*GL.scale,(y*TS-Game.cam[1])*GL.scale]});
const J=f=>p.evaluate(f);
await J(()=>{const l=G.land,m=G.me;G.hour=9;const X=Math.floor(m.x)-6,Y=Math.floor(m.y)+7;yard(X,Y);window.V={};[['table',-1],['pot',2],['jug',5],['jug',7],['jug',9],['jar',11]].forEach(([t,x],k)=>V[t+k]=Works.add(l,Works.make(t,k%3),X+x,Y));Works.put(V.table0,'grape',5);Works.put(V.table0,'apple',9);Wild.add('grape',30);Wild.add('plum',7);m.x=X+4.5;m.y=Y+1.8;run(1);calm();UI.sig='';UI.bar()});
const st=n=>log(n=>{const o=[n];for(const k in V){const q=V[k];o.push(k+':'+(q.s?JSON.stringify(q.s):Works.state(q)+' '+(q.id||'')+'x'+(q.n||0)+(q.id&&Works.ready(q)?' -> '+JSON.stringify(Works.ready(q))+Works.F().name(Works.ready(q).id):'')))}return[...o,'hand '+G.tool,JSON.stringify(G.pantry),G.day,+G.hour.toFixed(1)]},n);
const at=async(k,dy)=>p.evaluate(([k,dy])=>{Game.frame(.016);return sp(V[k],dy)},[k,dy]);
const click=async(k,ms=2)=>{const[x,y]=await at(k);await p.mouse.move(x,y);await p.mouse.down();await p.evaluate(n=>{for(let i=0;i<n;i++)Game.frame(.05)},ms);await p.mouse.up();await p.evaluate(()=>fast(1.2))};
await st('start');await click('pot1');await st('1 click with no food in hand');await click('pot1');await st('2 click');await shot('b1.png');await click('pot1');await st('3 at once again = take back');await click('pot1');
await J(()=>{G.hour+=8;fast(1);calm()});await st('8 h later');await shot('b2.png');await click('pot1');await st('taken');
await J(()=>{Wild.add('grape',30);G.foodSel='grape';G.tool='food';UI.sig='';UI.bar()});
{const[x,y]=await at('jug2'),[x2]=await at('jug4');await p.mouse.move(x,y);await p.mouse.down();await p.evaluate(()=>run(.1));for(let i=1;i<=12;i++){await p.mouse.move(x+(x2-x)*i/12,y);await p.evaluate(()=>run(.1))}await p.mouse.up();await p.evaluate(()=>run(1))}await st('swept over three jugs');await shot('b3.png');
await J(()=>{G.hour=22;Game.sleep();run(1);calm();Game.sleep();run(1);calm();Game.sleep();run(1);calm();G.me.x=V.jug2.x+.5;G.me.y=V.jug2.y+1.8;G.hour=9;run(1)});await st('three nights');await shot('b4.png');
await click('table0');await st('table: food in hand goes on');await J(()=>{G.tool=''});await click('table0');await st('table: empty hand takes');await click('jug2',14);await st('long press');await p.evaluate(()=>{const q=pt(V.jug2.x+1.5,V.jug2.y+2.5);window.Q=q;return q}).then(async([x,y])=>{await p.mouse.move(x,y);await p.evaluate(()=>run(.2));await shot('b5.png');await p.mouse.down();await p.evaluate(()=>run(.1));await p.mouse.up();await p.evaluate(()=>fast(.5))});await st('put down');await log(()=>Works.list(G.land).map(q=>q.t+q.x+','+q.y));
await click('jug2');await st('taken wine?');
await J(()=>{const q=V.jug4;G.me.x=q.x+.5;G.me.y=q.y+1.45;G.me.dir=1;run(.1)});await p.keyboard.down('e');await p.evaluate(()=>run(.1));await p.keyboard.up('e');await p.evaluate(()=>run(1));await st('key e on jug4');
await log(()=>{Game.save();const s=JSON.parse(localStorage.getItem('oneplant'));return JSON.stringify(s.lands[0].ex.works).slice(0,500)+JSON.stringify(s.works).slice(0,300)})}
