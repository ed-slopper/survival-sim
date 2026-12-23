const {chromium}=require('/opt/node-tools/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const S=__dirname,G=S+'/game';const [,,inSave,outSave,scr,W='960',H='540']=process.argv;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.ogg':'audio/ogg','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2','.ttf':'font/ttf'};
(async()=>{
const t0=Date.now();
const srv=http.createServer((q,r)=>{let p=path.join(G,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});r.end(b)})});
await new Promise(r=>srv.listen(47831,'127.0.0.1',r));
const br=await chromium.launch({args:['--mute-audio']});const cx=await br.newContext({viewport:{width:+W,height:+H}});const pg=await cx.newPage();
const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
const fresh=inSave.startsWith('new');
if(!fresh){const sv=JSON.parse(fs.readFileSync(`${S}/saves/${inSave}.json`));await pg.addInitScript(o=>{if(!sessionStorage.__w){for(const k in o)localStorage.setItem(k,o[k]);sessionStorage.__w=1}},sv)}
await pg.goto('http://127.0.0.1:47831/index.html?ai=off'+(fresh?'&new=1'+(inSave.slice(3)?'&seed='+inSave.slice(3):''):''));
await pg.waitForFunction(()=>window.Game||(typeof Game!=='undefined'),null,{timeout:60000});
await pg.evaluate(()=>{Game.manual=true});
let sim=0,clicks=0;
const a={pg,
 // step n seconds of game time at 30fps
 step:async(s,dt=1/30)=>{const n=Math.max(1,Math.round(s/dt));sim+=n*dt;let left=n;while(left>0){const k=Math.min(left,60);await pg.evaluate(([k,dt])=>{for(let i=0;i<k;i++)Game.frame(dt)},[k,dt]);left-=k}},
 shot:async(n,o={})=>{await pg.screenshot({path:`${S}/shots/${n}.png`,...o})},
 hold:async(keys,s)=>{for(const k of [].concat(keys))await pg.keyboard.down(k);await a.step(s);for(const k of [].concat(keys))await pg.keyboard.up(k);await a.step(0.05)},
 key:async k=>{await pg.keyboard.down(k);await a.step(.07);await pg.keyboard.up(k);await a.step(.1)},
 move:async(x,y)=>{await pg.mouse.move(x,y);await a.step(.05)},
 click:async(x,y,o={})=>{clicks++;await pg.mouse.move(x,y);await a.step(.05);await pg.mouse.down(o);await a.step(o.t||.07);await pg.mouse.up(o);await a.step(.15)},
 text:()=>pg.evaluate(()=>document.body.innerText.slice(0,1500)),
 ev:(f,x)=>pg.evaluate(f,x),log:(...x)=>console.log(...x),sim:()=>sim,el:()=>(Date.now()-t0)/1000};
try{await eval('(async()=>{'+fs.readFileSync(scr,'utf8')+'\n})()')}catch(e){console.log('ERR',e.message.slice(0,600));await a.shot('err').catch(()=>{})}
const ls=await pg.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('oneplant'))o[k]=localStorage.getItem(k)}return o});
if(outSave!=='-')fs.writeFileSync(`${S}/saves/${outSave}.json`,JSON.stringify(ls));
fs.appendFileSync(S+'/time.log',`${inSave} ${outSave} sim=${sim.toFixed(1)} clicks=${clicks}\n`);
console.log('sim',sim.toFixed(1),'real',a.el().toFixed(0),'keys',Object.entries(ls).map(([k,v])=>k+':'+v.length).join(' '),'errs',[...new Set(errs)].slice(0,5).join('|'));
await br.close();srv.close();process.exit(0)})();
