// WATER's player bot, run without a browser
exports.go=async(dir,fn,o={})=>{let a=(o.seed||5)*7919;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
process.env.GAME=process.env.GAME||__dirname+'/'+dir;const G=require('../t/off.js');const wait=()=>new Promise(r=>setImmediate(r));const p={errs:[],evaluate:async(f,x)=>G.run('('+f+')')(x),waitForTimeout:async()=>{for(let i=0;i<20;i++)await wait()}};
if(o.save){const q=JSON.parse(require('fs').readFileSync(o.save,'utf8'));for(const k in q)localStorage.setItem(k,q[k])}
globalThis.setTimeout=(f,ms,...r)=>{setImmediate(()=>{try{f(...r)}catch(e){}});return 1};
G.run(`Game.manual=true;Game.draw=()=>{};window.run=(n,dt=.033)=>{for(let i=0;i<n;i++)Game.frame(dt)};window.calm=()=>{try{UI.untalk()}catch(e){}UI.cards=[];Game.fade=0;Game.fd=null;Game.busy=false};${o.save?"Game.demo=false;Game.read(localStorage.getItem('oneplant'));Game.begin&&Game.begin()":"Game.fresh({name:'x'})"};run(5);calm();0`);
try{await fn(p)}catch(e){console.log('FAIL',e.message.slice(0,300),(e.stack||'').split('\n').slice(1,4).join('|').slice(0,400))}console.log(p.errs.length,'errors')};
