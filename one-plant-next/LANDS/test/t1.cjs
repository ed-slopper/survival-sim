module.exports=async H=>{const S=H.S||77;await H.go(S);H.log(await H.two(S));
const q=await H.ev(()=>G.land.white);H.log(q.x,q.y,q.lx,q.ly,q.s.length,await H.ev(()=>[G.land.wetland.length,typeof Tales]));
await H.pic('d_heap',{h:10,at:[q.heap[0]+1,q.heap[1]+2]});
H.log(await H.ev(()=>{const l=G.land,q=l.white,o=(x,y)=>({x:x|0,y:y|0,wx:x,wy:y,i:l.I(x|0,y|0)});const T=Game.thing(o(q.heap[0],q.heap[1]-.4));if(T)Game.do(T);const m=document.querySelector('#menu');if(UI.open){m.className='';m.innerHTML='';UI.open=null}return[T&&T.t,White.is(l,'heap')]}));
await H.pic('d_line',{h:13,at:[q.x+4,q.y-6]});await H.pic('d_edge',{h:13,at:[q.lx+1,q.ly+2.5]});await H.pic('d_ear',{h:8,at:[q.ear[0],q.ear[1]+4]});
H.log(await H.ev(()=>{const l=G.land,q=l.white,o=(x,y)=>({x:x|0,y:y|0,wx:x,wy:y,i:l.I(x|0,y|0)});const T=Game.thing(o(q.lx,q.ly-.4));if(T)Game.do(T);let n=0;const s=G.species[0];for(const[i,d]of l.wetland)if(n<7&&d>0&&Math.hypot(i%l.W+.5-q.lx,(i/l.W|0)+.5-q.ly)<3.3&&!l.keep[i]&&n++<7){l.live[i]=s.id;l.age[i]=20;l.root[i]=220}l.count();l.dirty=true;return[T&&T.t,White.is(l,'wet'),White.rooted(l)]}));
await H.pic('d_plants',{h:13,at:[q.lx+1,q.ly+2.5]});
H.log(await H.ev(()=>{const l=G.land,o=[];for(let d=0;d<9;d++){Game.newDay();o.push([G.day,White.is(l,'wet'),White.rooted(l),+White.back(l).toFixed(1),l.pop,Quay.sweet(l)])}return o}));
}
