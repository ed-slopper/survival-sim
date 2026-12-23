// the whole way with a new game: rot, dig, grow the light, take it, down to the odd hole, rope, theater, back up to the day
const{film}=require('./lib.cjs');const pic=n=>__dirname+'/../pic/'+n+'.png';
film(async p=>{const shot=async n=>{await p.evaluate(()=>{Game.cam=null;Game.draw()});await p.screenshot({path:pic(n)})},ev=(f,a)=>p.ev(f,a);
await ev(()=>{calm();const l=G.land,v=l.vaults.find(v=>v.th==='cinema')||l.vaults[0];if(!l.mouth){l.mouth=[Math.floor(l.pod[0])+6,Math.floor(l.pod[1])];l.mouthV=v.id}window.D=Cave.mouthV(l);G.hint=9;G.me.x=l.mouth[0]+.5;G.me.y=l.mouth[1]+.8;Game.cam=null;G.hour=10;run(3);
 keys.w=1;run(40);keys.w=0;run(40);const w=!!G.deep,r={w,x:G.me.x,y:G.me.y,m:l.mouth,v3:l.v3,to:!!Space.to,lie:typeof Start};if(!w){r.t=Game.thing({wx:l.mouth[0]+.5,wy:l.mouth[1]-1,x:l.mouth[0],y:l.mouth[1]-1,i:l.I(l.mouth[0],l.mouth[1]-1)});Cave.do({t:"cmouth"});run(40)}return[r,G.deep&&G.deep.key]});await shot('f_in');
await ev(()=>{const s=G.deep,p0=s.c.pl[0];window.p0=p0;window.nx=n=>{for(let i=0;i<n;i++)Cave.morning(G.land);run(6);return p0.n};G.me.x=p0.x+1.5;G.me.y=p0.y+.6;return nx(0)});await shot('p0');for(const i of[1,2,3]){await p.ev(()=>{const a=p0.n;let k=0;while(p0.n===a&&k++<4)nx(1);return p0.n});await shot('p'+i)}
await ev(()=>{G.me.x=p0.x+1.5;G.me.y=p0.y+.6;run(12);return p0});await shot('f_grow');
await ev(()=>{Cave.do(Cave.find({wx:p0.x,wy:p0.y-.5},G.deep));run(5);return[G.glow,UI.slots.map(s=>s.k)]});
await ev(()=>{const s=G.deep;let d=0;while(s.lv.x<Cave.full(s)&&d<9){for(let i=0;i<30&&!s.c.pit.w&&s.lv.x<Cave.full(s);i++){G.me.sw=0;G.me.x=s.X[0];G.me.y=s.X[1]+2;Cave.do({t:'csag'})}Cave.morning(G.land);d++}run(20);return{days:d,x:s.lv.x}});await shot('f_hole');
await ev(()=>{Cave.do({t:'chole'});run(50);return[G.deep.k,G.me.x-G.deep.E[0],G.me.y-G.deep.E[1]]});await shot('f_two');
await ev(()=>{for(let k=1;k<4;k++){const s=G.deep;for(let i=0;i<30&&s.lv.x<Cave.full(s);i++){G.me.sw=0;G.me.x=s.X[0];G.me.y=s.X[1]+2;Cave.do({t:'csag'})}if(!s.last){Cave.do({t:'chole'});run(50)}}G.glow={s:p0.s,n:0};run(20);return[G.deep.k,G.deep.last]});
await ev(()=>{G.glow=null;G.me.sw=0;Cave.do({t:'chole'});run(20);G.glow={s:p0.s,n:3};run(3);return G.deep.c.saw});await shot('f_odd');
await ev(()=>{run(110);Cave.do({t:'chole'});run(4);const n=G.deep.c.pl.length;Cave.morning(G.land);Cave.morning(G.land);run(8);return[n,G.deep.c.rope,G.glow]});await shot('f_rope');
await ev(()=>{Cave.do({t:'chole'});run(60);return[!!Cave.scene,G.deep.shaft,G.me.y]});await shot('f_on1');
await ev(()=>{run(170);return[!!Cave.scene,G.me.y,G.deep.H]});await shot('f_on2');
await ev(()=>{let n=0;while(Cave.scene&&n++<60)run(10);run(40);return[G.deep.kind,G.deep.v&&G.deep.v.dig,G.me.x,G.me.y,G.deep.drop,Space.stack.length]});await shot('f_land');
await ev(()=>{const T=Game.thing({wx:G.deep.drop[0],wy:G.deep.drop[1]-.6,x:Math.floor(G.deep.drop[0]),y:Math.floor(G.deep.drop[1])-1,i:0});Cave.up(G.deep);run(40);let n=0;while(Cave.scene&&n++<80)run(10);run(40);const o=[T&&T.t,G.deep&&G.deep.k];for(let i=0;i<8&&G.deep;i++){Cave.up(G.deep);run(45)}return[o,G.deep?G.deep.key:null,G.me.x-G.land.mouth[0],G.me.y-G.land.mouth[1],G.land.kind]});
await ev(()=>{Game.save();return Object.keys(G).filter(k=>/glow|tor/.test(k))});
console.log('errors',[...new Set(p.errs)])},{seed:+process.argv[2]||5});
