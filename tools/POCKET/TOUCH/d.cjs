const {open}=require('./lib.cjs'),up=+process.argv[2]||0,dpr=+process.argv[3]||1;(async()=>{
await open({up,save:'d027',dpr},async p=>{const n=s=>p.shot('d_'+s+up);await p.ev(()=>{calm();run(3);calm();UI.cards=[];document.querySelector('#card').className='';clearTimeout(UI.ct);UI.showing=null;run(20);calm();return[GL.scale,GL.w,GL.h,G.people.length,Object.keys(G.known)]});
 await p.waitForTimeout(400);await n('play');
 // slide across the bar
 const b=await p.evaluate(()=>[...document.querySelectorAll('#bar .slot:not(.bagslot)')].map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,e.dataset.k]}));
 await p.down(1,b[0][0],b[0][1]);for(let i=0;i<=20;i++){await p.move(1,b[0][0]+(b[2][0]-b[0][0])*i/20,b[0][1])}await p.up(1);await p.ev(()=>'slid to '+G.tool);
 // seed pocket
 await p.tap(b[3][0],b[3][1]);await p.waitForTimeout(250);await p.ev(()=>{run(1);return'pouch '+Pouch.on+' sel '+G.seedSel});await n('pouch');await p.tapOn('#pouch .prow.big .pk:not(.on)',1);await p.ev(()=>'sel '+G.seedSel+' open '+Pouch.on);await p.waitForTimeout(150);await n('pouch2');await p.tapOn('#tx');await p.ev(()=>{run(1);return'pouch '+Pouch.on});
 // tray
 await p.ev(()=>{if(!Object.keys(G.known).length)G.known={hive:1,vine:1,lamp:1};G.part=null;UI.sig='';UI.bar()});await p.tapOn('#bar .slot[data-k=grow]');await p.waitForTimeout(300);await p.tapOn('#tray .slot',1);await p.ev(()=>'part '+G.part);await p.waitForTimeout(200);await n('tray');await p.tapOn('#tray .slot',1);await p.ev(()=>'part '+G.part);
 // tap the ground far off: walks
 await p.ev(()=>{calm();const o=[G.me.x,G.me.y];window.__o=o;UI.pick('can');run(30)});const w=p.viewportSize();await p.tap(w.width*.62,w.height*.62);await p.ev(()=>{const k=!!Touch.walk||!!G.me.go;run(40);return'walk '+k+' moved '+Math.hypot(G.me.x-__o[0],G.me.y-__o[1]).toFixed(2)+' water '+G.water});
 // walk and water at once
 await p.down(1,90,w.height-150);await p.move(1,90,w.height-120);await p.move(1,90,w.height-90);const u=await p.evaluate(()=>{const r=document.querySelector('#tuse').getBoundingClientRect();return[r.left+42,r.top+42]});await p.down(2,...u);await p.ev(()=>{const y=G.me.y;run(25);return'both '+mouse.down+' '+(G.me.y-y).toFixed(2)+' water '+G.water});await p.up(1);await p.ev(()=>'after stick up: '+mouse.down+!!Touch.stick);await p.up(2);await p.ev(()=>mouse.down);
 // talk
 await p.ev(()=>{const q=G.people.find(q=>q.id!==G.self&&q.land===G.land.n&&Family.age(q)>10);if(q){Family.mount(Family.talkBox(q));run(2)}else UI.talk('Nobody','No people here')});await p.waitForTimeout(500);await n('talk');await p.tap(w.width/2,20);await p.ev(()=>'talking '+UI.talking);
 await p.ev(()=>{const k=Object.keys(LORE_KEY=(typeof LORE!=='undefined'?LORE:{}));return k.slice(0,5)});
 // sleep by the act button
 await p.ev(()=>{G.me.x=G.land.pod[0];G.me.y=G.land.pod[1]+1.2;G.me.aim=-1.57;run(12);return JSON.stringify([Touch.act&&Touch.act.T.t,G.day])});await n('act');await p.tapOn('#tact');await p.ev(()=>{run(60);const d=G.day;return'day '+d+' busy '+Game.busy});
 // story
 await p.ev(()=>{Game.manual=false;Game.story(['The clocks ran out on 19 January 2038.','Everything that counted seconds stopped. The mud came after.'],()=>{window.__st=1});Game.manual=true});await p.waitForTimeout(1200);await n('story');await p.tap(200,200);await p.tap(200,200);await p.ev(()=>'story done '+window.__st);
})})()
