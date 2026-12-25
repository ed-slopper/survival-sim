const {chromium}=require('../pw/node_modules/playwright-core'),fs=require('fs'),{spawn}=require('child_process'),path=require('path');const T=path.resolve(__dirname,'../t9'),PIC=path.resolve(__dirname,'../pic');
setTimeout(()=>{console.log('TIME');sv&&sv.kill();process.exit(2)},150000);let sv;
(async()=>{fs.rmSync(T+'/my-saves',{recursive:true,force:true});sv=spawn('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File',T+'/play.ps1','one-plant'],{env:{...process.env,ONEPLANT_NOBROWSER:'1'}});const U=await new Promise(r=>sv.stdout.on('data',d=>{const m=String(d).match(/http:\S+/);m&&r(m[0])}));console.log(U);const B=new URL(U).origin;
for(const[n,u,o]of[['no header','/saves/list',{}],['bad folder','/saves/put?run=..&file=a.json',{method:'POST',headers:{'X-One-Plant':'1'},body:'{}'}],['slash','/saves/put?run=a%2Fb&file=a.json',{method:'POST',headers:{'X-One-Plant':'1'},body:'{}'}],['bad file','/saves/put?run=a&file=..%5Cx.ps1',{method:'POST',headers:{'X-One-Plant':'1'},body:'{}'}]])console.log(n,(await fetch(B+u,o)).status);
const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']}),p=await(await b.newContext({viewport:{width:1280,height:760}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').slice(0,300)));
const ls=()=>{const d=T+'/my-saves';return fs.existsSync(d)?fs.readdirSync(d).filter(r=>r!=='port.txt').map(r=>r+': '+fs.readdirSync(d+'/'+r).map(f=>f+' '+(fs.statSync(d+'/'+r+'/'+f).size/1024).toFixed(1)).join(' | ')).join('\n   '):'none'};
const ready=async()=>{await p.waitForFunction(()=>typeof Saves!=='undefined'&&Saves.on&&Game.ready,null,{timeout:60000});await p.waitForTimeout(400)};const L=async(f,a)=>console.log(JSON.stringify(await p.evaluate(f,a)));
const q=()=>p.evaluate(async()=>{let c;do{c=Saves.idle;await c}while(c!==Saves.idle)});
const begin=async n=>{await p.fill('.maker input',n);await p.click('.maker .go');await p.waitForTimeout(700);for(let k=0;k<12&&await p.$('.story:not(.out)');k++){await p.click('.story:not(.out)').catch(()=>{});await p.waitForTimeout(150)}await p.waitForTimeout(3500)};
await p.goto(U+'?ai=off');await ready();await L(()=>['first start, page open',!!document.querySelector('#saves'),'maker',!!document.querySelector('.maker'),'version',Saves.ver]);await begin('Wren');await q();await L(()=>['run',G.run,'busy',Game.busy,Game.fade]);console.log('  ',ls());
await p.evaluate(()=>{G.day=3;G.land.day=3;Game.save()});await p.waitForTimeout(800);await q();
await p.evaluate(()=>{G.day=9;G.time+=5;Game.save()});await p.waitForTimeout(800);await q();
await p.keyboard.press('l');await p.waitForSelector('#saves .svcard');await p.waitForTimeout(500);await L(()=>['open, paused',Game.paused,document.querySelector('#saves').innerText.replace(/\n+/g,' / ')]);await p.keyboard.press('l');await L(()=>['closed',!document.querySelector('#saves'),Game.paused]);
await p.keyboard.press('Escape');await p.waitForTimeout(300);await L(()=>['settings',[...document.querySelectorAll('.settings button')].map(b=>b.textContent).join(' / ')]);await p.screenshot({path:PIC+'/sv0.png'});await p.keyboard.press('Escape');
// a second playthrough
await p.keyboard.press('l');await p.waitForSelector('.svnew');await p.click('.svnew');await p.waitForTimeout(1500);await p.waitForSelector('.maker');await ready();await p.waitForTimeout(500);await L(()=>['new: page closed',!document.querySelector('#saves'),'button',!!document.querySelector('#svopen')]);await p.screenshot({path:PIC+'/sv1.png'});await begin('Ash');await q();console.log('  ',ls());
await p.evaluate(()=>{G.inv.wood=77;G.day=2});await p.keyboard.press('l');await p.waitForSelector('#saves .svcard');await p.waitForTimeout(600);await p.screenshot({path:PIC+'/sv2.png'});
// one click on the other one
const go=async f=>{await Promise.all([p.waitForNavigation({timeout:60000}),f()]);await ready();await p.waitForTimeout(600);await L(()=>['now in',G.look.name,G.run,'day',G.day,'wood',G.inv.wood,'ver',G.ver,'page open',!!document.querySelector('#saves')])};
await go(()=>p.click('.svcard:not(.here) .svpic'));
await p.keyboard.press('l');await p.waitForSelector('.here .svtime');await p.click('.here .svtime');await p.waitForTimeout(600);await L(()=>document.querySelector('#saves').innerText.replace(/\n+/g,' / '));await p.screenshot({path:PIC+'/sv3.png'});
await go(()=>p.locator('.svcard',{hasText:'Day 3'}).locator('.svpic').click());
await p.keyboard.press('l');await p.waitForSelector('#saves .svcard');await go(()=>p.click('.svcard:not(.here) .svpic'));console.log('  ',ls());
// a different version, and the other browser address with nothing in it
fs.appendFileSync(T+'/one-plant/README.md','x');await p.evaluate(()=>{Game.demo=true;localStorage.clear()});await p.goto('about:blank');await p.goto(U+'?ai=off');await ready();
await p.waitForSelector('#saves .svcard',{timeout:8000});await p.waitForTimeout(500);await L(()=>['empty browser',document.querySelector('#saves').innerText.replace(/\n+/g,' / ')]);await p.screenshot({path:PIC+'/sv4.png'});await go(()=>p.click('.svcard .svpic'));
// helper window closed
sv.kill();await p.waitForTimeout(500);await p.keyboard.press('l');await p.waitForTimeout(1500);await L(()=>['helper closed: page',!!document.querySelector('#saves'),'paused',Game.paused,'still saves',(Game.save(),!!localStorage.getItem('oneplant'))]);
await b.close();process.exit(0)})().catch(e=>{console.log('FAIL',e.message.slice(0,600));sv&&sv.kill();process.exit(1)});
