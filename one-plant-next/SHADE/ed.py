s=open('shade.js').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
r("W,H,P:tex(W,H,1,0,A),H9:h2,H:tex(W,h2,0,1,Z)","W,R:H,P:tex(W,H,1,0,A),H:tex(W,h2,0,1,Z)")
r("gl.uniform2f(u.hZ,T.W,T.H)","gl.uniform2f(u.hZ,T.W,T.R)")
r("min(1.,floor(vK*4.+bayer(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)+cam)*.95)/4.)*.94","clamp(vK,0.,1.)*.94")
a=s.index(" [' vec3 lit=am*ao+su*(.35+.65*ndl)'"); b=s.index(" [' // sunbeams:'")
s=s[:a]+r""" [' vec3 lit=am*ao+su*(.35+.65*ndl)',` if(hK>.001){bool sp9=g.a>.5;Spot h;h.sun=1.;h.sky=1.;h.face=-1.;h.bounce=0.;h.far=0.;h.deep=0.;h.up=0.;h.wall=false;h.stands=sp9&&a.a<.95;
  if(h.stands){h.sun=a.a/.94;h.face=1.;}
  else if(!sp9||a.a<.985){int k;float zz;vec2 of;vec3 P=place(p+.5,k,zz,of);vec4 V=texture(hV,(p+.5)/16./hZ);vec2 bl=V.gb*2.-1.;h.wall=k>0&&sp9;h.up=zz;
   vec2 w=p+.5+rag9(p);h.sun=clamp((texture(hM,(w-hO.xy)/hO.zw).r-.5)/8./${PEN}+.5,0.,1.);h.sky=V.r;vec3 S=normalize(hD);
   if(k==1&&sp9){vec2 ow=-bl;h.face=dot(normalize(vec3(ow.x*1.1+n.x*.95,max(.45,ow.y*1.5)*nz,.16-n.y*.8)),S);h.sky=min(1.,V.r*1.75);
    vec2 q=(vec2(p.x+hS.x*zz*16.,p.y+zz*16.+hS.y*zz*16.)-cam+.5)/res;sh=q9>0&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&hS.y<0.?texture(gS,vec2(q.x,1.-q.y)).r:0.;}   // what stands before a wall throws its shadow up it
   else if(k==2&&sp9){h.face=dot(normalize(vec3(normalize(of+1e-4)*.9+n.xy*.6,.5)),S);sh=0.;}
   else if(sp9)sh=s.r;
   h.bounce=max(0.,-dot(bl,S.xy));h.far=length((P.xy-hE.xy)*vec2(.5,1.));h.deep=max(0.,hE.z-P.z);}
  look9(h,p,am,su,ndl,lit9,hz9);}
 vec3 lit=am*ao+su*(.35+.65*ndl)`],
"""+s[b:]
r("uniform vec3 hE,hF;\n","uniform vec3 hE,hF;\n`+SPOT+me.look+`\n")
r("const V0=`#version","""// ---- what is known about one point of the picture, in plain numbers that belong to no style
const SPOT=`
struct Spot{float sun;     // 1 the sun reaches it, 0 it does not; between: the soft edge, narrow near what throws the shade, wide far from it
 float sky;                // how much open sky it sees, 0..1
 float face;               // how squarely the sun meets a wall here, -1..1
 float bounce;             // how much of what it sees is wall with the sun on it, 0..1
 float far,deep,up;        // tiles from you, tiles below you, tiles above the foot of its wall
 bool wall,stands;};       // part of a wall; a thing that stands (its sun was asked at its own foot)
`;
// ---- the look, the one part that knows how the game is painted. Set Shade.look to another text before the engine starts to get another style.
// rag9: how far the edge of a shade may wander at this pixel. look9: turns a Spot into light. am light from all round, su the sun's, ndl how it falls, lit how sunny (0..1), hz share of haze
me.look=`
vec2 rag9(vec2 p){return q9>0?floor(vec2(vn(p/5.)+vn(p/2.3+7.)-1.,vn(p/6.+30.)+vn(p/2.1+3.)-1.)*3.+.5):vec2(0);}
float step9(float v,float n,float by){return min(1.,floor(clamp(v,0.,1.)*n+by*.95)/n);}
void look9(Spot h,vec2 p,inout vec3 am,inout vec3 su,inout float ndl,inout float lit,inout float hz){float by=bayer(p);vec3 cool=vec3(.80,.94,1.22);
 lit=step9(h.sun,4.,by);if(h.wall){lit*=step9(smoothstep(-.02,.2,h.face),4.,by);ndl=clamp(floor(clamp(h.face,0.,1.)*7.+by*.7)/7.*1.5-.12,-.2,1.25);}
 float k=step9(smoothstep(.12,1.,h.sky),14.,by);
 vec3 b=su*vec3(1.05,.72,.5)*h.bounce*(h.wall?.18:.62)*hK*(1.-.5*lit);
 am=am*mix(cool,vec3(1),lit)*(h.stands?1.:mix(.55,1.04,k))+b;su*=mix(1.,lit,hK);
 hz=step9(min(.45,clamp(h.deep/12.,0.,1.)*.3+smoothstep(9.,34.,h.far)*.2+(h.wall?smoothstep(3.,14.,h.up)*.07:0.)),16.,by);}
`;
const V0=`#version""")
open('shade.js','w').write(s)
