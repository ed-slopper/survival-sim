# py calm_fix.py <game folder>: small calm zoom that stays, even screen lines, sharper dots, quieter ground
import sys
D=sys.argv[1]+'/src/'
def edit(f,*rs):
    s=open(D+f,encoding='utf8',newline='').read()
    for a,b,n in rs:
        assert s.count(a)==n,(f,s.count(a),a[:80]);s=s.replace(a,b)
    open(D+f,'w',encoding='utf8',newline='').write(s)
s=open(D+'water.js',encoding='utf8',newline='').read()
i=s.index('// with water in the hands the picture comes closer');j=s.index('let nearT=-9;function closer(');k=s.index('\n',j);nl='\r\n' if s[k-1]=='\r' else '\n'
new="""// the picture comes a little closer when you aim: water in the hands, a press on something, or standing still with the mouse on something near.
// It stays there until you have walked on for a while without aiming. Water lost through the fingers lets go at once
let near1=0,nAt=-9,nWalk=0,nX=0,nY=0,nMx=0,nMy=0,nStill=0,nCup=0;
const aimsAt=(l,m)=>{const o=Game.over;if(!o||l!==G.land&&!l.deep||Math.hypot(o.wx-m.x,o.wy-m.y)>5)return false;return!!(!l.deep&&(l.live[o.i]||l.plots.has(o.i)||o.i+l.W<l.N&&l.live[o.i+l.W])||Game.thing(o))};
function closer(z,dt){dt=mn(.1,mx(0,dt||0));const m=G.me,l=L(),st=Math.hypot(m.x-nX,m.y-nY);nX=m.x;nY=m.y;if(G.time<nAt||st>3){near1=0;nAt=-9;nWalk=0}else nWalk+=st;
 const mv=Math.hypot(mouse.x-nMx,mouse.y-nMy)>2;nMx=mouse.x;nMy=mouse.y;nStill=st>.002?0:nStill+dt;const cup=G.cup>0;
 if(cup||(mouse.down||mv&&nStill>.45)&&!UI.open&&aimsAt(l,m)){near1=1;nAt=G.time;nWalk=0}
 else if(nCup&&flicking())near1=0;else if(near1&&G.time-nAt>5&&nWalk>7)near1=0;
 nCup=cup||nCup&&flicking();const want=Game.demo||Game.busy||!near1?1:mx(1,mn(1.22,GL.w/(14*TS),GL.h/(11*TS)));z=lerp(z,want,1-Math.exp(-dt*(want>z?3:1.8)));return Math.abs(z-want)<.002?want:z}""".replace('\n',nl)
s=s[:i]+new+s[k-(1 if nl=='\r\n' else 0):]
open(D+'water.js','w',encoding='utf8',newline='').write(s)
edit('gl.js',
 # lines and colour stripes as strong as without the zoom, however close the picture is
 ('uniform float scale,fade,vig,sat;','uniform float scale,sb,fade,vig,sat;',1),
 ('if(scale<2.5)k*=.5;','k*=(sb<2.5?.5:.75)*sb*sb/(scale*scale);',2),
 ('if(scale>2.5){int m','if(sb>2.5){int m',2),
 ('crt>1?1.:.27);}return c;}','(crt>1?1.:.16)*sb/scale);}return c;}',2),
 ('gl.uniform1f(p.u.scale,zs);gl.uniform1f(p.u.fade','gl.uniform1f(p.u.scale,zs);gl.uniform1f(p.u.sb,scale);gl.uniform1f(p.u.fade',1),
 # each dot runs less into the next
 ('hk=crt>1?1.75:2.5;','hk=crt>1?1.75:4.;',1),('GL.crt>1?1.75:2.5','GL.crt>1?1.75:4.',1),
 ('w=exp(-mix(4.2,2.6,l)*d*d)','w=exp(-(crt>1?mix(4.2,2.6,l):mix(6.4,4.6,l))*d*d)',2),
 # less haze, dull colours are no longer pushed up the most
 ('sat*(1.+.34*(1.-clamp','sat*(1.+.12*(1.-clamp',1),
 # the ground steps back behind what stands on it
 (' o=vec4(c,1);}`;\nconst DOWN'.replace('\n',nl),' if(g.a<.2){float gy=dot(c,vec3(.3,.59,.11));c=mix(vec3(gy),c,.87)*.88;}\n o=vec4(c,1);}`;\nconst DOWN'.replace('\n',nl),1))
edit('light.js',("(texture(b1,su).rgb*.42+texture(b2,su).rgb*.4)*mT.z","(texture(b1,su).rgb*.3+texture(b2,su).rgb*.24)*mT.z",1),
 # top and bottom of the picture stay sharp
 ("v('haze')?.55:0","0",1))
# fog lies thinner, and hardly at all where you stand
edit('weather.js',("min(.86,d*(.58+w1.z*.3)))","min(.86,d*(.58+w1.z*.3))*.62*smoothstep(.2,.52,length((gl_FragCoord.xy/res-.5)*vec2(1.,.85))))",1))
