# py care_fix.py <game folder>: caring opens the ground, one little plot at the start, new sounds, mouse wheel zoom, drop sits on its plant.
# Needs care.js and the folder snd (made by make_sounds.mjs) beside this script
import sys,os,shutil,base64,json,glob
G=sys.argv[1];D=G+'/src/';H=os.path.dirname(os.path.abspath(__file__))
def edit(f,*rs):
    s=open(f,encoding='utf8',newline='').read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='').write(s)
shutil.copy(H+'/care.js',D+'care.js')
N={'scoop':4,'pourh':4,'drip':6,'flick':3,'gulp':3,'wade':4,'brook':5,'open':4,'stamp':3,'grind':4,'legup':2,'leaf':5,'perk':3,'seedfall':4,'bag':3,'break':3,'chirp':6,'cricket':3,'buzz':3,'nibble':4,'gust':3}
LV={'scoop':-3,'pourh':-3,'drip':-9,'flick':-5,'gulp':-5,'wade':-6,'brook':-13,'open':-2,'stamp':2,'grind':-5,'legup':-12,'leaf':-9,'perk':-6,'seedfall':-8,'bag':-9,'break':-3,'chirp':-14,'cricket':-22,'buzz':-17,'nibble':-10,'gust':-15}
pk={}
for f in sorted(glob.glob(H+'/snd/*.ogg')):
    n=os.path.basename(f)[:-4];shutil.copy(f,G+'/audio/fx/');pk[n]=base64.b64encode(open(f,'rb').read()).decode()
assert len(pk)==sum(N.values()),len(pk)
with open(G+'/audio/pack-fx.js','a',encoding='utf8',newline='') as o:o.write('\nObject.assign(window.SOUND_PACK,'+json.dumps(pk,separators=(',',':'))+');\n')
js=lambda d:','.join('%s:%s'%(k,v) for k,v in d.items())
edit(D+'sound.js',(',wind:2}/*N*/',',wind:2,'+js(N)+'}/*N*/'),(',n_swell:-2}/*L*/',',n_swell:-2,'+js(LV)+'}/*L*/'),
 ('/^(step|shake|','/^(scoop|pourh|flick|drip|perk|open|step|shake|'),
 ("  step(S,k,p){","  seedfall(S,k,p){return S.f('seedfall',p,{at:.3})},perk(S,k,p){return S.f('perk',p)},\n  step(S,k,p){"))
# the old small beeps stay as stand-ins where there are no files
edit(D+'juice.js',("  pour:()=>{for(let i=0;i<7;i++)","""  scoop:()=>{this.noise({f:900,to:1500,d:.16,v:.05,q:.6});for(let k=0;k<3;k++)this.tone(420+k*130,{v:.022,d:.07,at:k*.05,from:.7})},pourh:()=>{this.noise({f:2100,d:.2,v:.035,q:.6});for(let k=0;k<3;k++)this.tone(700+rnd()*500,{v:.02,d:.06,at:k*.05,from:.7})},flick:()=>this.noise({f:1700,d:.13,v:.03,q:.6}),gulp:()=>this.tone(240,{v:.03,d:.09,to:.7}),stamp:()=>this.tone(62,{v:.16,d:.22,from:2.2}),open:()=>this.noise({f:700,d:.2,v:.2,ty:'lowpass'}),
  pour:()=>{for(let i=0;i<7;i++)"""))
edit(D+'water.js',
 ("Juice.noise({f:900,to:1500,d:.16,v:.05,q:.6});for(let k=0;k<3;k++)Juice.tone(420+k*130,{v:.022,d:.07,at:k*.05,from:.7});","if(n<=1)Juice.sound('scoop');"),
 ("Juice.noise({f:1700,d:.13,v:.03,q:.6});Juice.noise({f:2100,d:.12,v:.025,q:.6,at:.24})","Juice.sound('flick')"),
 ("Juice.noise({f:2100,d:.2,v:.035,q:.6});for(let k=0;k<3;k++)Juice.tone(700+rnd()*500,{v:.02,d:.06,at:k*.05,from:.7});","Juice.sound('pourh',0,x+.5,y+.6);"),
 ("Juice.noise({f:700,d:.09,v:.05,ty:'lowpass'});Juice.tone(240,{v:.03,d:.09,to:.7,at:.12});","Juice.sound('gulp');"),
 ("w:1,l:.5,d:1})}if(G.cup<=0)gone()","w:1,l:.5,d:1});if(rnd()<.7)Juice.sound('drip')}if(G.cup<=0)gone()"),
 # the spring: overlapping stretches of running water, with the old beeps only where there are no files
 ("if(d<9&&(sT-=dt)<0){sT=.12+rnd()*.2;","if(d<11&&typeof Sound!=='undefined'&&Sound.buf&&Sound.buf.brook_0){if((sT-=dt)<0){sT=1.25+rnd()*.5;const q=s.sp.reduce((a,b)=>Math.hypot(a.x-G.me.x,a.y-G.me.y)<Math.hypot(b.x-G.me.x,b.y-G.me.y)?a:b);Juice.sound('brook',0,G.me.x+(q.x+.5-G.me.x)*2.2,G.me.y+(q.y+.5-G.me.y)*2.2)}}else if(d<9&&(sT-=dt)<0){sT=.12+rnd()*.2;"),
 # the wheel: how close you want it. The small zoom when you aim still comes on top if yours is farther out
 ("const cup=G.cup>0;\n".replace('\n','\r\n') if '\r\n' in open(D+'water.js',encoding='utf8',newline='').read() else "const cup=G.cup>0;\n","const cup=G.cup>0||!!G.sprig&&!G.deep||G.tip==='water'&&l===G.land;\n"),
 ("const want=Game.demo||Game.busy||!near1?1:mx(1,mn(1.22,GL.w/(14*TS),GL.h/(11*TS)));z=lerp(z,want,1-Math.exp(-dt*(want>z?3:1.8)))","const own=mx(1,mn(wheel,GL.w/(9*TS),GL.h/(8*TS))),want=Game.demo||Game.busy?1:mx(own,near1?mn(1.22,GL.w/(14*TS),GL.h/(11*TS)):1);z=lerp(z,want,1-Math.exp(-dt*(G.time-wheelT<1.2&&G.time>=wheelT?11:want>z?3:1.8)))"),
 ("let near1=0,nAt=-9","let wheel=1,wheelT=-9;try{wheel=mx(1,mn(2.6,+localStorage.getItem('oneplant.zoom')||1))}catch(e){}\nfunction zoomBy(d){wheel=mx(1,mn(2.6,wheel*Math.exp(-mx(-240,mn(240,d))*.0013)));if(wheel<1.02)wheel=1;wheelT=G.time;try{localStorage.setItem('oneplant.zoom',wheel.toFixed(3))}catch(e){}return wheel}\nlet near1=0,nAt=-9"),
 ("return{K,on,of,scoop,","return{zoomBy,K,on,of,scoop,"))
edit(D+'main.js',
 ("addEventListener('wheel',e=>{if(UI.open||$('.maker')||this.paused)return;","addEventListener('wheel',e=>{if(UI.open||$('.maker')||this.paused)return;if(typeof Water!=='undefined'&&Water.zoomBy){Water.zoomBy(e.deltaMode===1?e.deltaY*33:e.deltaY);return}"),
 ("if(dr)Bag.thirst(p,X,Y,t,20)","if(dr)Bag.thirst(p,X,Y,t,9)"),
 ("Juice.sound('step',l.live[i]?1:0)","Juice.sound(l.water[i]?'wade':'step',l.live[i]?1:0)"),
 ("typeof Stomp!=='undefined'&&Stomp,","typeof Stomp!=='undefined'&&Stomp,typeof Care!=='undefined'&&Care,"))
# a plant never disappears because you walk there: no wear under plants, worn ground hides nothing, only tall ones turn half clear in front of you
edit(D+'main.js',
 ("if(l.worn&&l.worn[i]<230){","if(l.worn&&l.worn[i]<230&&!l.live[i]&&!l.plots.has(i)){"),
 ("{if(l.worn&&l.worn[i]>60&&i!==l.homeI)return;const h=hash2(x,y)","{const h=hash2(x,y)"),
 ("see:!this.demo&&Flora.hides(s,fx,fy,m)?1:0","see:!this.demo&&Flora.height(s.look)>2.3&&Flora.hides(s,fx,fy,m)?1:0"))
edit(D+'systems.js',("||(l.worn[i]>60&&i!==l.homeI))return null",")return null"))
edit(D+'gl.js',("max(leaf>.5||vE.w>1.5?0.:.5,","max(vE.w>1.5?0.:.5,"))
edit(D+'mutate.js',("Bag.thirst(p,X,Y,t,34)","Bag.thirst(p,X,Y,t,22)"))
edit(D+'stomp.js',
 ("Juice.sound('squish');Juice.noise({f:150,d:.2,v:.22,ty:'lowpass'});Juice.tone(62,{v:.16,d:.22,from:2.2});","Juice.sound('stamp');Juice.sound('squish');"),
 ("Juice.noise({f:520+n*60,d:.11,v:.07,q:.8});","Juice.sound('grind');"),
 ("m.aim=d>0?Math.PI:0;return}h=null}","m.aim=d>0?Math.PI:0;Juice.sound('legup');return}h=null}"))
edit(D+'start.js',
 # the headache at the start: a few seconds, and light enough to see where you are
 ("ACHE=46","ACHE=11"),("(Math.pow(u,1.5)*3.2+b*u*1.6)","(Math.pow(u,1.5)*2+b*u*.8)"),("(u*.62+b*u*.38)","(u*.42+b*u*.26)"),
 # one little plot beside the spring, and you wake a few steps from it
 ("G.sword=0;lift();wake()};","G.sword=0;lift();if(l.n===0){const[a,b]=l.plantAt,q=[[5,1],[5,2],[6,1],[5,0],[6,3],[4,3],[-6,1],[-6,2],[-5,3]].find(([u,v])=>[[0,0],[-1,1],[1,1],[0,1],[-1,0]].every(([c,d])=>{const X=a+u+c,Y=b+v+d;return l.in(X,Y)&&!l.solid[l.I(X,Y)]&&!l.water[l.I(X,Y)]&&!l.can[l.I(X,Y)]}));if(q){st(l).wk=[a+q[0]+.5,b+q[1]+.5];l.wake=[...st(l).wk]}}wake()};"),
 (" if(x.home!==undefined){l.homeI=x.home;"," if(x.wk)l.wake=[...x.wk];\n if(x.home!==undefined){l.homeI=x.home;"),
 # the first seed: seen swelling on the second day, ripe on the third
 ("  if(G.tip){if(l.live[l.homeI]&&l.age[l.homeI]<10)l.age[l.homeI]=10;Seeds.of(l)[l.homeI]=3|3<<3;G.tip=0;","  if(x.fs){x.fs=0;if(l.live[l.homeI])Seeds.of(l)[l.homeI]=Seeds.of(l)[l.homeI]&~7|3}\n  if(G.tip){if(l.live[l.homeI]&&l.age[l.homeI]<10)l.age[l.homeI]=10;Seeds.of(l)[l.homeI]=2;x.fs=1;G.tip=0;"),
 ("if(y)say(y)}dig(o,5);return true}","if(y)say(y)}if(typeof Care!=='undefined'&&Care.still(l,o))return true;dig(o,5);return true}"),
 ("if(G.tip==='water'&&!G.sprig&&typeof Bag!=='undefined'&&Bag.thirst){","if((typeof Care!=='undefined'?Care.asks(l):G.tip==='water'&&!G.sprig)&&typeof Bag!=='undefined'&&Bag.thirst){"),
 ("if(see(X,Y)&&!(l.wet[l.homeI]>.3))Bag.thirst({dry:0},(X+.5)*TS,(Y+.86)*TS,t,20)","const f=Seeds.foot(l.homeI,l);if(see(X,Y))Bag.thirst({dry:0},f.x*TS,f.y*TS,t,l.age[l.homeI]>9?15:8)"))
edit(G+'/index.html',("<script src=src/stomp.js></script>","<script src=src/stomp.js></script><script src=src/care.js></script>"))
# the belt: empty hand, things, bag
shutil.copy(H+'/belt.js',D+'belt.js')
edit(D+'bag.js',("let s=b.querySelector('.bagslot')","let s=document.querySelector('.bagslot')"))
edit(D+'main.js',("if(typeof Water!=='undefined'&&Water.zoomBy){","if(typeof Belt!=='undefined'&&e.target&&e.target.closest&&e.target.closest('#bar,#tray')){Belt.roll(e.deltaMode===1?e.deltaY*33:e.deltaY);return}if(typeof Water!=='undefined'&&Water.zoomBy){"))
edit(D+'start.js',("document.body.classList.toggle('hands',!!G.tools&&!G.deep&&(holding()||!this.slots.length))","document.body.classList.toggle('hands',typeof Belt==='undefined'&&!!G.tools&&!G.deep&&(holding()||!this.slots.length))"))
edit(D+'tapgo.js',("if(k===G.tool&&('ontouchstart'in window","if(typeof Belt==='undefined'&&k===G.tool&&('ontouchstart'in window"),
 ("if(!this.reach(o.x+.5,o.y+.7,2.3))this.walk(o,o.x+.5,o.y+.9)}","if(!this.reach(o.x+.5,o.y+.7,2.3))this.walk(o,o.x+.5,o.y+.9);else if(G.tools&&!G.deep&&G.land.v3&&G.land.finds.some(f=>f.trail&&f.x===o.x&&f.y===o.y))Start.dig(o,5)}"))
edit(G+'/index.html',("<script src=src/care.js></script>","<script src=src/care.js></script><script src=src/belt.js></script>"))
edit(D+'input.js',("const next=d=>dispatchEvent(new WheelEvent('wheel',{deltaY:d}));","const next=d=>typeof Belt!=='undefined'?Belt.roll(d*100):dispatchEvent(new WheelEvent('wheel',{deltaY:d}));"))
edit(D+'pouch.js',("if(was){G.tool='';this.sig='';this.bar()}return}","if(was&&typeof Belt==='undefined'){G.tool='';this.sig='';this.bar()}return}"))
