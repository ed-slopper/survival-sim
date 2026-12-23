const{film,pic}=require('./hands.cjs'),fs=require('fs');const seed=+process.argv[2]||5;
(async()=>{await film(async p=>{const shot=n=>p.screenshot({path:pic(n)}).catch(e=>console.log('no picture',n));
await p.ev(()=>{calm();Start.wake();Start.calm();const l=G.land,m=G.me;G.sprig=0;l.live[l.homeI]=1;const T0=Start.sunk(l);l.ex.st.sk=[{x:l.sink[0],y:l.sink[1],v:1,d:1}];Start.sync(l);m.x=l.sink[0]+.5;m.y=l.sink[1]+4;Game.cam=null;G.hour=10;run(8);return{T0,s:l.sink,home:[l.homeI%l.W,l.homeI/l.W|0],on:Start.sunk(l),d:Math.hypot(l.sink[0]-l.pod[0],l.sink[1]-l.pod[1])|0}});await shot('s0');
await p.ev(()=>{const l=G.land,m=G.me,c=l.crags[0];m.x=c.x;m.y=c.y+2;Game.cam=null;run(6)});await shot('s1');
await p.ev(()=>{const l=G.land,m=G.me;m.x=l.pod[0]+.5;m.y=l.pod[1]+1.6;Game.cam=null;run(12);const k=document.querySelector('.keysign');return{key:k&&k.className+' '+k.textContent,T:Start.kT&&Start.kT.t,near:$('#near').className}});await shot('s2');
await p.ev(()=>{Game.save();return G.land.vaults.map(v=>[v.x,v.y,v.dig])});
console.log('errors',p.errs.length,p.errs.slice(0,3))},{seed})})()
