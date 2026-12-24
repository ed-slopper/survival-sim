# the old screen: its lines and its softness belong to the glass, not to the picture, so they stay the same however close you are; and all of it lighter
import sys
p=sys.argv[1]+'/src/gl.js';s=open(p,encoding='utf8',newline='').read()
def r(a,b,n):
    global s
    assert s.count(a)==n,(s.count(a),a);s=s.replace(a,b)
r("w=exp(-(crt>1?mix(4.2,2.6,l):mix(6.4,4.6,l))*d*d)","w=exp(-(crt>1?mix(5.2,3.6,l):mix(6.8,5.2,l))*z2*d*d)",2)
r("vec3 tube2(vec2 p){","vec3 tube2(vec2 p){float z2=pow(scale/sb,1.4);",1)
r("vec3 tube(vec2 p){vec2 q=p-.5,b=floor(q),f=q-b;vec3 a=vec3(0);float n=0.,hk=crt>1?1.75:4.;","vec3 tube(vec2 p){float z2=pow(scale/sb,1.4);vec2 q=p-.5,b=floor(q),f=q-b;vec3 a=vec3(0);float n=0.,hk=(crt>1?2.6:4.4)*z2;",1)
r("e=.5+.5*cos(6.2831853*fy),k=crt>1?.34:.18;k*=(sb<2.5?.5:.75)*sb*sb/(scale*scale);","e=.5+.5*cos(6.2831853*(gl_FragCoord.y-.5)/sb),k=(crt>1?.12:.06)*sqrt(sb/scale);k*=sb<2.5?.4:.75;",1)
r("e=.5+.5*cos(6.2831853*f.y),k=crt>1?.34:.18;k*=(sb<2.5?.5:.75)*sb*sb/(scale*scale);","e=.5+.5*cos(6.2831853*(gl_FragCoord.y-.5)/sb),k=(crt>1?.12:.06)*sqrt(sb/scale);k*=sb<2.5?.4:.75;",1)
r("(crt>1?1.:.16)*sb/scale)","(crt>1?.32:.08)*sqrt(sb/scale))",2)
r("gl.uniform1f(p.u.hk,GL.crt>1?1.75:4.)","gl.uniform1f(p.u.hk,(GL.crt>1?2.6:4.4)*Math.pow(GL.zoom,1.4))",1)
open(p,'w',encoding='utf8',newline='').write(s)
