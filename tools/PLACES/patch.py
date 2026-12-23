import sys
src='/home/user/game-plan/one-plant/src/vaults.js' if len(sys.argv)<2 else sys.argv[1]
s=open(src).read()
def R(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('!!',c,a[:90]); sys.exit(1)
    s=s.replace(a,b)
R('const VA={TH,BOOKS,FURN,A,art:spr,podShell,pod,build,','const VA={TH,BOOKS,FURN,A,art:spr,podShell,pod,build,kit:{C,tx,bx,glow,crack,TB,TW,FONT},')
R('const B={s,r,T,flood,res,free,','const B={s,r,T,flood,res,free,re(){open=flood()},')
R(' if(!walkable(s))return null;\n'," if(!walkable(s))return null;\n // what is standing in it, and what two hundred years did to it. The plan above stays the same\n if(typeof Dress!=='undefined')try{Dress.fit(s,B,walkable)}catch(e){console.warn(e)}\n")
R('mu:R.mu||.7,deco:R.deco,','mu:R.mu||.7,deco:R.deco,ru:R.ru,soft:R.ru&&Dress.soft(R.fl||s.T.fl),')
R("let MU=S_.mu;if(S_.mos","if(S_.ru)Dress.floor(o,x,y,S_,dF[i],T,s);else{let MU=S_.mu;if(S_.mos")
R("else if(g>MU-.05&&hash2(x>>1,y>>1)>.84){o.m=T.mud;o.l=1.8}}","else if(g>MU-.05&&hash2(x>>1,y>>1)>.84){o.m=T.mud;o.l=1.8}}}")
R("mul=1-(b<9?.02*(9-b):0)-","if(S_.ru)Dress.wall(o,x,b,hh,S_,T,y);mul=1-(b<9?.02*(9-b):0)-")
R("if(fbm(x/40+sd*2,.5)>.6&&b<7","if(!S_.ru&&fbm(x/40+sd*2,.5)>.6&&b<7")
# clicking
R("if(q.held||q.gone||q.wl||!(q.job||q.find&&!q.found)","if(q.held||q.gone||q.wl&&!q.lore||!(q.job||q.find&&!q.found)")
R("hh=q.t==='capsule'?5.6:S[1]/TS;if(","hh=q.t==='capsule'?5.6:(S[1]+(q.wl?q.up:0))/TS;if(")
R("return mk2(q,N[0]||(s.T.mod?'A light':'A bell'),N[1])}","return mk2(q,N[0]||(s.T.mod?'A light':'A bell'),N[1],q.lore&&q.wl?{y:q.y+.7}:{})}")
R("...PLAYN,cap:()","...PLAYN,lore:q=>Dress.label(q),cap:()")
R(" emit(){},crystal(){},"," lore(s,q){Dress.open(q);if(q.lk==='reel')reelOn(s)},\n emit(){},crystal(){},")
# drawing
R("GL.sprite(spr(n,v),X,q.y*TS-q.up,{flat:1,sink:0,z:q.hang?q.y*TS+12:q.y*TS-15+q.up*.01,glow:lit?(film?.5:1):.15});continue}","if(q.dead)v=0;GL.sprite(q.alt?Dress.alt(q,v):spr(n,v),X,q.y*TS-q.up,{flat:1,sink:0,z:q.hang?q.y*TS+12:q.y*TS-15+q.up*.01+(q.lore?1:0),glow:lit?(film?.5:1):.15});continue}")
R("const S=spr(n,v),tall=","const S=q.alt?Dress.alt(q,v):spr(n,v),tall=")
R(" // doors\n for(const d of s.doors){if(!vis"," if(typeof Dress!=='undefined')Dress.draw(s,w,li,t);\n // doors\n for(const d of s.doors){if(!vis")
R("const n=q.t+'_'+v;if(!k.has(n)&&!Atlas.all['v_'+n]){k.add(n);L_.push([d,q.t,v])}","const n=q.t+'_'+v+(q.alt||'');if(!k.has(n)&&!Atlas.all['v_'+n]){k.add(n);L_.push([d,q.t,v,q])}")
R("const q=L_.pop();spr(q[1],q[2])}","const q=L_.pop();q[3].alt?Dress.alt(q[3],q[2]):spr(q[1],q[2])}")
# the bed
R("()=>mk(66,98,p=>podShell(p,66,98,fr,who,pw,3,op),7));","()=>mk(66,98,p=>typeof Dress==='undefined'?podShell(p,66,98,fr,who,pw,3,op):Dress.capsule(p,0,0,66,98,{fr,pw,op,who,gr:x.gr,br:x.br}),7));")
R("const pod=(key,fr,pw,op,who)=>Atlas.get('v_pod'+key+fr+pw+op,","const pod=(key,fr,pw,op,who,x={})=>Atlas.get('v_pod'+key+fr+pw+op+(x.gr?'g':'')+(x.br||0),")
R("(p,v)=>{podShell(p,40,66,0,null,0,v)}]","(p,v)=>{if(typeof Dress==='undefined')return podShell(p,40,66,0,null,0,v);Dress.capsule(p,2,0,36,62,{fr:v%4===3?1:3,pw:0,op:v%4===2?1:0,box:v%4===2?0:1,hb:0});mound(p,v*7,v*7+22,66,10+v*2,v+3);if(v%2)ivy(p,5,30,16,v)}]")
R("if(done){fr=0;pw=1;op=1}\n","if(done){fr=0;pw=1;op=1}\n const gb=!c&&!done&&typeof Lore!=='undefined'&&Lore.box?Lore.box(q.x,q.y+.4):0;q.gz=lerp(q.gz||0,gb,.04);const gr=q.gz>.12,bq=!op&&fr<3||gr?Math.sin(t*1.15)>.35?2:Math.sin(t*1.15)>-.25?1:0:0;if(gr&&!c)fr=Math.min(fr,q.gz>.62?0:q.gz>.36?1:2);if(gr){li(q.x,q.y-5.6,70,[.5,1,.55],q.gz*1.2,0,26);li(q.x,q.y+.4,60,[.5,1,.55],q.gz*.4,0,12)}\n")
R("personArt({...lk},0,0,pw===2?'':'sleep'));GL.sprite(S,X+sh","personArt({...lk},0,0,pw===2?'':'sleep'),{gr,br:bq});GL.sprite(S,X+sh")
R("return v.look=typeof randomLook==='function'?randomLook(r):","return v.look=typeof sleeperLook==='function'?sleeperLook(v.seed):typeof randomLook==='function'?randomLook(r):")
R("UI.talk(p&&p.name?p.name:'Awake',r.pick(L_)","if(!(p&&p.lore))UI.talk(p&&p.name?p.name:'Awake',r.pick(L_)")
# the ward of forty
R("const pod=(key","""A.wardbed=[52,70,(p,v)=>{const op=v===40,off=v===26;if(typeof Dress==='undefined')return podShell(p,36,66,0,null,0,v);Dress.capsule(p,0,0,36,64,{op,fr:off?0:2+v%2,pw:off||op?0:1,box:v===40?0:1,hb:v%5===0?1:0});p.rect(11,56,14,7,'#e8f0f0',{z:70,flat:1});tx(p,18-String(v).length*2+1,57,v,'#3a5a7a');Dress.seat(p,35,38,v);if(!off&&!op){p.rect(29,12,4,3,C.green,{z:60,t:.6});glow(p,29,15,4,2,'#a8ffb0',1)}if(v===17){p.rect(37,62,3,4,M.red,{z:60});p.rect(42,62,3,4,M.red,{z:60})}}];
const pod=(key""")
ward=""" ward:{w:66,h:19,wh:72,fx:'switch',nf:2,mu:.95,amb:[.26,.36,.38],pre(B,R){R.tidy=1;let n=0;for(const y of[2,11])for(let k=0;k<20;k++)B.put('wardbed',++n,R.x+3+k*3,R.y+y,2,1,{pod:1,nr:n})},dress(B,R){for(const y of[2,11])for(let k=0;k<20;k++){if(y===11&&k===5)continue;B.light(R.x+4+k*3,R.y+y+.2,54,[.5,1,.66],.42,{rm:R.id,h:20})}for(const y of[5,14])for(let k=0;k<7;k++)B.light(R.x+5+k*9.4,R.y+y,130,[.75,.95,.9],.4,{rm:R.id,h:40,bad:k===4&&y===14});for(let x=R.x+5;x<R.x+R.w-3;x+=8)B.wall('xray',0,x,34,{glow:.5,lc:[.5,.9,1]});B.wall('sign',6,R.cx,50,{glow:1});
   // thirty-one years of one man walking down one row and back up the other, and stopping at every chair
   const a0=2.6*16,b0=(R.w-3)*16;R.deco=(x,y,o)=>{const ds=yy=>{const u=(x-(3+2.6)*16)/48*Math.PI*2;return y-(yy-(.5+.5*Math.cos(u))*8)+(vnoise(x/11,y/40)-.5)*5};let d=99;if(x>a0-6&&x<b0+6)d=Math.min(Math.abs(ds(5.2*16)),Math.abs(ds(14.2*16)));if(y>4.8*16&&y<14.4*16)d=Math.min(d,Math.abs(x-a0+(vnoise(y/12,3)-.5)*5),Math.abs(x-b0+(vnoise(y/12,9)-.5)*5));if(d<10){const k=1-d/10,h=hash2(x>>1,y);o.e=0;if(h<k*.95){o.m=C.sand;o.l=clamp(o.l,1.6,3)*.55+1+k*.5+(vnoise(x/5,y/2)-.5)*.7-((x&15)===0||(y&15)===0?.6:0)}else o.l=Math.min(3.6,o.l+k*.8);if(k>.6&&hash2(x>>3,y>>2)>.86)o.l+=.7}};B.tubes(R)}},
 hospital:{w:48,"""
R(" hospital:{w:48,",ward)
R("function wowPlan(v,r,flip){const g=GW[v.th]","function wowPlan(v,r,flip){const g=GW[v.ward?'ward':v.th]")
# which places are where, for games that start now
R("const homes=(G.homes||[]).filter(h=>h.land===l.n),n=l.n===0?3:3+r.int(3);","const PL_=typeof Lore!=='undefined'&&Lore.PLAN&&Lore.PLAN[l.n],homes=(G.homes||[]).filter(h=>h.land===l.n),n=PL_?PL_.length:l.n===0?3:3+r.int(3);")
R("  V_.push({id:k,ver:2,grand:l.n===0","""  if(PL_){const q=PL_[k];V_.push({id:k,ver:2,grand:q.grand||/mirror|museum/.test(q.th)?1:0,x:P[0],y:P[1],th:q.th,seed:(l.seed*613+k*7717+l.n*101)%9999991,lay:k===0?Math.min(big,l.n?4:1):big,n:l.n,cap:q.cap?1:0,dig:0,done:0,solved:{},got:{},clear:{},...(q.cast?{cast:q.cast}:{}),...(l.n===3&&q.th==='hospital'?{ward:1}:{})});continue}
  V_.push({id:k,ver:2,grand:l.n===0""")
# an unopened grand ward in the terraces of an older save becomes the real one
R("function fix(l){l._vx=1;upgrade(l);","function fix(l){l._vx=1;upgrade(l);if(l.n===3)for(const v of LV(l))if(v.th==='hospital'&&v.grand&&!v.seen&&!v.dig)v.ward=1;")
# reels
R("function filmStart(s){","""// a reel somebody left. It goes on the same screen, once, and then the old film comes back
const reel=(()=>{let cv,g,nn;const has=s=>typeof Reels!=='undefined'&&Reels.current&&Reels.draw&&s.film;
 return{on:has,warm(s,ft){if(!has(s)||s.film.w===Reels.current)return;try{if(!Reels.warm||Reels.warm(Reels.current))s.film.w=Reels.current}catch(e){s.film.w=Reels.current}if(ft>2.2&&s.film.w!==Reels.current)s.film.t=G.time-2.2},
 pic(s,T){const id=Reels.current,j=T*10|0;if(!cv){cv=document.createElement('canvas');cv.width=FW;cv.height=FH;g=cv.getContext('2d',{willReadFrequently:true});nn=new ImageData(FW,FH);for(let i=0;i<nn.data.length;i+=4){nn.data[i]=nn.data[i+1]=128;nn.data[i+2]=175;nn.data[i+3]=255}}const a=Atlas.all.v_reel,ok=a&&a.g===(Atlas.gen||0);if(ok&&a.j===j&&a.id===id)return a;let r;try{r=Reels.draw(id,j/10,g,FW,FH);if(r!==false){const L=Reels.light?Reels.light(id,j/10):[.5,.5,.6];s.film.rl=L.map(q=>clamp(q*1.7+.05));}}catch(e){console.warn(e);r=false}if(r===false){Reels.current=null;s.film.rl=null;s.film.t=G.time-2.4;return null}const b={w:FW,h:FH,c:g.getImageData(0,0,FW,FH),n:nn};if(ok){Atlas.cx.putImageData(b.c,a.x,a.y);GL.sub(a.x,a.y,b.c,b.n);a.j=j;a.id=id;return a}const z=Atlas.add('v_reel',b);z.j=j;z.id=id;z.g=Atlas.gen||0;return z}}})();
function reelOn(s){if(s.big&&s.rooms.some(R=>R.puz==='reel'&&R.done)){s.film={t:G.time+.6};say('It is on the big screen')}else say(s.big?'The projector could show this, once it runs':'It wants a big screen')}
function filmStart(s){""")
R("T_f=Math.max(0,ft-2.4);","T_f=Math.max(0,ft-2.4);if(ft>=0)reel.warm(s,ft);")
R("GL.sprite(film.sprite(T_f,ft<2.4),X,Y-14,","GL.sprite(ft>=2.4&&reel.on(s)&&reel.pic(s,T_f)||film.sprite(T_f,ft<2.4),X,Y-14,")
R("c=S_.l,op=clamp((ft-1)/2.4)","c=reel.on(s)&&s.film.rl||S_.l,op=clamp((ft-1)/2.4)")
# people from above come down to watch, once the way is clear
R(" if(s.sit&&s.sit.R===s.big&&s.film){"," if(s.film&&s.big&&typeof Family!=='undefined'&&G.people){const S_=s.ob.filter(q=>q.job==='seat'&&q.rm===s.big.id),P=s.film.aud=s.film.aud||G.people.filter(p=>p.land===s.v.n&&p.met&&p.id!==G.self&&p.look&&(!Family.age||Family.age(p)>4)).slice(0,5).map((p,i)=>({p,q:S_[(i*7+3)%Math.max(1,S_.length)],k:(i*2+1)%5}));for(const a of P){if(!a.q||!vis_(a.q,cam_))continue;const lk=lookOf(a.p),X=(a.q.x-2+a.k)*TS,Y=a.q.y*TS;if(s.sit&&s.sit.q===a.q)continue;GL.sprite(POSE(lk,1,0,'w'+a.p.id+(lk.v||0)),X,Y-5,{flat:1,sink:0,z:Y-1,mul:[.8,.8,.9]})}}\n if(s.sit&&s.sit.R===s.big&&s.film){")
R("function drawPlay(s,w,li,t,seen){const m=me();","function drawPlay(s,w,li,t,seen){const m=me(),cam_=w.cam,vis_=(q,c)=>q.x*TS>c[0]-60&&q.x*TS<c[0]+GL.w+60&&q.y*TS>c[1]-20&&q.y*TS<c[1]+GL.h+60;")
s=s.replace("s.used=1;Juice.sound('steps');Space.enter(s,","if(typeof Dress!=='undefined')Dress.refresh(s);s.used=1;Juice.sound('steps');Space.enter(s,")
assert 'Dress.refresh' in s
R("let best=null,by=-1;for(const q of s.ob)","let best=null,by=-999;for(const q of s.ob)")
R("if(Math.abs(o.wx-q.x)<hw&&o.wy<q.y+.35&&o.wy>q.y-hh&&q.y>by){best=q;by=q.y}}","const fl=q.lore&&q.flat,Y=fl?q.y-200:q.t==='capsule'?q.y-1.6:q.y;if(fl?Math.abs(o.wx-q.x)<Math.max(.8,hw*.5)&&Math.abs(o.wy-q.y+hh/2)<Math.max(.7,hh*.3)&&Y>by:Math.abs(o.wx-q.x)<hw&&o.wy<q.y+.35&&o.wy>q.y-hh&&Y>by){best=q;by=Y}}")
R("q.lore&&q.wl?{y:q.y+.7}:{})}","q.lore&&q.wl?{y:q.y+.7}:q.lore&&q.flat?{y:q.y-q.h/2+.5}:{})}")
open('vaults.js','w').write(s)
