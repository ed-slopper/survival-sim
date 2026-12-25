const{film,pic}=require('./hands.cjs'),fs=require('fs');
(async()=>{for(const seed of process.argv.slice(2).map(Number)){let sv=null;console.log('--- seed',seed);
await film(async p=>{
await p.ev(()=>{calm();Start.wake();Start.calm();run(5);const l=G.land,R=k=>Math.random()*k;
 // hold through a night first, then plant by hitting about at random
 Game.sleep();run(60,.05);calm();const held=G.sprig,d=G.day;let n=0;while(G.sprig&&n<60){n++;const x=l.plantAt[0]+R(9)-4|0,y=l.plantAt[1]+R(7)-3|0;hand(x,y);run(60)}
 const home=[l.homeI%l.W,l.homeI/l.W|0];
 // reach
 const s=new Uint8Array(l.N),q=[l.I(l.wake[0],l.wake[1])];s[q[0]]=1;while(q.length){const i=q.pop();for(const j of[i-1,i+1,i-l.W,i+l.W])if(j>=0&&j<l.N&&!s[j]&&Game.free(l,j%l.W+.5,(j/l.W|0)+.5)){s[j]=1;q.push(j)}}
 const at=a=>s[l.I(a[0],a[1]+1)];let stuck=[],go=0;for(let k=0;k<14;k++){let i,t=0;do i=Math.random()*l.N|0;while(!s[i]&&t++<4000);const x=i%l.W+.5,y=(i/l.W|0)+.5;G.me.x=l.wake[0];G.me.y=l.wake[1];goTo(x,y);for(let j=0;j<60&&G.me.go;j++)run(20);const D=Math.hypot(G.me.x-x,G.me.y-y);go++;if(D>2)stuck.push([x,y,+G.me.x.toFixed(1),+G.me.y.toFixed(1)])}
 return{held,d,clicks:n,sprig:G.sprig,home,ok:{sink:at(l.sink),spring:at(l.spring),pass:at(l.pass),pod:at(l.pod)},sd:Math.hypot(l.sink[0]-l.wake[0],l.sink[1]-l.wake[1])|0,go,stuck}});
await p.ev(()=>{const l=G.land,o=[];for(let k=0;k<6;k++){const x=l.homeI%l.W,y=l.homeI/l.W|0;for(let j=0;j<4;j++){hand(l.spring[0],l.spring[1]);run(40);hand(x,y);run(30)}Game.sleep();run(60,.05);calm();o.push(l.pop)}const T=Game.thing({x:0,y:0,i:0,wx:l.wake[0]+2.9,wy:l.wake[1]+1.5});if(T)Game.do(T);Game.save();return{pop:o,day:G.day,scrap:G.tools.scrap,T:T&&T.t}});
console.log('errors',p.errs.length,p.errs.slice(0,3))},{seed})}})()
