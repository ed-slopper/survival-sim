# py zoom_fix.py <game folder>: the picture comes closer while there is water in the hands
import sys
D=sys.argv[1]+'/src/'
def edit(f,*rs):
    s=open(D+f,encoding='utf8',newline='').read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    open(D+f,'w',encoding='utf8',newline='').write(s)
edit('gl.js',
 ("GL.crt=1;try{","""// how close the picture is, 1 as always. Only the last step stretches, round the middle. sx, sy: from the drawing to the screen, ux, uy: back
GL.zoom=1;GL.sx=v=>{const h=innerWidth/GL.scale/2;return((v-h)*GL.zoom+h)*GL.scale};GL.sy=v=>{const h=innerHeight/GL.scale/2;return((v-h)*GL.zoom+h)*GL.scale};GL.ux=x=>{const h=innerWidth/GL.scale/2;return(x/GL.scale-h)/GL.zoom+h};GL.uy=y=>{const h=innerHeight/GL.scale/2;return(y/GL.scale-h)/GL.zoom+h};
GL.crt=1;try{"""),
 ("const two=GL.crt>0&&hdr;","const zs=scale*GL.zoom,zx=GL.cv.width/scale*(1-1/GL.zoom)/2,zy=GL.cv.height/scale*(1-1/GL.zoom)/2,two=GL.crt>0&&hdr;"),
 ("bind(p.u.t,F.o,0);gl.uniform1f(p.u.scale,scale);gl.uniform1f(p.u.offx,e.cam[0]-cx)","bind(p.u.t,F.o,0);gl.uniform1f(p.u.scale,zs);gl.uniform1f(p.u.offx,e.cam[0]-cx+zx)"),
 ("gl.uniform2f(p.u.off,e.cam[0]-cx,e.cam[1]-cy);gl.uniform1f(p.u.scale,scale)","gl.uniform2f(p.u.off,e.cam[0]-cx+zx,e.cam[1]-cy+zy);gl.uniform1f(p.u.scale,zs)"))
edit('main.js',
 ("const s=GL.scale,wx=(mouse.x/s+this.cam[0])/TS,wy=(mouse.y/s+this.cam[1])/TS","const wx=(GL.ux(mouse.x)+this.cam[0])/TS,wy=(GL.uy(mouse.y)+this.cam[1])/TS"),
 (" draw(dt){const l=L(),m=G.me,t=G.time,vw=GL.w,vh=GL.h;"," draw(dt){const l=L(),m=G.me,t=G.time,vw=GL.w,vh=GL.h;GL.zoom=typeof Water!=='undefined'?Water.closer(GL.zoom,dt):1;"))
edit('input.js',
 ("mouse.x=((m.x+aim[0])*TS-Game.cam[0])*k","mouse.x=GL.sx((m.x+aim[0])*TS-Game.cam[0])"),
 ("mouse.y=((m.y+aim[1])*TS-Game.cam[1])*k","mouse.y=GL.sy((m.y+aim[1])*TS-Game.cam[1])"))
edit('start.js',("rd((S.kT.x*TS-Game.cam[0])*GL.scale-15)","rd(GL.sx(S.kT.x*TS-Game.cam[0])-15)"),("rd(((S.kT.y-2.9)*TS-Game.cam[1])*GL.scale)","rd(GL.sy((S.kT.y-2.9)*TS-Game.cam[1]))"))
edit('wild.js',("(bu.x*TS-Game.cam[0])*GL.scale+'px'","GL.sx(bu.x*TS-Game.cam[0])+'px'"),("((bu.y-2.9)*TS-Game.cam[1])*GL.scale+'px'","GL.sy((bu.y-2.9)*TS-Game.cam[1])+'px'"))
edit('water.js',
 ("function gone(){","""// with water in the hands the picture comes closer, so you see where it will land. It stays a moment after the pour, and never shows less than about seven steps round you
let nearT=-9;function closer(z,dt){if(G.time<nearT)nearT=-9;if(G.cup>0||flicking())nearT=G.time;const want=Game.demo||Game.busy||G.time-nearT>.55?1:mx(1,mn(1.6,GL.w/(14*TS),GL.h/(11*TS)));z=lerp(z,want,1-Math.exp(-mn(.1,mx(0,dt||0))*(want>z?5:3.4)));return Math.abs(z-want)<.004?want:z}
function gone(){"""),
 ("pour,hands,pace,","pour,hands,closer,pace,"))
# the drop shows bare ground only: over a plant it would hide what you aim at
edit('water.js',("if(o&&!l.water[o.i]&&!l.solid[o.i]&&!Game.thing(o))","if(o&&!l.water[o.i]&&!l.solid[o.i]&&!l.live[o.i]&&!l.plots.has(o.i)&&!Game.thing(o))"))
