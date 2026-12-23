#!/usr/bin/env python3
"""Last tester's small repairs. python3 fix.py <game folder>   Exact replacements, each must hit exactly as often as said.
Run twice is safe: a repair that is already in is reported and left alone. Nothing is written unless every one fits."""
import sys,os
F=[
# (file, old, new, hits, why)
('src/start.js',"return Q&&!named_(Q)&&Q.x!==undefined","return Q&&!Q.plain&&!named_(Q)&&Q.x!==undefined",1,"key sign E stood at the scraps where nothing can be done"),
('src/light.js',"w.insertBefore(b,w.querySelector('button'))}};hook();","w.insertBefore(b,w.querySelector(':scope>button'))}};hook();",1,"opening Settings threw an error and the Graphics page could not be reached"),
('src/main.js',"const s=curSeed();if(!s){if(first){say('No seeds in your pocket.","const s=curSeed();if(!s){if(G.inv.trims.length)return this.useAt(o,'trim',first);if(first){say('No seeds in your pocket.",1,"with one cutting in the bag and no seed, a click on soft ground did nothing: now it plants the cutting"),
('src/start.js',"if(G.hint===6&&!G.tools.snips)return put();","if(G.hint===6&&!G.tools.snips||G.hint===5&&![...l.plots.values()].some(p=>p&&p.ready))return put();if(G.hint===1&&!Seeds.ripe(l,l.homeI))return put('It has put out a new shoot','click the plant');",1,"day 2 spoke of ripe coloured seeds when there were none, and later 'A bud is ready' without a bud"),
('src/start.js',"if(l.live[i]||curSeed()&&takes(l,i))return false;","if(l.live[i]||(curSeed()||G.inv.trims.length)&&takes(l,i))return false;",1,"the same for bare hands: they scratched the soft ground instead of planting the cutting"),
('src/start.js',"if(ab(x-px)<3&&y>py-2||y>py)return;l.solid","if(ab(x-px)<3&&y>py-1||y>py)return;l.solid",1,"walking up from the bed led behind the ledge, where nobody saw you"),
('src/start.js',"if(w&&w.hands&&w.hands())return true;dig(o,5);return true}","if(w&&w.hands&&w.hands())return true;if(first&&curSeed()&&!l.solid[i]&&!l.busy[i]&&!l.plots.has(i)&&typeof Soil!=='undefined'){const y=Soil.why(l,i);if(y)say(y)}dig(o,5);return true}",1,"seeds clicked on dead ground: nothing happened and nothing was said; the game's own sentence is shown again"),
('src/main.js',"if(!this.manual)this.frame(dt);requestAnimationFrame(loop)","requestAnimationFrame(loop);if(!this.manual)this.frame(dt)",1,"one error in one picture froze the whole game for good: the next picture is now asked for first"),
('src/main.js',"quant(c){const q=hex(c);","quant(c){const q=hex(c||'#8a7a68');",1,"a speck without a colour stopped the drawing"),
('src/start.js',"const LEAF=['#4c7a3e','#7aa851','#96bc5c'];","const LEAF=['#2f5530','#4c7a3e','#7aa851','#96bc5c','#b2cf70'];",1,"FREEZE: a cutting laid as leaves on dead ground or at a wall threw specks without colour"),
('src/weather.js',"const capMap=(c,n,w,h,z,leafy,kind=0)=>{const o=new Uint8Array(w*(h+UP)),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&c[(y*w+x)*4+3]>127","const capMap=(c,n,w,h,z,leafy,kind=0,cut=0)=>{const o=new Uint8Array(w*(h+UP)),A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&c[(y*w+x)*4+3]>127||cut&&y===-1&&x>=0&&x<w&&c[x*4+3]>127",1,"frost and snow: a white line ran across cliffs and big trunks at every seam between two pieces (part 1 of 2)"),
('src/weather.js',"/^(p\\d|fo_|rt|wb~|b_|w_)/.test(name)?0:2),C=","/^(p\\d|fo_|rt|wb~|b_|w_)/.test(name)?0:2,/^(st_[wp]\\d|fo_t.*_\\d$)/.test(name)),C=",1,"the same (part 2 of 2)"),
('src/ui.js',"const HINTS=[null,","const keepSnd=()=>{try{localStorage.setItem('oneplant.snd',JSON.stringify([Juice.vol,Juice.mvol,Juice.calm?1:0]))}catch(e){}};try{const q=JSON.parse(localStorage.getItem('oneplant.snd'));if(q){Juice.vol=q[0];Juice.mvol=q[1];Juice.calm=!!q[2]}}catch(e){}\nconst HINTS=[null,",1,"the Sounds and Music sliders and Shaking were forgotten at every start"),
('src/ui.js',"Juice.vol=v;if(Juice.out)","Juice.vol=v;keepSnd();if(Juice.out)",1,"the same"),
('src/ui.js',"Juice.mvol=v;if(Juice.mus)","Juice.mvol=v;keepSnd();if(Juice.mus)",1,"the same"),
('src/ui.js',"Juice.calm=!Juice.calm;e.target","Juice.calm=!Juice.calm;keepSnd();e.target",1,"the same"),
('src/start.js',"if(G.hint===4)G.hint=5;","if(G.hint===3||G.hint===4)G.hint=5;",1,"'Give it water every day' stood on the screen for a hundred days: it waited for the watering can"),
('src/main.js',"UI.hearts();G.me.y=l.pod[1]+1.2;G.me.x=l.pod[0]","UI.hearts();if(G.deep&&!Homes.nap)this.toTop();G.me.y=l.pod[1]+1.2;G.me.x=l.pod[0]",1,"sleeping while in a cave (a plant that closes round you) woke the player outside the map of the cave, all black"),
('src/start.js',"if(!Game.demo&&!Game.busy&&!UI.open&&","if(!Game.demo&&!Game.busy&&!UI.open&&!$('#menu.show,#card.show')&&",1,"the E sign shone through the window for choosing the plant to carry along"),
('src/start.js',"&&!UI.talking&&!Game.paused&&!G.me.go&&","&&!UI.talking&&!Game.paused&&!(G.ride&&G.me.mv)&&!G.me.go&&",1,"the E sign lay over the rider for the whole ride"),
('src/grass.js',"if(!only||!o||L()!==l||!ripe(l,o.i))","if(!only&&G.tool!==''||!o||L()!==l||!ripe(l,o.i))",1,"with empty hands a click on ripe grass did nothing (only the E key picked the seed)"),
('src/ui.js',"const p=G.land.part*100;","const p=Math.min(100,G.land.part*100);",1,"the corner said '103% green'"),
('src/homes.js',"if(near(x,y,...l.gate)<9||near(x,y,...l.stairs)<6)sc+=30;","if(l.gate&&near(x,y,...l.gate)<9||l.stairs&&near(x,y,...l.stairs)<6||l.pod&&near(x,y,...l.pod)<9||l.sunk&&l.sunk.some(q=>near(x,y,q.x,q.y)<9))sc+=30;",1,"NO HOUSE could ever be built in a new land: every try ended in a hidden error (there is no gate there). Villages stayed people without roofs"),
]
D=sys.argv[1] if len(sys.argv)>1 else '.'
T={};bad=0
for f,a,b,n,why in F:
    p=os.path.join(D,f)
    if p not in T:T[p]=open(p,encoding='utf-8',newline='').read()
    s=T[p];h=s.count(a);d=s.count(b)
    if d==n and (a not in b or h==d) and not(a in b and h!=d*b.count(a)) and (a in b or h==0):print('in already',f,'|',why);continue
    if h!=n:print('MISS',f,'hits',h,'wanted',n,'|',why);bad=1;continue
    T[p]=s.replace(a,b);print('ok',n,f,'|',why)
if bad:sys.exit('nothing written')
for p,s in T.items():open(p,'w',encoding='utf-8',newline='').write(s)
print('written')
