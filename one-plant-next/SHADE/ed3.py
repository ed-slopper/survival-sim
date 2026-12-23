s=open('shade.js').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
r("K:0,S:[0,0,1],runs:0}","K:0,S:[0,0,1],runs:0,haze:1,beam:1,dust:0}")
# map: second value, how much of the air before a spot has the sun in it
r("uniform vec2 st;void main(){int k;float zz;vec2 f;vec3 P=place(org+gl_FragCoord.xy*px,k,zz,f);P.xy+=f;o=vec4(clamp(clear(P,n,st.x,st.y)*8.+.5,0.,1.),0,0,1);}",
"uniform vec2 st;uniform int air;void main(){int k;float zz;vec2 f;vec3 P=place(org+gl_FragCoord.xy*px,k,zz,f);P.xy+=f;float a=0.,s=1.2;for(int i=0;i<air;i++){vec3 A=P+vec3(0.,s,s);float top=hAt(A.xy);if(A.z>top)a+=smoothstep(-.02,.02,clear(A,22,.8,.11));s+=1.6+float(i)*.7*(6./float(air));}\n o=vec4(clamp(clear(P,n,st.x,st.y)*8.+.5,0.,1.),a/max(1.,float(air)),0,1);}")
r("tex=(w,h,four,lin,d)","tex=(w,h,four,lin,d)")
r("gl.uniform1i(PM.u.n,q>1?64:40);","gl.uniform1i(PM.u.n,q>1?64:40);gl.uniform1i(PM.u.air,me.beam>1?6:me.beam>0?3:0);")
r("M={w,h,px,t,f:fb(t),sun:null}","M={w,h,px,t,f:fb(t),sun:null,air:me.beam}")
r("const S=me.S,sx=S[0]/S[2]","if(M.air!==me.beam){M.air=me.beam;M.sun=null}const S=me.S,sx=S[0]/S[2]")
r("float lit9=1.,hz9=0.;vec4 a=texture(gC,uv)`]","float lit9=1.,hz9=0.;vec4 a=texture(gC,uv)`]")
r("uniform vec3 hE,hF;\n","uniform vec3 hE,hF;uniform vec4 hB;uniform float hH9;\n")
r("' if(hz9>0.)c=mix(c,hF,hz9);\\n // sunbeams:'","""` if(hz9>0.)c=mix(c,hF,hz9*hH9);
 // the air between you and the ground: where the sun gets through past the cliffs it shows as shafts, best seen against ground in the shade
 if(hB.x>.004){float ar=texture(hM,(p+.5-hO.xy)/hO.zw).g;c+=beam9(p,ar,lit9,hB)*sunC;}
 // sunbeams:`""")
r("""`;
const V0=`#version""","""// light in the air. ar: how much of the air here has sun in it, hb: x how dusty it is, yz the way the light runs across the picture, w time
vec3 beam9(vec2 p,float ar,float lit,vec4 hb){vec2 n=vec2(-hb.z,hb.y);float q=dot(p,n),l=dot(p,hb.yz);float v=vn(vec2(q/31.,l/900.+hb.w*.013))*.6+vn(vec2(q/11.+40.,l/500.-hb.w*.02))*.4;
 float m=vn(p/vec2(70.,38.)+vec2(hb.w*.03,0.));v=smoothstep(.3,.72,v)*.75+.25;float b=ar*v*(.65+.7*m)*hb.x*mix(1.,.38,lit);b=(floor(b*26.+bayer(p)*.95))/26.;return vec3(1.05,.93,.76)*b;}
`;
const V0=`#version""")
r("gl.uniform3f(u.hE,...me.eye);","""{const dx=me.S[0],dy=me.S[1]-me.S[2],q=Math.hypot(dx,dy)||1;gl.uniform4f(u.hB,me.beam?me.dust*Math.min(1,me.K*1.2):0,dx/q,dy/q,H.time%4096);gl.uniform1f(u.hH9,me.haze?me.haze>1?1:.7:0)}gl.uniform3f(u.hE,...me.eye);""")
r("me.K=clamp(e.sunK);","me.K=clamp(e.lightK===undefined?e.sunK:e.lightK);me.dust=.1+.5*Math.min(1,e.ray*1.3)+.35*Math.min(1,e.mist)+(s.day?.2*(1-smo(.1,.6,s.up)):0);")
r("e.sunS=[-s.x*cot","if(s.day)e.ray*=.45;e.sunS=[-s.x*cot")
r("gl.uniform1i(u.hN,GL.q>0?48:16)","gl.uniform1i(u.hN,GL.q>0?48:8)")
r("P.z+=(vH*aTf.y+aEx.y)/16.;","if(hN>9)P.z+=(vH*aTf.y+aEx.y)/16.;")
r("if(!s.day)e.sunK*=g}","if(!s.day)e.sunK*=g}")
open('shade.js','w').write(s)
