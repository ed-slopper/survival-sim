const {chromium}=require('/opt/node-tools/node_modules/playwright'),fs=require('fs');
const S='/tmp/claude-0/s/948338513693/scratchpad/grow/film/s71/',SRC='/home/user/game-plan/pocket/src/';
// open(o,fn): o.up, o.save, o.raw (no files), o.live
exports.open=async(o,fn)=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});
 const c=await b.newContext({viewport:o.size||(o.up?{width:393,height:660}:{width:734,height:340}),deviceScaleFactor:o.dpr||1,hasTouch:true,isMobile:true});const p=await c.newPage();
 p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n').slice(1,3).join('|')));p.on('console',m=>{if(/warn|error/.test(m.type())&&!/GPU stall|GL Driver/.test(m.text()))console.log('LOG',m.text().slice(0,200))});
 let a=77;await p.addInitScript(a=>{Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},a);
 if(o.save){const s=fs.readFileSync(S+o.save+'.json','utf8');await p.addInitScript(s=>{if(!window.__s){window.__s=1;const q=JSON.parse(s);for(const k in q)localStorage.setItem(k,q[k])}},s)}
 const http=require('http'),path=require('path'),R=__dirname+'/out';const srv=http.createServer((q,r)=>{const f=R+decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.wasm':'application/wasm','.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg','.png':'image/png'}[path.extname(f)]||'text/plain'});r.end(fs.readFileSync(f))});await new Promise(k=>srv.listen(0,k));
 await p.goto('http://127.0.0.1:'+srv.address().port+'/index.html?ai=off&touch=1'+(o.save?'':'&new=1'));await p.waitForFunction(()=>window.__up,null,{timeout:60000});await p.waitForTimeout(500);
 await p.waitForTimeout(300);
 await p.evaluate(()=>{if(window.Muse||typeof Muse!=='undefined')Muse.on=false;Game.manual=true;
  window.run=(n,dt=.033)=>{const d=Game.draw;Game.draw=()=>{};for(let i=0;i<n-1;i++){Game.poll1&&0;Input.poll();Game.frame(dt)}Game.draw=d;Game.cam=null;Game.draw(.01);Input.poll();Game.frame(dt)};
  document.querySelector('#boot')&&document.querySelector('#boot').remove();window.calm=()=>{UI.untalk();UI.cards=[];Game.fade=0;Game.fd=null;Game.busy=false}});
 const cdp=await c.newCDPSession(p);p.T={};
 const send=(type)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'&&0?[]:Object.entries(p.T).map(([id,q])=>({x:q[0],y:q[1],id:+id}))});
 p.down=async(id,x,y)=>{p.T[id]=[x,y];await send('touchStart')};p.move=async(id,x,y)=>{p.T[id]=[x,y];await send('touchMove')};p.up=async id=>{const q=p.T[id];delete p.T[id];await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:Object.keys(p.T).length?[{x:q[0],y:q[1],id:+id}]:[]})};
 p.tap=async(x,y,ms=40)=>{await p.down(9,x,y);await p.waitForTimeout(ms);await p.up(9);await p.waitForTimeout(60)};
 p.tapOn=async(sel,n=0)=>{const r=await p.evaluate(([s,n])=>{const e=typeof s==='string'?[...document.querySelectorAll(s)].filter(e=>e.getBoundingClientRect().width)[n]:null;if(!e)return null;e.scrollIntoView&&0;const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width,r.height]},[sel,n]);if(!r){console.log('MISSING',sel);return}await p.tap(r[0],r[1]);return r};
 p.shot=n=>p.screenshot({path:__dirname+'/'+n+'.png'});
 p.ev=(f,a)=>p.evaluate(f,a).then(r=>{if(r!==undefined)console.log(typeof r==='string'?r:JSON.stringify(r));return r});
 try{await fn(p)}catch(e){console.log('FAIL',e.message.slice(0,700))}await b.close();srv.close()};
