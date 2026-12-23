'use strict';
// ---------- solid puppets: models with bones, lit by the lamps of the stage, bent with the land
// models.bin: uint32 length of the description, the description, then the data (see PUPPET3D.md)
const STEP=12; // limbs are held on this many poses a second, like puppets moved by hand. 0 = perfectly smooth
const Solid=(gl,prog,COM,LITE)=>{
const KEY=[-.50,-.70,.51],kl=Math.hypot(...KEY),L=KEY.map(v=>v/kl),ul=Math.hypot(L[0],L[1]),UX=[-L[1]/ul,L[0]/ul,0],UY=[L[1]*UX[2]-L[2]*UX[1],L[2]*UX[0]-L[0]*UX[2],L[0]*UX[1]-L[1]*UX[0]];
const f3=a=>'vec3('+a.map(v=>v.toFixed(5)).join(',')+')',SR=13.,SD=30,SZ=LITE===2?512:1024;
// flat place on the land (x to the right, y away, height) to the map of shadows
const SHC=`uniform vec3 uC;const vec3 LX=${f3(UX)},LY=${f3(UY)},LZ=${f3(L)};vec3 lamp(vec3 p){p-=uC;return vec3(dot(p,LX)/${SR.toFixed(1)},dot(p,LY)/${SR.toFixed(1)},-dot(p,LZ)/${SD.toFixed(1)});}
`;
const SHF=`uniform highp sampler2DShadow tS2;float lit(vec3 p,float r){vec3 q=lamp(p)*.5+.5;vec2 e=abs(q.xy-.5);if(max(e.x,e.y)>.49||q.z>1.)return 1.;float s=r/${(SR*2).toFixed(1)},v=texture(tS2,q)*.2;
 v+=(texture(tS2,q+vec3(s,s*.4,0.))+texture(tS2,q+vec3(-s*.4,s,0.))+texture(tS2,q+vec3(-s,-s*.4,0.))+texture(tS2,q+vec3(s*.4,-s,0.)))*.2;return mix(v,1.,smoothstep(.42,.49,max(e.x,e.y)));}
`;
const VS=(sk,sh)=>`#version 300 es
precision highp float;precision highp int;
`+COM+SHC+`layout(location=0)in vec3 p;layout(location=1)in vec2 b;layout(location=2)in vec3 nn;layout(location=3)in float wb;layout(location=4)in vec2 t;layout(location=5)in vec4 m;
layout(location=6)in vec4 i0;layout(location=7)in vec4 i1;layout(location=8)in vec4 i2;
uniform vec3 uSc,uOf;uniform vec3 uBx;uniform float uLn; // uBx: front edge, height, live
${sk?'uniform vec4 uQ[80];vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}':''}
out vec2 u;${sh?'':'out vec3 n,e,fl;out vec4 mm;flat out vec4 col;out vec3 k;'}
void main(){vec3 q=p*uSc+uOf,N=nn;u=t;
${sk?'int A=int(b.x+.5)*2,B=int(b.y+.5)*2;vec3 qa=rot(uQ[A],q)+uQ[A+1].xyz,na=rot(uQ[A],N);if(wb>0.){qa=mix(qa,rot(uQ[B],q)+uQ[B+1].xyz,wb);na=mix(na,rot(uQ[B],N),wb);}q=qa;N=na;':''}
 float hh=q.z*i1.x;float c=cos(i0.w),s=sin(i0.w);q.xy=mat2(c,s,-s,c)*q.xy;N.xy=mat2(c,s,-s,c)*N.xy;
 float bk=clamp(q.z/uBx.y,0.,1.);q.x+=i2.w*bk*bk*uBx.y;q.z-=abs(i2.w)*bk*bk*uBx.y*.35;q*=i1.x;
 if(i1.y!=0.){float f=uBx.x*i1.x,ct=cos(i1.y),st=sin(i1.y);q.y-=f;q.yz=vec2(q.y*ct+q.z*st,q.z*ct-q.y*st);q.y+=f;N.yz=vec2(N.y*ct+N.z*st,N.z*ct-N.y*st);} // lies back on its hinge
 q.y+=q.z*uLn;vec3 F=vec3(i0.x+q.x,-i0.y+q.y,i0.z+q.z);
${sh?' gl_Position=vec4(lamp(F),1.);':` float a=(uP.y+F.y)/uV.x,ca=cos(a),sa=sin(a),r=uV.x+F.z;vec3 P=vec3(F.x-uP.x,r*ca-uV.x,r*sa);gl_Position=place(P);gl_Position.y+=side(P.x,gl_Position.w);
 vec3 E=vec3(0.,uV.z*uV.w,-uV.y*uV.w)-P;e=vec3(E.x,-E.y*sa+E.z*ca,E.y*ca+E.z*sa);n=N;fl=F;mm=m;col=vec4(i2.rgb,i1.w);
 k=vec3(mist(uP.y+F.y),i1.z>0.?min(1.,i1.z*1.14)*smoothstep(.05,.5,hh):-i1.z,gl_Position.w);`}}`;
// the tone of the film, and the lamps: key, fill, rim, sky from above, ground from below, and up to ten small lights
const LIGHT=`uniform vec3 lK,lF,lR,lU,lD;uniform vec4 pP[10],pC[10];uniform int pN;
vec3 film(vec3 c){c*=1.301;c=vec3(dot(c,vec3(.84248,.07843,.07922)),dot(c,vec3(.04233,.87847,.07917)),dot(c,vec3(.04238,.07843,.87914)));
 vec3 x=clamp((log2(max(c,vec3(1e-6)))+12.47393)/16.5,0.,1.),y=min(vec3(1.),1.0421*pow(1.+exp(-10.8375*(x-.5711)),vec3(-1.5578)));
 y=vec3(dot(y,vec3(1.0842,.0242,-.1045)),dot(y,vec3(-.0136,.9812,.0349)),dot(y,vec3(-.0469,-.053,1.1014)));float l=dot(y,vec3(.3333));return clamp(l+(y-l)*1.14,0.,1.);}
// A colour of the stuff, N which way it looks, E to the eye, P flat place, oc how open it lies, so how soft (light goes in), g gloss, s in the lamp or not, fz fuzz
vec3 shine(vec3 A,vec3 N,vec3 E,vec3 P,float oc,float so,float g,float s,float fz){float dk=dot(N,LZ),w=so*.35,kd=max(0.,(dk+w)/(1.+w))*mix(s,1.,so*.12),ne=max(0.,dot(N,E));
 vec3 I=lK*kd*mix(.75,1.,oc)+lF*max(0.,dot(N,vec3(.783,-.572,.241)))*mix(.6,1.,oc)+lR*max(0.,dot(N,vec3(.480,.690,.540)))*oc+oc*mix(lD,lU,N.z*.5+.5);
 I+=so*lK*vec3(.17,.06,.035)*smoothstep(-.45,.05,dk)*smoothstep(.55,.05,dk)*mix(.4,1.,s);
 float cl=(1.-min(1.,g*3.))*(1.-min(1.,so*2.))*fz;A+=(.024*fz+cl*(.045+.42*pow(1.-ne,2.5)))*smoothstep(.0005,.012,max(A.r,max(A.g,A.b)));vec3 sp=vec3(0);
 for(int i=0;i<pN;i++){vec3 d=pP[i].xyz-P;float q=dot(d,d),r=pP[i].w;if(q<r*r){float l=sqrt(q)+.01,a=1.-q/(r*r);a=a*a/(1.+q*.22);vec3 h=d/l;float k=max(0.,(dot(N,h)+.3)/1.3);I+=pC[i].rgb*a*k*mix(.5,1.,oc);sp+=pC[i].rgb*a*pow(max(0.,dot(N,normalize(h+E))),mix(18.,120.,g))*g;}}
 vec3 C=A*I,H=normalize(E+LZ),H2=normalize(E+vec3(.783,-.572,.241));float fr=.04+.5*pow(1.-ne,5.);
 return C+sp+g*(lK*pow(max(0.,dot(N,H)),mix(18.,260.,g))*mix(.22,1.9,g)*s+lF*pow(max(0.,dot(N,H2)),mix(14.,120.,g))*.8*g+fr*g*lU*.62*oc);}
`;
const FS=(live,card,fade)=>`#version 300 es
precision highp float;precision highp int;
in vec2 u;in vec3 n,e,fl;in vec4 mm;flat in vec4 col;in vec3 k;uniform sampler2D tA;uniform vec3 mistC;uniform float uT;out vec4 o;
`+SHC+SHF+LIGHT+`
void main(){
${fade?' float df=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),cv='+(LITE===2?'step(df,1.-k.y)':'floor((1.-k.y)*4.+df)*.25')+';if(cv<.01)discard;':''}
 vec4 c=texture(tA,u);float al=1.;
${card?' al=clamp((c.a-.5)/max(fwidth(c.a),.0001)+.5,0.,1.);if(al<'+(LITE===2?'.5':'.05')+')discard;':''}
 vec3 N=normalize(n);${card?'if(!gl_FrontFacing)N=-N;':''}
 vec3 E=normalize(e),A=pow(c.rgb,vec3(2.2))*col.rgb${live?'':'*.95'};float s=lit(fl+N*.05+LZ*.03,.045);
 vec3 C=shine(A,N,E,fl,mm.x,${card?'max(mm.w,.7)':'mm.w'},${live?'mm.y':'0.'},s,${card?'.5':'1.'})+A*col.a*3.;
 C=film(C);C=mix(C,mistC,k.x);o=vec4(C,al${fade?'*cv':''});}`;
const SF=c=>`#version 300 es
precision highp float;precision highp int;
in vec2 u;uniform sampler2D tA;void main(){${c?'if(texture(tA,u).a<.45)discard;':''}}`;
const P={},pg=(sk,live,card,fade)=>{const k=''+sk+live+card+fade;return P[k]||(P[k]=prog(VS(sk,0),FS(live,card,fade)))},ps=(sk,card)=>{const k='s'+sk+card;return P[k]||(P[k]=prog(VS(sk,1),SF(card)))};
// ---- the map of shadows
const sm=gl.createTexture();gl.activeTexture(gl.TEXTURE0+8);gl.bindTexture(gl.TEXTURE_2D,sm);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SZ,SZ,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sm,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
// ---- models
const NIX=j=>Math.max(...['solid','cards'].map(k=>j[k]?j[k][0]+j[k][1]:0),...Object.values(j.parts||{}).flatMap(q=>Object.values(q).map(e=>e[0]+e[1])));
const M={},NI=12,MAXI=1600,ib=gl.createBuffer(),D=new Float32Array(MAXI*NI);gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,MAXI*NI*4,gl.DYNAMIC_DRAW);
let bytes=SZ*SZ*4;
// the small form of the file: each kind of number stands together and only says how it differs from the one before
const unpack=(B,J,o)=>{for(const k in J.models){const j=J.models[k],n=j.nv,O=new Uint8Array(n*20),V=new DataView(O.buffer);let p=o+j.v;const s=p;
  for(const c of[0,2,4,12,14]){let v=0;for(let i=0;i<n;i++){const z=B[p+i]|B[p+n+i]<<8;v=v+((z>>1)^-(z&1))&65535;V.setUint16(i*20+c,v,true)}p+=n*2}
  for(const c of[6,7,8,9,10,11,16,17,18,19]){let v=0;for(let i=0;i<n;i++){v=v+B[p+i]&255;O[i*20+c]=v}p+=n}B.set(O,s);
  const m=NIX(j),q=o+j.i,I=new Uint8Array(m*2);let v=0;for(let i=0;i<m;i++){const z=B[q+i]|B[q+m+i]<<8;v=v+((z>>1)^-(z&1))&65535;I[i*2]=v&255;I[i*2+1]=v>>8}B.set(I,q)}};
const read=(buf,atlas)=>{const n=new DataView(buf).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n;if(J.packed)unpack(new Uint8Array(buf),J,o);
 // the other hand of a set piece
 for(const k of['ledge','mouth']){const j=J.models[k];if(!j)continue;const ni=NIX(j),g=buf.byteLength,e=new Uint8Array(g+j.nv*20+ni*2+4);e.set(new Uint8Array(buf));e.set(new Uint8Array(buf,o+j.v,j.nv*20),g);const V=new DataView(e.buffer),v=g-o,at=g+j.nv*20;for(let i=0;i<j.nv;i++){const q=g+i*20;V.setInt16(q,-V.getInt16(q,true),true);V.setInt8(q+8,-Math.max(-127,V.getInt8(q+8)))}const I=new Uint16Array(buf.slice(o+j.i,o+j.i+ni*2));for(let i=0;i<ni;i+=3){V.setUint16(at+i*2,I[i],true);V.setUint16(at+i*2+2,I[i+2],true);V.setUint16(at+i*2+4,I[i+1],true)}J.models[k+'M']={...j,v,i:at-o,off:[-j.off[0],j.off[1],j.off[2]],box:j.box&&[[-j.box[1][0],j.box[0][1],j.box[0][2]],[-j.box[0][0],j.box[1][1],j.box[1][2]]]};buf=e.buffer}
 for(const k in J.models){const j=J.models[k],m=M[k]={...j,name:k,tx:atlas+(j.tex||0),L:[],cast:1,two:/^(drape|roots|cable|hut|room)$/.test(k),skin:j.bones&&j.bones.length>1?1:0};
  const mk=(T,b)=>{const x=gl.createBuffer();gl.bindBuffer(T,x);gl.bufferData(T,b,gl.STATIC_DRAW);return x},ni=NIX(j);
  m.va=gl.createVertexArray();gl.bindVertexArray(m.va);m.vb=mk(gl.ARRAY_BUFFER,new Uint8Array(buf,o+j.v,j.nv*20));bytes+=j.nv*20+ni*2;
  const at=(i,c,t,nz,s)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,t,nz,20,s)};at(0,3,gl.SHORT,true,0);at(1,2,gl.UNSIGNED_BYTE,false,6);at(2,3,gl.BYTE,true,8);at(3,1,gl.UNSIGNED_BYTE,true,11);at(4,2,gl.UNSIGNED_SHORT,true,12);at(5,4,gl.UNSIGNED_BYTE,true,16);
  for(let i=6;i<9;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}
  m.ix=mk(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(buf,o+j.i,ni*2));gl.bindVertexArray(null);
  if(!m.box)m.box=[[0,1,2].map(i=>j.off[i]-j.scale[i]),[0,1,2].map(i=>j.off[i]+j.scale[i])];
  if(m.skin)for(const a in j.moves){const v=j.moves[a],nb=j.bones.length;v.Q=new Int16Array(buf.slice(o+v.q,o+v.q+v.keys*nb*8));v.R=v.root===undefined||v.root===null?new Int16Array(v.keys*3):new Int16Array(buf.slice(o+v.root,o+v.root+v.keys*6))}}
 return J};
// ---- movements. A pose is worked out only when the limbs move to their next hold, and they glide softly into it
const nlerp=(o,a,b,t,n)=>{for(let i=0;i<n*4;i+=4){const s=a[i]*b[i]+a[i+1]*b[i+1]+a[i+2]*b[i+2]+a[i+3]*b[i+3]<0?-1:1;let l=0;for(let j=0;j<4;j++){const v=a[i+j]+(b[i+j]*s-a[i+j])*t;o[i+j]=v;l+=v*v}l=1/Math.sqrt(l||1);for(let j=0;j<4;j++)o[i+j]*=l}for(let i=n*4;i<n*4+3;i++)o[i]=a[i]+(b[i]-a[i])*t};
const sample=(m,v,ph,o)=>{const n=m.bones.length,K=v.keys,f=v.loop?((ph%1)+1)%1*K:Math.min(1,Math.max(0,ph))*(K-1),i=Math.min(K-1,Math.floor(f)),j=v.loop?(i+1)%K:Math.min(K-1,i+1),t=f-i,a=TA,b=TB;for(let k=0;k<n*4;k++){a[k]=v.Q[i*n*4+k]/32767;b[k]=v.Q[j*n*4+k]/32767}for(let k=0;k<3;k++){a[n*4+k]=v.R[i*3+k]/8192;b[n*4+k]=v.R[j*3+k]/8192}nlerp(o,a,b,t,n)};
const TA=new Float32Array(163),TB=new Float32Array(163),TC=new Float32Array(163),TQ=new Float32Array(4);
const actor=(name,bones=null,rk=1)=>({name,bones,rk,mv:null,k:1,A:null,tk:-1,U:new Float32Array(320)});
const qm=(a,b,o,i)=>{const[ax,ay,az,aw]=a,[bx,by,bz,bw]=b;o[i]=aw*bx+ax*bw+ay*bz-az*by;o[i+1]=aw*by-ax*bz+ay*bw+az*bx;o[i+2]=aw*bz+ax*by-ay*bx+az*bw;o[i+3]=aw*bw-ax*bx-ay*by-az*bz};
const qr=(q,i,x,y,z)=>{const a=q[i],b=q[i+1],c=q[i+2],w=q[i+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);return[x+w*tx+b*tz-c*ty,y+w*ty+c*tx-a*tz,z+w*tz+a*ty-b*tx]};
// t: the clock, ph: how far the movement is (0..1), fast: a movement that starts at once
const pose=(a,mv,ph,t,lay,yw)=>{const m=M[a.name];if(!m||!m.skin)return;const n=m.bones.length,N=n*4+3,v=m.moves[mv]||m.moves.stand||Object.values(m.moves)[0],go=v.dist&&v.loop,tk=Math.floor(t*STEP),key=mv+'|'+(lay||'');
 if(!a.A){for(const k of['A','B','S','C'])a[k]=new Float32Array(N);sample(m,v,ph,a.B);a.A.set(a.B);a.C.set(a.B);a.mv=key;a.t=t}
 if(key!==a.mv){a.mv=key;a.S.set(a.C);a.k=0;if(!go){sample(m,v,ph,a.B);a.A.set(a.B);a.tk=tk}}a.k=Math.min(1,a.k+Math.min(.1,Math.max(0,t-a.t))/.2);a.t=t;
 // what walks follows the way covered in every picture, what acts goes from hold to hold
 if(go)sample(m,v,ph,TC);else{if(tk!==a.tk){a.tk=tk;a.A.set(a.B);sample(m,v,ph,a.B)}const e=Math.min(1,(t*STEP-tk)/.7);nlerp(TC,a.A,a.B,e*e*(3-2*e),n)}
 const w=lay&&m.moves[lay];if(w&&w.mask){if(!w.ix){w.ix=w.mask.map(q=>m.bones.findIndex(b=>b.n===q));w.F=Float32Array.from(w.Q.subarray(0,n*4),q=>q/32767)}for(const i of w.ix)for(let k=i*4;k<i*4+4;k++)TC[k]=w.F[k]}
 const U=a.U,C=a.C;if(a.k<1)nlerp(C,a.S,TC,a.k*a.k*(3-2*a.k),n);else C.set(TC.subarray(0,N));
 // the head looks first where one is going to turn, the chest a little
 if(yw){if(!m.hd)m.hd=['head','chest'].map(q=>m.bones.findIndex(b=>b.n===q));m.hd.forEach((i,j)=>{if(i<0)return;const h=yw*(j?.09:.24);qm([0,0,Math.sin(h),Math.cos(h)],[C[i*4],C[i*4+1],C[i*4+2],C[i*4+3]],TQ,0);C.set(TQ,i*4)})}
 for(let i=0;i<n;i++){const b=(a.bones||m.bones)[i],o=i*8,p=b.p,at=b.at;if(p<0){for(let k=0;k<4;k++)U[o+k]=C[i*4+k];for(let k=0;k<3;k++)a.h=0;const r=qr(U,o,-at[0],-at[1],-at[2]);for(let k=0;k<3;k++)U[o+4+k]=at[k]+r[k]+C[n*4+k]*a.rk}
  else{const q=p*8;qm(U.subarray(q,q+4),C.subarray(i*4,i*4+4),U,o);const w=qr(U,q,at[0],at[1],at[2]),r=qr(U,o,-at[0],-at[1],-at[2]);for(let k=0;k<3;k++)U[o+4+k]=w[k]+U[q+4+k]+r[k]}}};
// what a hand holds: held.at is counted from the pivot of the hand, held.q turns the thing against the resting hand
const grip=(a,it,out,held)=>{const m=M[a.name],h=held||M[it].held||{},i=m.bones.findIndex(b=>b.n===(h.bone||'handR'));if(i<0)return null;const U=a.U,o=i*8,p=m.bones[i].at,g=h.at||[0,0,0],r=qr(U,o,p[0]+g[0],p[1]+g[1],p[2]+g[2]);qm(U.subarray(o,o+4),h.q||[0,0,0,1],out,0);for(let k=0;k<3;k++)out[4+k]=r[k]+U[o+4+k];return out};
// ---- one frame
let used=[],n=0;
const begin=()=>{for(const m of used)m.L.length=0;used=[];n=0};
const add=(name,x,y,z,yaw,s,tilt=0,fade=0,glow=0,tint=null,sway=0,bones=null,cast=true)=>{const m=M[name];if(!m||n>=MAXI)return;n++;if(!m.L.length)used.push(m);m.L.push([x,y,z,yaw,s,tilt,fade,glow,tint?tint[0]:1,tint?tint[1]:1,tint?tint[2]:1,sway,bones,cast])};
const ID=new Float32Array(320);for(let i=3;i<320;i+=8)ID[i]=1;
// runs of like things: cast first, then without fade, then fading
const pack=()=>{let c=0;for(const m of used){m.L.sort((a,b)=>(a[6]!==0)-(b[6]!==0));m.at=c;m.nf=0;for(const q of m.L){if(q[6]===0)m.nf++;for(let i=0;i<12;i++)D[c*NI+i]=q[i];c++}}gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,D,0,c*NI)};
const point=i=>{gl.bindBuffer(gl.ARRAY_BUFFER,ib);for(let k=0;k<3;k++)gl.vertexAttribPointer(6+k,4,gl.FLOAT,false,NI*4,(i*NI+k*4)*4)};
let tris=0,calls=0;
// a person out of the kit: every piece with its own size, place and colour
const runF=(p,m,cards,from,cnt,setup)=>{if(!cnt)return;const u=setup(p);gl.uniform3f(u.uBx,m.box[0][1],m.box[1][2],m.lit);u.tA&&gl.uniform1i(u.tA,m.tx);gl.bindVertexArray(m.va);let was=null;
 for(let i=0;i<cnt;i++){const q=m.L[from+i],d=q[14],r=cards?q[15]?null:d.cards:q[15]?d.far||d.near:d.near;if(!r||!r[1])continue;if(q[12]!==was)gl.uniform4fv(u.uQ,(was=q[12]).subarray(0,320));gl.uniform3f(u.uSc,...d.sc);gl.uniform3f(u.uOf,...d.of);point(m.at+from+i);gl.drawElementsInstanced(gl.TRIANGLES,r[1],gl.UNSIGNED_SHORT,r[0]*2,1);tris+=r[1]/3;calls++}};
const person=(P,x,y,z,yaw,s,fade,U,far)=>{const m=M.folk;if(!m)return;for(const d of P.draw){if(n>=MAXI)return;n++;if(!m.L.length)used.push(m);const t=d.tint;m.L.push([x,y,z,yaw,s,0,fade,0,t?t[0]:1,t?t[1]:1,t?t[2]:1,0,U,true,d,far])}};
const run=(p,m,part,from,cnt,setup)=>{if(m.parts){if(part)runF(p,m,part===m.cards,from,cnt,setup);return}if(!cnt||!part||!part[1])return;const u=setup(p);gl.uniform3f(u.uSc,...m.scale);gl.uniform3f(u.uOf,...m.off);gl.uniform3f(u.uBx,m.box[0][1],m.box[1][2],m.lit);u.tA&&gl.uniform1i(u.tA,m.tx);gl.bindVertexArray(m.va);
 const go=(i,c)=>{point(i);gl.drawElementsInstanced(gl.TRIANGLES,part[1],gl.UNSIGNED_SHORT,part[0]*2,c);tris+=part[1]/3*c;calls++};
 const held=m.L[from]&&m.L[from][12];if(m.skin||held)for(let i=0;i<cnt;i++){gl.uniform4fv(u.uQ,(m.L[from+i][12]||ID).subarray(0,80*4));go(m.at+from+i,1)}else go(m.at+from,cnt)};
let cx=0,cy=0;const lean=.0;
const center=(x,y)=>{ // the map moves in whole dots, so that no edge crawls
 const px=SR*2/SZ,X=x,Y=-y,a=X*UX[0]+Y*UX[1],b=X*UY[0]+Y*UY[1],da=Math.round(a/px)*px-a,db=Math.round(b/px)*px-b;return[X+UX[0]*da+UY[0]*db,Y+UX[1]*da+UY[1]*db,UY[2]*db]};
let C=[0,0,0];
const shadows=(x,y,ln,more)=>{tris=calls=0;pack();C=center(x+1,y-2.5);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SZ,SZ);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
 const set=p=>{gl.useProgram(p.p);gl.uniform3f(p.u.uC,...C);p.u.uLn&&gl.uniform1f(p.u.uLn,ln);return p.u};
 for(const m of used){if(!m.cast)continue;const sk=m.skin||m.L[0][12]?1:0;run(ps(sk,0),m,m.solid,0,m.L.length,set);run(ps(sk,1),m,m.cards,0,m.L.length,set)}
 if(more)more(set);
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)};
const bind=u=>{u.uC&&gl.uniform3f(u.uC,...C);u.tS2&&gl.uniform1i(u.tS2,8)};
const draw=(use,ln)=>{gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);const set=p=>{use(p);bind(p.u);gl.uniform1f(p.u.uLn,ln);return p.u};
 for(const pass of[0,1]){if(pass)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);else{gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)}
  for(const m of used){const sk=m.skin||m.L[0][12]?1:0,part=pass?m.cards:m.solid,l=m.lit?1:0;if(!pass&&m.two)gl.disable(gl.CULL_FACE);run(pg(sk,l,pass,0),m,part,0,m.nf,set);if(!pass&&m.two)gl.enable(gl.CULL_FACE);if(m.nf<m.L.length){gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);run(pg(sk,l,pass,1),m,part,m.nf,m.L.length-m.nf,set);if(!pass)gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)}}
  if(pass)gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);else gl.disable(gl.CULL_FACE)}
 gl.bindVertexArray(null)};
return{person,warm:()=>{pg(0,1,0,0);pg(0,1,0,1);pg(1,1,0,0);pg(1,1,1,0);ps(0,0);ps(1,0);ps(1,1)},M,KEY:L,NI,LIGHT,FSH:SF(0),read,actor,pose,grip,begin,add,shadows,draw,bind,SHC,GLSL:SHC+SHF,has:k=>!!M[k],stat:()=>({tris,calls,n}),bytes:()=>bytes}};
if(typeof module!=='undefined')module.exports={Solid,STEP};
