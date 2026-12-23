module.exports=async H=>{const seed=H.S||7;await H.go(seed);H.log('fresh');
H.log(await H.ev(()=>{const l=G.land;return[l.seed,l.W,l.home,l.doors&&l.doors[0].at,Ways.on(),Drain.held()]}));
const c=await H.ev(()=>{const T=G.land.throat;return[T.c(34),T.c(60),T.c(9)]});
await H.pic('b_plug',{h:11,at:[33,c[0]]});await H.pic('b_far',{h:11,at:[58,c[1]]});await H.pic('b_out',{h:11,at:[9,c[2]]});
H.log(await H.ev(()=>{const t=performance.now();const q=R.int;R.int=n=>n===1e6?77:q.call(R,n);const l0=G.land;Game.busy=false;Ways.go(1);let mx=0;for(let i=0;i<60;i++){Game.frame(.05)}R.int=q;const l=G.land;return[performance.now()-t|0,l.n,l.seed,l.W,l.H,l.home,l.sink,l.pass,(l.vaults||[]).map(v=>v.th),l.mouth,[G.me.x,G.me.y],l.pop,Drain.held(),l.live[l.homeI],Start.stOf(l).free]}));
await H.pic('b_in',{h:11});
const q=await H.ev(()=>{const l=G.land;return{h:l.home,s:l.sink,p:l.pass,b:l.plan.B[2],t:l.plan.T[1],r:l.brine[0]}});
await H.pic('b_home',{h:11,at:[q.h[0],q.h[1]+3]});await H.pic('b_north',{h:15,at:[100,30]});await H.pic('b_hump',{h:9,at:[q.b.x,q.b.y+7]});await H.pic('b_ton',{h:17,at:[q.t.x+12,150]});await H.pic('b_reef',{h:11,at:[q.p[0]+4,q.p[1]+3]});await H.pic('b_sink',{h:11,at:[q.s[0],q.s[1]+5]});await H.pic('b_pan',{h:12,at:[q.r[0],q.r[1]+7]});H.log('end')}
