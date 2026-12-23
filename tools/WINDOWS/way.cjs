const fs=require('fs');module.exports=async({p,log,shot})=>{await p.evaluate(fs.readFileSync(__dirname+'/common2.js','utf8'));const N=process.env.NAME;
await log(()=>{FRESH(5);const l=G.land,T=l.throat;const P=PATH(l,G.me.x,G.me.y,x=>x<28&&x>26);window.T=T;return['ver',l.ver,'ways on',Ways.on(),'plug y',T&&T.y,'home',l.home,'steps to plug',P&&P.length,'way past it while shut',!!PATH(l,G.me.x,G.me.y,x=>x<13),'pass',l.pass]});
await p.evaluate(()=>PIC(10,24,T.c(24)));await shot(N+'1shut.png');
await log(()=>{const l=G.land,W=l.W,o=[];let n=0;for(let y=T.y-7;y<T.y+8&&n<10;y++)for(let x=26;x<29&&n<10;x++){const i=l.I(x,y);if(!l.solid[i]&&!l.water[i]&&(x+y)%2===0){l.live[i]=l.live[l.homeI]||1;l.age[i]=20;l.root[i]=255;l.soil[i]=.6;n++}}l.count();l.dirty=true;const s=Ways.st(l);for(let d=0;d<25&&!s.o;d++){nt();o.push(+s.p.toFixed(2));if(d===2){window.MID=1;break}}return['plants at foot',n,'gives way by night',o,'force',Ways.force(l)]});
await p.evaluate(()=>PIC(10,24,T.c(24)));await shot(N+'2crack.png');
await log(()=>{const l=G.land,s=Ways.st(l);let d=3;while(!s.o&&d<40){nt();d++}const P=PATH(l,30,T.c(30),x=>x<11);if(P){G.me.x=P[0][0];G.me.y=P[0][1];Game.shot=null;Game.cam=null;run(.1)}return['open after nights',d,s,'path through',P&&P.length]});
await p.evaluate(()=>PIC(10,24,T.c(24)));await shot(N+'3open.png');
await log(()=>{Game.shot=null;const l=G.land,P=PATH(l,G.me.x,G.me.y,x=>x<11);const t=FEET(P);return['now in land',G.land.n,G.land.name,'me',G.me.x,G.me.y,'solid under me',G.land.solid[G.land.I(G.me.x|0,G.me.y|0)],'people here',G.people.filter(q=>q.id!==G.self).map(q=>q.name+' '+(q.land+1)+(q.sit?' sits':''))]});
await p.evaluate(()=>{Game.cam=null;G.hour=10;run(.5)});await shot(N+'4in.png')}
