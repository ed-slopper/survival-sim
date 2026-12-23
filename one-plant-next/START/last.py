#!/usr/bin/env python3
"""w14's last round by START, after everybody else. python3 last.py <game folder>. Exact texts, each must be there exactly as often as said; nothing is written unless all fit."""
import sys
F=[]
def r(f,a,b,n=1):F.append((f,a,b,n))
# hoarfrost: on the lips of the cracked plates and on tufts, thin and white; the ground and its cracks stay what they are
r('src/weather.js',"if(se.w>0.&&!pu){float g=vn(p/21.)*.42+vn(p/3.)*.2+(lu-.2)*1.5+(by-.5)*.1;g+=gn*.16-.09;if(g>1.12-se.w*.44){hit=1.;col=mix(col,vec3(.74,.88,1.)*(.6+lu*.8),g>1.2-se.w*.44?.74:.4);",
"if(se.w>0.&&!pu){float lo=lu,Q;for(int i=0;i<4;i++){ivec2 q=f+(i==0?ivec2(0,-2):i==1?ivec2(0,2):i==2?ivec2(2,0):ivec2(-2,0));Q=dot(texelFetch(cT,q,0).rgb,vec3(.3,.6,.1));lo=min(lo,Q);}float g=smoothstep(.035,.12,lu-lo)*.62*(1.-gn*.35)+gn*.04+(vn(p/19.)-.5)*.5+(vn(p/2.6)-.5)*.5+(by-.5)*.1;col=mix(col,vec3(dot(col,vec3(.33)))*vec3(1.02,1.05,1.12),.16*se.w);if(g>.86-se.w*.42){hit=1.;col=mix(col,vec3(.95,.97,1.)*(.7+lu*.45),g>1.-se.w*.42?.78:.42);")

# ---- falling asleep: the night's work runs under a dark, still moving picture
r('src/main.js',"this.fadeTo(1,.8,()=>{const l=G.land,hrs=((6.6-G.hour)+24)%24||24,left=Math.max(0,STEPS-(l.st||0));for(let k=0;k<left;k++)l.step();this.newDay();Seeds.skip(l,hrs);G.hour=6.6;G.hp=G.maxHp;",
"this.nights(1,.8,()=>{const l=G.land;G.hp=G.maxHp;")
r('src/main.js',"G.me.dir=0;hint(4);this.save();setTimeout(","G.me.dir=0;hint(4);if(this.manual)this.save();else Start.keepSoon();setTimeout(")
r('src/main.js'," fadeTo(v,t,cb){"," // n nights from here to the morning. Nobody sees much, but nothing stands still\n nights(n,t,cb){const T=this,go=function*(){for(let q=0;q<n;q++){const l=G.land,hrs=((6.6-G.hour)+24)%24||24;for(let k=Math.max(0,STEPS-(l.st||0));k>0;k--){yield*Start.stepG(l);yield}yield*T.dayG();for(let h=hrs;h>.01;h-=4){yield;Seeds.skip(l,Math.min(4,h))}G.hour=6.6}};\n  if(this.manual&&!this.slowNight)return this.fadeTo(1,t,()=>{for(const _ of go());cb()});this.fadeTo(.88,t,()=>{this.night=1;Start.soon(go());Start.soon([()=>{this.night=0;this.fadeTo(1,.25,cb)}])})},\n fadeTo(v,t,cb){")
r('src/main.js',"$('#ui').classList.toggle('hide',!!this.demo||this.paused)},","$('#ui').classList.toggle('hide',!!this.demo||this.paused);if(this.night){const n=performance.now();Start.pieces(Math.max(24,Math.min(170,(n-(this.nT||n))*.7)));this.nT=performance.now()}else this.nT=0},")
r('src/sitters.js',"Game.fadeTo(1,1.4,()=>{if(G.deep)Game.toTop();k.s='up';for(let n=0;n<2;n++){for(let q=Math.max(0,STEPS-(l.st||0));q>0;q--)l.step();const h=((6.6-G.hour)+24)%24||24;Game.newDay();Seeds.skip(l,h);G.hour=6.6}G.hp=G.maxHp;","Game.nights(2,1.4,()=>{if(G.deep)Game.toTop();k.s='up';G.hp=G.maxHp;")
# ---- back to where one was
r('src/main.js',"o.at=G.lands.indexOf(G.land);","o.at=G.lands.indexOf(G.land);o.pos=Start.posNow();")
r('src/main.js',"each('init');this.ready=true;","each('init');const ps=G.pos;delete G.pos;if(sv&&!awake)Start.resume(ps);this.ready=true;")
r('src/main.js'," begin(sv){"," begin(sv,awake){")
r('src/main.js',"this.begin(sv);this.cam=null;GL.land=null","this.begin(sv,1);this.cam=null;GL.land=null")
r('src/cave.js',"const S={T,resin,","const S={go,foot,T,resin,")
# ---- an old game: asked once, and never lost
r('src/main.js',"if(sv)this.begin(sv);else{","if(sv){this.begin(sv);this.askOld()}else{")
r('src/main.js'," wipe(){localStorage.removeItem('oneplant');localStorage.removeItem('oneplant.prev');this.demo=true;location.reload()}};",
""" // a game from before the new beginning is asked about once. Whichever is not being played is kept in oneplant.old
 wipe(){if(Start.old()&&!localStorage.getItem('oneplant.old')&&!this.keepOld())return say('There is no room to keep the old game. Nothing was changed');localStorage.removeItem('oneplant');localStorage.removeItem('oneplant.prev');this.demo=true;location.reload()},
 keepOld(){const S=localStorage,t=S.getItem('oneplant');if(!t)return false;S.removeItem('oneplant.prev');S.removeItem('oneplant.broken');try{S.setItem('oneplant.old',t);return S.getItem('oneplant.old')===t}catch(e){S.removeItem('oneplant.old');return false}},
 other(){const S=localStorage;this.save();const a=S.getItem('oneplant'),b=S.getItem('oneplant.old');if(!a||!b)return;this.demo=true;for(const k of['oneplant.prev','oneplant.broken','oneplant.old','oneplant'])S.removeItem(k);try{S.setItem('oneplant',b);S.setItem('oneplant.old',a);S.setItem('oneplant.asked','1');location.reload()}catch(e){S.removeItem('oneplant');S.removeItem('oneplant.old');S.setItem('oneplant',a);S.setItem('oneplant.old',b);this.demo=false;say('There is no room to change games')}},
 askOld(){if(!Start.old()||this.manual&&!window.ASK_OLD)return;try{if(localStorage.getItem('oneplant.asked'))return}catch(e){return}this.paused=true;const d=el('div',''),b=el('div','');d.style.cssText='position:fixed;inset:0;z-index:70;background:#17101df2;color:#fbf3df;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;font:30px/1.2 Pix,monospace;padding:0 20px';b.id='tripask';b.style.cssText='position:static;transform:none;margin-top:18px';d.append(el('div','','There is a new beginning.'),Object.assign(el('div','','Your old game is kept either way.'),{style:'color:#c9b89a;font-size:22px'}),b);let at=0;const L=[['Start the new beginning',()=>{try{localStorage.setItem('oneplant.asked','1')}catch(e){}off();this.paused=false;this.wipe()}],['Keep my old game',()=>{try{localStorage.setItem('oneplant.asked','1')}catch(e){}off();this.paused=false;Juice.sound('ui',2)}]].map(([t,f])=>{const x=el('button','',t);x.onclick=f;b.append(x);return x}),show=()=>L.forEach((x,i)=>x.style.outline=i===at?'3px solid #ffe08a':'none'),kd=e=>{if(e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase();e.stopImmediatePropagation();e.preventDefault();if(['arrowup','arrowdown','w','s','tab'].includes(k)){at=1-at;show()}else if(k==='1'||k==='2')L[+k-1].click();else if(!e.repeat&&(k==='enter'||k===' '||k==='e'))L[at].click()},off=()=>{removeEventListener('keydown',kd,true);d.remove()};addEventListener('keydown',kd,true);show();document.body.append(d)}};""")
r('src/ui.js',"b('Start a new game',e=>","if(localStorage.getItem('oneplant.old'))b(Start.old()?'Go to my new game':'Go back to my old game',()=>Game.other());b('Start a new game',e=>")
# ---- words
r('src/ui.js',"'No local AI is running. New plants are made by chance alone. Start the game with start.bat to use it.'","'The game works without a local AI, and none is running. New plants come about by chance.'+(/^(localhost|127\\.|\\[?::1)/.test(location.hostname)||location.protocol==='file:'?' start.bat brings one along.':'')")
r('src/ui.js',"'WASD or arrows to walk. Click to use what you hold. Number keys or wheel to switch. E to pet, talk, read, open. R turns a vine. X pulls up a helper. Tab for this journal.'","UI.keysLine()")
r('src/ui.js'," help(){const h=$('#hint'),x=G.deep?null:HINTS[G.hint];"," // the keys as they are now, not as they were\n keysLine(){const k=n=>Input.label(n),w=['up','left','down','right'].map(k),p=w.every(q=>q.length===1)?w.join(''):w.join(', ');return p+' or arrows to walk. Click or '+k('use')+' to use what you hold. Number keys, wheel or '+k('next')+' to switch. '+k('act')+' to pet, talk, read, open. '+k('turn')+' turns a vine. '+k('take')+' pulls up a helper. '+k('book')+' for this journal.'},\n slotKey(t){return t.replace(/<b>\\d<\\/b> the (can|snips)/,(m,k)=>{const i=(this.slots||[]).findIndex(s=>s.k===k);return i<0?'':'<b>'+(i+1)+'</b> the '+k})},\n help(){const h=$('#hint'),x=G.deep?null:HINTS[G.hint];")
r('src/ui.js',"<small>${x[1]}</small>","<small>${this.slotKey(x[1])}</small>")
# ---- the spring: water only on the water
r('src/water.js',"function scoop(p,n=1){p=p||G.me;const l=L();if(!cups(l))return false;const w=wetNear(l,p.x,p.y,2.1);","function scoop(p,n=1,on1){p=p||G.me;const l=L();if(!cups(l))return false;const w=on1?wetNear(l,p.wx,p.wy,.85):wetNear(l,p.x,p.y,2.1);")

# ---- keys only: Enter begins and turns the page, and the hand that has no mouse works one step ahead
r('src/input.js',"addEventListener('mousemove',e=>{if(e.isTrusted&&(e.movementX||e.movementY))pad=false},true);","let seen=null;addEventListener('mousemove',e=>{if(e.isTrusted&&(e.movementX||e.movementY)){pad=false;const m=typeof G!=='undefined'&&G.me;seen=m?[m.x,m.y]:null}},true);\n// who has walked on since the mouse last moved is not pointing with it\nconst ahead=()=>{const m=G.me;if(m&&!(seen&&Math.hypot(m.x-seen[0],m.y-seen[1])<1.2)){aim=null;at=0;point(0,0)}};\naddEventListener('keydown',e=>{if(e.repeat||e.key!=='Enter')return;const s=document.querySelector('.story:not(.out)'),g=document.querySelector('.maker .go');if(s){s.click();e.preventDefault()}else if(g){g.click();e.preventDefault()}});")
r('src/input.js',"if(playing()||UI.talking)ms('mousedown')","if(playing()&&!UI.talking)ahead();if(playing()||UI.talking)ms('mousedown')")
if __name__=='__main__':
    g=sys.argv[1]+'/';T={};bad=0
    for f,a,b,n in F:
        if f not in T:T[f]=open(g+f,encoding='utf8',newline='').read()
        c=T[f].count(a)
        if c!=n:print('!!',f,c,'not',n,a[:110]);bad+=1;continue
        T[f]=T[f].replace(a,b)
    if not bad:
        for f in T:open(g+f,'w',encoding='utf8',newline='').write(T[f])
    print('LAST replacements',len(F),'faults',bad);sys.exit(bad>0)
