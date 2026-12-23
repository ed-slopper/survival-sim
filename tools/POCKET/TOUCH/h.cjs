const {open}=require('./lib.cjs'),up=+process.argv[2]||0,P='/home/user/game-plan/pictures/one-plant/phone/';(async()=>{
// a whole beginning with nothing but fingers, in real time
await open({up,dpr:up?2:2},async p=>{const w=p.viewportSize();await p.ev(()=>{Game.manual=false});await p.waitForTimeout(500);await p.shot('h_title'+up);
 await p.tapOn('.look input');await p.ev(()=>'focus '+document.activeElement.tagName);await p.keyboard.type('Sam');await p.keyboard.press('Enter');await p.ev(()=>'after enter '+document.activeElement.tagName+' '+Maker.k.name);
 await p.tapOn('.seg button',1);await p.ev(()=>'name kept '+Maker.k.name);await p.tapOn('.go');await p.waitForTimeout(700);await p.ev(()=>'story '+!!document.querySelector('.story')+' ac '+(Juice.ac&&Juice.ac.state));
 for(let i=0;i<14;i++){if(!await p.evaluate(()=>!!document.querySelector('.story:not(.out)')))break;await p.tap(w.width/2,w.height/2);await p.waitForTimeout(150)}
 await p.waitForTimeout(3500);await p.ev(()=>['paused',Game.paused,G.look.name,G.me.x.toFixed(2),document.querySelector('#hint').textContent]);await p.shot('h_first'+up);
 await p.down(1,90,w.height-130);for(let i=1;i<8;i++){await p.move(1,90+i*7,w.height-130);await p.waitForTimeout(30)}await p.waitForTimeout(2500);await p.shot('h_walk'+up);await p.up(1);await p.waitForTimeout(400);await p.ev(()=>['x',G.me.x.toFixed(2),'ax',Input.ax]);
 await p.ev(()=>{Game.manual=true});
});
if(!up)await open({up,save:'d010',dpr:2},async p=>{ // sitting there while a finger does odd things: cancel, turning the phone
 const w=p.viewportSize();await p.ev(()=>{calm();run(5);calm()});await p.down(1,90,200);await p.move(1,140,200);await p.ev(()=>{run(2);document.querySelector('#g').dispatchEvent(new TouchEvent('touchcancel',{changedTouches:[new Touch_({identifier:0,target:document.body})].slice(0,0),bubbles:true}));return Input.ax}).catch(()=>{});
 await p.ev(()=>{dispatchEvent(new Event('blur'));run(2);return'after blur '+Input.ax});await p.up(1);await p.setViewportSize({width:393,height:660});await p.waitForTimeout(400);await p.ev(()=>{run(3);return[document.documentElement.className,GL.w,GL.h]});await p.shot('h_turn')});
})()
