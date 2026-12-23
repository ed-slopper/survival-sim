// the mouth, the upper cave by day, by torch, the black
const{film}=require('./lib.cjs');const pic=n=>__dirname+'/../pic/'+n+'.png';
film(async p=>{const shot=n=>p.screenshot({path:pic(n)}),ev=async f=>{const r=await p.ev(f)};
await ev(()=>{calm();const l=G.land,v=l.vaults.find(v=>v.th==='cinema')||l.vaults[0];if(!l.mouth){l.mouth=[fl_(l.pod[0])+6,fl_(l.pod[1])];l.mouthV=v.id}function fl_(x){return Math.floor(x)}G.me.x=l.mouth[0]+.5;G.me.y=l.mouth[1]+.6;G.hour=11;G.hint=9;Game.cam=null;run(3);window.D=Cave.mouthV(l);Cave.do({t:'cmouth'});run(70);return{deep:G.deep&&G.deep.key,me:[G.me.x,G.me.y],M:G.deep&&G.deep.M,E:G.deep&&G.deep.E}});await shot('m0');
await ev(()=>{const s=G.deep;G.me.x=s.E[0];G.me.y=s.E[1]+1.5;Game.cam=null;run(6);return Cave.st(G.land,D).pl});await shot('m1');
await ev(()=>{const s=G.deep;G.me.x=s.X[0];G.me.y=s.X[1]+2.4;Game.cam=null;run(6);return 1});await shot('m2');
await ev(()=>{G.torch={s:1,left:120,t:0};run(9);return 1});await shot('m3');
for(const k of[1,2,3])await p.ev(k=>{const s=Cave.level(G.land,D,k);G.deep=s;const q=s.p.things.find(t=>t.t==='trunk')||{x:s.X[0],y:s.X[1]};G.me.x=q.x;G.me.y=q.y+1.6;Game.cam=null;run(8);return[s.p.way,s.p.things.filter(t=>t.t==='trunk').length]},k).then(()=>shot('l'+k));
console.log('errors',[...new Set(p.errs)])},{seed:+process.argv[2]||5});
