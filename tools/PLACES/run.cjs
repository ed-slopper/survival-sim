// node run.cjs script.js [ms]   BASE=folder for files that are not mine
const {chromium}=require('/opt/node-tools/node_modules/playwright'),http=require('http'),fs=require('fs');
const LIVE='/home/user/game-plan/one-plant',BASE=process.env.BASE||LIVE,H=__dirname;
const MINE={'/src/vaults.js':fs.existsSync(H+'/vaults.js')?H+'/vaults.js':LIVE+'/src/vaults.js','/src/dress.js':fs.existsSync(H+'/dress.js')?H+'/dress.js':LIVE+'/src/dress.js'};
const find=u=>MINE[u]||(fs.existsSync(BASE+u)?BASE+u:LIVE+u);
const page=()=>{let h=fs.readFileSync(BASE+'/index.html','utf8');const S=f=>'<script src='+f+'></script>',has=f=>h.includes(f);
 const lore=fs.readdirSync(LIVE+'/data/lore').filter(f=>/^[a-z0-9]+\.js$/.test(f));if(process.env.NOLORE!=='1'&&!has('data/lore/_index.js'))h=h.replace('<script src=src/core.js>',S('data/lore/_index.js')+lore.map(f=>S('data/lore/'+f)).join('')+'<script src=src/core.js>');
 if(!has('src/lore.js')&&fs.existsSync(LIVE+'/src/lore.js')&&process.env.NOLORE!=='1')h=h.replace('<script src=src/main.js>',S('src/lore.js')+'<script src=src/main.js>');
 if(!has('src/reels.js')&&fs.existsSync(LIVE+'/src/reels.js'))h=h.replace('<script src=src/wild.js>',S('src/reels.js')+'<script src=src/wild.js>');
 if(!has('src/dress.js'))h=h.replace('<script src=src/wild.js>',S('src/dress.js')+'<script src=src/wild.js>');if(process.env.LITE)h=h.replace('<script src=src/main.js></script>','').replace('<script src=src/lore.js></script>','');return h};
const srv=http.createServer((q,r)=>{const u=decodeURI(q.url.split('?')[0]);if(process.env.NODRESS&&u.includes('dress')){r.writeHead(404);return r.end()}if(u==='/'){r.writeHead(200,{'Content-Type':'text/html'});return r.end(page())}const f=find(u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':u.endsWith('.js')?'text/javascript':u.endsWith('.css')?'text/css':'application/octet-stream'});if(u==='/src/main.js'){let t=fs.readFileSync(f,'utf8');if(!/typeof Lore/.test(t.slice(0,3000)))t=t.replace("typeof Soil!=='undefined'&&Soil]","typeof Soil!=='undefined'&&Soil,typeof Lore!=='undefined'&&Lore]");return r.end(t)}r.end(fs.readFileSync(f))}).listen(0,async()=>{
 const t0=Date.now(),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});const kill=setTimeout(async()=>{console.log('TIMEOUT');await b.close();process.exit(1)},+process.argv[3]||58000);
 try{const p=await b.newPage({viewport:{width:+process.env.VW||1280,height:+process.env.VH||720}});let ne=0;p.on('pageerror',e=>{if(ne++<6)console.log('ERR',e.message,(e.stack||'').slice(0,600))});p.on('console',m=>{const t=m.text();if(!/404|GL Driver|ERR_|WebGL/.test(t))console.log(t.slice(0,3000))});
 await p.exposeFunction('shot',async n=>{await p.screenshot({path:H+'/'+n+'.png'})});
 await p.exposeFunction('put',async(n,d)=>{fs.writeFileSync(H+'/'+n,Buffer.from(d.split(',')[1],'base64'))});
 await p.goto('http://localhost:'+srv.address().port+'/?new=1',{waitUntil:'load',timeout:50000});await p.waitForTimeout(300);
 await p.evaluate(fs.readFileSync(H+'/lib.js','utf8'));const o=await p.evaluate('(async()=>{'+(process.env.PRE||'')+fs.readFileSync(process.argv[2],'utf8')+'})()');if(o!==undefined)console.log(typeof o==='string'?o:JSON.stringify(o))}catch(e){console.log('FAIL',e.message.slice(0,1500))}
 console.log('time',Date.now()-t0);clearTimeout(kill);await b.close();process.exit()});
