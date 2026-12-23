// node play.cjs <saveIn|new> <saveOut|-> <act.js> [w h]
const {chromium}=require(process.env.PW||'playwright');const fs=require('fs');const D=__dirname;
const [,,si,so,act,w='960',h='540']=process.argv;
(async()=>{const T0=Date.now();const b=await chromium.launch({args:['--allow-file-access-from-files']});
let ok=false;try{
const c=await b.newContext({viewport:{width:+w,height:+h}});const p=await c.newPage();p.setDefaultTimeout(90000);
p.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,300)));p.on('console',m=>{if(m.type()=='error')console.log('CONERR',m.text().slice(0,200))});
if(si!='new'){const sv=fs.readFileSync(`${D}/../saves/${si}.json`,'utf8');await c.addInitScript(s=>{if(!sessionStorage.br){sessionStorage.br=1;const o=JSON.parse(s);for(const k in o)localStorage.setItem(k,o[k]);}},sv);}
await p.goto(`file://${process.env.GAME||require('path').resolve(D,'../../../../one-plant')}/index.html?ai=off${si=='new'?'&new=1':''}`);
await p.waitForFunction(()=>typeof Game!=='undefined'||window.Game,null,{timeout:90000});
if(si!='new'){await p.waitForTimeout(700);await p.evaluate(()=>{Game.manual=true})}const t={p,D,fs,log:(...a)=>console.log(...a.map(x=>typeof x=='string'?x:JSON.stringify(x))),
 shot:n=>p.screenshot({path:`${D}/shots/${n}.png`}),
 step:async(sec,dt=1/20)=>{let n=Math.round(sec/dt);while(n>0){const k=Math.min(n,200);await p.evaluate(([k,dt])=>{const o=Object.getOwnPropertyDescriptor(Game,'draw'),d=Game.draw;Game.draw=function(){};try{for(let i=0;i<k-1;i++)Game.frame(dt)}finally{if(o)Object.defineProperty(Game,'draw',o);else delete Game.draw}Game.frame(dt)},[k,dt]);n-=k}},
 key:async(k,sec)=>{for(const x of [].concat(k))await p.keyboard.down(x);await t.step(sec);for(const x of [].concat(k))await p.keyboard.up(x);await t.step(.05)},
 pos:()=>p.evaluate(()=>window.__me?window.__me():null),
 // walk toward tile by held keys, real key input; stops when stuck
 go:async(tx,ty,max=25)=>{const down=new Set();const set=async want=>{for(const k of [...down])if(!want.has(k)){await p.keyboard.up(k);down.delete(k)}for(const k of want)if(!down.has(k)){await p.keyboard.down(k);down.add(k)}};
  let el=0,stuck=0,last=null,side=0,sideT=0;while(el<max){const [x,y]=await t.pos();const dx=tx-x,dy=ty-y;if(Math.hypot(dx,dy)<.35)break;
   if(last&&Math.hypot(x-last[0],y-last[1])<.05){stuck+=.15;if(stuck>.4&&sideT<=0){side=(side+1)%4;sideT=.6+Math.random()*.9;stuck=0}}else stuck=0;last=[x,y];
   const w=new Set();if(sideT>0){sideT-=.15;const h=Math.abs(dx)>Math.abs(dy);w.add(h?(side%2?'w':'s'):(side%2?'a':'d'));if(Math.random()<.5)w.add(h?(dx>0?'d':'a'):(dy>0?'s':'w'))}else{if(Math.abs(dx)>.25)w.add(dx>0?'d':'a');if(Math.abs(dy)>.25)w.add(dy>0?'s':'w')}
   await set(w);const st=Math.hypot(dx,dy)<1?.05:.15;await t.step(st);el+=st}
  await set(new Set());await t.step(.1);const q=await t.pos();return q.map(v=>+v.toFixed(1)).join()+(el>=max?' TIMEOUT':'')},
 // click on a world tile
 at:async(tx,ty,hold=.1)=>{let s;const g=()=>p.evaluate(([x,y])=>[((x+.5)*16-Game.cam[0])*2,((y+.5)*16-Game.cam[1])*2],[tx,ty]);for(let i=0;i<4;i++){s=await g();await p.mouse.move(s[0],s[1]);await t.step(.25)}s=await g();await p.mouse.move(s[0],s[1]);await t.step(.05);await p.mouse.down();await t.step(hold);await p.mouse.up();await t.step(.5);return s.map(Math.round)},
 press:async(k)=>{await p.keyboard.down(k);await t.step(.1);await p.keyboard.up(k);await t.step(.1)},
 click:async(x,y,hold=.1)=>{await p.mouse.move(x,y);await t.step(.05);await p.mouse.down();await t.step(hold);await p.mouse.up();await t.step(.1)},
 num:()=>p.evaluate(()=>{Game.save();const s=JSON.parse(localStorage.oneplant);return {day:s.day,h:+s.hour.toFixed(1),time:Math.round(s.time),at:s.at,hp:s.hp,water:s.water,tool:s.tool,pos:s.pos,seeds:s.inv.seeds,sp:s.species.map(x=>[x.id,x.name,x.rar,x.count,'d'+x.day].join(' ')),ppl:s.people.length}}),
 txt:()=>p.evaluate(()=>document.body.innerText.replace(/\n+/g,' | ').slice(0,500)),
 state:()=>p.evaluate(()=>{const o={};for(const k of ['oneplant'])o[k]=(localStorage[k]||'').length;return o}),
 save:async n=>{await p.evaluate(()=>{try{Game.save()}catch(e){}});fs.writeFileSync(`${D}/../saves/${n}.json`,await p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('oneplant'))o[k]=localStorage.getItem(k)}return JSON.stringify(o)}))}};
await p.evaluate(()=>{const f=()=>{for(const n of ['Me','me','You','you','Pl','PL','Hero','hero','Man','Player','player','pl','Body','Walker','Self','U','M','H']){try{const o=(0,eval)(n);if(o&&typeof o=='object'&&typeof o.x=='number'&&typeof o.y=='number')return n+' '+o.x+' '+o.y}catch(e){}}return 'none'};window.__f=f();});console.log('me?',await p.evaluate(()=>window.__f));
await p.evaluate(()=>{window.__me=()=>{const q=(0,eval)("Start").posNow()||{x:NaN,y:NaN};return[q.x,q.y]}});
try{await require(fs.realpathSync(act))(t)}catch(e){console.log('ACTERR',e.stack.slice(0,600));await t.shot('err').catch(()=>{})}
if(so&&so!='-')await t.save(so);
}finally{await b.close();console.log('sec',((Date.now()-T0)/1000).toFixed(0))}})();
