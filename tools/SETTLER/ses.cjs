// node p.cjs in|new out prefix "script"
const {chromium}=require('/opt/node-tools/node_modules/playwright');const fs=require('fs');
const [,,inn,out,pre,scr]=process.argv;const D=__dirname;
(async()=>{const t0=Date.now();
const b=await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:+(process.env.VW||960),height:+(process.env.VH||540)}});const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning'&&/Error/.test(m.text()))errs.push('c:'+m.text().slice(0,200))});
let st={ls:{},real:0,texts:[]};if(inn!='new')st=JSON.parse(fs.readFileSync(D+'/saves/'+inn+'.json'));st.wall=st.wall||0;
await pg.addInitScript(o=>{window.START_HANDS=true;if(!sessionStorage.getItem('z')){sessionStorage.setItem('z',1);if(o)for(const k in o)localStorage.setItem(k,o[k])}},inn=='new'?null:st.ls);
await pg.goto('file://'+D+'/'+(process.env.GAME||'game')+'/index.html?'+(inn=='new'?'new=1&':'')+'ai=off');
await pg.waitForFunction(()=>typeof Game!=='undefined'&&Game.frame&&typeof G!=='undefined'&&G.me,null,{timeout:120000,polling:200});
await pg.evaluate(()=>{Game.manual=true;const d=Game.draw;let ac=0;Game.draw=function(dt){ac+=dt;if(window.SK)return;const a=ac;ac=0;return d.call(this,a)}});await pg.waitForTimeout(300);
const seen={};for(const x of st.texts)seen[x[1]]=1;
const tx=async()=>{const a=await pg.evaluate(()=>[document.body.innerText,G.day]);for(const s of a[0].split('\n').map(s=>s.trim()).filter(s=>s.length>1))if(!seen[s]){seen[s]=1;st.texts.push([+st.real.toFixed(1),s,a[1]]);console.log('  "'+s.slice(0,220)+'"')}};
const wait=async(s,ndraw)=>{let n=Math.max(1,Math.round(s*30));while(n>0){const k=Math.min(30,n);await pg.evaluate(([k,nd])=>{for(let i=0;i<k;i++){window.SK=i<k-1&&i%nd!==nd-1;Game.frame(1/30)}window.SK=0},[k,ndraw||30]);n-=k;st.real+=k/30;await tx()}};
const info=async()=>pg.evaluate(()=>{const o={};try{o.day=G.day;o.hr=+(+G.hour).toFixed(1);o.x=+G.me.x.toFixed(1);o.y=+(G.me.y||0).toFixed(1);o.hp=G.hp;o.tool=G.tool}catch(e){o.e=''+e}return o});
const save=async()=>{await pg.evaluate(()=>{if(!Game.demo)Game.save()});st.ls=await pg.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o});
fs.writeFileSync(D+'/saves/'+out+'.json',JSON.stringify(st))};
const run=async scr=>{for(const line of scr.split(/[;\n]/).map(s=>s.trim()).filter(Boolean)){const [c,...a]=line.split(/\s+/);
 if(c=='w')await wait(+a[0]);
 else if(c=='move'){await pg.mouse.move(+a[0],+a[1]);await wait(.1)}
 else if(c=='click'||c=='rclick'){const o={button:c=='rclick'?'right':'left'};await pg.mouse.move(+a[0],+a[1]);await wait(.07);await pg.mouse.down(o);await wait(+(a[2]||.1));await pg.mouse.up(o);await wait(.1)}
 else if(c=='drag'){await pg.mouse.move(+a[0],+a[1]);await wait(.05);await pg.mouse.down({button:a[4]||'left'});for(let i=1;i<=6;i++){await pg.mouse.move(+a[0]+(a[2]-a[0])*i/6,+a[1]+(a[3]-a[1])*i/6);await wait(.05)}await pg.mouse.up({button:a[4]||'left'});await wait(.1)}
 else if(c=='at'||c=='rat'||c=='mat'){const q=await pg.evaluate(([x,y])=>[(x*TS-Game.cam[0])*GL.scale,(y*TS-Game.cam[1])*GL.scale],[+a[0],+a[1]]);if(q[0]<5||q[1]<5||q[0]>955||q[1]>535)console.log('off screen',line,q);else{const o={button:c=='rat'?'right':'left'};await pg.mouse.move(q[0],q[1]);await wait(.07);if(c!='mat'){await pg.mouse.down(o);await wait(+(a[2]||.1));await pg.mouse.up(o)}await wait(.1)}}
 else if(c=='hold'){for(const k of a[0].split('+'))await pg.keyboard.down(k);await wait(+a[1]);for(const k of a[0].split('+'))await pg.keyboard.up(k);await wait(.05)}
 else if(c=='press'){await pg.keyboard.down(a[0]);await wait(.1);await pg.keyboard.up(a[0]);await wait(.1)}
 else if(c=='wheel'){await pg.mouse.wheel(0,+a[0]);await wait(.1)}
 else if(c=='ms')await pg.waitForTimeout(+a[0]);
 else if(c=='log'){console.log('LOG',JSON.stringify(await pg.evaluate(fs.readFileSync(D+'/'+a[0]+'.js','utf8'))))}
 else if(c=='shot'){await pg.screenshot({path:D+'/shots/'+pre+a[0]+'.jpg',type:'jpeg',quality:80});console.log('shot',a[0],JSON.stringify(await info()),'real',st.real.toFixed(0))}
 else console.log('?',line);
}
};
// a short sitting: orders come as files io/N.txt, answers io/N.out; ends by itself after CAP seconds
const CAP=+(process.env.CAP||250),L0=console.log;let buf=[];console.log=(...x)=>buf.push(x.join(' '));for(const f of fs.readdirSync(D+'/io'))fs.unlinkSync(D+'/io/'+f);if(scr&&scr!='-'){try{await run(scr)}catch(e){buf.push('ERR '+e)}}fs.writeFileSync(D+'/io/0.out',buf.join('\n')+'\nREADY');let N=1,quit=0,idle=Date.now();
while(!quit&&(Date.now()-t0)/1000<CAP&&Date.now()-idle<60000){const f=D+'/io/'+N+'.txt';if(!fs.existsSync(f)){await new Promise(r=>setTimeout(r,100));continue}await new Promise(r=>setTimeout(r,60));const q=fs.readFileSync(f,'utf8');buf=[];if(/^quit/m.test(q))quit=1;else try{await run(q)}catch(e){buf.push('ERR '+String(e).slice(0,300))}buf.push('left '+(CAP-(Date.now()-t0)/1000).toFixed(0)+'s '+errs.splice(0).slice(0,4).join('|'));fs.writeFileSync(D+'/io/'+N+'.out',buf.join('\n'));N++;idle=Date.now()}
console.log=L0;
await pg.evaluate(()=>{if(!Game.demo)Game.save()});st.ls=await pg.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o});
st.wall+=(Date.now()-t0)/1000;fs.writeFileSync(D+'/saves/'+out+'.json',JSON.stringify(st));console.log('end',JSON.stringify(await info()),'real',st.real.toFixed(0),'wall',((Date.now()-t0)/1000).toFixed(0),errs.slice(0,5).join('|'));
fs.writeFileSync(D+'/io/closed','1');await b.close()})().catch(e=>{console.log('ERR',String(e).slice(0,400));process.exit(1)});
