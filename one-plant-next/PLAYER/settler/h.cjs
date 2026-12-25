// headless hands for repeated work and quiet days (no pictures). node h.cjs in out script.js
const fs=require('fs');process.env.GAME=process.env.GAME||require('path').resolve(__dirname,'../../../one-plant');const [,,inn,out,scr]=process.argv;
const R=require('./off.js');const st=JSON.parse(fs.readFileSync(__dirname+'/saves/'+inn+'.json','utf8'));for(const k in st.ls)localStorage.setItem(k,st.ls[k]);
globalThis.setTimeout=(f,ms,...r)=>{setImmediate(()=>{try{f(...r)}catch(e){}});return 1};
const tick=()=>new Promise(r=>setImmediate(r));globalThis.XLOG=[];
R.run(`Game.manual=true;Game.draw=()=>{};{const s0=UI.toast;UI.toast=function(t,...a){XLOG.push('d'+G.day+' '+(+G.hour).toFixed(1)+' say: '+(typeof t==='string'?t:JSON.stringify(t)+' '+JSON.stringify(a).slice(0,200)));return s0.call(this,t,...a)};const t0=UI.talk;if(t0)UI.talk=function(o,...a){try{XLOG.push("d"+G.day+" talk "+(o&&o.n||"")+": "+JSON.stringify(o&&o.say||o).slice(0,300))}catch(e){}return t0.call(this,o,...a)};}
Game.demo=false;Game.read(localStorage.getItem('oneplant'));Game.begin&&Game.begin();0`);
const f=globalThis.f=async n=>{for(let i=0;i<n;i++){R.run('Game.frame(1/30)');st.real+=1/30;if(i%15===14)await tick()}};
globalThis.w=s=>f(Math.max(1,Math.round(s*30)));
globalThis.calm=()=>R.run("try{UI.untalk()}catch(e){}UI.cards=[];0");
globalThis.at=async(x,y,tool)=>{R.run(`{const x=${x},y=${y};${tool!==undefined?`G.tool='${tool}';`:''}Game.over={x:Math.floor(x),y:Math.floor(y),i:G.land.I(Math.floor(x),Math.floor(y)),wx:x%1?x:x+.5,wy:y%1?y:y+.6};Game.click(true)}`);let n=0;while(R.run('!!G.me.go')&&n++<600)await f(1);await f(12);return[+R.run('G.me.x').toFixed(1),+R.run('G.me.y').toFixed(1)]};
globalThis.J=s=>R.run(s);
globalThis.sleep=async()=>{R.run('Game.sleep()');let n=0;while(R.run('Game.busy')&&n++<300)await f(1);await f(30)};
eval(fs.readFileSync(__dirname+'/look.js','utf8'));(async()=>{await f(10);try{await new (Object.getPrototypeOf(async()=>0).constructor)(fs.readFileSync(scr,'utf8'))()}catch(e){console.log('FAIL',e.stack.slice(0,600))}
const seen={};console.log([...new Set(XLOG)].slice(-60).join('\n'));R.run('Game.save()');const o={};for(const k in R.store)o[k]=R.store[k];st.ls=o;fs.writeFileSync(__dirname+'/saves/'+out+'.json',JSON.stringify(st));console.log('end',R.run('JSON.stringify({day:G.day,hr:+G.hour.toFixed(1),x:G.me.x,y:G.me.y,hp:G.hp})'),'real',st.real.toFixed(0));process.exit(0)})();
