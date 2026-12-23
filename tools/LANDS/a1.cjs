module.exports=async H=>{await H.go(7);H.log('fresh');
H.log(await H.ev(()=>{const l=G.land;return[l.seed,l.home,l.pass,l.mouth,G.day]}));
await H.pic('a_l1',{h:11});
const r=await H.ev(()=>{const t=performance.now();const s=G.species[0];const q=R.int;R.int=n=>n===1e6?77:q.call(R,n);Game.travel(null,s);for(let i=0;i<60;i++)Game.frame(.05);R.int=q;const l=G.land;return[performance.now()-t,l.n,l.name,l.home,l.sink,l.pass,l.back,(l.vaults||[]).map(v=>v.th),l.zones]});H.log(r);
await H.pic('a_l2',{h:11});
const q=await H.ev(()=>[G.land.sink,G.land.mouth,G.land.pass]);await H.pic('a_l2p',{h:11,at:[q[2][0],q[2][1]+3]});}
