// node: a game from a save with a family of given ages in it
process.env.GAME=process.env.GAME||__dirname+'/g';const o=require('./off.js'),fs=require('fs');
exports.o=o;exports.open=(save,seed)=>{const j=JSON.parse(fs.readFileSync(save));globalThis.RAW=j.oneplant||JSON.stringify(j);let a=+seed*7919;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
return o.run(`(()=>{globalThis.WARN=[];console.warn=(...a)=>{if(WARN.length<12)WARN.push(a.map(x=>x&&x.stack?x.stack.split('\\n').slice(0,4).join('|'):x).join(' '))};
Game.read(RAW);for(const m of MODS())if(m&&m.init)m.init();
globalThis.kin=(ages)=>{const s=Family.me(),l=G.land;s.born=G.day-0;s.age0=30;let m=P(s.mate);if(!m){m=Family.newcomer(l.n,{});m.look.seek='both';m.met=1;m.love=9;m.age0=30;m.born=G.day;s.mate=m.id;m.mate=s.id;let h=Homes.mine&&Homes.mine();if(!h)h=Family.build(l,s);if(h)s.home=m.home=h.id}else{m.age0=30;m.born=G.day}
 for(const a of ages){const c=Family.child(s,m);c.age0=a;c.born=G.day;c.met=1;c.love=6;c.home=s.home}Family.where=null;return Village.house().map(p=>p.name+' '+Family.age(p)+' could '+Village.could(p))};
globalThis.day=()=>{for(const _ of Game.dayG())_;};0})()`)}
// a tended garden: n bearing plants of k kinds close to the door, and a table if none stands
exports.garden=`globalThis.garden=(n,k)=>{const l=G.land,h=Homes.mine(),r=new Rng(n*7+k),ids=[],PT=['fruit','root','pod','nut','leaf','gourd'];const near=new Map();for(let y=-12;y<14;y++)for(let x=-18;x<19;x++)if(l.in(h.x+x,h.y+y)){const i=l.I(h.x+x,h.y+y),id=l.live[i];if(id&&!l.solid[i])near.set(id,(near.get(id)||0)+1)}
 for(const[id]of [...near].sort((a,b)=>b[1]-a[1]).slice(0,k)){const s=SP(id),b=Food.bears(s,{p:PT[ids.length%6],v:.45,f:[0,0,0]});if(b)ids.push(b)}
 let c=0;for(let t=0;t<4000&&c<n&&ids.length;t++){const x=h.x+r.int(24)-12,y=h.y+3+r.int(14)-5;if(!l.in(x,y))continue;const i=l.I(x,y);if(l.solid[i]||l.water[i]||l.can[i]&&!l.live[i]||l.busy[i]||l.plots.has(i)||Food.of(SP(l.live[i])||{})||!Game.free(l,x,y)&&!l.live[i])continue;l.live[i]=ids[c%ids.length];l.age[i]=14;c++}l.count&&l.count();
 if(!Food.table()){for(let q=0;q<900&&!Works.list(l).some(b=>b.t==='table');q++){const x=h.x-6+r.int(12),y=h.y+2+r.int(5);const f=[0,1].every(k=>l.in(x+k,y)&&!l.solid[l.I(x+k,y)]&&!l.water[l.I(x+k,y)]&&!l.can[l.I(x+k,y)]);if(!f)continue;for(const k of[0,1])l.live[l.I(x+k,y)]=0;if(Works.ground(l,x,y,2))Works.add(l,Works.make('table',0),x,y)}}return c+' plants '+ids.length+' kinds'};0`;
