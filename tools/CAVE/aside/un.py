def E(f,L):
    t=open(f,encoding='utf8').read()
    for o,n in L:
        assert t.count(o)==1,(f,t.count(o),o[:80]);t=t.replace(o,n)
    open(f,'w',encoding='utf8').write(t)
E('part2.js',[("tiles(s);made.set(key,s);return s}\nfunction space","made.set(key,s);if(UN())UN().fit(s);tiles(s);return s}\nfunction space"),
("function move(s,m,dx,dy){","function move(s,m,dx,dy){if(UN()&&UN().moving&&m===G.me)return;"),
("Juice.sound('stone');return true}\n if(hy(hits","Juice.sound('stone');return true}\n if(UN()&&UN().hard(s,x,y)){Juice.sound('stone');Juice.dust(x,y+.2,3,s.D[3]);return true}\n if(hy(hits"),
("Juice.sound('crumble');Juice.dust(X,Y+.3,18,s.D[2]);return true}","Juice.sound('crumble');Juice.dust(X,Y+.3,18,s.D[2]);if(UN())UN().took(s,X,Y);return true}"),
("if(day){if(p.n<3)p.n++}else fade(p);","if(day){if(p.n<3)p.n++}else fade(p);if(UN())UN().below(c,p);"),
])
E('part1.js',[("em:()=>0};","em:()=>0},UN=()=>typeof Under!=='undefined'?Under:null;")])
E('part3.js',[("PA.draw(l,w);","PA.draw(l,w);if(UN())UN().draw(l,w);")])
E('part4.js',[("init(){tie();PA.init();","init(){tie();PA.init();if(UN())UN().init();"),
("PA.morning(l);","PA.morning(l);if(UN())UN().earthDay(l);"),
("  if(!l.cave)return null;const[ex,ey]=l.E","  if(!l.cave)return null;if(UN()){const u=UN().find(l,o);if(u)return{...u,own:S,name:'',sub:''}}const[ex,ey]=l.E"),
("if(X.t==='cpit')digPit(l,X.q);","if(X.t==='uon'||X.t==='uoff')UN().act(l,X);else if(X.t==='cpit')digPit(l,X.q);"),
("if(scene){ride(dt);return}","if(scene){ride(dt);return}if(UN())UN().tick(l,dt);")])
t=open('shader.js',encoding='utf8').read()
def r(o,n):
    global t
    assert t.count(o)==1,(t.count(o),o[:60]);t=t.replace(o,n)
r("uniform vec3 str[6];uniform float grav;","uniform vec3 str[6];uniform float grav;uniform vec4 zn[4];uniform vec3 zc[4];")
r("void main(){\n vec2 p=floor(vec2(uv.x","// a flood laid bare: its colour takes over, light and shade stay\nvec3 Z(vec3 c,vec2 p,float k){for(int i=0;i<4;i++)if(zn[i].w>.5){float d=length((p-zn[i].xy)*vec2(1.,1.1))/zn[i].z+(vn(p/13.+float(i)*9.)-.5)*.5+(vn(p/4.)-.5)*.16;if(d<1.)c=mix(c,zc[i]*(dot(c,vec3(.33))*1.5+.035),smoothstep(1.,.84,d)*k);}return c;}\nvoid main(){\n vec2 p=floor(vec2(uv.x")
r("hh=h/48.*.19;o0=vec4(c*(1.12-u*.12),1.-gloss)","hh=h/48.*.19;o0=vec4(Z(c,p,l<8.?.86:.2)*(1.12-u*.12),1.-gloss)")
r("\n o0=vec4(c,1.-gloss);o1=vec4(normalize(nrm).xy*.5+.5,em,0.);}`;","\n o0=vec4(Z(c,p,.66),1.-gloss);o1=vec4(normalize(nrm).xy*.5+.5,em,0.);}`;")
open('shader.js','w',encoding='utf8').write(t)
