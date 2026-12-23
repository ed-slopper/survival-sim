module.exports=async({p,shot,fresh,log})=>{await fresh();
await p.evaluate(()=>{fast(1);calm();const l=G.land,L=Works.list(l),q=t=>L.find(q=>q.t===t);window.q=q;const m=G.me;const T=q('table');for(const[id,n]of[['grape',7],['apple',7],['pumpkin',3]])Works.put(T,id,n);m.x=q('jug').x-.35;m.y=q('jug').y+2.3;G.hour=10;fast(1);Game.cam=null;run(1);calm();document.querySelector('#hint').style.display='none'});
const cl=async()=>{const[x,y]=await p.evaluate(()=>[(q('jug').x*TS+20-Game.cam[0])*GL.scale,(q('jug').y*TS-Game.cam[1])*GL.scale]);return{x:Math.round(x-150),y:Math.round(y-85),width:334,height:170}};const c=await cl();
await p.mouse.move(5,5);await shot('s1.png',c);
await p.evaluate(()=>{Works.put(q('jug'),'grape',12);run(.2);});await shot('s2.png',c);
await p.evaluate(()=>{Works.put(q('jar'),'apple',12);Works.put(q('pot'),'pumpkin',12);fast(1);run(1.6)});await shot('s3.png',c);
await p.evaluate(()=>{G.hour+=1.6;fast(1.5);G.day++;G.hour=9.5;fast(1);run(1.4);calm()});await shot('s4.png',c);
await log(()=>Works.list(G.land).map(q=>q.t+' '+Works.state(q)+' '+(q.id?Works.F().name(Works.ready(q)?.id||q.id):'')));
0&&await log(()=>{const l=G.land;let n=0;for(let y=6;y<l.H-6&&n<300;y+=2)for(let x=6;x<l.W-6&&n<300;x+=2)if(Works.ground(l,x,y,1)){const q=Works.make('jug');Works.add(l,q,x,y);Works.put(q,'grape',3);n++}let s=0,mx=0;for(let i=0;i<60;i++){G.hour+=.05;G.time+=.4;const t0=performance.now();Works.run(l);const d=performance.now()-t0;s+=d;mx=Math.max(mx,d)}const t0=performance.now();const w={x0:G.me.x-20,x1:G.me.x+20,y0:G.me.y-12,y1:G.me.y+12,t:G.time};return[n,'jugs, rules ms per step (about once a second)',+(s/60).toFixed(2),'worst',+mx.toFixed(2),'states',[...new Set(Works.list(l).map(Works.state))]+'']})}
