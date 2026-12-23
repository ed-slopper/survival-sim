import re
s=open('shade.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r("if(live&&a[k-13]>=.98)a[k-13]=o.par||(o.z||0)>=9e5?3:o.flat&&(o.z||0)<=-5e4?2:1}","if(live&&(o.par||(o.z||0)>=9e5))a[k-10]+=OFF*3;else if(live&&o.flat&&(o.z||0)<=-5e4)a[k-10]+=OFF}")
r("U={P:10,","OFF=TAU*1000,U={P:10,")   # a full turn a thousand times over: the same picture, and a note to the shader
r("&&aFx.w<2.5){if(aFx.w>1.5)vK=8.;","&&aTf.z<9e3){if(aTf.z>3e3)vK=8.;")
r("off=vec2(0,.72)","off=vec2(0,1.1)"); r("vec2(e+.72,0)","vec2(e+1.1,0)"); r("vec2(-e-.72,0)","vec2(-e-1.1,0)"); r("vec2(0,-e-.72)","vec2(0,-e-1.1)")
r("H:tex(W,h2,0,1,Z)","H:tex(W*2,h2*2,0,1,worn(Z,W,h2))")
r("function read(l){","""// the plan is made of square tiles, walls are not: at twice the size every line wanders a little and each spot takes the height most of its surroundings have
function worn(Z,W,H){const w=W*2,h=H*2,o=new Uint8Array(w*h),c=new Uint8Array(256),x9=[0,.8,-.8,0,0,.6,-.6,.6,-.6],y9=[0,0,0,.8,-.8,.6,.6,-.6,-.6],S=(x,y)=>Z[(y<0?0:y>=H?H-1:y|0)*W+(x<0?0:x>=W?W-1:x|0)];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=i/2+.25,y=j/2+.25,v=S(x,y);if(S(x-2,y)===v&&S(x+2,y)===v&&S(x,y-2)===v&&S(x,y+2)===v&&S(x-1.6,y-1.6)===v&&S(x+1.6,y+1.6)===v&&S(x-1.6,y+1.6)===v&&S(x+1.6,y-1.6)===v){o[j*w+i]=v;continue}
  const X=x+(vnoise(x/2.1,y/2.1+5)-.5)*1.3,Y=y+(vnoise(x/2.1+50,y/2.1)-.5)*1.3;let b=v,n=0;for(let k=0;k<9;k++){const q=S(X+x9[k],Y+y9[k]);if(++c[q]>n){n=c[q];b=q}}for(let k=0;k<9;k++)c[S(X+x9[k],Y+y9[k])]=0;o[j*w+i]=b}return o}
function read(l){""")
r("(s.day?[1.12,1.06,.96][i]:1)","(s.day?[1.05,1.03,1][i]:1)"); r("[.34,.08,-.12][i]","[.3,.12,-.04][i]")
r("me.dust=.1+.5*","me.dust=.07+.36*"); r("vec3 cool=vec3(.80,.94,1.22)","vec3 cool=vec3(.86,.96,1.17)")
open('shade.js','w').write(s)
l=open('light.js').read()
a=l.index("const MOOD=[["); b=l.index("];",a)+2
l=l[:a]+"const MOOD=[[0,[.76,.86,1.24],[.88,.97,1.14],.94,.10],[4.8,[.8,.85,1.2],[.94,.96,1.1],.95,.06],[6.3,[.94,.88,1.14],[1.08,.98,.9],1.02,.05],[8.2,[.94,.97,1.08],[1.04,1.01,.93],1.0,.1],[12,[.95,.99,1.06],[1.01,1.01,.99],1.02,.15],[15.5,[.95,.97,1.07],[1.03,1.01,.94],1.02,.12],[18,[.93,.87,1.12],[1.12,1,.82],1.07,.12],[19.5,[.85,.77,1.22],[1.14,.88,.93],1.06,.1],[21,[.76,.82,1.24],[.9,.94,1.15],.97,.1],[24,[.76,.86,1.24],[.88,.97,1.14],.94,.10]];"+l[b:]
open('light.js','w').write(l)
v=open('t/view.cjs').read()
v=v.replace("s[4]=s[2]-7}","s[4]=s[2]-10}").replace("for(const s of S){","for(const s of S){if(s[0]==='page'){await p.evaluate(()=>{document.querySelectorAll('body>*').forEach(e=>e.style.visibility='');UI.menu('Graphics');Game.frame(1/30)});await p.screenshot({path:D+'page.png'});await p.evaluate(()=>UI.menu(null));continue}")
open('t/view.cjs','w').write(v)
