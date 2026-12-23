# SHADE's lines. Run last, after JOIN3/join.py, WHY, START and the rest:  python3 patch.py <game folder>
# Copies src/shade.js and src/light.js in and adds them to the page right after weather.js. In gl.js only the glow can now be skipped; in ui.js the screen button moves to the Graphics page. Both join the engine through GL.patch, GL.uni, GL.fx and GL.end,
# and those texts of gl.js that it builds on are checked here, so a change there is noticed.
import sys,shutil,os
g=sys.argv[1];miss=0
def sub(f,*ps):
    global miss
    p=g+'/'+f;t=open(p).read();hit=[(a,b) for a,b in ps if t.count(a)==1]
    if len(hit)!=1: print('!!',f,[t.count(a) for a,b in ps],ps[0][0][:80]);miss+=1;return
    open(p,'w').write(t.replace(*hit[0]))
def need(f,a):
    global miss
    n=open(g+'/'+f).read().count(a)
    if n!=1: print('!! needs once',f,n,a[:80]);miss+=1
W='<script src=src/weather.js></script>'
sub('index.html',(W,W+'<script src=src/shade.js></script><script src=src/light.js></script>'))
# glow switched off costs nothing (SPEED's engine does that by itself)
if 'pv.glow===0' not in open(g+'/src/gl.js').read():
    sub('src/gl.js',("const [b0,b1,b2,b3]=F.bf,s=F.bs;p=P.down;","const [b0,b1,b2,b3]=F.bf,s=F.bs;if(!GL.noglow){p=P.down;"))
    sub('src/gl.js',("gl.uniform2f(p.u.px,0,1/s[i][1]);gl.drawArrays(gl.TRIANGLES,0,3)}\n","gl.uniform2f(p.u.px,0,1/s[i][1]);gl.drawArrays(gl.TRIANGLES,0,3)}}\n"))
sub('src/ui.js',("{const N=['Screen: sharp pixels','Screen: soft','Screen: old TV'];b(N[GL.crt]||N[1],e=>{GL.screen((GL.crt+1)%3);e.target.textContent=N[GL.crt]})}",""))
for a in ["uniform vec3 fadeC;"," c+=texture(b1,su).rgb*.42+texture(b2,su).rgb*.4;"," vec2 v=uv-.5;c*=1.-vig","void main(){vec2 q=vec2[6](vec2(0,0),vec2(1,0),vec2(0,1)","void main(){\n if(mode>1.5&&mode<2.5&&vF.z<-.5)","void main(){vec4 a=texture(gC,uv)"," vec3 lit=am*ao+su*(.35+.65*ndl)"," // sunbeams:","*b*fall*ray*(","if(GL.fx)GL.fx(sp,k+24,s,X,Y,o)","sp[k+11]=o.a===undefined?1:o.a","GL.uni&&GL.uni('sp',gl,p.u,H)","GL.uni&&GL.uni('comb',gl,p.u,H)"]: need('src/gl.js',a)
for f in('shade.js','light.js'): shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),f),g+'/src/'+f)
print('SHADE faults',miss);sys.exit(miss>0)
