import re
S='/home/user/game-plan/picture-book/';D='/home/user/game-plan/puppet-demo/'
s=open(S+'game.js').read()
def R(a,b,n=1):
    global s
    c=s.count(a)
    if c<1 or(n and c!=n):raise SystemExit('NOT FOUND %d %r'%(c,a[:90]))
    s=s.replace(a,b)
# ---- the look
i=s.index('// ---------- THE LOOK');j=s.index("const C3=a=>")
s=s[:i]+'''// ---------- THE LOOK: a puppet stage. Cotton snow, white lamps, crisp shadows, a painted sky
const LOOK={
 mist:[.74,.84,.93],near:[.86,.89,.95],dark:[.93,.95,1],
 shadow:[.15,.22,.40],
 hole:[.42,.285,.20],
 shallow:[.50,.72,.84],deep:[.16,.38,.58],glint:[.95,.98,1.],foam:[.96,.98,1.],
 land:[[.885,.915,.965],[.93,.95,.985],[.84,.885,.95],[.90,.92,.95],[.85,.90,.97]],
 bare:[.90,.93,.975],stub:[.90,.91,.93],clay:[[.86,.87,.90],[.74,.68,.64]],path:[[.80,.85,.93],[.74,.80,.90]],bed:[.30,.20,.14],shore:[.86,.91,.97],
 grass:[[.89,.92,.96],[.885,.89,.89],[.90,.88,.83],[.85,.90,.87],[.80,.88,.96],[.93,.95,.99]], // none, meadow, gold, clover, blue, silver
 kinds:[0,[1,1,1],[1,1,1],[1,1,1],[.62,.88,1.3],[1.2,1.24,1.4]],
 blades:[[1.02,1.01,1],[.96,.96,.97],[1.06,1.05,1.02],[.98,1,.98]],
 coat:[0,[1,1,1],[1.08,1,.82],[.94,1.03,.88],[.80,.93,1.08],[1.12,1.13,1.16]]
};
'''+s[j:]
R('book.view','puppet.view',0);R('roll.tries','puppet.tries',0)
R(".92*smoothstep(.25,1.5,k)*(.45+.55*smoothstep(.4,1.6,k))",".62*smoothstep(.55,1.6,k)")
# ---- the sky: a flat painted cloth, hills cut from card, all made here
i=s.index('const SKY=');j=s.index('// the ground. tM:')
s=s[:i]+'''const SKY=H1+COM+`uniform sampler2D tD;uniform float hz;out vec4 o;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float trees(float x,float n,float s){float a=0.;for(int k=0;k<2;k++){float q=x*n+float(k)*.5,i=floor(q),f=abs(fract(q)-.5),r=h1(vec2(i,s+float(k)));if(r>.35)a=max(a,(.45+.55*r)*max(0.,1.-f*(3.4+.35*sin(f*70.))));}return a;}
void main(){vec2 p=gl_FragCoord.xy;float bx=(p.x-uS.z)/uP.z,m=min(uS.x,uS.y),y=(p.y-hz+uB*bx*bx*uP.z)/m;vec2 u=vec2((p.x-uS.x*.5)/m,y);
 float w=texture(tD,u*vec2(.55,1.5)+.2).g-.5,w2=texture(tD,u.yx*vec2(3.1,.7)).g-.5;float t=clamp(y*1.25+w*.30+w2*.12,0.,1.);
 vec3 c=mix(vec3(.50,.71,.83),vec3(.22,.48,.68),smoothstep(0.,.35,t));c=mix(c,vec3(.075,.27,.48),smoothstep(.3,.95,t));c*=1.+.10*w2;
 vec2 g=u*13.,k=floor(g);float r=h1(k);if(r>.80&&y>.14){vec2 q=vec2(h1(k+3.),h1(k+7.))*.6+.2;float d=length(g-k-q);c=mix(c,vec3(1.,.98,.92),smoothstep(.055,.03,d*(1.4-r*.5)));}
 float md=length(u-vec2(.62*min(1.2,uS.x/uS.y*.55),min(.44,(uS.y-hz)/m*.62)));c=mix(c,vec3(.97,.95,.88)*(1.+.12*w),smoothstep(.062,.058,md));
 for(int i=0;i<3;i++){float f=float(i),x=u.x*(1.-.12*f)+uP.x*(.004+.004*f)+f*3.7,hh=.135-.036*f+.040*sin(x*2.3+f)+.018*sin(x*5.1+f*2.);float tr=trees(x,8.+3.*(2.-f),f*9.)*(.050+.016*f);vec3 hc=mix(vec3(.60,.75,.87),vec3(.84,.91,.97),f*.5);
  if(y<hh+tr&&y>hh-.012)c=mix(vec3(.22,.42,.50),vec3(.20,.42,.38),f*.5)*(1.+.5*smoothstep(.0,1.,(y-hh)/.06));if(y<hh)c=hc*(1.-.16*smoothstep(hh-.012,hh-.10,y)+.06*w);}
 o=vec4(c,1);}`;
'''+s[j:]
# ---- the ground
R("vec3 g=tc.rgb*(1.+.13*(w2.g-.5)*2.+.16*(wb.x+wf.y));","vec3 g=tc.rgb*(1.+.05*(w2.g-.5)*2.+.05*(wb.x+wf.y));")
R("float dug=smoothstep(.0,.05,-z)*(1.-wat)","float dug=smoothstep(.07,.12,-z+wf.x*.03)*(1.-wat)")
R("vec2 q1=L*vec2(1.,-.62)/7.3,q2=vec2(-L.x,-L.y*.62)/11.9+.37;","vec2 q1=vec2(L.x,-L.y)/2.72,q2=vec2(-L.y*.6+L.x*.8,L.x*.6+L.y*.8)/3.9+.37;")
R("ky=texture(tT,q1*.9).g*2.;","ky=texture(tT,q1).g*2.;")
i=s.index(" float l=mix(gg,ky,bare);");j=s.index(" g*=mix(vec3(1),vec3(.62,.6,.62)")
s=s[:i]+''' float lum=dot(tc.rgb,vec3(.33)),sn=smoothstep(.45,.75,lum)*(1.-dug);float l=mix(gg,ky,bare);l=1.+(l-1.)*mix(1.,mix(.52,.24,bare),sn);g=mix(g,${C3(LOOK.hole)},dug);g*=mix(vec3(1),vec3(.90,.95,1.03),clamp((1.-l)*1.6,0.,1.)*sn)*l;
 {vec2 q=L*9.,i=floor(q);float h=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5),tw=fract(h*91.7+uP.x*.35+uP.y*.27);vec2 c0=vec2(fract(h*57.),fract(h*131.))*.6+.2;g+=step(.86,h)*smoothstep(.75,1.,tw)*smoothstep(.17,.06,length(q-i-c0))*sn*.5*smoothstep(7.,2.,abs(d));} // glitter in the snow
'''+s[j:]
R("g*=mix(vec3(1),vec3(.62,.6,.62),smoothstep(.1,.8,m.b)*(1.-wat));","g*=mix(vec3(1),mix(vec3(.60,.58,.60),vec3(.80,.87,.95),sn),smoothstep(.1,.8,m.b)*(1.-wat));")
i=s.index("float ln=wall*smoothstep(.45");j=s.index(" if(wat>.5){float T=floor(uP.w*7.)/7.;")
s=s[:i]+"}\n"+s[j:]
R("floor(uP.w*7.)/7.","floor(uP.w*6.)/6.")
R("g*=mix(.6,1.1,smoothstep(.3,1.,nl));","g*=mix(.80,1.04,smoothstep(.2,1.,nl));")
i=s.index(" g*=1.-.3*(1.-smoothstep(1.,3.2+uS.y*.002,e));");j=s.index("float a=clamp(e*.5+.5,0.,1.);o=vec4(g*a,a);}`;")
s=s[:i]+" g=mix(g,mistC,mist(d)*.8);"+s[j:]
R("g*=1.+z*.45;g*=1.-.5*wall*(.75-.45*clamp(rim*1.6,-1.,1.));","g*=1.+z*.30;g*=1.-mix(.55,.30,sn)*wall*(.75-.45*clamp(rim*1.6,-1.,1.));")
R("if(d<r&&!W.inPond(px,py,.1))f(j*MW+i)","if(d<r+.05&&!W.inPond(px,py,.1))f(j*MW+i,d)")
R("shape(x,y,r,k=>{if(Ht[k]>-22*n)Ht[k]=-22*n});","shape(x,y,r,(k,d)=>{const q=Math.round(-22*n*clamp((r+.05-d)/.17));if(Ht[k]>q)Ht[k]=q});")
R("Math.round(10+(1-e)*150)","Math.round(14+(1-e)*150)")
R("const q=t.q;put(sha,t.x,t.y,t.w,t.h*t.sy","if(Ht[mi(t.x,t.y)]<-5)continue;const q=t.q;put(sha,t.x,t.y,t.w,t.h*t.sy")
# ---- the cards
R("max(mist(d),.62*k*max(0.,sin(ti)))","max(mist(d)*.75,.22*k*max(0.,sin(ti)))")
i=s.index("float b=(sh==0?textureLod(t0,u,4.)");j=s.index("} // only its foot")
s=s[:i]+"c*=1.-k*.90;"+s[j:]
s=re.sub(r"float pr=texture\(tD,p/uS\.y\*5\.\)\.r,k=0\.;","float k=0.;",s);R("c.rgb*=1.+${LOOK.paper.toFixed(3)}*(pr-.5);","")
R("if(sh>9){vec4 c=sh==10?texture(t0,u):texture(t1,u);c*=.92;","if(sh>9){vec4 c=sh==10?texture(t0,u):texture(t1,u);")
R("vec2(.5,.42)*h*cos(ti)-vec2(0.,h*sin(ti))","vec2(.62,-.30)*h*cos(ti)-vec2(0.,h*sin(ti))")
R("float r=length(q0)+(texture(tD,p/uS.y*1.3).g-.5)*.4,a=(1.-smoothstep(.55,.9,r))*f.x*.42;","float r=length(q0),a=(1.-smoothstep(.45,.98,r))*f.x*.40;")
R("float r=length(q0)+(texture(tD,p/uS.y*1.1).g-.5)*.25;","float r=length(q0);")
R("vec3(1.,.93,.66)","vec3(.98,.80,.25)");R("vec3(.62,.22,.12)","vec3(.78,.16,.16)")
R("float n=texture(tD,p/uS.y*1.9).g;a*=f.x*(.34+.2*n);","a*=f.x*.40;")
# ---- the pictures of the ground
R("const m=await img('c.webp'),T=LITE===2?384:768,k=T/768;","const m=await img('c.webp'),T=LITE===2?256:512;");R("g.drawImage(m,0,0,1536,768,0,0,T*2,T)","g.drawImage(m,0,0,1024,512,0,0,T*2,T)")
i=s.index(" for(const[i,x,wr]of[[3,0,true],[4,512,false]])");j=s.index(" // paper grain and soft clouds")
s=s[:i]+" m.src='';\n"+s[j:]
R("// paper grain and soft clouds of tone, made here","// soft clouds of tone, made here")
R("if(u[UN[i]])gl.uniform1i","if(u[UN[i]]&&tex[i])gl.uniform1i")
R("u.mistC&&gl.uniform3f(u.mistC,...LOOK.mist)","u.mistC&&gl.uniform3f(u.mistC,...LOOK.mist)") if "u.mistC&&gl.uniform3f(u.mistC,...LOOK.mist)" in s else None
# ---- four stages of the plant
s=re.sub(r"\b([pq])\.s===2",r"\1.s===3",s);s=re.sub(r"\b([pq])\.s<2",r"\1.s<3",s);R("q.s===3){q.w=0","q.s===3){q.w=0")
s=re.sub(r"for\(const\[x,y,s\]of(\[\[.*?\]\])\)plant\(x,y,s\);",lambda m:"for(const[x,y,s]of"+re.sub(r",2\]",",3]",m[1]).replace(",1]",",2]").replace(",0]",",1]").replace("[31.6,64.3,1]","[31.6,64.3,0]")+")plant(x,y,s);",s)
# ---- the second animal is a hen
s=re.sub(r"beast\(SHEETS\.s\.cowS.*?\)\];","beast('hen',39,62.8,1,[1,1,1]),beast('goat',24,62.6,.8,[.80,.68,.58])];",s)
# ---- on twos: limbs, places of animals and leaning change twelve times a second, the eye and the ground glide
R("if(tk!==tick){tick=tk;","if(tk!==tick){tick=tk;{const p=me.pq||0;me.pq=me.ph;if(me.go>0&&(p<.5)!==(me.ph<.5))snd('step');for(const g of G.beasts){g.qx=g.x;g.qy=g.y;g.qh=g.ph}}")
R("k==='stone')","k==='step'){puff(2300+Math.random()*700,.9,.075,.07,0);puff(900,.8,.09,.06,.02)}else if(k==='stone')")
i=s.index("F=me.act>0?(me.hold");j=s.index(";mv.push({y:me.y,me:1});",i)
s=s[:i]+"at=G.t-(me.t0||0),jig=n=>{const v=Math.sin(Math.floor(G.t*3)*12.9+n)*43758.5;return v-Math.floor(v)>.5},F=me.act>0&&me.face==='side'?(me.do==='dig'||me.do==='fill'?(at<.17||at>.5?'E':'D'):me.do==='water'?'W':'A'):me.go>0?Math.floor((me.pq||0)*4)%4:jig(1)?'T':'S',mp=pic(me.face+F)"+s[j:]
R("const p=pic(g.k+(g.go?Math.floor(g.ph*4):'S'))","const p=pic(g.k+(g.go?Math.floor((g.qh||0)*4)%4:g.eat>0?(Math.floor(G.t*4)&1?'E':'F'):jig(g.r*9+g.sp)?'T':'S'))")
R("n=g.eat>0?(Math.floor(G.t*4)&1?.955:.985):1;","n=1,gx=g.qx??g.x,gy=g.qy??g.y;")
i=s.index("n=1,gx=g.qx");j=s.index("\n",i);b=s[i:j].replace("mv.push({y:g.y","mv.push({y:gy").replace("thing(o,g.x,g.y","thing(o,gx,gy").replace("mi(g.x,g.y)","mi(gx,gy)").replace("put(sha,g.x,g.y","put(sha,gx,gy").replace("g.eat>0?-.05*(g.flip?-1:1):0","0")
s=s[:i]+b+s[j:]
R("const wt=Math.floor(G.t*8)/8,","const wt=0,TB=Math.floor(G.t*6),trem=z=>{const v=Math.sin(TB*3.7+z*17.3)*9871.3;return(Math.floor((v-Math.floor(v))*3)-1)},")
R("Math.sin(wt*1.6+p.x*3)*.03","trem(p.x)*.012")
R("Math.sin(wt*1.7+c.x*.5+c.z*.2)*.05","trem(c.z)*.02")
R("t.tree?Math.sin(wt*.9+t.z)*.006:t.soft?Math.sin(wt*1.7+t.x*.5+t.z*.2)*.045:0","t.tree?trem(t.z)*.0025:t.soft?trem(t.z)*.014:0")
R("TI=t.stay?0:tilt(rise(t,d,t.tree||t.wall||t.home,t.z||0))","TI=t.stay?0:twos(t,rise(t,d,t.tree||t.wall||t.home,t.z||0))")
R("LEAN+tilt(rise(c,d,0,c.z))","LEAN+twos(c,rise(c,d,0,c.z))")
R("let hw=5,ease=1;","const twos=(t,r)=>{if(t.tk!==tick||t.tl===undefined){t.tk=tick;t.tl=tilt(r)}return t.tl};let hw=5,ease=1;")
R("const lay=t=>{t.r=0;","const lay=t=>{t.r=0;t.tl=undefined;")
# the can is in the hand now
i=s.index(" if(me.act>0&&me.do==='water'){const c=pic('iWater')");j=s.index("\n",i);s=s[:i]+s[j+1:]
# shadows of trees and rocks, contact under wide things
R("else if(t.rock||t.wall||t.home){}","else if(t.tree){mark(7,x+.25,y-.1,wd*.62,wd*.22,1);if(t.r>=.6&&d<V.dh*.8)put(sha,x,y,wd,ht,q,bend,0,TI,1-Math.max(0,cover)*.6,0,flip)}else if(t.rock){mark(7,x+.1,y,wd*.95,wd*.32,1);put(sha,x,y,wd,ht,q,0,0,TI,1,0,flip)}else if(t.wall)mark(7,x,y+.15,wd*.98,1.5,.9);else if(t.home)mark(7,x,y+.1,wd*.8,1.1,.8);")
R("mark(7,x+wd*.06,y+.03,wd*.95,wd*.36,1)","{mark(7,x+wd*.04,y+.02,wd*.8,wd*.26,.7);if(d<6)put(sha,x,y,wd,ht,q,bend,0,TI,.8,0,flip)}")
R("lerp(1,.45,ss(.6,4.6,-d))","lerp(1,.86,ss(.6,4.6,-d))",0)
R("G.lamp>G.t?.06:0","0");R("p.glow=p.s===3?.05:0;","p.glow=0;");R("f.k==='spark'?.1:0","0")
# crumbs
R("k:'stone'+(i%3),clod:.13+Math.random()*.14","k:i%3?'bit1':'bit0',clod:.6+Math.random()*.7");R("k:'stone1',clod:.07","k:'bit2',clod:.45");R("f.clod&&f.k[0]==='s'?[.62,.42,.3]:WH","WH")
# tints of the grass kinds
R("const GT=LOOK.blades;","const GK=LOOK.kinds.map(k=>k&&LOOK.blades.map(b=>b.map((v,i)=>v*k[i])));");R("GT[c.z*7&3]","GK[k][c.z*7&3]")
# flakes, few, each with its own place over the land
i=s.index(" G.count=far.n+near.n+sha.n;")
s=s[:i]+''' {const f=pic('flake'),T=Math.floor(G.t*12)/12;for(let i=0;i<46;i++){const a=Math.sin(i*91.7)*4375.8,b=Math.sin(i*37.3+2)*9631.4,ra=a-Math.floor(a),rb=b-Math.floor(b),z=5.2-((T*(.42+.3*ra)+i*1.37)%5.2),X=ra*16+Math.sin(T*.7+i)*.25,Y=rb*11,x=me.x-8+((X-me.x)%16+16)%16,y=me.y-9+((Y-me.y)%11+11)%11,k=.5+.7*rb;put(near,x,y,f.W*k,f.H*k,f.q,0,0,0,1,0,0,WH,z)}}
'''+s[i:]
s=s.replace("Opening the book ","Setting the stage ");R("cv.style","cv.style",0)if"cv.style"in s else None
i=s.find("LOOK.vignette")
if i>0:a=s.rfind(";",0,i)if s.rfind(";",0,i)>s.rfind("\n",0,i)else s.rfind("\n",0,i);b=s.index(";",i);s=s[:a+1]+s[b+1:]
for k in re.findall(r"LOOK\.(\w+)",s):
    if not re.search(r"\b"+k+r":",s[:2600]):print('LOOK missing',k)
open(D+'game.js','w').write(s)
# ---- the land
w=open(S+'world.js').read()
def Q(a,b):
    global w
    if a not in w:raise SystemExit('WORLD '+a[:80])
    w=w.replace(a,b)
Q("flat(dry?'gTd':'gT',x,y+.05,s*(sm?.92:1.08),nt&1);","");w=re.sub(r"add\(dry\?'kTd'.*?foot:1\}\);","",w);w=re.sub(r"add\(dry\?'kR1':'kR0'.*?foot:1\}\);","",w);Q("flat('gW',x,y+.3,s,f,.62);","");w=re.sub(r"add\('kW'\+i.*?foot:1\}\);","",w)
w=re.sub(r"flat\('gY'.*?\);","",w,1);w=re.sub(r"add\('kT0',home\.x.*?foot:1\}\);add\('kT1'.*?foot:1\}\);","",w)
Q("door:-1.05","door:-1.21");Q("'rust'","'grey'");Q("k==='grey'&&x<40","k==='grey'&&x<40")
Q("side2=[[38.6,63.4],[31,65.6],[23,64.6],[17,62]]","side2=[[38.6,63.4],[31,65.6],[23,64.6],[17,62]],side3=[[30.4,57.4],[32.4,59.3],[37.4,60.4]]");Q("dP(side2,x,y)+.12)","dP(side2,x,y)+.12,dP(side3,x,y)+.2)")
Q("for(let i=0;i<150;i++){const x=rr(2,78),y=rr(32,84)","for(let i=0;i<0;i++){const x=rr(2,78),y=rr(32,84)")
Q("return{W,H,path","""// stepping stones on the ways
{let n=0;for(const[P,st]of[[path,1.02],[side3,.86],[side,1.1],[side2,1.1]])for(let i=1,c=0;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(;c<L;c+=st){const t=c/L,x=a[0]+(b[0]-a[0])*t+rr(-.16,.16),y=a[1]+(b[1]-a[1])*t+rr(-.08,.08);if(noise(x/3,y/3)>.34||P===side3)flat('step'+(n++%3),x,y,rr(.85,1.15),n&1,.8)}c-=L}}
return{W,H,path""")
open(D+'world.js','w').write(w)
h=open(S+'index.html').read()
for a,b in(('Storybook','Stage'),('Picture book','Puppet land'),('Opening the book','Setting the stage'),('#dcc08a','#cfe0ee'),('#3b2414','#27405c'),('#efe0b6cc','#ffffffcc'),('#efe0b6','#ffffff'),('#f3cf7e','#ffe08a'),('59,36,20','30,50,80'),('#f1e4bffa','#f7fafffa'),('241,228,191','255,255,255'),('#a4502c','#c23a34'),('#e4a94e','#ffe08a'),("Georgia,'Times New Roman',serif","-apple-system,'Helvetica Neue',Arial,sans-serif")):h=h.replace(a,b)
h=re.sub(r"#v\{.*?\}\n","",h);h=h.replace('<div id="v"></div>','')
open(D+'index.html','w').write(h)
print('patched',len(s),len(w))
