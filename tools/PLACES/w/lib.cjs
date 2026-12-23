const {chromium}=require('playwright'),fs=require('fs');const D=__dirname+'/';
// open a game (new, or from a saved day), then record exact frames: every frame moves the game 1/24 s
exports.film=async(fn,o={})=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});const c=await b.newContext({viewport:{width:1280,height:720}});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>{p.errs.push(e.message);console.log('ERR',e.message,(e.stack||'').split('\n')[1])});
 let a=(o.seed||5)*7919;await p.addInitScript(a=>{Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},a);
 const U='file://'+(process.env.GAME||'/home/user/game-plan/one-plant')+'/index.html?ai=off';
 if(o.save){const s=fs.readFileSync(D+o.save,'utf8');await p.addInitScript(s=>{if(!window.__s){window.__s=1;const q=JSON.parse(s);for(const k in q)localStorage.setItem(k,q[k])}},s)}
 await p.goto(U+(o.save?'':'&new=1'),{timeout:90000,waitUntil:'domcontentloaded'});await p.waitForTimeout(800);
 await p.evaluate(sv=>{Game.manual=true;Muse.on=false;if(!sv){Object.assign(Maker.k,{name:'Sam',me:'he',skin:1,hair:2,hairC:'#c8553a',top:1,topC:'#6fa05a',pantC:'#4a5a86',hat:3,hatC:'#cf5247'});document.querySelector('.go').click()}
  window.run=(n,dt=.033)=>{const d=Game.draw;Game.draw=()=>{};for(let i=0;i<n-1;i++)Game.frame(dt);Game.draw=d;Game.frame(dt)};
  window.SND=[];const s=Juice.sound;Juice.sound=function(n,k,...r){SND.push([n,k||0]);return s.call(this,n,k,...r)};
  window.calm=()=>{UI.untalk();UI.cards=[];Game.fade=0;Game.fd=null;Game.busy=false};
  window.hand=(x,y,tool,wx,wy)=>{if(tool)G.tool=tool;UI.bar();const o={x,y,i:L().I(x,y),wx:wx===undefined?x+.5:wx,wy:wy===undefined?y+.6:wy};Game.aimMouse=()=>{};Game.over=o;Game.click(true)};
  window.goTo=(x,y)=>Game.walk({x:0,y:0,i:0,wx:-9,wy:-9},x,y);run(5);calm();run(3)},!!o.save);
 // rec(name, seconds, per frame code run in the page with (i, t))
 p.rec=async(n,sec,f,arg)=>{const d=D+'f/'+n+'/';fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});const N=Math.round(sec*24),log=[];await p.evaluate(f=>{window.FF=f?eval('('+f+')'):null;SND.length=0},f?f.toString():null);
  const step=+process.env.STEP||1;for(let i=0;i<N;i++){const s=await p.evaluate(([i,arg])=>{FF&&FF(i,i/24,arg);Game.frame(1/24);return SND.splice(0)},[i,arg]);for(const q of s)log.push([i/24,...q]);if(i%step===0)await p.screenshot({path:d+String(i/step|0).padStart(4,'0')+'.jpg',type:'jpeg',quality:93})}fs.writeFileSync(d+'snd.json',JSON.stringify(log));console.log(n,N,'frames',p.errs.length,'errors')};
 p.ev=(f,a)=>p.evaluate(f,a).then(r=>{if(r!==undefined)console.log(typeof r==='string'?r:JSON.stringify(r));return r});
 try{await fn(p)}catch(e){console.log('FAIL',e.message.slice(0,900))}await b.close()};
