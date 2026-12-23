// node h.cjs script.cjs   ROOT, VW, VH
const {chromium}=require('/opt/node-tools/node_modules/playwright'),http=require('http'),fs=require('fs'),path=require('path');
const D=__dirname,scr=process.argv[2],ROOT=process.env.ROOT||D+'/game';
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};
(async()=>{const sv=http.createServer((r,s)=>{const f=ROOT+decodeURIComponent(r.url.split('?')[0]).replace(/\/$/,'/index.html');if(!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});s.end(fs.readFileSync(f))});
await new Promise(k=>sv.listen(0,'127.0.0.1',k));const PORT=sv.address().port;
const b=await chromium.launch({headless:true,args:['--mute-audio','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(3)},(+process.env.LIM||85)*1000);
const p=await b.newPage({viewport:{width:+process.env.VW||960,height:+process.env.VH||600}});
p.on('pageerror',e=>console.log('!! ERR',e.message,(e.stack||'').split('\n').slice(1,4).join(' | ')));p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|GL Driver|AudioContext/.test(m.text())&&console.log('!! CON',m.text().slice(0,300)));
await p.addInitScript(()=>{const t=setInterval(()=>{if(typeof Game!=='undefined'){Game.manual=true;clearInterval(t)}},1)});
const t0=Date.now(),H={p,D,fs,S:+(process.env.SEED||0),log:(...a)=>console.log(((Date.now()-t0)/1000).toFixed(1),...a.map(x=>typeof x==='string'?x:JSON.stringify(x))),
 // a new game with a set seed, no title
 go:async(seed=7,pre='')=>{await p.goto('http://127.0.0.1:'+PORT+'/index.html?new=1&ai=off',{timeout:90000});await p.waitForFunction(()=>typeof Game!=='undefined'&&Game.ready||document.querySelector('.maker'),null,{timeout:60000});await p.evaluate(([seed,pre])=>{Game.manual=true;const M=document.querySelector('.maker');if(M){if(M.id==='menu'){M.className='';M.innerHTML='';UI.open=null}else M.remove()}if(pre)eval(pre);R.s!==undefined;const ri=R.int;R.int=function(n){return n===1e6?seed:ri.call(this,n)};Game.fresh({name:'T',skin:1,hair:2,hairC:'#5a3424',top:0,topC:'#cf5247',pantC:'#4a5a86',hat:0,body:0,me:'she'});R.int=ri;G.lore=G.lore||{};},[seed,pre])},
 ev:(f,a)=>p.evaluate(f,a),
 f:(n,dt=.05)=>p.evaluate(([n,dt])=>{const d=Game.draw;Game.draw=()=>{};let mx=0;try{for(let i=0;i<n;i++){const t=performance.now();Game.frame(dt);mx=Math.max(mx,performance.now()-t)}}finally{delete Game.draw;if(Game.draw!==d)Game.draw=d}return mx},[n,dt]),
 pic:async(n,o={})=>{await p.evaluate(o=>{if(o.at){G.me.x=o.at[0];G.me.y=o.at[1];G.me.go=null}if(o.h!==undefined)G.hour=o.h;UI.help&&UI.help();Game.cam=null;for(let i=0;i<(o.n||6);i++)Game.frame(.016);for(let i=0;i<400&&typeof Start!=='undefined'&&Start.building();i++)Game.frame(.001)},o);await p.screenshot({path:D+'/pic/'+n+'.jpg',type:'jpeg',quality:80,timeout:120000})}};
try{const LD=(n=77)=>H.ev(n=>{const q=R.int;R.int=m=>m===1e6?n:q.call(R,m);Game.busy=false;Ways.go(1);for(let i=0;i<40;i++)Game.frame(.05);R.int=q;UI.tip&&0;return[G.land.n,G.land.seed]},n);H.two=LD;await require(path.resolve(scr))(H)}catch(e){console.log('!! FAIL',e.stack)}clearTimeout(kill);await b.close();sv.close();process.exit(0)})();
