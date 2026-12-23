import re
s=open('orig.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,('missing',a[:90]);
    if n==1:assert s.count(a)==1,('many',s.count(a),a[:90])
    s=s.replace(a,b)
# depth
r("f.y*dp+k.y*u,0.,dp);}","f.y*dp+k.y*u,1.0179372*dp-1.6143498,dp);} // near .8, far 90 tiles")
r("const GF=H1+COM+`uniform sampler2D tT,tD,tM,tC;out vec4 o;","const GF=()=>H1+COM+SO.GLSL+`uniform sampler2D tT,tD,tM,tC;out vec4 o;")
r("g*=mix(vec3(1),${C3(LOOK.near)},smoothstep(-.6,-4.6,d));\n","""g=mix(g,vec3(dot(g,vec3(.34,.4,.26)))*vec3(.985,.997,1.02),.55*sn);{float a1=(uP.y-L.y)/R;vec2 P1=(R+z)*vec2(cos(a1),sin(a1))-vec2(R,0.);float dp=D+P1.y*c-P1.x*s;gl_FragDepth=clamp(.5089686-.8071749/max(.8,dp)+.5,0.,1.);
  float li=lit(vec3(L.x,-L.y,z),.085);li=mix(1.,li,smoothstep(1.35,.8,d/uD));g*=mix(${C3(LOOK.shade)},vec3(1),li);}
 g*=mix(vec3(1),${C3(LOOK.near)},smoothstep(-.6,-4.6,d));
""")
r("pG=prog(GV,GF)","SO=Solid(gl,prog,COM,LOOK,LITE),pG=prog(GV,GF())")
r("const pS=prog(GV,SKY),SO=","const pS=prog(GV,SKY),SO=")
r("{antialias:false,alpha:false,stencil:true}","{antialias:LITE<2,alpha:false,stencil:true}")
r("gl_Position.y+=side(F.x+(q.x-a2.x)*a0.z,d0)/d0*gl_Position.w;","gl_Position.y+=side(F.x+(q.x-a2.x)*a0.z,d0)/d0*gl_Position.w;gl_Position.z=gl_Position.w*(1.0179372-1.6143498/max(.5,gl_Position.w-.35));")
r(" shadow:[.15,.22,.40],"," shadow:[.15,.22,.40],shade:[.66,.71,.80],")
# pictures for the models
r("const mk=(i,w,h,int,fmt,src,wrap,mip)=>","const mk=(i,w,h,int,fmt,src,wrap,mip,raw)=>")
r("gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,el)","gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,el&&!raw)")
r("mk(i,im.width,im.height,gl.RGBA,gl.RGBA,im,false,true);if(im!==m)","mk(i,im.width,im.height,gl.RGBA,gl.RGBA,im,false,true,i>8);if(im!==m)")
r("if(i===0||i===1)icons(m,i)","if(i<2)icons(m,i)")
# smooth turning
r("function doit(o){me.act=.62;me.t0=G.t;","function doit(o){me.do=o.k;{const M=SO.M.player.moves[MV(o.k)];me.len=M?M.len/1.55:.62;me.hit=M&&M.hit?M.hit*me.len:.2}me.act=me.len;me.t0=G.t;me.yt=o.k==='door'?Math.PI:Math.atan2(o.x-me.x,o.y-me.y);")
r("if(go>dt*.25){me.ph=","{if(l>.12&&me.act<=0)me.yt=Math.atan2(x,y);else if(me.still>3.5&&me.act<=0)me.yt=0;me.yaw=turn(me.yaw,me.yt,dt*(me.still>3.5?3.5:12));me.wd+=go}\n if(go>dt*.25){me.ph=")
r("function step(dt){","const turn=(a,b,e)=>{let d=(b-a)%6.2831853;if(d>Math.PI)d-=6.2831853;if(d<-Math.PI)d+=6.2831853;return a+d*(1-Math.exp(-e))};me.yaw=me.yt=Math.PI;me.wd=0;\nfunction step(dt){")
r("g.go=m>dt*.1?1:0;","g.go=m>dt*.1?1:0;g.wd=(g.wd||0)+m;if(g.go)g.yt=Math.atan2(gx,gy);")
r("const dx=me.x-g.x,dy=me.y-g.y,d=Math.hypot(dx,dy);if(d<.8&&d>0)","if(g.yaw===undefined)g.yaw=g.yt=g.flip?1.2:-1.2;g.yaw=turn(g.yaw,g.yt,dt*5);const dx=me.x-g.x,dy=me.y-g.y,d=Math.hypot(dx,dy);if(d<.8&&d>0)")
r("for(const g of G.beasts){g.qx=g.x;g.qy=g.y;g.qh=g.ph}","")
# no trembling
r("TB=Math.floor(G.t*6),trem=z=>{const v=Math.sin(TB*3.7+z*17.3)*9871.3;return(Math.floor((v-Math.floor(v))*3)-1)},","trem=z=>0,")
r("const twos=(t,r)=>{if(t.tk!==tick||t.tl===undefined){t.tk=tick;t.tl=tilt(r)}return t.tl}","const twos=(t,r)=>t.tl=tilt(r)")
r("T=Math.floor(G.t*12)/12;for(let i=0;i<46","T=G.t;for(let i=0;i<46")
r("jig=n=>{const v=Math.sin(Math.floor(G.t*3)*12.9+n)*43758.5;return v-Math.floor(v)>.5}","jig=n=>false")
# solid things
r("function thing(t,x,y,wd,ht,q,bend,flip,z=0,tint){","""const KEEP={};for(const[m,l]of Object.entries({berry:'under1 under4 flowV berr2 berr1',dry:'under2 toad flowR flowO',stone0:'stone1 stone2',rock0:'rock1',wall0:'wall1',grey:'green fir under3 fern'}))for(const k of l.split(' '))KEEP[k]=m;
const mdl=k=>SO.has(k)?k:SO.has(KEEP[k])?KEEP[k]:null,rad=t=>t?t/1000-.5:0,YOUNG={fir:.17,under3:.18,fern:.15};
function thing(t,x,y,wd,ht,q,bend,flip,z=0,tint,nm=t.k,sc=t.s||1){""")
r(" put(B,x,y,wd,ht,q,bend,cover,(t.foot",""" const mo=mdl(nm);if(mo){sc*=YOUNG[nm]||1;const big=t.tree||t.wall||t.home;SO.add(mo,x,y,z,big||t.rock?0:Math.sin((t.z||0)*9)*.5,sc,rad(TI),cover,t.glow||0,tint,bend);if(d<V.dh&&Math.abs(rad(TI))<.5){if(t.tree)mark(7,x,y-.05,1.1*sc,.6*sc,.8);else if(!big&&wd>.3)mark(7,x,y,wd*.9,wd*.42,.55)}return}
 put(B,x,y,wd,ht,q,bend,cover,(t.foot""")
r("gx=g.qx??g.x,gy=g.qy??g.y;mv.push({y:gy,f(){","gx=g.x,gy=g.y;mv.push({y:gy,x:gx,f(){if(SO.has(g.k)){const a=g.ac||(g.ac=SO.actor(g.k)),mm=SO.M[g.k].moves,mvn=g.go?'walk':g.eat>0?(mm.eat?'eat':'peck'):'stand',M=mm[mvn];if(M){SO.pose(a,mvn,mvn==='walk'?(g.wd||0)/((M.dist||.62)*s):G.t/M.len+g.r*7+s*3,G.t);const h=Math.max(0,z)+Math.max(-.3,Hc[mi(gx,gy)]/100);const dy=gy-me.y;g.fd=(g.fd||0)+(((dy>.1&&dy<2.2&&Math.abs(gx-me.x)<1)?.62*ss(1,.7,Math.abs(gx-me.x)):0)-(g.fd||0))*ease;SO.add(g.k,gx,gy,h,g.yaw||0,s,0,g.fd<.02?0:-g.fd,g.glow,g.coat,0,a.U);mark(7,gx,gy,.95*s,.55*s,.8)}return}")
r("thing(p,p.x,p.y,s.W*gr/Math.sqrt(k),s.H*gr*k,s.q,trem(p.x)*.012,0,Hc[mi(p.x,p.y)]/100)","thing(p,p.x,p.y,s.W*gr/Math.sqrt(k),s.H*gr*k,s.q,0,0,Hc[mi(p.x,p.y)]/100,undefined,p.s===3?'lamp':'grow'+p.s,gr*k)")
r("c.x,c.y+.05,s.W*z,s.H*z*k,s.q,0,0);","c.x,c.y+.05,s.W*z,s.H*z*k,s.q,0,0,0,undefined,c.n>2?'heap2':'heap1',z*k);")
r("if(m.me){if(!G.hide)","""if(m.me){if(SO.has('player')){if(!G.hide){const a=me.ac||(me.ac=SO.actor('player')),mm=SO.M.player.moves,go=me.go>0&&me.act<=0,mvn=me.act>0?MV(me.do):go?'walk':'stand',M=mm[mvn]||mm.stand,it=[0,'spade','cutting','can','bag'][G.held];SO.pose(a,mvn,me.act>0?at/me.len:go?me.wd/(M.dist||.98):G.t/M.len,G.t,me.act>0||!it?0:'hold_'+it,hd);SO.add('player',me.x,me.y,me.z,me.yaw,1,0,0,0,null,0,a.U);
   if(it&&SO.has(it)&&!(me.act>0&&(me.do==='plant'&&at>me.hit))){const u=SO.grip(a,it,me.gr||(me.gr=new Float32Array(320)));if(u)SO.add(it,me.x,me.y,me.z,me.yaw,1,0,0,0,null,0,u)}}mark(7,me.x,me.y+.02,.95,.62,1);continue}
   if(!G.hide)""")
r("const lg=lerp(1,.86,ss(.6,4.6,-d));put(d>V.dh","const lg=lerp(1,.86,ss(.6,4.6,-d)),tn=mdl(st==='t'?'tuft'+'AABCCA'[k]:st==='l'?'tuftL':'tuftE');if(tn){SO.add(tn,c.x,c.y,0,((c.z*13.7)%1-.5)*1.4,z,rad(twos(c,rise(c,d,0,c.z))),cover,0,GK[k][c.z*7&3],b);if(st!=='e'&&d<7)mark(7,c.x,c.y+.02,s.W*z*.7,.3,.5);continue}put(d>V.dh")
r("lt=G.t;far.n=near.n=sha.n=0;","lt=G.t;far.n=near.n=sha.n=0;SO.begin();")
# order of drawing
r("gl.viewport(0,0,w,h);gl.disable(gl.STENCIL_TEST);gl.stencilMask(255);gl.clear(gl.STENCIL_BUFFER_BIT);","SO.shadows(me.x,me.y,LN);gl.viewport(0,0,w,h);gl.disable(gl.STENCIL_TEST);gl.stencilMask(255);gl.depthMask(true);gl.clear(gl.STENCIL_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);")
r("gl.bindVertexArray(emp);use(pG);{","gl.bindVertexArray(emp);use(pG);SO.bind(pG.u);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.ALWAYS);{")
r("gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST)}\n","gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.SCISSOR_TEST)}gl.depthFunc(gl.LEQUAL);gl.disable(gl.DEPTH_TEST);\n")
r(" send(near);use(pC);"," SO.draw(use,LN);gl.enable(gl.BLEND);gl.depthMask(false);send(near);use(pC);")
r("near.n);gl.bindVertexArray(null)}","near.n);gl.bindVertexArray(null);gl.depthMask(true);gl.disable(gl.DEPTH_TEST)}")
r("const LEAN=.45;","const LEAN=.45,LN=.12; // LN: solid things lean back a little, so that one sees more of the face and less of the hat")
r("mem:()=>mem.reduce((a,b)=>a+b,0)","SO,mem:()=>mem.reduce((a,b)=>a+(b||0),0)+SO.bytes()")

# the painted backdrop, deeper blue, woods under snow instead of cut paper
r("mix(vec3(.50,.71,.83),vec3(.22,.48,.68),smoothstep(0.,.35,t));c=mix(c,vec3(.075,.27,.48),smoothstep(.3,.95,t))","mix(vec3(.36,.60,.75),vec3(.10,.37,.57),smoothstep(0.,.32,t));c=mix(c,vec3(.03,.19,.36),smoothstep(.25,.95,t))")
r("max(0.,1.-f*(3.4+.35*sin(f*70.)))","max(0.,1.-f*(3.9+.9*sin(f*60.+r*9.)))")
r("if(y<hh+tr&&y>hh-.012)c=mix(vec3(.22,.42,.50),vec3(.20,.42,.38),f*.5)*(1.+.5*smoothstep(.0,1.,(y-hh)/.06));if(y<hh)c=","float wn=texture(tD,u*vec2(9.,7.)+f*.3).g+texture(tD,u*vec2(23.,17.)).r-1.;c=mix(c,mix(mix(vec3(.24,.42,.52),vec3(.19,.34,.37),f*.5),vec3(.80,.88,.95),smoothstep(-.05,.22,wn+(y-hh)*2.)*.8),smoothstep(-.004,.004,hh+tr-y)*step(hh-.012,y));if(y<hh)c=")
# snow like cotton: smooth, with soft hollows
r("mix(1.,mix(.52,.24,bare),sn)","mix(1.,mix(.30,.13,bare),sn)")
r("clamp((1.-l)*1.6,0.,1.)*sn)*l;","clamp((1.-l)*1.6,0.,1.)*sn)*l;{vec2 v=vec2(.10,-.14);float a=texture(tD,L/9.1).g-texture(tD,(L-v*2.)/9.1).g,b=texture(tD,L.yx/3.7+.3).g-texture(tD,(L-v).yx/3.7+.3).g;g*=mix(vec3(1),vec3(1.06,1.03,1.),clamp((a*3.+b*1.1),-1.,1.)*sn*1.5);}")
# steps stay in the snow for a while
r("if(me.go>0&&(p<.5)!==(me.ph<.5))snd('step');","if(me.go>0&&(p<.5)!==(me.ph<.5)){snd('step');const e=me.ph<.5?1:-1;G.prints.push({x:me.x+Math.cos(me.yaw)*.13*e,y:me.y-Math.sin(me.yaw)*.13*e,t:G.t});if(G.prints.length>70)G.prints.shift()}")
r("const G={t:0,me,","const G={t:0,prints:[],me,")
r("let marks=sha.n;","for(const p of G.prints){const a=1-ss(12,30,G.t-p.t),d=me.y-p.y;if(a>.02&&d<V.dh&&d>-7&&!pits(p.x,p.y))mark(7,p.x,p.y,.27,.27,a*.62)}\nlet marks=sha.n;")
r("tile=Math.min(innerHeight*.147,innerWidth*.2)*dpr}","tile=Math.min(innerHeight*.158,innerWidth*.2)*dpr*(G.near||1)}")
r("SO.shadows(me.x,me.y,LN)","SO.shadows(me.x,me.y,G.near?0:LN)");r("SO.draw(use,LN)","SO.draw(use,G.near?0:LN)")
r("const fx=w/2,fy=h/2-.95*tile","const fx=w/2,fy=h/2-(G.near?1.13:.95)*tile")
r("const PRE={","const PRE={movie:[0,0,0],");r("let val=PRE.story.slice()","let val=PRE.movie.slice()");r("V.b=.036*Math.pow(shown[0]/100,3)","V.b=.036*Math.pow(Math.max(0,shown[0])/100,3)")
r("story:[68,60,58]","story:[58,34,64]");r("gentle:[16,36,32]","gentle:[16,22,34]");r("planet:[100,100,80]","planet:[100,66,80]")
r("'puppet.view'","'puppet3d.view'",2);r("'puppet.tries'","'puppet3d.tries'",3)
r("vec4 w2=texture(tD,L/23.7+.3)","vec4 w2=texture(tD,L/23.7+.3)")
r("const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)","const k=gl.getActiveUniform(p,i).name;u[k.replace('[0]','')]=gl.getUniformLocation(p,k)")
r("G.fx.push({k:'drop',x:o.x+(Math.random()-.5)*.6,y:o.y+.05+(Math.random()-.5)*.2,z:.8+Math.random()*.4,v:0,","G.fx.push({k:'drop',sz:.55,x:me.x+dx*.6+(Math.random()-.5)*.1,y:me.y+(o.y-me.y)*(.6+Math.random()*.5)+.04,z:.5+Math.random()*.12,v:0,vx:dx*1.15+(Math.random()-.5)*.9,")
r("u=f.clod||1;","u=f.clod||f.sz||1;")
r("G.fx.push({k:'g'+K[c]+'e',clod:.5,","G.fx.push({k:'bit2',clod:.4,")
# loading
r("Math.round(++n/4*100)","Math.round((n+=v)*100)")
r("const at=()=>say","const at=(v=.1)=>say")
r("await sheet('b.webp',1);at();","await models(at);await sheet('b.webp',1);at();")
r("await sheet('b.webp',1);at();","at();")
r("(async()=>{let n=0;","""const models=async at=>{const f=await fetch('models.bin');if(!f.ok)throw Error('missing models.bin');const all=+f.headers.get('content-length')||0;let b;if(f.body&&f.body.getReader&&all){const R=f.body.getReader(),P=[];let g=0;for(;;){const{done,value}=await R.read();if(done)break;P.push(value);g+=value.length;at(.4*Math.min(1,value.length/all))}const u=new Uint8Array(g);g=0;for(const p of P){u.set(p,g);g+=p.length}b=u.buffer}else{b=await f.arrayBuffer();at(.4)}
 const h=new Uint8Array(b,0,2);if(h[0]===31&&h[1]===139){if(typeof DecompressionStream==='undefined')throw Error('This browser is too old for the solid puppets (iOS 16.4 or newer is needed).');b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
 const J=SO.read(b,9);for(let i=0;i<J.tex.length;i++)await sheet(J.tex[i],9+i);at(.1)};
(async()=>{let n=0;""")
r("const at=(s,f)=>G.later.push({t:G.t+s,f});","const at=(s,f)=>G.later.push({t:G.t+me.hit+(o.k==='water'?.4:0),f});")
r("{snd('water');for(","{G.later.push({t:G.t+me.hit,f:()=>snd('water')});for(")
r("t:-.12-i*.03,l:.75","t:-me.hit-i*.05,l:.75")
r("if(o.k==='sow'){snd('sow');for(","if(o.k==='sow'){at(0,()=>snd('sow'));for(")
r("v:.4+Math.random(),t:0,l:.8});at(.45","v:.4+Math.random(),t:-me.hit,l:.8});at(.45")
r("if(me.act>0){me.act-=dt;x=y=0;","if(me.act>0){me.act-=dt;const over=G.t-me.t0>me.hit+(me.do==='water'?.5:.25);if(over&&(l0>.12||G.next))me.act=0;else x=y=0;")
r("function doit(o){","const MV=k=>({plant:'plant',sow:'plant',dig:'dig',fill:'dig',water:'water',pick:'pick',gather:'pick',pet:'pat',door:'pat'}[k]||'pick');\nfunction doit(o){")
r("const a=me.ac||(me.ac=SO.actor('player')),","const hd=clamp(((me.yt-me.yaw+9.42478)%6.28319)-3.14159,-1.2,1.2),a=me.ac||(me.ac=SO.actor('player')),")
r("CY=.98;","CY=.9116;")
open('/home/user/game-plan/puppet-3d/game.js','w').write(s)
h=open('/home/user/game-plan/puppet-demo/index.html').read()
i='<div id="pr"><button data-p="gentle">Gentle'
assert h.count(i)==1;h=h.replace(i,'<div id="pr"><button data-p="movie">Movie set</button><button data-p="gentle">Gentle')
assert h.count('min="0" max="100"')==3;h=h.replace('min="0" max="100"','min="-30" max="100"')
assert h.count('<script src="game.js"')==1,re.findall('<script.*',h)
open('/home/user/game-plan/puppet-3d/index.html','w').write(h.replace('<script src="game.js"','<script src="solid.js"></script><script src="game.js"'))

w=open('/home/user/game-plan/puppet-demo/world.js').read()
for a,b in(("solid('home',home.x,home.y-.85,4.15,.9)","solid('home',home.x,home.y-1.65,4.15,1.7)"),("y>home.y-2.2-m","y>home.y-3.8-m")):
    assert w.count(a)==1,a;w=w.replace(a,b)
open('/home/user/game-plan/puppet-3d/world.js','w').write(w)
