# the lines of the old screen: a little stronger, and exactly as strong at every zoom
import sys
p=sys.argv[1]+'/src/gl.js';s=open(p,encoding='utf8',newline='').read()
def r(a,b,n):
    global s
    assert s.count(a)==n,(s.count(a),a);s=s.replace(a,b)
r("cos(6.2831853*(gl_FragCoord.y-.5)/sb),k=(crt>1?.12:.06)*sqrt(sb/scale);k*=sb<2.5?.4:.75;","cos(6.2831853*(gl_FragCoord.y-.5)/max(3.,floor(sb+.5))),k=crt>1?.18:.09;",2)
r("(crt>1?.32:.08)*sqrt(sb/scale))","(crt>1?.3:.08))",2)
open(p,'w',encoding='utf8',newline='').write(s)
