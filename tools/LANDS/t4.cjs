module.exports=async H=>{const S=H.S||77;await H.go(S);H.log(await H.two(S));
const q=await H.ev(()=>{const l=G.land;return{b:l.plan.B[1],h:l.home,p:l.pass,t:l.plan.T[1],w:l.white,s:l.sink}});
await H.pic('g_heap',{h:10,at:[q.w.heap[0]-1,q.w.heap[1]+2]});await H.pic('g_line',{h:14,at:[q.w.x+3,q.w.y-9]});await H.pic('g_edge',{h:14,at:[q.w.lx+1,q.w.ly+1.5]});await H.pic('g_shore',{h:18.6,at:[q.w.x-6,q.w.s[0][1]-9]});
// performance: a frame with drawing, and without
H.log(await H.ev(()=>{const gl=GL.gl||GL.g;let a=[];for(let i=0;i<25;i++){const t=performance.now();Game.frame(.016);a.push(performance.now()-t)}a.sort((x,y)=>x-y);const d=[];for(let i=0;i<4;i++){const t=performance.now();Game.newDay();d.push(performance.now()-t|0)}return['frame ms median',+a[12].toFixed(1),'worst',+a[24].toFixed(1),'day ms',d]}));
// rain, then the sun
await H.ev(()=>{const l=G.land,s=Season.state(l);for(let i=0;i<l.N;i++)if(!l.wall[i]&&!l.water[i])s._pd[i]=s._hol[i]/255;for(let i=0;i<l.N;i++)if(!l.wall[i]&&!l.water[i])l.wet[i]=1});
await H.pic('g_mirror',{h:18.3,at:[q.b.x+4,q.b.y+13]});
await H.pic('g_hump',{h:9,at:[q.b.x,q.b.y+7]});await H.pic('g_ton',{h:16,at:[q.t.x+19,q.h[1]+6]});await H.pic('g_night',{h:23,at:[q.h[0]+3,q.h[1]+1]});
H.log(await H.ev(()=>{const l=G.land,w=l.white,s=JSON.parse(JSON.stringify(G.species[0]));s.id=G.species.length+1;s.genes=[{g:'salty',n:1,when:G.species[0].when||0}];G.species.push(s);const c0=[l.home[0]-18,l.home[1]-34],C=[];let c=0;const n=l.need[1];window.QXY=c0;let a0=0,m=0;for(let b=0;b<8;b++)for(let a=0;a<14;a++){const i=l.I(c0[0]+a,c0[1]+b);if(l.solid[i]||l.wall[i]||l.water[i])continue;C.push(i);a0+=n[i];if((a*3+b*5)%4===0){l.live[i]=s.id;l.age[i]=30;l.root[i]=220;l.soil[i]=.5;c++}}l.count();l.dirty=true;const o=[['plants',c,'power',Quay.power(s),'salt',a0/C.length]];for(let d=0;d<16;d++){Game.newDay();if(d%3===2)o.push([d+1,+(C.reduce((q,i)=>q+n[i],0)/C.length).toFixed(2)])}return o}));
await H.pic('g_sweet',{h:10,at:[(await H.ev(()=>QXY[0]))+7,(await H.ev(()=>QXY[1]))+10]});}
