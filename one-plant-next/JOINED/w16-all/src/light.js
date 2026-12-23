'use strict';
// ---------- the look of the light: every effect has a name, a strength (Pace.v: 0 off, 1 light, 2 full) and a box on the Graphics page. Loaded after shade.js.
// Colour mood and Eyes adjusting live in the very last drawing step; the others are switches on what the engine, shade.js and weather.js already know how to do
const Light=(()=>{
const LIST=[['colour','Colour mood','Gold mornings, white noons, violet dusk, blue nights'],['eyes','Eyes adjusting','Bright light dazzles for a moment, the dark opens slowly'],['beams','Light beams','Sun coming past cliffs and trees, seen in the air'],['bounce','Bounced colour','Bright things colour what stands beside them'],['water','Real water','You see into it, and light plays on the bed'],['wet','Wet surfaces','Mud shines after rain, puddles mirror'],['leaves','Glowing leaves','The sun shines through thin leaves'],['tiny','Tiny shadows','Every stone and crack has its own shade'],['air','Living air','Dust, pollen and embers drift by'],['moon','Moonlight','Night has its own light and shadows'],['haze','Distance haze','Far and deep things sink into the air'],['fire','Dancing firelight','Flames flicker, and so do the shadows'],
 ['cliff','Cliff shadows','Walls throw their true shadow'],['plant','Plant shadows','And so does all that stands'],['glow','Glow','A soft shine round bright things'],['refl','Reflections','Water mirrors what stands beside it'],['mist','Mist','Morning mist and fog'],['wind','Wind in plants','Leaves and grass move']];
const READY=Object.fromEntries(LIST.map(a=>[a[0],1]));
const P_=()=>typeof Pace!=='undefined'&&Pace.v?Pace:null,own={};
// how strong an effect is right now
const v=id=>{const p=P_();if(p)return p.v[id]===undefined?2:p.v[id];return own[id]===false?0:2};
const sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
// ================= colour mood. [hour of the sky table, tint of the dark parts, tint of the bright parts, colourfulness, contrast]
const MOOD=[[0,[.86,.94,1.12],[.93,1,1.07],.56,.10],[4.8,[.8,.85,1.2],[.94,.96,1.1],.68,.06],[6.3,[.94,.88,1.14],[1.08,.98,.9],1.02,.05],[8.2,[.94,.97,1.08],[1.05,1.01,.93],1.1,.16],[12,[.95,.99,1.06],[1.02,1.02,.98],1.12,.2],[15.5,[.95,.97,1.07],[1.05,1.02,.93],1.1,.18],[18,[.93,.87,1.12],[1.12,1.01,.84],1.04,.17],[19.5,[.86,.84,1.18],[1.08,.97,.92],.78,.1],[21,[.84,.9,1.14],[.94,.98,1.08],.6,.1],[24,[.86,.94,1.12],[.93,1,1.07],.56,.10]];
const LANDS_=[[1,1,1],[1.02,1,.97],[.98,1.01,1.02],[1.01,.99,1.02],[.99,1.02,.98]];
const at=h=>{let i=0;while(MOOD[i+1][0]<h)i++;const a=MOOD[i],b=MOOD[i+1],t=smooth((h-a[0])/(b[0]-a[0])),m=(p,q)=>p.map((z,k)=>lerp(z,q[k],t));return[m(a[1],b[1]),m(a[2],b[2]),lerp(a[3],b[3],t),lerp(a[4],b[4],t)]};
let hr9=0,now=null,tick=0,see=null,U=null;
function mood(e,dt){let q;if(!e.sky)q=[[.94,.98,1.08],[1.05,1,.94],1.04,.08];else{const h=typeof Season!=='undefined'&&Season.clock?Season.clock(G.hour):G.hour;q=at((h+24)%24);const l=G.land,T=LANDS_[(l&&l.n||0)%5];let w=null;try{w=Season.at(l)}catch(x){}
  if(w){const g=clamp(w.cloud*.6+w.rain*.5+w.fog*.4),s=clamp(w.storm||0),n=clamp((w.snow||0)+(w.cover||0)*1.5),d=clamp(w.dust||0),mixT=(a,b,k)=>a.map((z,i)=>lerp(z,b[i],k));q[0]=mixT(q[0],[.86,.95,1.14],g*.7);q[1]=mixT(q[1],[.97,1,1.03],g*.75);q[2]=lerp(q[2],.97,g*.8);q[0]=mixT(q[0],[.78,.95,1.08],s*.6);q[3]+=s*.12;q[0]=mixT(q[0],[.8,.92,1.24],n*.5);q[0]=mixT(q[0],[1,.86,.8],d*.7);q[1]=mixT(q[1],[1.16,.95,.7],d*.7)}
  q[1]=q[1].map((z,i)=>z*T[i])}
 const f=[...q[0],...q[1],q[2],q[3]];if(!now||now.deep!==!e.sky)now=Object.assign(f.slice(),{deep:!e.sky});else{const k=1-Math.exp(-dt/1.4);for(let i=0;i<8;i++)now[i]=lerp(now[i],f[i],k)}return now}
// ================= the eye. It knows how bright it was, and is slow to follow: quicker into the light than into the dark
function eye(e,dt){const L=v=>v[0]*.3+v[1]*.59+v[2]*.11,m=G.me;let b=e.sky?L(e.amb)*.9+L(e.sunC)*.9*(typeof Shade!=='undefined'&&Shade.lit&&m&&!Shade.lit(m.x,m.y)?.45:1):.16;b=clamp(b,.1,1.4);
 if(!see)see={a:b,k:1};const q=Math.log(b/see.a),rate=q>0?1.25:3.6;see.a*=Math.exp(q*(1-Math.exp(-dt/rate)));const soft=typeof G!=='undefined'&&G.softSky?.45:1,want=clamp(Math.pow(b/see.a,.42),.7,1.7);see.k=1+(want-1)*(want>1?soft:1);
 // a dazzled eye never sees it coming at once: the change itself takes a moment
 see.s=see.s===undefined?see.k:lerp(see.s,see.k,1-Math.exp(-dt/.28));return see.s}
// ================= flames. They are never quite still: strength, reach and place of every warm lamp that throws shade wander a little, so the shadows do too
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
const cap=(c,r)=>{const L=c[0]*.3+c[1]*.59+c[2]*.11,m=Math.max(...c),n=Math.min(...c);if(m<=n*r||L<=0)return c;const t=(m-n*r)/((m-n*r)+(r-1)*L);return c.map(z=>lerp(z,L,clamp(t)))};
// ================= before each picture
function frame(e){const t=e.time,dt=clamp(t-tick,0,.1);tick=t;if(Math.abs(G.hour-hr9)>.7&&Math.abs(G.hour-hr9)<23.3)now=see=null;hr9=G.hour; // slept: nothing fades in from yesterday

 const c=v('cliff');if(typeof Shade!=='undefined'){Shade.on=c>0;Shade.beam=v('beams');Shade.haze=v('haze')}
 if(!v('beams'))e.ray=0;if(!v('mist'))e.mist=0;if(!v('refl'))e.refl=0;if(!v('wind'))e.wind=.001;if(!v('plant')){e.lightK=e.sunK;e.sunK=0}GL.noglow=!v('glow');
 const a=v('colour')?mood(e,dt):null,x=v('eyes')?eye(e,dt):1;if(!v('eyes'))see=null;const n=v('bounce');if(!n)B.ok=0;
 let w=null;if(e.sky)try{w=Season.at(G.land)}catch(x){}const nt=e.sky?clamp(1.15-(e.sunC[0]+e.sunC[1])*1.35):0;
 // the moon: with it, night light comes from one side and throws shade; without it, night is only dim
 if(e.sky&&nt>0){const q=v('moon')?1+.3*nt:1-.55*nt;e.sunC=e.sunC.map((z,i)=>z*lerp(1,q*(v('moon')?[.82,.98,1.16][i]:1),nt));if(v('moon'))e.amb=e.amb.map((z,i)=>z*lerp(1,[.86,.92,1][i],nt))}
 // light may be coloured, but never so much that everything under it has one colour only
 if(e.sky&&v('colour')){const k=clamp(nt*1.2),d=sm(17.2,18.8,G.hour)*(1-nt);e.amb=cap(e.amb,lerp(4,1.9,Math.max(k,d*.8)));e.sunC=cap(e.sunC,lerp(3.4,1.9,Math.max(k,d)))}
 breath(e,w);U={a,x,A:[n?1:0,v('water'),v('wet'),v('leaves')],B:[v('tiny'),v('air'),v('moon')?nt:0,v('haze')],C:[w?clamp(w.dust*1.5+(1-w.hum)*.5):.3,w?clamp((w.temp-16)/12)*clamp(w.day)*(1-w.cloud*.7):0,w?clamp(w.day):0,e.sky?0:1]}}
const swap=(s,list)=>{for(const[a,b]of list){if(s.split(a).length!==2){console.warn('light: the engine has changed',a.slice(0,60));return null}s=s.replace(a,()=>b)}return s};
const COMB_=`
uniform vec4 lA,lB,lC;uniform sampler2D bT,dA9,tT9;uniform vec2 bO;
float lum9(vec3 c){return dot(c,vec3(.3,.59,.11));}
float net9(vec2 q,float t){q+=vec2(vn(q*.6+t*.3),vn(q*.6+20.-t*.26))*1.5;float a=abs(vn(q+t*.22)-vn(q*1.13-t*.2+31.));return smoothstep(.085,.0,a);}
`;
const ADD={comb:s=>swap(s,[['void main(){float lit9=1.',COMB_+'void main(){float lit9=1.'],
 [' if(isLf>0.&&q9>0){',' if(isLf>0.&&q9>0&&lA.w>0.){'],
 // thin parts and veins let more of the sun through than the rest, and the rim of a crown before the sun burns
 ['lit+=su*vec3(.95,1.15,.35)*th*low*.8*mix(.4,1.,cl);','float vl=lum9(a.rgb),vq=clamp((vl-.2)*3.2,0.,1.);vec2 sd=normalize(sunD.xy+1e-4);float rm=lA.w>1.?1.-step(.64,texture(gN,uv+vec2(sd.x,-sd.y)*2./res).a):0.;lit+=su*vec3(.95,1.15,.35)*(th*low*(.32+.62*vq)+rm*(.1+low*.45)*(.3+.6*vq))*mix(.4,1.,cl);'],
 [' vec3 lit=am*ao+su*(.35+.65*ndl)',` // small stones and cracks: what is lower than its neighbour on the sunny side lies in that neighbour's shade
 if(lB.x>0.&&g.a<.62&&(isSp<.5||a.a>.95&&a.a<.985)&&(g.a<.2||isSp>.5)){vec2 sd=normalize(sunD.xy+1e-4);vec2 st=vec2(sd.x,-sd.y)/res;float h0=lum9(a.rgb),h1=lum9(texture(gC,uv+st).rgb),h2=lB.x>1.?lum9(texture(gC,uv+st*2.).rgb):h1,h3=lB.x>1.?lum9(texture(gC,uv-st).rgb):h0;float ls=1.35-sunD.z,sd2=clamp((max(h1,h2*.93)-h0-.035)*5.,0.,1.),rm=clamp((h0-min(h1,h3)-.03)*4.,0.,1.);su*=1.-.5*sd2*ls+.32*rm*ls;am*=1.-.16*sd2;}
 // colour lent by the neighbours
 if(lA.x>0.){vec3 gi=texture(bT,uv+bO).rgb;gi=max(gi-lum9(gi)*.88,vec3(0.));float hv=lum9(am+su*(1.-sh)*lit9+L);L+=gi*.8/(1.+hv*1.1)*(isSp>.5?.6:1.);}
 vec3 lit=am*ao+su*(.35+.65*ndl)`],
 // wet ground and wet rock: the sky lies on it in long smears, and every lamp runs down it
 [' c = g.a<.2?'.replace('c = g','c=g'),` if(lA.z>0.&&gl9>.03&&g.a<.2){float sm=vn(vec2(p.x/9.+n.x*2.,p.y/2.3));sm=floor(smoothstep(.42,.75,sm)*3.+bayer(p)*.9)/3.;c*=1.-.2*gl9;c+=(am*vec3(.55,.72,1.)*.34+su*.1)*sm*gl9;float dr=smoothstep(.6,.86,vn(vec2(p.x/1.6,p.y/6.-time*.5)));c+=L*(.16+.7*dr*(1.-.8*lC.w))*gl9*.55;}
 c=g.a<.2?`],
 [' if(g.a>.2&&g.a<.3){float sk',` if(lA.y>0.&&g.a>.2&&g.a<.3&&g.b<.5){ // clear water: shallow parts show the bed, bent by the surface, with light playing on it; deep parts keep the colour of the sky
  float dp=clamp((.56-a.g)/.27,0.,1.);vec2 b=p+floor(n*7.+vec2(sin(p.y*.35+time*1.3),0.)*.8);float st=vn(b/vec2(5.,3.6)+9.),s2=vn(b/vec2(2.3,1.7)+40.);vec3 bed=mix(vec3(.38,.36,.3),vec3(.62,.56,.42),step(.55,st)*.6+step(.62,s2)*.4);
  c=mix(c,bed*mix(vec3(.62,.86,.86),vec3(.3,.55,.62),dp)*lit,.5*(1.-dp)*(1.-dp*.4));if(lB.z>0.)c=mix(c,vec3(lum9(c))*vec3(.8,1.,1.3),.4*lB.z);
  float nt=net9(b/vec2(15.,10.),time);if(lA.y>1.)nt=max(nt,.6*net9(b/vec2(9.,6.)+50.,time*1.2));nt=floor(nt*3.+bayer(p)*.8)/3.;c+=(su*lit9*(1.-sh)*.75+L*.45)*nt*(1.-dp*.75);
  c+=mix(vec3(lum9(am)),am,.5)*vec3(.7,.85,1.)*.14*dp*step(.55,vn(vec2(p.x/19.+time*.1,p.y/3.5)));
  if(lB.z>.2){vec2 q=p-floor(cam*.94)+floor(n*3.);float sr=h21(q);if(sr>.9965){float tw=.55+.45*sin(time*(1.+fract(sr*991.)*2.)+sr*4e3);c+=vec3(.75,.85,1.)*tw*lB.z*(.35+.65*dp);}}}
 // and the same light, thrown up onto what stands at the bank
 else if(lA.y>1.&&isSp>.5||lA.y>1.&&g.a<.2){vec2 wt=p/16.;float wv=max(texture(dA9,(wt+vec2(0.,.9))/size).g,texture(dA9,(wt+vec2(0.,1.9))/size).g);if(wv>.5&&texture(dA9,wt/size).g<.5){float nt=net9(p/vec2(13.,8.)+7.,time*1.1);c+=a.rgb*(su*lit9*.55+L*.3)*floor(nt*2.+bayer(p)*.9)/2.;}}
 if(g.a>.2&&g.a<.3){float sk`],
 // specks in the air: seen only where light falls on them, pushed about by whoever walks through
 [' if(mist>.01)',` if(lB.y>0.){vec4 T9=texture(tT9,uv);vec2 ps=(T9.rg-.5)*T9.b*T9.a*vec2(-26.,26.);for(int i=0;i<(lB.y>1.?3:1);i++){float fi=float(i),sz=38.+fi*17.;vec2 dv=vec2(time*(5.+fi*3.)*(.4+lC.x),time*(1.6-fi*1.1))+vec2(sin(time*.5+fi*2.),cos(time*.37+fi))*6.;vec2 q=p-cam*(-.05-.05*fi)+dv+ps*(1.+fi*.4);vec2 ce=floor(q/sz);float r1=h21(ce+fi*37.),r2=h21(ce+71.+fi*13.);if(r1<.35+.4*lC.x){vec2 at=floor(vec2(r2,fract(r1*77.))*(sz-4.)+2.+vec2(sin(time*.9+r1*50.),cos(time*.7+r2*50.))*2.),d=floor(q-ce*sz)-at;
   if(d==vec2(0.)||r2>.8&&d==vec2(1.,0.)){float tw=.6+.4*sin(time*1.7+r1*90.);vec3 pc=lC.w>.5?vec3(.7,1.,.86):r2>.55?vec3(1.,.9,.55):vec3(1.,.95,.85);c+=pc*(su*lit9*.5+L*.75)*tw;}}}}
 if(mist>.01)`]]),
out:s=>swap(s,[['uniform vec3 fadeC;','uniform vec3 fadeC;uniform vec3 mS,mH;uniform vec4 mT;uniform vec4 mX;'],
 // hot air over bare ground: far strips of it swim. Then the strips nearest to and farthest from you lose their sharpness a little
 ['vec3 c;if(crt>0)','if(mX.x>.02){float q=floor(p.y),am=smoothstep(.45,.95,uv.y)*mX.x;p.x+=floor(sin(q*.42-mX.y*4.2)*sin(q*.093+mX.y*1.1)*am*2.1+.5);}vec3 c;if(crt>0)'],
 [' c+=texture(b1,su).rgb*.42+texture(b2,su).rgb*.4;',' if(mX.z>0.){float e9=smoothstep(.36,.5,abs(uv.y-.5))*mX.z;if(e9>.01){vec2 d=vec2(1.6,1.6)/res;vec3 z=texture(t,su+d).rgb+texture(t,su-d).rgb+texture(t,su+vec2(d.x,-d.y)).rgb+texture(t,su+vec2(-d.x,d.y)).rgb;c=mix(c,z*.25,e9*.75);}}\n c*=mT.w;if(mT.z>0.)c+=(texture(b1,su).rgb*.42+texture(b2,su).rgb*.4)*mT.z;'],
 [' vec2 v=uv-.5;c*=1.-vig',` if(mT.x>0.){float l9=dot(c,vec3(.3,.59,.11));vec3 g=mix(mS,mH,smoothstep(.03,.66,l9)),q=c*g;q*=mix(1.,l9/max(dot(q,vec3(.3,.59,.11)),.001),.7);float bl=smoothstep(-.02,.3,(q.b-max(q.r,q.g))/max(q.b,.02)),sa=mT.x<.75?mix(1.06,mT.x,bl):mT.x;q=max(mix(vec3(dot(q,vec3(.3,.59,.11))),q,sa),0.);float l=dot(q,vec3(.3,.59,.11)),z=min(l,1.);q*=mix(1.,z*(3.-2.*z)+max(l-1.,0.),mT.y*.8); // contrast in brightness alone, or dark blues and evening reds turn into one flat colour
 float m9=max(q.r,max(q.g,q.b));c=m9>.95?mix(q,vec3(dot(q,vec3(.3,.59,.11))),min(.4,(m9-.95)*.6))/(1.+(m9-.95)*.3):q;}
 vec2 v=uv-.5;c*=1.-vig`]])};
const p0=GL.patch,u0=GL.uni,x0=GL.fx,e0=GL.end;
GL.patch=(k,s)=>{const t=p0?p0(k,s):s;return ADD[k]&&ADD[k](t)||t};
GL.uni=(k,g,u,H)=>{if(u0)u0(k,g,u,H);if(k==='comb'&&u.lA){const q=U||{A:[0,0,0,0],B:[0,0,0,0],C:[0,0,0,0]};if(!no1)no1=H.tex(1,1,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,g.NEAREST,new Uint8Array(4));g.uniform4f(u.lA,B.ok&&B.t?q.A[0]:0,q.A[1],q.A[2],q.A[3]);g.uniform4f(u.lB,...q.B);g.uniform4f(u.lC,...q.C);
 for(const[n,t,i]of[['bT',B.ok&&B.t?B.t[0][0]:no1,6],['dA9',H.data.dA||no1,7],['tT9',H.touch||no1,8]])if(u[n])H.bind(u[n],t,i);g.activeTexture(g.TEXTURE0);if(u.bO)g.uniform2f(u.bO,B.cam?(H.cam[0]-B.cam[0])/H.w:0,B.cam?-(H.cam[1]-B.cam[1])/H.h:0)}
 if(k==='out'&&u.mT){if(u.mX){const q=U&&U.C||[0,0,0,0];g.uniform4f(u.mX,v('air')?q[1]*.9:0,H.time%600,v('haze')?.55:0,0)}const a=U&&U.a;g.uniform3f(u.mS,...(a?a.slice(0,3):[1,1,1]));g.uniform3f(u.mH,...(a?a.slice(3,6):[1,1,1]));const x=U?U.x:1;g.uniform4f(u.mT,a?a[6]:0,a?a[7]:0,GL.noglow?0:1+Math.max(0,x-1)*1.1,x)}};
GL.fx=(a,k,s,X,Y,o)=>{if(x0)x0(a,k,s,X,Y,o);if(!still)return;a[k-4]=0};
let still=0,no1=null;
GL.end=e=>{try{still=!v('wind');frame(e)}catch(x){console.error('light',x)}return e0(e)};
// ================= the page
const css='#menu.show.gfx{background:none!important;place-content:center end;padding-right:1vw}#menu.show.gfx::after{display:none!important}#menu.gfx>.page{width:min(600px,56vw)!important;grid-template-columns:1fr!important;justify-self:end;height:min(720px,78vh)!important}#menu.gfx .page::after{display:none!important}.gfxp{grid-column:1!important;display:block!important;overflow:auto}.gfxr{display:grid;grid-template-columns:26px 9.2em 1fr;align-items:center;cursor:pointer;padding:4px 4px;gap:6px;border-radius:4px;line-height:1.15}.gfxr:hover,.gfxr:focus,.gfxr.padsel{background:#7a4a2a2e;outline:0}.gfxr i{font-style:normal;width:18px;height:18px;line-height:15px;text-align:center;border:2px solid currentColor;border-radius:3px}.gfxr b{font-weight:600}.gfxr small{opacity:.75}.gfxr.off b,.gfxr.off small{opacity:.45}.gfxt{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 6px}.gfxt button{margin:0!important;font-size:.86em!important}.gfxt button.on{outline:2px solid currentColor;outline-offset:-4px}.gfxp>b{display:block;margin:6px 0 3px}';
function page(p){if(!document.getElementById('gfxcss')){const s=document.createElement('style');s.id='gfxcss';s.textContent=css;document.head.append(s)}document.getElementById('menu').classList.add('gfx');
 const w=el('div','settings gfxp'),Q=P_(),want=id=>Q?Q.want(id):own[id]!==false,rows=[];w.append(el('b','bagh','Graphics'));
 const bar=()=>{const d=el('div','gfxt');w.append(d);return d},bt=(d,t,f,on)=>{const b=el('button',on?'on':'',t);b.onclick=()=>{f(b);Juice.sound('ui',2)};d.append(b);return b};
 const show=()=>{const R=Q&&Q.resting?Q.resting():[];for(const[id,b]of rows){const on=want(id),r=R.find(q=>q.id===id);b.classList.toggle('off',!on);b.firstChild.textContent=on?'✓':'';b.setAttribute('aria-checked',on);b.lastChild.textContent=on&&r?(r.how==='lighter'?'Lighter for now, to keep the game quick':'Resting for now, to keep the game quick'):b.why}};
 const pre=bar();for(const[k,t]of[['everything','Everything'],['balanced','Balanced'],['fast','Fast']])bt(pre,t,()=>{if(Q)Q.preset(k);else for(const[id]of LIST)own[id]=k==='everything'||k==='balanced'&&!['tiny','bounce','beams'].includes(id)||k==='fast'&&['colour','cliff','plant','wind','eyes','moon'].includes(id);show()});
 const sc=bar(),N=['Sharp pixels','Soft screen','Old TV'];const sb=N.map((t,i)=>bt(sc,t,()=>{GL.screen(i);sb.forEach((b,j)=>b.classList.toggle('on',j===i))},GL.crt===i));
 if(Q&&Q.setAim){w.append(el('b','','Aim for this many pictures a second'));const a=bar(),A=[[30,'30'],[45,'45'],[60,'60'],[90,'90'],[120,'120'],[0,'As the screen']],ab=A.map(([n,t],i)=>bt(a,t,()=>{Q.setAim(n);ab.forEach((b,j)=>b.classList.toggle('on',j===i))},Q.aim===n));const z=bar();const on=t=>q=>t+(q?': on':': off');const s1=on('Rests effects by itself when slow'),s2=on('Show the speed');bt(z,s1(Q.self),b=>{Q.setSelf(!Q.self);b.textContent=s1(Q.self);show()});bt(z,s2(Q.meter),b=>{Q.setMeter(!Q.meter);b.textContent=s2(Q.meter)})}
 for(const[id,t,d]of LIST){if(!READY[id])continue;const b=el('div','gfxr');b.tabIndex=0;b.setAttribute('role','checkbox');b.append(el('i',''),el('b','',t),el('small','',d));b.why=d;b.onclick=()=>{if(Q)Q.choose(id,!want(id));else own[id]=!want(id);Juice.sound('ui',2);show()};rows.push([id,b]);w.append(b)}
 w.onkeydown=e=>{const k=e.key,F=[...w.querySelectorAll('button,.gfxr')],i=F.indexOf(document.activeElement);if(k==='ArrowDown'||k==='ArrowUp'){F[(i+(k==='ArrowDown'?1:-1)+F.length)%F.length].focus()}else if((k===' '||k==='Enter')&&i>=0&&F[i].tabIndex===0&&F[i].tagName==='DIV')F[i].click();else return;e.preventDefault();e.stopPropagation()};const back=bar();bt(back,'Done',()=>UI.menu('Settings'));p.append(w);show();rows[0][1].focus({preventScroll:true});const iv=setInterval(()=>w.isConnected?show():clearInterval(iv),1000)}
const hook=()=>{if(typeof UI==='undefined'||UI.tabGraphics)return;UI.tabGraphics=page;const was=UI.tabSettings;UI.tabSettings=function(p){was.call(this,p);const w=p.querySelector('.settings'),b=el('button','','Graphics');b.onclick=()=>this.menu('Graphics');w.insertBefore(b,w.querySelector(':scope>button'))}};hook();
return{v,LIST,READY,own,frame,get now(){return now},get see(){return see}}})();
