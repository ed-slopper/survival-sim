const {open}=require('./lib.cjs');(async()=>{
for(const up of[0,1]){
await open({up},async p=>{await p.ev(()=>[document.documentElement.className,GL.scale,Touch.on]);await p.shot('mk'+up);
 // drag the options with a finger, press an arrow
 const x=up?200:500,y=up?500:250;await p.down(1,x,y);for(let i=1;i<9;i++){await p.move(1,x,y-i*20);await p.waitForTimeout(16)}await p.up(1);await p.waitForTimeout(300);await p.ev(()=>'scroll '+document.querySelector('.opts').scrollTop);
 await p.ev(()=>'gift '+Maker.k.hat);await p.tapOn('.opts .opt:nth-child(12) button',0);await p.ev(()=>'after '+JSON.stringify([Maker.k.top,Maker.k.topC,document.querySelector('.opts').scrollTop]));await p.shot('mk'+up+'b');
 if(!up)await p.tapOn('.go');await p.ev(()=>[Game.demo,document.querySelector('#menu').className])});
await open({up,save:'d027'},async p=>{await p.ev(()=>{calm();run(5);calm();run(30);calm()});await p.waitForTimeout(400);await p.shot('pl'+up);
 const a=await p.evaluate(()=>[G.me.x,G.me.y]);const sx=100,sy=up?480:240;await p.down(1,sx,sy);await p.move(1,sx+20,sy);await p.move(1,sx+50,sy);await p.ev(()=>{run(12);return[Input.ax,Input.ay,G.me.x,G.me.y].map(v=>v.toFixed(2)).join()+JSON.stringify(Touch.stick)});
 const u=await p.evaluate(()=>{const r=document.querySelector('#tuse').getBoundingClientRect();return[r.left+42,r.top+42]});await p.down(2,u[0],u[1]);await p.ev(()=>{run(3);return 'down '+mouse.down+' tool '+G.tool});await p.waitForTimeout(200);await p.shot('pl'+up+'b');await p.up(2);await p.ev(()=>'down '+mouse.down+' stick '+!!Touch.stick);await p.up(1);await p.ev(()=>{run(4);return 'ax '+Input.ax});
 await p.tapOn('#bar .slot',1);await p.ev(()=>'tool '+G.tool);await p.tapOn('#tbag');await p.waitForTimeout(300);await p.ev(()=>'open '+UI.open);await p.shot('bg'+up);
 await p.tapOn('.tabs button',6);await p.ev(()=>'open '+UI.open);await p.waitForTimeout(200);await p.shot('set'+up);await p.tapOn('.tabs .x');await p.ev(()=>'open '+UI.open);
})}})()
