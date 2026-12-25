const L=require('./lib.js');L.open(process.argv[2],2);L.o.run(L.garden);
console.log(L.o.run(`(()=>{const out=[],l=G.land;kin([5]);garden(24,4);l._edD=0;const ps=[];for(let k=0;k<9;k++){const p=Family.newcomer(l.n,{});p.met=1;p.love=k;p.age0=24+k*4;p.born=G.day;ps.push(p)}
out.push('edible '+Village.edible(l).map(Food.name));for(let d=0;d<12;d++){G.day++;Village.market(l,G.people.filter(p=>p.land===l.n&&p.id!==G.self&&!p.sit&&!Village.ours(p)&&Family.age(p)>=20))}
G.inv.clay=6;G.inv.wood=9;G.pantry=G.pantry||{};for(const id of Village.edible(l).slice(0,3))Wild.add(id,7);Wild.add('redberry',1);
const nm=id=>/clay|wood|honey/.test(id)?id:/^find/.test(id)?FIND[+id.slice(5)][2]||id:Food.name(id);
for(const p of ps){const o=Village.offers(p);out.push(p.name+' ['+Village.trade(p)+' '+p.arch+'] makes '+nm(p.vl.mk)+' has '+Object.entries(p.vl.hv).map(([k,n])=>nm(k)+n)+' || '+o.map(o=>o.m+' '+nm(o.want)+' -> '+o.n+' '+nm(o.give)+(Village.have(o.want)<o.m?' (no)':'')).join(' ; '))}
const p=ps[3],o=Village.offers(p)[0];if(o){const b=Village.have(o.want);out.push('swap '+Village.swap(p,o)+' have '+b+'>'+Village.have(o.want)+' got '+Village.have(o.give)+' same day again '+Village.offers(p).map(o=>o.m+nm(o.want)+'->'+o.n+nm(o.give)))}
const r=G.pantry.redberry;out.push('money in this land '+JSON.stringify(Object.fromEntries(Object.entries(l.ex.vl.c).map(([k,v])=>[nm(k),+v.toFixed(1)]))));
G.lands.length;Village.visitor(l);const vv=G.people.find(p=>p.vis);G.vl.nv=0;out.push('visitor '+(vv?vv.name+' '+JSON.stringify(Village.offers(vv)):'none'));
return out.join('\\n')+'\\n'+WARN.join('\\n')})()`));process.exit()
