const {chromium}=require(process.env.PLAYWRIGHT||'playwright');const http=require('http'),fs=require('fs'),path=require('path');
const S=__dirname,G=process.env.GAME||path.join(S,'../../../../one-plant');const [,,inSave,outSave,scr,W='960',H='540']=process.argv;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.ogg':'audio/ogg','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.ttf':'font/ttf'};
(async()=>{
const t0=Date.now();
const srv=http.createServer((q,r)=>{let p=path.join(G,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});r.end(b)})});
await new Promise(r=>srv.listen(47831,'127.0.0.1',r));
const br=await chromium.launch({args:['--mute-audio']});const cx=await br.newContext({viewport:{width:+W,height:+H}});const pg=await cx.newPage();
const errs=[];pg.setDefaultTimeout(120000);pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
const fresh=inSave.startsWith('new');
if(!fresh){const sv=JSON.parse(fs.readFileSync(`${S}/../saves/${inSave}.json`));await pg.addInitScript(o=>{if(!sessionStorage.__w){for(const k in o)localStorage.setItem(k,o[k]);sessionStorage.__w=1}},sv)}
await pg.goto('http://127.0.0.1:47831/index.html?ai=off'+(fresh?'&new=1'+(inSave.slice(3)?'&seed='+inSave.slice(3):''):''),{timeout:200000,waitUntil:'domcontentloaded'});
await pg.waitForFunction(()=>window.Game||(typeof Game!=='undefined'),null,{timeout:200000});
await pg.evaluate(()=>{Game.manual=true});
fs.mkdirSync(S+'/shots',{recursive:true});
let sim=0,clicks=0;
const a={pg,
 // step n seconds of game time at 30fps
 step:async(s,dt=1/20)=>{let left=Math.max(1,Math.round(s/dt));sim+=left*dt;while(left>0){const k=Math.min(left,150);await pg.evaluate(([k,dt,e])=>{const d=Game.draw;try{for(let i=0;i<k;i++){Game.draw=(i%7===6||(e&&i>k-10))?d:()=>{};Game.frame(dt)}}finally{Game.draw=d}},[k,dt,left===k]);left-=k}},
 p:()=>pg.evaluate(()=>{const g=(0,eval)('G');Game.save();let q={};try{q=JSON.parse(localStorage.oneplant).pos||{}}catch(e){};const i=JSON.stringify(g.inv).replace(/"/g,'');return `d${g.day} h${g.hour.toFixed(1)} (${(q.x||0).toFixed(0)},${(q.y||0).toFixed(0)})${Object.keys(q).length>2?JSON.stringify(q):''} hp${g.hp} w${g.water} ${i.slice(0,260)} find${JSON.stringify(g.find.have)} known${Object.keys(g.known)}`}),
 xy:()=>pg.evaluate(()=>{Game.save();try{return JSON.parse(localStorage.oneplant).pos||{}}catch(e){return {}}}),
 // go to map point with keys, reports if stuck
 // follow(main,wall,away,n,prefix)
 follow:async(M,Wk,A,n,pre)=>{const L=[];const hor=M==='d'||M==='a';for(let i=0;i<n;i++){const need=hor?17:9;let got=0,tries=0;while(got<need&&tries<9){const q=await a.xy();await a.keys([M],(need-got)/5+.1);const r=await a.xy();const mv=Math.abs(hor?r.x-q.x:r.y-q.y);got+=mv;if(got<need-1&&mv<2.5){await a.keys([A],.8);tries++}}
 await a.keys([Wk],1.6);await a.step(.3);const p=await a.xy();await a.shot(pre+i);L.push(p.x.toFixed(0)+','+p.y.toFixed(0));if(got<2)break}a.log(pre,L.join(' '))},
 keys:async(ks,t)=>{for(const k of ks)await pg.keyboard.down(k);await a.step(t);for(const k of ks)await pg.keyboard.up(k)},
 go:async(x,y,o={})=>{let last=null;for(let n=0;n<(o.n||9);n++){const q=await a.xy();if(q.x===undefined)return 'nopos';const dx=x-q.x,dy=y-q.y;if(Math.hypot(dx,dy)<(o.r||1))return 'there';if(last&&Math.hypot(q.x-last.x,q.y-last.y)<.3)return 'stuck '+q.x.toFixed(0)+','+q.y.toFixed(0);last=q;const V=5.07;const ax=Math.abs(dx),ay=Math.abs(dy);const kx=dx>0?'d':'a',ky=dy>0?'s':'w';const m=Math.min(ax,ay);if(m>.5)await a.keys([kx,ky],m/(V*.7071));if(ax-m>.4)await a.keys([kx],(ax-m)/V);if(ay-m>.4)await a.keys([ky],(ay-m)/V)}const q=await a.xy();return 'near '+q.x.toFixed(0)+','+q.y.toFixed(0)},
 tour:async(pts,pre)=>{let i=0;for(const [x,y] of pts){let q=await a.xy();const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-q.x)/19,Math.abs(y-q.y)/10)));for(let k=1;k<=n;k++){const r=await a.go(q.x+(x-q.x)*k/n,q.y+(y-q.y)*k/n,{r:1.5});await a.shot(pre+(i++));if(!r.startsWith('there')){const p=await a.xy();a.log(pre+(i-1),r,(p.x||0).toFixed(0)+','+(p.y||0).toFixed(0));if(r.startsWith('stuck'))break}}}return i},
 shot:async(n,o={})=>{await pg.screenshot({path:`${S}/shots/${n}.jpg`,type:'jpeg',quality:70,...o})},
 hold:async(keys,s)=>{for(const k of [].concat(keys))await pg.keyboard.down(k);await a.step(s);for(const k of [].concat(keys))await pg.keyboard.up(k);await a.step(0.05)},
 key:async k=>{await pg.keyboard.down(k);await a.step(.07);await pg.keyboard.up(k);await a.step(.1)},
 move:async(x,y)=>{await pg.mouse.move(x,y);await a.step(.05)},
 click:async(x,y,o={})=>{clicks++;await pg.mouse.move(x,y);await a.step(.05);await pg.mouse.down(o);await a.step(o.t||.07);await pg.mouse.up(o);await a.step(.15)},
 text:()=>pg.evaluate(()=>document.body.innerText.slice(0,1500)),
 ev:(f,x)=>pg.evaluate(f,x),log:(...x)=>console.log(...x),sim:()=>sim,el:()=>(Date.now()-t0)/1000};

const grab=()=>pg.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('oneplant'))o[k]=localStorage.getItem(k)}return o});
a.save=async n=>{fs.writeFileSync(`${S}/../saves/${n}.json`,JSON.stringify(await grab()))};
const run=async(code)=>{const L=[],t1=Date.now(),s1=sim;a.log=(...x)=>L.push(x.map(v=>typeof v==='string'?v:JSON.stringify(v)).join(' '));try{await eval('(async()=>{'+code+'\n})()')}catch(e){L.push('ERR '+e.message.slice(0,500));await a.shot('err').catch(()=>{})}return L.join('\n')+`\n<sim ${(sim-s1).toFixed(0)} in ${((Date.now()-t1)/1000).toFixed(0)}s>`};
const MAX=+(process.env.MAX||540)*1000,IDLE=75000;let last=Date.now(),id=0;
fs.writeFileSync(S+'/up',''+Date.now());
await a.step(.3);await a.shot('open');
while(Date.now()-t0<MAX&&Date.now()-last<IDLE){if(fs.existsSync(S+'/cmd.js')){const c=fs.readFileSync(S+'/cmd.js','utf8');fs.rmSync(S+'/cmd.js');if(c.trim()==='quit')break;const o=await run(c);await a.save('auto');fs.writeFileSync(S+'/out.tmp',o+'\n'+(await a.p())+`\n[sim ${sim.toFixed(0)}s held ${a.el().toFixed(0)}s errs ${[...new Set(errs)].slice(0,4).join('|')}]`);fs.renameSync(S+'/out.tmp',S+'/out.txt');last=Date.now()}else await new Promise(r=>setTimeout(r,100))}
fs.rmSync(S+'/up',{force:true});const ls=await grab();fs.writeFileSync(`${S}/../saves/${outSave}.json`,JSON.stringify(ls));
fs.appendFileSync(S+'/time.log',`${inSave} ${outSave} sim=${sim.toFixed(1)} clicks=${clicks}\n`);
console.log('sim',sim.toFixed(1),'real',a.el().toFixed(0),'keys',Object.entries(ls).map(([k,v])=>k+':'+v.length).join(' '),'errs',[...new Set(errs)].slice(0,5).join('|'));
await br.close();srv.close();process.exit(0)})();
