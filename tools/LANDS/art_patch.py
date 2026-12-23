# the lines for the files RENDER owns: src/art.js and src/main.js (draw)
import sys
R=sys.argv[1]
def ed(f,reps):
    s=open(R+f).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('/src/art.js',[("dryArt=(l,key,fn)=>l.deep||!(l.pop<8)?","liveAt=(l,x,y,r=2)=>{let g=0,n=0;for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(l.in(x+a,y+b)){const i=l.I(x+a,y+b);if(l.solid[i]||l.floor[i])continue;g+=l.green[i];n++}return n>0&&g/n>.4},dryArt=(l,key,fn,x,y,r)=>l.deep||(x===undefined?!(l.pop<8):liveAt(l,x,y,r))?")])
ed('/src/main.js',[
("()=>churchBack(G.churchLv))","()=>churchBack(G.churchLv),p.x,p.y,8)"),
("()=>wallPiece('side',p.v%7))","()=>wallPiece('side',p.v%7),p.x,p.y)"),
("()=>wallPiece('front',p.v%12))","()=>wallPiece('front',p.v%12),p.x,p.y)"),
("()=>buriedWindow(p.v%6))","()=>buriedWindow(p.v%6),p.x,p.y)"),
("l.pop<8&&!l.deep?dryArt(l,'face'+(ok||gl?1:0),()=>PROPS.face(ok||gl?1:0)):prop('face',ok||gl?1:0)","dryArt(l,'face'+(ok||gl?1:0),()=>PROPS.face(ok||gl?1:0),p.x,p.y)"),
("()=>podArt(l.part>.05?1:0))","()=>podArt(l.part>.05?1:0),px,py,4)"),
("GL.sprite(prop(p.t,v),X,Y,{solid:p.t!=='pebbles'","GL.sprite(p.t==='rock'||p.t==='column'?dryArt(l,p.t+v,()=>PROPS[p.t](v),p.x,p.y):prop(p.t,v),X,Y,{solid:p.t!=='pebbles'"),
])
