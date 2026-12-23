const {open}=require('./lib.cjs'),P='/home/user/game-plan/pictures/one-plant/phone/';(async()=>{
const clean=()=>{calm();run(3);calm();UI.cards=[];document.querySelector('#card').className='';clearTimeout(UI.ct);UI.showing=null;run(5);calm();UI.near(null)};
await open({dpr:3},async p=>{await p.waitForTimeout(400);await p.screenshot({path:P+'title.png'})});
await open({save:'d027',dpr:3},async p=>{const w=p.viewportSize();await p.ev(clean);
 await p.ev(()=>{G.known.vine=1;const h=Homes.own(G.land,{kind:'bus'});for(const q of G.people)q.home=h.id;Homes.enter(h);run(90);calm();run(12);let r=null;const l=L();for(let x=1;x<l.W&&!r;x+=.5)for(let y=1;y<l.H;y+=.5){const X=(x*TS-Game.cam[0])*GL.scale,Y=(y*TS-Game.cam[1])*GL.scale;const T=Game.thing({x:x|0,y:y|0,i:l.I(x,y),wx:x,wy:y});if(T&&/Right|Hold/.test(T.sub||'')&&/table|bed|chest|plant|mat/i.test(T.name)&&X>40&&X<innerWidth-190&&Y>70&&Y<innerHeight-90){r=[X,Y,T.name];break}}window.HH=r;return r});
 const h=await p.evaluate(()=>window.HH);if(h){await p.tap(h[0],h[1],500);await p.ev(()=>{run(2);return'lifted '+JSON.stringify(Homes.hold&&(Homes.hold.t||Homes.hold))})}
 await p.ev(()=>{Vaults._.Arc.open(1)});await p.ev(()=>Input.poll());await p.waitForTimeout(200);await p.tapOn('#tx');await p.ev(()=>'arc '+!!Vaults._.Arc.on)});
for(const up of[0,1])await open({up,save:'d027',dpr:3},async p=>{const w=p.viewportSize();await p.ev(clean);const sy=w.height-(up?170:110);
 await p.down(1,80,sy);await p.move(1,95,sy);await p.move(1,110,sy+6);await p.ev(up=>{run(up?10:26);calm()},up);await p.waitForTimeout(400);await p.screenshot({path:P+(up?'upright':'sideways')+'.png'});await p.up(1);
 if(!up){await p.ev(()=>{UI.menu('Plants')});await p.waitForTimeout(400);await p.screenshot({path:P+'page.png'});await p.ev(()=>{UI.menu(null);G.land.awake=1;Game.gate()});await p.waitForTimeout(300);await p.shot('z_gate')}});
})()
