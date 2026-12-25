// node smoke.cjs <game folder> <save.json or -> <game days to pass> <picture.jpg>     needs playwright
const path=require('path'),fs=require('fs');let pw;try{pw=require('playwright')}catch(e){pw=require('/opt/node-tools/node_modules/playwright')}
const[,,dir,save,days,pic]=process.argv;(async()=>{const b=await pw.chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:960,height:540}});p.setDefaultTimeout(100000);const e=[];
p.on('pageerror',x=>e.push(x.message+' |'+((x.stack||'').split('\n')[1]||'').trim().slice(-70)));p.on('requestfailed',r=>e.push('failed '+r.url().slice(-60)));
if(save!=='-'){const s=fs.readFileSync(save,'utf8');await p.addInitScript(s=>{if(!localStorage.getItem('oneplant')){const q=JSON.parse(s);for(const k in q)localStorage.setItem(k,q[k])}},s)}
await p.goto('file://'+path.resolve(dir)+'/index.html?ai=off'+(save==='-'?'&new=1':''));await p.waitForFunction(()=>typeof G!=='undefined'&&G.land,null,{timeout:60000});
console.log(await p.evaluate(async n=>{Game.manual=true;const d0=G.day,h0=G.hour,t=performance.now();let f=0,bad={};const at=()=>G.day+G.hour/24,goal=at()+n;
while(at()<goal&&performance.now()-t<25000){try{G.me&&(G.me.hp=5);Game.frame(1/20)}catch(x){const m=x.message+' '+(x.stack||'').split('\n')[1];bad[m]=(bad[m]||0)+1;if(Object.keys(bad).length>4)break}f++;if(f%200===0)await new Promise(r=>setTimeout(r))}
return JSON.stringify({from:[d0,h0.toFixed(1)],to:[G.day,G.hour.toFixed(1)],frames:f,ms:+((performance.now()-t)/f).toFixed(1),bad})},+days));
await p.screenshot({path:pic,type:'jpeg',quality:80});console.log(save,'page errors',e.length,[...new Set(e)].slice(0,6));await b.close()})().catch(x=>{console.log('STOP',x.message.slice(0,300));process.exit(1)})
