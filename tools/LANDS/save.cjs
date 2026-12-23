const L=require('./lib.cjs'),fs=require('fs');
L.go(async p=>{const old=fs.readFileSync(__dirname+'/../grow/film/s72/d028.json','utf8');
const r=await p.evaluate(old=>{const out=[];const sig=l=>{let h=0;for(const a of[l.solid,l.can,l.floor,l.water])for(let i=0;i<a.length;i++)h=Math.imul(h^a[i]+i%7,16777619)>>>0;return[l.n,l.ver,l.seed,l.W,l.H,h,l.props.length,(l.marks||[]).length].join()};
// a new game with three lands, saved and read back
for(const n of[1,2,3]){const l=new Land(n,R.int(1e6),0);l.flow();l.count();Seeds.start(l);G.lands.push(l)}out.push('new   '+G.lands.map(sig).join(' | '));Game.save();const s=localStorage.getItem('oneplant');out.push('bytes '+s.length);
const back=(t)=>{localStorage.setItem('oneplant',t);const u=history.replaceState;const q=URLSearchParams.prototype.has;URLSearchParams.prototype.has=()=>false;const g=Game.load();URLSearchParams.prototype.has=q;return g};
const g1=back(s);out.push('back  '+(g1?G.lands.map(sig).join(' | '):'FAILED'));
const o=JSON.parse(old),t=typeof o==='string'?o:o.oneplant||old;const g2=back(t);out.push('old   '+(g2?G.lands.map(sig).join(' | ')+' pop '+G.lands.map(l=>l.pop):'FAILED '+old.slice(0,100)));
// what that land would be with the old code alone
const T=Lands.gen;const plain=G.lands.map(l=>{const k=G.land;G.land=null;const q=new Land(l.n,l.seed,l.hard);G.land=k;return[q.ver,q.solid.reduce((a,b)=>a+b),q.props.length].join()});out.push('plain '+plain.join(' | ')+'  now '+G.lands.map(l=>[l.ver,l.solid.reduce((a,b)=>a+b),l.props.length].join()).join(' | '));
Game.save();const g3=back(localStorage.getItem('oneplant'));out.push('again '+(g3?G.lands.map(sig).join(' | '):'FAILED'));const nl=new Land(G.lands.length,R.int(1e6),0);out.push('next land in an old game ver '+nl.ver);return out},old);console.log(r.join('\n'))});
