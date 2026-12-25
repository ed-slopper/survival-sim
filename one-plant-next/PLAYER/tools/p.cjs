// node p.cjs in.json|new out.json shotprefix "script"
// script: lines; key down/up/press, click x y, rclick, move, w secs, shot name, hold K secs
const {chromium}=require('playwright');const fs=require('fs');
const [,,inn,out,pre]=process.argv;const D=__dirname;fs.mkdirSync(D+'/s',{recursive:true});const GAME=process.env.GAME||require('path').resolve(D,'../../../one-plant/index.html');
(async()=>{const t0=Date.now();
const b=await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(String(e).slice(0,200)));pg.on('console',m=>{if(m.type()=='error')errs.push('c:'+m.text().slice(0,200))});
let st={ls:{},real:0,texts:[]};if(inn!='new')st=JSON.parse(fs.readFileSync(D+'/'+inn));
await pg.addInitScript(o=>{window.START_HANDS=true;if(!sessionStorage.getItem('z')){sessionStorage.setItem('z',1);if(o)for(const k in o)localStorage.setItem(k,o[k])}},inn=='new'?null:st.ls);
await pg.goto(require('url').pathToFileURL(GAME).href+'?'+(inn=='new'?'new=1&':'')+'ai=off',{waitUntil:'commit',timeout:90000});
await pg.waitForFunction(()=>typeof Game!=='undefined'&&Game.frame&&typeof G!=='undefined'&&G.me,null,{timeout:100000,polling:200});
await pg.mouse.move(640,360);await pg.evaluate(()=>{Game.manual=true});await pg.waitForTimeout(400);
const seen=new Set(st.texts.map(x=>x[1]));
const tx=async()=>{const a=await pg.evaluate(()=>document.body.innerText.split('\n').map(s=>s.trim()).filter(s=>s.length>1));for(const s of a)if(!seen.has(s)){seen.add(s);st.texts.push([+st.real.toFixed(1),s]);console.log('  ['+st.real.toFixed(0)+'s] "'+s.slice(0,160)+'"')}};
const wait=async s=>{let n=Math.max(1,Math.round(s*20));while(n>0){const k=Math.min(20,n);n-=k;await pg.evaluate(([k,last])=>{const d=Game.draw,own=Object.prototype.hasOwnProperty.call(Game,'draw');let acc=0;for(let i=0;i<k;i++){if(!(last&&i==k-1))Game.draw=t=>{window.__acc=(window.__acc||0)+t};else Game.draw=function(t){const q=(window.__acc||0)+t;window.__acc=0;return d.call(this,q)};Game.frame(.05)}Game.draw=d},[k,n<=0]);st.real+=k/20;await tx()}};
let mx=640,my=360;const conv=()=>pg.evaluate(()=>{for(let i=0;i<3;i++)Game.draw(.05*(i+6))});
const aim=async(x,y)=>{const X=(+x+.06*mx)/1.06,Y=(+y+.06*my)/1.06;mx=X;my=Y;await pg.mouse.move(X,Y);await conv()};
const info=async()=>pg.evaluate(()=>{const o={};try{o.day=G.day;o.t=+(+G.time).toFixed(1);o.x=+G.me.x.toFixed(1);o.y=+(G.me.y||0).toFixed(1);o.z=+(G.me.z||0).toFixed(1);o.hp=G.hp}catch(e){o.e=''+e}return o});
const t1=Date.now();console.log('boot',((t1-t0)/1000).toFixed(0));
const run=async scr=>{for(const line of scr.split(/[;\n]/).map(s=>s.trim()).filter(Boolean)){if(Date.now()-t1>110000){console.log('STOPPED before:',line);break}const [c,...a]=line.split(/\s+/);
 if(c=='w')await wait(+a[0]);
 else if(c=='move')await aim(a[0],a[1]);
 else if(c=='click'||c=='rclick'){const o={button:c=='rclick'?'right':'left'};await aim(a[0],a[1]);await wait(.07);await pg.mouse.down(o);await wait(+(a[2]||.1));await pg.mouse.up(o);await wait(.1)}
 else if(c=='drag'){await pg.mouse.move(+a[0],+a[1]);await pg.mouse.down({button:a[4]||'left'});for(let i=1;i<=6;i++){await pg.mouse.move(+a[0]+(a[2]-a[0])*i/6,+a[1]+(a[3]-a[1])*i/6);await wait(.05)}await pg.mouse.up({button:a[4]||'left'});await wait(.1)}
 else if(c=='hold'){for(const k of a[0].split('+'))await pg.keyboard.down(k);await wait(+a[1]);for(const k of a[0].split('+'))await pg.keyboard.up(k);await wait(.05)}
 else if(c=='press'){await pg.keyboard.down(a[0]);await wait(.1);await pg.keyboard.up(a[0]);await wait(.1)}
 else if(c=='wheel'){await pg.mouse.wheel(0,+a[0]);await wait(.1)}
 else if(c=='ms')await pg.waitForTimeout(+a[0]);
 else if(c=='shot'){await pg.evaluate(()=>{for(let i=0;i<3;i++)Game.draw(.05*(i+6))});await pg.screenshot({path:D+'/s/'+pre+a[0]+'.png'});console.log('shot',a[0],JSON.stringify(await info()),'real',st.real.toFixed(0))}
}
};
await wait(1.6);const save=async()=>{await pg.evaluate(()=>Game.save());st.ls=await pg.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o});fs.writeFileSync(D+'/'+out,JSON.stringify(st))};
let idle=Date.now();while(Date.now()-t1<100000&&Date.now()-idle<35000){if(fs.existsSync(D+'/cmd')){const c=fs.readFileSync(D+'/cmd','utf8');fs.unlinkSync(D+'/cmd');await run(c);console.log('DONE');idle=Date.now()}else await new Promise(r=>setTimeout(r,150))}
await save();console.log('END',JSON.stringify(await info()),'real',st.real.toFixed(0),'wall',((Date.now()-t0)/1000).toFixed(0),errs.slice(0,5).join('|'));
await b.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
