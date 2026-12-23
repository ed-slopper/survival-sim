cd /home/user/game-plan/puppet-game; grep -n "const cast=\|cast=n" stage.js | cut -c1-500; grep -o "\[/\^v_r4_seats.\{10,40\}" stage.js; python3 - <<'E'
p='stage.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
r("[/^v_r4_seats_(\\d+)/,m=>['seats'+(m[1]%3?0:1),1,Math.PI]]","[/^v_r4_seats_(\\d+)/,()=>['seat0',1,Math.PI]],[/^v_r?4?_?crate/,()=>['crate',1.1]],[/^v_(chest|r4_ch_)/,()=>['chest',1.15,0]],[/^v_(drape|curtain)/,()=>['drape',1.1,0]],[/^v_(r4_)?frame/,()=>['pictureframe',1.1,0]],[/^v_(r4_kiosk|boxoff)/,()=>['counter',1,0]],[/^v_(chand|r_lamp)/,()=>['ceilinglamp',1.3]],[/^v_r_(cable|wire)/,()=>['cable',1]],[/^v_r_roots/,()=>['roots',1.2,0]],[/^v_pedestal/,()=>['worktable',.6,0]],[/^v_bookp/,()=>['cupboard',1,0]]")
r("()=>['seats1',.75,0]","()=>['bench',1.2,0]")
r("[/^cv_root/,()=>['drip',.8,0]]","[/^cv_root/,()=>['roots',1.15,0]]")
r("zo:c[0]==='drip'?4.3:c[0]==='lantern'?2:0","zo:HANG[c[0]]||0")
r("const MAP=[","const HANG={drip:4.3,lantern:2,roots:3.9,drape:4.1,pictureframe:2,ceilinglamp:5.2};const MAP=[")
# rows of seats, one by one
r("const c=cast(n);if(!c)continue;","const c=cast(n);if(!c)continue;if(c[0]==='seat0'){for(let k=0;k<4;k++){const h=hash2(X*8+k*3,Y*8),h2=hash2(Y*8+k,X*8+5);if(h<.13)continue;const kd=h<.28?'seat1':h<.40?'seat2':h<.47?'seat3':'seat0',tip=kd==='seat3'?(h2-.5)*2:(h2-.5)*(h2>.8||h2<.12?.9:.16),x=X+(k-1.5)*.94;o.push({k:kd,x,y:Y+(h2-.5)*.16,s:1,h:1.16,w:.5,yaw:Math.PI+tip,tint:null,glow:0,zo:h2>.7?-.13:0,id:'st'+(x*4|0)+','+(Y*4|0),rock:1})}continue}")
r("function animals(l,dt){","""// ---------- people. Who they are and where they go is the game's, how they look comes out of the kit of pieces
let kit=null,kitAt=0;const folk=new Map(),mixC=(a,b,t)=>{const f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=f(a),B=f(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')},HEX=/^#[0-9a-f]{6}$/i;
const looks=p=>{const L=p.look||{},a=Family.age(p),h=hash2(p.id*3+1,7),pick=o=>o[Math.min(o.length-1,fl(h*o.length))],she=p.me==='she'||p.me!=='he'&&h>.5,mate=G.self&&P(G.self)&&P(G.self).mate===p.id;
 const id=a<6?'kid4':a<12?(she?'kid8b':'kid8'):a<18?'kid13':a>=60?(she?'old9':'old8'):mate&&she?'partner':she?pick(['wo3','wo5','wo6','partner']):pick(['man0','man4','man7','tall1']),c={...CREW[id]};
 if(HEX.test(L.hairC)&&a<60)c.hairC=mixC(c.hairC,L.hairC,.6);if(HEX.test(L.topC))c.topC=mixC(c.topC,L.topC,.55);if(HEX.test(L.pantC))c.pantC=mixC(c.pantC,L.pantC,.5);if(L.skin>=0)c.skin=['#ecb690','#dc9468','#c37a4e','#8e5638','#e4a47e','#a86a44'][L.skin%6];return[id,c,a]};
function people(l,dt){if(typeof Family==='undefined'||!Family.near||!SO.has('folk')||!G.self)return;if(!kit)kit=Folk(SO.M.folk,SO.M.player);let near=0;for(const a of Family.near){if(a.in||!a.p||a.id===G.self)continue;const d=cam.y-a.y;if(d<-near_()||d>30||ab(a.x-cam.x)>9+mx(0,d)*.42)continue;
  let f=folk.get(a.id);const ver=(a.p.look&&a.p.look.v||0)+'.'+Family.age(a.p);if(!f||f.ver!==ver){const[id,c,age]=looks(a.p),pr=kit.person(c);f={...(f||{vx:a.x,vy:a.y,yaw:hash2(a.id,3)*6.28,wd:0,sp:0}),ver,pr,age,kid:id.startsWith('kid4'),old:pr.moves==='old',a:SO.actor('player',pr.bones,pr.k),t0:-hash2(a.id,5)*9};folk.set(a.id,f)}
  f.seen=S.t;const q=1-Math.exp(-dt*14),ox=f.vx,oy=f.vy;if(Math.hypot(a.x-f.vx,a.y-f.vy)>3){f.vx=a.x;f.vy=a.y}else{f.vx+=(a.x-f.vx)*q;f.vy+=(a.y-f.vy)*q}const dx=f.vx-ox,dy=f.vy-oy,go=Math.hypot(dx,dy),v=go<2?go/mx(dt,.001):0,mv=SO.M.player.moves;f.sp+=(v-f.sp)*(1-Math.exp(-dt*8));if(go<2)f.wd+=go;
  let m,ph;if(f.sp>.2){if(v>.12)f.yt=Math.atan2(dx,dy);m=f.kid?'toddle':f.old?'oldwalk':f.age<12&&f.sp>1.7?'skip':'walk';ph=f.wd/(mv[m].dist*f.pr.k)}else{const say=a.hold>0;f.yt=say?Math.atan2(G.me.x-f.vx,G.me.y-f.vy):a.dir===1?Math.PI:a.dir===2?(a.flip?-1.45:1.45):f.yt===undefined?0:a.dir===0&&a.pose?0:f.yt;m=a.pose==='sit'||a.pose==='puff'?'sitting':a.pose==='bed'?'sleep':say&&S.t-(f.hi||-99)<2.4?'wave':f.old?'oldstand':'stand';if(say&&!f.say)f.hi=S.t;f.say=say;ph=(S.t-f.t0)/mv[m].len}
  f.yaw=turn(f.yaw,f.yt||0,dt*7);SO.pose(f.a,m,ph,S.t,0,clamp((((f.yt||0)-f.yaw+9.42478)%6.28319)-3.14159,-1,1));
  // somebody standing between the eye and the player steps back a little out of sight
  const ov=d<-.3&&ab(f.vx-cam.x)<.8?ss(.8,.4,ab(f.vx-cam.x))*.7:0;f.f=(f.f||0)+(ov-(f.f||0))*(1-Math.exp(-dt*7));SO.person(f.pr,f.vx,f.vy,zAt(f.vx,f.vy),f.yaw,1,f.f<.02?0:f.f,f.a.U,ab(d)>7||++near>(LITE?3:5))}
 if(folk.size>30)for(const[k,f]of folk)if(S.t-f.seen>8)folk.delete(k)}
const near_=()=>near+1;
function animals(l,dt){""")
r("animals(l,dt);person(dt)","animals(l,dt);people(l,dt);person(dt)")
# loading: people come after the start
r("let b=await get('models.bin');at(.4);const h=new Uint8Array(b,0,2);if(h[0]===31&&h[1]===139){","const open=async u=>{let b=await get(u);const h=new Uint8Array(b,0,2);if(h[0]===31&&h[1]===139){")
r(".arrayBuffer()}\n const J=SO.read(b,11);for(let i=0;i<J.tex.length;i++){",".arrayBuffer()}return b},skins=async(J,n)=>{for(let i=0;i<J.tex.length;i++){")
r("mk(11+i,m.width,m.height,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m,{mip:1})}at(.7);","mk(n+i,m.width,m.height,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m,{mip:1})}};\n {const b=await open('models.bin');at(.4);await skins(SO.read(b,11),11);at(.7)}\n S.guests=async()=>{const b=await open('people.bin');await skins(SO.read(b,13),13);S.kin=1};setTimeout(()=>S.guests().catch(e=>{S.kin=String(e);setTimeout(()=>S.guests().catch(()=>{}),20000)}),6000);")
open(p,'w').write(s)
h=open('hand.js').read()
def r2(a,b):
    global h
    assert h.count(a)==1,(h.count(a),a);h=h.replace(a,b)
r2("const mine=e=>e.target===cv;","const onBag=e=>{const b=document.querySelector('#tbag'),t=e.changedTouches?e.changedTouches[0]:e;if(!b||document.querySelector('#ttop.off'))return false;const r=b.getBoundingClientRect();return r.width>4&&Math.hypot(t.clientX-r.left-r.width/2,t.clientY-r.top-r.height/2)<r.width/2+8};const mine=e=>e.target===cv&&!onBag(e);")
r2("addEventListener('mousedown',e=>{if(!e.isTrusted||!mine(e)||!playing())return;","addEventListener('mousedown',e=>{if(e.isTrusted&&e.target===cv&&playing()&&onBag(e)&&performance.now()-(H.tt||-1e9)>900){e.stopImmediatePropagation();UI.menu('Bag');return}if(!e.isTrusted||!mine(e)||!playing())return;")
r2("addEventListener('touchstart',e=>{if(!mine(e)","addEventListener('touchstart',e=>{H.tt=performance.now();if(!mine(e)")
open('hand.js','w').write(h)
m=open('mk.sh').read();m=m.replace("+['solid.js','stage.js'","+['folk.js','crew.js','solid.js','stage.js'");open('mk.sh','w').write(m)
k=open('pack.mjs').read();k=k.replace("'m1.webp','models.bin','fx.mp3'","'m1.webp','models.bin','people.bin','m2.webp','fx.mp3'").replace("c=sz('fx.mp3')+sz('amb.mp3');","c=sz('fx.mp3')+sz('amb.mp3'),e=sz('people.bin')+sz('m2.webp');").replace("sound ${(c/1e6)","people ${(e/1e6).toFixed(2)} (a few seconds later), sound ${(c/1e6)").replace("(a+b+c+pics)","(a+b+c+e+pics)");open('pack.mjs','w').write(k)
E
for f in stage hand solid;do node --check $f.js;done; grep -c "folk.js" mk.sh; bash mk.sh; grep -o 'src="folk.js"' index.html; grep -n "'spring')\|seats\b\|'glow'" stage.js | cut -c1-120|head -4; node pack.mjs
cat > /tmp/claude-0/s/948338513693/scratchpad/ROLL/g/s19.js <<'E'
const lib=require('./lib.js');module.exports=async({p,shot})=>{await lib(p);let n=[];const s=async(k,f)=>{const r=await p.evaluate(f);if(r!==undefined)console.log(k,JSON.stringify(r));await p.waitForTimeout(300);await shot(k);n.push(k);lib.sheet(n.join(' '),'q19')};
await p.evaluate(()=>{up();mute(900);G.sprig=null;G.tip=0});for(let i=0;i<20;i++){if(await p.evaluate(()=>Stage.kin))break;await p.waitForTimeout(700)}
console.log('kin',await p.evaluate(()=>Stage.kin));
await s('q1',()=>{day(1);const o=[];const age=[4,8,9,14,30,33,40,45,65,70],me=['he','she','he','she','she','he','she','he','he','she'];for(let i=0;i<10;i++){const p=Family.newcomer(G.land.n,{me:me[i],age0:Math.max(20,age[i])});p.age0=age[i];o.push(p)}Family.place(G.land);G.me.x=G.land.pod[0]+4;G.me.y=G.land.pod[1]+8;let i=0;for(const a of Family.act.values()){a.x=G.me.x-4.5+i%5*2.2+(i>4?.6:0);a.y=G.me.y-1.4-(i/5|0)*2;a.in=0;a.mv=0;a.wait=99;a.dir=0;a.pose='';a.tx=a.x;a.ty=a.y;i++}Stage.cut=1;run(12,.05);return[Family.near.length,Stage.stat()]});
await s('q2',()=>{for(const a of Family.near){a.wait=0;a.go=null;a.tx=a.x+(a.id%2?6:-6);a.ty=a.y+1}run(16,.05);return Stage.stat().so});}
E
