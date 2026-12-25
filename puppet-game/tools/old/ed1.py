s=open('stage.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
r("V.ph=(16+s[1]*.38)","V.ph=(16+(S.tall?3:0)+s[1]*.38)")
r("NEAR=9; //","NEAR=9; let near=9; //")
r("if(d<-NEAR||d>FAR)return;const hw","if(d<-near||d>FAR)return;const hw")
r("if(d<-NEAR||UP.get","if(d<-near||UP.get")
r("q.d>-NEAR-6","q.d>-near-6")
r("[[12,-9,14,.25]","[[12,-14,14,.25]")
r("Quiet.read(x0,y0,42,FAR+8,dt)","Quiet.read(x0,y0,42,FAR+near,dt)")
r("y<m.y+8;y++","y<m.y+near;y++")
# upright: about 4.5 tiles to each side at the person
r("tiles=mn(innerHeight*.158,innerWidth*.2)*dpr}","const tall=innerHeight>innerWidth*1.1;if(tall!==S.tall){S.tall=tall;near=tall?13:NEAR;view()}tiles=mn(innerHeight*.158,innerWidth*(tall?.111:.2))*dpr}")
# ripe pods
r("if(/^sd\\d/.test(n)){o.push({","if(/^s[dg]\\d/.test(n)){if(!q||!q.gy)continue;const c=seedC(n);o.push({")
r("tint:[.5,.28,.12],glow:0,id:'s'+","tint:c,zo:mx(0,(q.gy-2)/TS-Y+.0),y:(q.gy-2)/TS,glow:0,id:'s'+")
r("id:'p'+(X*4|0)+','+(Y*4|0),fall:1});continue","id:'p'+(X*4|0)+','+(Y*4|0),fall:1});if(I&&l.sd&&l.sd[I]&&m.y-Y<15&&m.y-Y>-6&&ab(X-m.x)<9&&!l.deep)pods(l,I,s2,o,o[o.length-1]);continue")
r("function scan(l,dt){","""// what ripens hangs on the plant in little pods: green bumps, swelling, then round and coloured. A ripe one trembles now and then, catches the light and rattles
const SC=new Map(),seedC=n=>{const id=n.replace(/^s[dg](\\d+).*/,'$1');let c=SC.get(id);if(!c){const s=species(+id)||species(id),h=((s&&s.look&&s.look.bloom)||30)/360,f=k=>{const t=(h+k+1)%1;return t<1/6?t*6:t<.5?1:t<2/3?(2/3-t)*6:0},L=.36,A=.62;c=[f(1/3),f(0),f(-1/3)].map(v=>Math.pow(L+(v-.5)*A*.72,2.2));if(SC.size>200)SC.clear();SC.set(id,c)}return c};
const pods=(l,i,s,o,q)=>{const a=Seeds.on(l,i);if(!a)return;for(const e of a){const g=e.u*6.283,ripe=e.st>2,rr=q.w*(.34+.3*hash2(i+e.k,5)),z=q.h*(.42+.42*e.v);o.push({lump:1,pod:ripe?1:0,ph:hash2(i,9)*9,x:q.x+Math.cos(g)*rr,y:q.y+.1+Math.abs(Math.sin(g))*rr*.8,zo:z,s:e.st===1?.03:e.st===2?.05:.078,h:.1,w:.1,yaw:g,tint:ripe?seedC('sd'+s.id):[.17,.30,.07],glow:0,id:'pd'+i+'_'+e.k,on:q.id})}};
function scan(l,dt){""")
r("if(q.lump){const m=mesh('lump',()=>lump(3));","if(q.lump){if(q.on){const w=UP.get(q.on);if(w&&(w.r<1||w.f>.3))return}if(q.pod){const c=(S.t+q.ph)%5.2,k=c<.9?Math.sin(c*3.49)*Math.sin(c*31):0;q={...q,x:q.x+k*.035+Math.sin(S.t*1.7+q.ph)*.012,glow:c>.15&&c<.4?.8:0};if(c<dt&&d>-3&&d<6&&ab(q.x-cam.x)<4&&S.t-(S.rat||0)>4){S.rat=S.t;try{for(let i=0;i<4;i++)Juice.noise({f:4300+i*420,d:.035,v:.028,q:2,at:i*.075})}catch(e){}}}const m=mesh('lump',()=>lump(3));")
open('stage.js','w').write(s)
h=open('hand.js').read()
h=h.replace("'sprig','dung'],NM=","'sprig','dung','heart','heart0'],NM=[[/^i_heart|heart/,'heart'],").replace("'heart'],[[/^i_sack/","'heart'],[/^i_sack/")
h+="""
// no lines that instruct. Only the very first planting has one, and never again
{const was=UI.help,K='oneplant.first';let done=false;try{done=!!localStorage.getItem(K)}catch(e){}
UI.help=function(...a){const r=was.apply(this,a),h=document.querySelector('#hint');if(!done&&G.tip&&G.tip!=='hold'||!done&&!G.tip&&G.day>1){done=true;try{localStorage.setItem(K,'1')}catch(e){}}if(done||G.tip!=='hold'||G.deep){h.className='';h.innerHTML=''}return r}}
// hearts only while one is missing
{UI.hearts=function(){const h=document.querySelector('#hp'),show=G.hp<G.maxHp;h.className=show?'show':'';if(!show&&h.firstChild)return;h.innerHTML='';for(let i=0;i<G.maxHp;i++){const d=document.createElement('i');d.className=i<G.hp?'on':'';h.append(d)}}}
// day and green: small, there for a moment when the day turns, when something has changed much, or when one touches the corner
{const sky=document.querySelector('#sky');let t=performance.now()+7000,day=0,on=null;const show=ms=>{t=Math.max(t,performance.now()+ms)};
setInterval(()=>{if(G.day!==day){day=G.day;show(7000)}const o=performance.now()<t;if(o!==on){on=o;sky.classList.toggle('gone',!o)}},300);
const first=e=>{if(on||!e.isTrusted)return;const q=e.touches?e.touches[0]:e,b=sky.getBoundingClientRect();if(!q||q.clientX<b.left-8||q.clientY>b.bottom+8||UI.open||UI.talking)return;show(4000);e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()};addEventListener('touchstart',first,{capture:true,passive:false});addEventListener('mousedown',first,true)}
"""
open('hand.js','w').write(h)