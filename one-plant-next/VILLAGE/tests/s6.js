// what a garden gives, what a family eats and takes off your hands. The player does all the rest
const L=require('./lib.js');const [,,save,seed,plants,ages,upto,beds]=process.argv;L.open(save,seed||1);L.o.run(L.garden);
console.log(L.o.run(`(()=>{kin(${ages});const l=G.land;garden(${plants},4);Village.cradle=()=>{};const h=Homes.mine();
for(const t of['jug','jar','pot']){if(Works.list(l).some(v=>v.t===t&&Math.hypot(v.x-h.x,v.y-h.y)<20))continue;for(let q=0;q<900;q++){const x=h.x-9+R.int(18),y=h.y+1+R.int(7);if(!l.in(x,y))continue;for(const k of[0,1])if(!l.solid[l.I(x+k,y)]&&!Food.of(SP(l.live[l.I(x+k,y)])||{}))l.live[l.I(x+k,y)]=0;if(Works.ground(l,x,y,2)){Works.add(l,Works.make(t,0),x,y);break}}}
let nb=0;for(let q=0;q<3000&&nb<${beds||0};q++){const x=h.x-9+R.int(18),y=h.y+3+R.int(9),i=l.I(x,y);if(!l.solid[i]&&!l.water[i]&&!l.can[i]&&!l.plots.has(i)&&!l.busy[i]&&!Food.of(SP(l.live[i])||{})){l.live[i]=0;l.plots.set(i,{i,wet:0,ready:0,bed:1});nb++}}
const ages0=Village.house().map(p=>[p,Family.age(p)]);let fd=0,yld=0,eat=0,did=0,left=0,tk=0,by={},days=0;const start=G.day;
const seg=[];let s0=[0,0,0];while(G.day<${upto}){if((G.day-start)%10===0&&days){seg.push(G.day+': harvest '+((yld+tk-s0[0])/10).toFixed(1)+' fed '+((fd-s0[1])*10)+'% temp '+Season.at(l).temp.toFixed(0));s0=[yld+tk,fd]}for(const[p,a]of ages0){p.age0=a;p.born=G.day}G.baby=null;for(const p of l.plots.values())if(p.bed){p.wet=0;p.ready=0}
 for(G.hour=8;G.hour<17.4;G.hour+=.5)for(const p of Village.house()){const n=Math.floor(Village.due(p));if(Village.count(p)<n)Village.quiet(l,p,n)}
 const c=Village.chores(l);if(days===2)by=[c.all,c.ripe.length,c.beds,c.dry.length].join('/');for(const p of Village.house())did+=Village.count(p);
 for(let y=-16;y<16;y++)for(let x=-22;x<22;x++)if(l.in(h.x+x,h.y+y)){const c=Food.crop(l,l.I(h.x+x,h.y+y));if(c){left++;yld+=c.n}}
 left+=[...l.plots.values()].filter(p=>p.bed&&!p.wet).length;days++;
 {const b=Works.list(l).find(v=>v.t==='table');let o=Village.total(Food.table())-8;while(b&&o>0){const r=Works.take(b,null,null,o);if(!r)break;o-=r.n;tk+=r.n}}
 G.hour=18.6;Food.tick(l,9);fd+=G.house.ok;eat+=G.house.need;day()}
return ['${save.split('/').pop()}','plants',${plants},'helpers',Village.house().length,'days',start+'-'+G.day,'| fed',(fd/days*100|0)+'%','needs',(eat/days).toFixed(1),'a day | family does',(did/days).toFixed(1),'you',(left/days).toFixed(1),'=',(did/(did+left)*100|0)+'% taken off | you pick',(yld/days).toFixed(1),'pieces, off the table',(tk/days).toFixed(1),'chores '+by,'share '+Village.share().toFixed(2),'left there',Village.total(Food.table()),'\\n'+seg.join('\\n'),WARN.join('|')].join(' ')})()`));process.exit()
