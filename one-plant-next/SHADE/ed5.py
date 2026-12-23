s=open('light.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r("const READY={colour:1,eyes:1,beams:1,haze:1,cliff:1,plant:1,glow:1,refl:1,mist:1,wind:1};","const READY=Object.fromEntries(LIST.map(a=>[a[0],1]));")
# numbers for the shaders
r("U={a,x}}","""const n=v('bounce');if(!n)B.ok=0;
 let w=null;if(e.sky)try{w=Season.at(G.land)}catch(x){}const nt=e.sky?clamp(1.15-(e.sunC[0]+e.sunC[1])*1.35):0;
 // the moon: with it, night light comes from one side and throws shade; without it, night is only dim
 if(e.sky&&nt>0){const q=v('moon')?1+.55*nt:1-.55*nt;e.sunC=e.sunC.map((z,i)=>z*lerp(1,q*(v('moon')?[.82,.98,1.16][i]:1),nt));if(v('moon'))e.amb=e.amb.map((z,i)=>z*lerp(1,[.86,.92,1][i],nt))}
 breath(e,w);U={a,x,A:[n?1:0,v('water'),v('wet'),v('leaves')],B:[v('tiny'),v('air'),v('moon')?nt:0,v('haze')],C:[w?clamp(w.dust*1.5+(1-w.hum)*.5):.3,w?clamp((w.temp-16)/12)*clamp(w.day)*(1-w.cloud*.7):0,w?clamp(w.day):0,e.sky?0:1]}}""")
r("// ================= before each picture","""// ================= flames. They are never quite still: strength, reach and place of every warm lamp that throws shade wander a little, so the shadows do too
const li0=GL.light,near=(t,s)=>vnoise(t,s)*.65+vnoise(t*2.7,s+9)*.35;
GL.light=(x,y,r,c,k=1,cast=0,h=22)=>{if(c&&k>0&&c[0]>.85&&c[1]<.82&&c[1]>.25&&c[2]<c[1]*.8&&r<260&&v('fire')){const s=(x*.071+y*.113)%97,t=G.time,soft=G.softSky?.4:1,a=(near(t*5.2,s)-.5)*soft;k*=1+a*.34;r*=1+a*.12;if(cast){x+=(near(t*3.4,s+20)-.5)*5*soft;y+=(near(t*3.9,s+40)-.5)*3*soft;h*=1+a*.3}}return li0(x,y,r,c,k,cast,h)};
// breath in the cold
let bt9=0;function breath(e,w){const m=G.me;if(!v('air')||!m||!w||w.temp>4||UI.open||Game.demo||G.time<bt9)return;bt9=G.time+(m.mv?1.5:2.6);const d=m.dir===2?(m.flip?-1:1):0;for(let i=0;i<4;i++)Juice.bit({x:m.x+d*.35+(Math.random()-.5)*.12,y:m.y+.05,z:1.25+Math.random()*.1,vx:d*(.35+Math.random()*.3)+w.wind[0]*.5,vy:0,vz:.12+Math.random()*.12,g:-.03,c:i%2?'#dfe8f2':'#c4d2e2',w:i?1:2,l:.7+Math.random()*.6})}
// colour thrown about: a very small, very soft copy of the last picture. What is bright and coloured in it lends its colour to what lies round it
const B={ok:0};
const blurF=`uniform sampler2D t;uniform vec2 px;in vec2 uv;out vec4 o;void main(){vec3 s=texture(t,uv).rgb*.2;float w[3]=float[3](.2,.13,.07);for(int i=0;i<3;i++){vec2 d=px*(float(i)*1.6+1.4);s+=(texture(t,uv+d).rgb+texture(t,uv-d).rgb)*w[i];}o=vec4(min(s,vec3(1.6)),1);}`;
GL.hook.air.push((gl,H,fb)=>{if(!v('bounce'))return;const w=Math.max(8,H.w>>3),h=Math.max(8,H.h>>3);if(!B.p)B.p=H.prog(H.FSV,H.HEAD+blurF);if(B.w!==w||B.h!==h){if(B.t)for(const[t,f]of B.t){gl.deleteTexture(t);gl.deleteFramebuffer(f)}B.t=[0,1].map(()=>{const t=H.tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR);return[t,H.fbo(t)]});B.w=w;B.h=h}
 gl.useProgram(B.p.p);gl.bindVertexArray(H.empty);gl.viewport(0,0,w,h);for(const[to,from,x,y]of[[1,H.data.o,1.6/w,0],[0,B.t[1][0],0,1.6/h]]){gl.bindFramebuffer(gl.FRAMEBUFFER,B.t[to][1]);H.bind(B.p.u.t,from,0);gl.uniform2f(B.p.u.px,x,y);gl.drawArrays(gl.TRIANGLES,0,3)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,H.w,H.h);B.cam=H.cam.slice();B.ok=1});
// ================= before each picture""")
r("const ADD={out:s=>swap(s,[[","""const COMB_=`
uniform vec4 lA,lB,lC;uniform sampler2D bT,dA9,tT9;uniform vec2 bO;
float lum9(vec3 c){return dot(c,vec3(.3,.59,.11));}
float net9(vec2 q,float t){q+=vec2(vn(q*.6+t*.3),vn(q*.6+20.-t*.26))*1.5;float a=abs(vn(q+t*.22)-vn(q*1.13-t*.2+31.));return smoothstep(.085,.0,a);}
`;
const ADD={comb:s=>swap(s,[['void main(){float lit9=1.',COMB_+'void main(){float lit9=1.'],
 [' if(isLf>0.&&q9>0){',' if(isLf>0.&&q9>0&&lA.w>0.){'],
 // thin parts and veins let more of the sun through than the rest, and the rim of a crown before the sun burns
 ['lit+=su*vec3(.95,1.15,.35)*th*low*.8*mix(.4,1.,cl);','float vl=lum9(a.rgb),vq=clamp((vl-.2)*3.2,0.,1.);vec2 sd=normalize(sunD.xy+1e-4);float rm=lA.w>1.?1.-step(.64,texture(gN,uv+vec2(sd.x,-sd.y)*2./res).a):0.;lit+=su*vec3(.95,1.15,.35)*(th*low*(.45+.8*vq)+rm*(.25+low*.6)*(.4+.6*vq))*mix(.4,1.,cl);'],
 [' vec3 lit=am*ao+su*(.35+.65*ndl)',` // small stones and cracks: what is lower than its neighbour on the sunny side lies in that neighbour's shade
 if(lB.x>0.&&g.a<.62&&(isSp<.5||a.a>.95&&a.a<.985)&&(g.a<.2||isSp>.5)){vec2 sd=normalize(sunD.xy+1e-4);vec2 st=vec2(sd.x,-sd.y)/res;float h0=lum9(a.rgb),h1=lum9(texture(gC,uv+st).rgb),h2=lB.x>1.?lum9(texture(gC,uv+st*2.).rgb):h1,h3=lB.x>1.?lum9(texture(gC,uv-st).rgb):h0;float ls=1.35-sunD.z,sd2=clamp((max(h1,h2*.93)-h0-.035)*5.,0.,1.),rm=clamp((h0-min(h1,h3)-.03)*4.,0.,1.);su*=1.-.5*sd2*ls+.32*rm*ls;am*=1.-.16*sd2;}
 // colour lent by the neighbours
 if(lA.x>0.){vec3 gi=texture(bT,uv+bO).rgb;float mg=min(gi.r,min(gi.g,gi.b));gi=gi-mg*.8;L+=gi*.85*(isSp>.5?.7:1.);}
 vec3 lit=am*ao+su*(.35+.65*ndl)`],
 // wet ground and wet rock: the sky lies on it in long smears, and every lamp runs down it
 [' c = g.a<.2?'.replace('c = g','c=g'),` if(lA.z>0.&&gl9>.03&&g.a<.2){float sm=vn(vec2(p.x/9.+n.x*2.,p.y/2.3));sm=floor(smoothstep(.42,.75,sm)*3.+bayer(p)*.9)/3.;c*=1.-.2*gl9;c+=(am*vec3(.55,.72,1.)*.34+su*.1)*sm*gl9;float dr=smoothstep(.6,.86,vn(vec2(p.x/1.6,p.y/6.-time*.5)));c+=L*(.16+.7*dr)*gl9*.55;}
 c=g.a<.2?`],
 [' if(g.a>.2&&g.a<.3){float sk',` if(lA.y>0.&&g.a>.2&&g.a<.3&&g.b<.5){ // clear water: shallow parts show the bed, bent by the surface, with light playing on it; deep parts keep the colour of the sky
  float dp=clamp((.56-a.g)/.27,0.,1.);vec2 b=p+floor(n*7.+vec2(sin(p.y*.35+time*1.3),0.)*.8);float st=vn(b/vec2(5.,3.6)+9.),s2=vn(b/vec2(2.3,1.7)+40.);vec3 bed=mix(vec3(.38,.36,.3),vec3(.62,.56,.42),step(.55,st)*.6+step(.62,s2)*.4);
  c=mix(c,bed*mix(vec3(.62,.86,.86),vec3(.3,.55,.62),dp)*lit,.5*(1.-dp)*(1.-dp*.4));
  float nt=net9(b/vec2(15.,10.),time);if(lA.y>1.)nt=max(nt,.6*net9(b/vec2(9.,6.)+50.,time*1.2));nt=floor(nt*3.+bayer(p)*.8)/3.;c+=(su*lit9*(1.-sh)*.75+L*.45)*nt*(1.-dp*.75);
  c+=am*vec3(.5,.75,1.)*.16*dp*step(.55,vn(vec2(p.x/19.+time*.1,p.y/3.5)));
  if(lB.z>.2){vec2 q=p-floor(cam*.94)+floor(n*3.);float sr=h21(q);if(sr>.9965){float tw=.55+.45*sin(time*(1.+fract(sr*991.)*2.)+sr*4e3);c+=vec3(.75,.85,1.)*tw*lB.z*(.35+.65*dp);}}}
 // and the same light, thrown up onto what stands at the bank
 else if(lA.y>1.&&isSp>.5||lA.y>1.&&g.a<.2){vec2 wt=p/16.;float wv=max(texture(dA9,(wt+vec2(0.,.9))/size).g,texture(dA9,(wt+vec2(0.,1.9))/size).g);if(wv>.5&&texture(dA9,wt/size).g<.5){float nt=net9(p/vec2(13.,8.)+7.,time*1.1);c+=a.rgb*(su*lit9*.55+L*.3)*floor(nt*2.+bayer(p)*.9)/2.;}}
 if(g.a>.2&&g.a<.3){float sk`],
 // specks in the air: seen only where light falls on them, pushed about by whoever walks through
 [' if(mist>.01)',` if(lB.y>0.){vec4 T9=texture(tT9,uv);vec2 ps=(T9.rg-.5)*T9.b*T9.a*vec2(-26.,26.);for(int i=0;i<(lB.y>1.?3:1);i++){float fi=float(i),sz=38.+fi*17.;vec2 dv=vec2(time*(5.+fi*3.)*(.4+lC.x),time*(1.6-fi*1.1))+vec2(sin(time*.5+fi*2.),cos(time*.37+fi))*6.;vec2 q=p-cam*(-.05-.05*fi)+dv+ps*(1.+fi*.4);vec2 ce=floor(q/sz);float r1=h21(ce+fi*37.),r2=h21(ce+71.+fi*13.);if(r1<.35+.4*lC.x){vec2 at=floor(vec2(r2,fract(r1*77.))*(sz-4.)+2.+vec2(sin(time*.9+r1*50.),cos(time*.7+r2*50.))*2.),d=floor(q-ce*sz)-at;
   if(d==vec2(0.)||r2>.8&&d==vec2(1.,0.)){float tw=.6+.4*sin(time*1.7+r1*90.);vec3 pc=lC.w>.5?vec3(.7,1.,.86):r2>.55?vec3(1.,.9,.55):vec3(1.,.95,.85);c+=pc*(su*lit9*.5+L*.75)*tw;}}}}
 if(mist>.01)`]]),
out:s=>swap(s,[[""")
r("['uniform vec3 fadeC;','uniform vec3 fadeC;uniform vec3 mS,mH;uniform vec4 mT;'],","""['uniform vec3 fadeC;','uniform vec3 fadeC;uniform vec3 mS,mH;uniform vec4 mT;uniform vec4 mX;'],
 // hot air over bare ground: far strips of it swim. Then the strips nearest to and farthest from you lose their sharpness a little
 ['p+=off;vec3 c;','p+=off;if(mX.x>.02){float q=floor(p.y),am=smoothstep(.45,.95,uv.y)*mX.x;p.x+=floor(sin(q*.42-mX.y*4.2)*sin(q*.093+mX.y*1.1)*am*2.1+.5);}vec3 c;'],
 [' c*=mT.w;' if False else ' c+=texture(b1,su).rgb*.42+texture(b2,su).rgb*.4;',' if(mX.z>0.){float e9=smoothstep(.36,.5,abs(uv.y-.5))*mX.z;if(e9>.01){vec2 d=vec2(1.6,1.6)/res;vec3 z=texture(t,su+d).rgb+texture(t,su-d).rgb+texture(t,su+vec2(d.x,-d.y)).rgb+texture(t,su+vec2(-d.x,d.y)).rgb;c=mix(c,z*.25,e9*.75);}}\\n c*=mT.w;if(mT.z>0.)c+=(texture(b1,su).rgb*.42+texture(b2,su).rgb*.4)*mT.z;'],""".replace("' c*=mT.w;' if False else ",""))
r(" [' c+=texture(b1,su).rgb*.42+texture(b2,su).rgb*.4;',' c*=mT.w;if(mT.z>0.)c+=(texture(b1,su).rgb*.42+texture(b2,su).rgb*.4)*mT.z;'],\n","")
r("if(k==='out'&&u.mT){","""if(k==='comb'&&u.lA){const q=U||{A:[0,0,0,0],B:[0,0,0,0],C:[0,0,0,0]};if(!no1)no1=H.tex(1,1,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,g.NEAREST,new Uint8Array(4));g.uniform4f(u.lA,B.ok&&B.t?q.A[0]:0,q.A[1],q.A[2],q.A[3]);g.uniform4f(u.lB,...q.B);g.uniform4f(u.lC,...q.C);
 for(const[n,t,i]of[['bT',B.ok&&B.t?B.t[0][0]:no1,6],['dA9',H.data.dA||no1,7],['tT9',H.touch||no1,8]])if(u[n])H.bind(u[n],t,i);g.activeTexture(g.TEXTURE0);if(u.bO)g.uniform2f(u.bO,B.cam?(H.cam[0]-B.cam[0])/H.w:0,B.cam?-(H.cam[1]-B.cam[1])/H.h:0)}
 if(k==='out'&&u.mT){if(u.mX){const q=U&&U.C||[0,0,0,0];g.uniform4f(u.mX,v('air')?q[1]*.9:0,H.time%600,v('haze')?.55:0,0)}""")
r("let still=0;","let still=0,no1=null;")
open('light.js','w').write(s)
