# CAVE's own lines. Run after join.py (and after START, WATER, RUINS or before them, the order does not matter):  python3 patch.py <game folder>
# puts src/cave.js in place too
import sys,shutil,os
g=sys.argv[1];miss=0
def sub(f,a,b):
    global miss
    p=g+'/'+f;t=open(p).read();c=t.count(a)
    if c!=1: print('!!',f,c,a[:80]);miss+=1;return
    open(p,'w').write(t.replace(a,b))
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cave.js'),g+'/src/cave.js')
M='src/main.js';L='src/gl.js'
sub('index.html','<script src=src/main.js></script>','<script src=src/cave.js></script><script src=src/main.js></script>')
# asked first, so that the pit and the holes win over what lies under the hand
sub(M,"MODS=()=>[","MODS=()=>[typeof Cave!=='undefined'&&Cave,")
# the picture knows when it is a cave, and a dark place has no warm lamp round you
sub(M,"GL.end(W9({","GL.end(W9({cave:l.cave||0,")
sub(M,"Math.max(Space.dim*1.1,l.deep?","l.dark?0:Math.max(Space.dim*1.1,l.deep?")
# caves have their own ground: same place in the line, one pass, cheaper than open land
sub(L,"let p=P.ground;full(p,F.g,cw,ch);","const cv9=e.cave&&GL.caveSrc&&F.cF;if(cv9&&!P.cave)P.cave=prog(FSV,HEAD+NOISE+GL.caveSrc);let p=cv9?P.cave:P.ground;full(p,F.g,cw,ch);if(cv9)bind(p.u.cF,F.cF,6);")
sub(L,"for(const k of['dirt','grass','cold','salt','dark'])gl.uniform3fv(p.u[k],e.pal[k]);","for(const k of['dirt','grass','cold','salt','dark'])if(p.u[k])gl.uniform3fv(p.u[k],e.pal[k]);if(p.u.vein){gl.uniform4fv(p.u.vein,e.pal.vein);gl.uniform3fv(p.u.str,e.pal.str);gl.uniform1f(p.u.grav,e.pal.grav);}")
# light does not pass through earth: every lamp asks the shape of the cave
sub(L,"uniform sampler2D gN,gS;out vec4 o;","uniform sampler2D gN,gS,cF;uniform float cK;uniform vec2 cS,cam;uniform int N8;out vec4 o;")
sub(L," float q=a*ndl*sh;q=mix(q,",""" if(cK>.5&&vL.w<90.){float fh=g.a<.2?g.a/.19*48.:6.;vec2 b=p+cam+vec2(0.,fh+1.),v=vL.xy+cam-b;if(g.a>=.5&&(texture(cF,(b-vec2(0.,9.))/16./cS).r-.5)*96.<-1.)b.y-=9.;else if(g.a>=.5)for(int i=0;i<4;i++){float s=(texture(cF,b/16./cS).r-.5)*96.;if(s<-1.)break;b.y+=max(s,0.)+3.;}vec2 lp=vL.xy+cam+vec2(0.,vL.w*.8);for(int i=0;i<2;i++)lp.y+=max((texture(cF,lp/16./cS).r-.5)*96.+3.,0.);v=lp-b;float len=length(v),t=4.+4.*fract(sin(dot(floor(b),vec2(12.99,78.23)))*437.58);v/=max(len,1.);float lo=1.;for(int i=0;i<N8;i++){if(t>len-3.)break;float s=(.5-texture(cF,(b+v*t)/16./cS).r)*96.;lo=min(lo,smoothstep(-2.5-t*.03,1.5+t*.09,s));if(lo<.02)break;t+=max(s*.85,2.8);}sh*=lo;}
 float q=a*ndl*sh;q=mix(q,""")
sub(L,"gl.uniform1i(p.u.N9,[10,16,24][GL.q]);","gl.uniform1i(p.u.N9,[10,16,24][GL.q]);bind(p.u.cF,F.cF||F.dC0,2);gl.uniform1f(p.u.cK,cv9?1:0);gl.uniform2f(p.u.cS,e.size[0],e.size[1]);gl.uniform1i(p.u.N8,[8,12,18][GL.q]);")
# the way down keeps the sound of the land above it: no new music
sub('src/sound.js',"if(this.hot>0)return'hunt';if(d){","if(this.hot>0)return'hunt';if(d&&!d.cave&&!d.dark){")
print('faults',miss);sys.exit(miss>0)
