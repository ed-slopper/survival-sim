if(process.env.OFF){const pic=n=>'/tmp/x'+n;exports.pic=pic;exports.film=async(fn,o={})=>{let a=(o.seed||5)*7919;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const G=require('./off.js');const p={errs:[],screenshot:async()=>{},waitForTimeout:async()=>{},evaluate:async(f,a)=>G.run('('+f+')')(a)};
 G.run(`Game.manual=true;Game.draw=()=>{};var els={};var $=q=>els[q]||(els[q]={textContent:'',style:{},classList:{add(){},remove(){},toggle(){}}});
 window.run=(n,dt=.033)=>{for(let i=0;i<n;i++)Game.frame(dt)};window.SND=[];window.calm=()=>{try{UI.untalk()}catch(e){}UI.cards=[];Game.fade=0;Game.fd=null;Game.busy=false};
 window.hand=(x,y,tool,wx,wy)=>{if(tool)G.tool=tool;const o={x,y,i:G.land.I(x,y),wx:wx===undefined?x+.5:wx,wy:wy===undefined?y+.6:wy};Game.aimMouse=()=>{};Game.over=o;Game.click(true)};
 window.goTo=(x,y)=>Game.walk({x:0,y:0,i:0,wx:-9,wy:-9},x,y);Game.fresh({name:'x'});run(5);calm();0`.replace(/^ *Game.manual/,'Game.manual').replace('var $=q=>','window.$$=q=>'));
 p.ev=async(f,a)=>{try{const r=await p.evaluate(f,a);if(r!==undefined)console.log(JSON.stringify(r).slice(0,900));return r}catch(e){p.errs.push(e.message);console.log('ERR',e.message,(e.stack||'').split('\n').filter(l=>/src\/|evalm/.test(l)).slice(0,3).join('|').slice(0,400))}};await fn(p)}}
else{
const{film}=require('./lib.cjs');const pic=n=>'/tmp/claude-0/s/948338513693/scratchpad/START/pic/'+n+'.png';
const {chromium}=require('playwright');const L0=chromium.launch.bind(chromium);
chromium.launch=async a=>{const b=await L0(a);const nc=b.newContext.bind(b);b.newContext=async o=>{const c=await nc(o);await c.addInitScript(()=>{window.START_HANDS=1});return c};return b};
exports.film=film;exports.pic=pic;
}
