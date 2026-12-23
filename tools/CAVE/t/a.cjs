// the sunken place (later lands), then the inside
const{film}=require('./lib.cjs');const pic=n=>__dirname+'/../pic/'+n+'.png';
film(async p=>{const shot=n=>p.screenshot({path:pic(n)}),ev=async f=>{const r=await p.ev(f);console.log(JSON.stringify(r));return r};
await ev(()=>{calm();const l=G.land,v=l.vaults.find(v=>v.th==='cinema')||l.vaults[0];if(l.sink===undefined)l.sink=[l.W>>1,l.H>>1];l.sunk=l.sunk&&l.sunk.length?l.sunk:[{x:l.sink[0],y:l.sink[1],v:v.id}];const q=l.sunk[0];G.me.x=q.x+.5;G.me.y=q.y+3;Game.cam=null;G.hour=10;run(6);return{v3:l.v3,sunk:l.sunk,mouth:l.mouth,Ruins:typeof Ruins,drop:typeof Ruins!=='undefined'&&typeof Ruins.drop,T:Game.thing({wx:q.x+.5,wy:q.y+.5,x:q.x,y:q.y,i:l.I(q.x,q.y)})}});await shot('a0');
await ev(()=>{const l=G.land,q=l.sunk[0];for(let i=0;i<40&&!Cave.st(l,q.v).pit.w;i++){G.me.sw=0;Cave.do({t:'cpit',q})}run(20);return Cave.st(l,q.v).pit});await shot('a1');
await ev(()=>{const l=G.land,q=l.sunk[0];Cave.morning(l);run(3);for(let d=0;d<2;d++){for(let i=0;i<40&&!Cave.st(l,q.v).pit.w&&!Cave.st(l,q.v).open;i++){G.me.sw=0;Cave.do({t:'cpit',q})}if(!d)Cave.morning(l)}run(60);return{deep:G.deep&&G.deep.key,me:[G.me.x,G.me.y],pl:Cave.st(l,q.v).pl,E:G.deep&&G.deep.E}});await shot('b0');
await ev(()=>{for(let i=0;i<3;i++)Cave.morning(G.land);const p=Cave.st(G.land,G.land.sunk[0].v).pl[0];run(4);return p});await shot('b1');
await ev(()=>{const s=G.deep,p=Cave.st(G.land,G.land.sunk[0].v).pl[0];Cave.do({t:'clamp',p});G.me.x=s.p.pool[0]?s.p.pool[0][0]:s.X[0];G.me.y=s.p.pool[0]?s.p.pool[0][1]+1.6:s.X[1]+2;Game.cam=null;run(10);return[G.glow,s.p.pool]});await shot('b2');
await ev(()=>{const s=G.deep;G.me.x=s.X[0];G.me.y=s.X[1]+2;Game.cam=null;run(10);return 1});await shot('b3');
console.log('errors',[...new Set(p.errs)])},{seed:+process.argv[2]||5});
