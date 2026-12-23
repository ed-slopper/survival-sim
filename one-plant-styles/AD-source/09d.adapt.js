// ---------- 11e. WHAT THE LAND DID TO THEM. k.adapt = names from ADAPT in data/life.js. Laid over a finished person and it uses no dice,
// so with the signs taken away the very same person is left. u: how far it has come in (a small child shows less)
const TIPC=sk=>mix(sk,'#4f9434',.72);const AD_AT={softfur:12,glowmarks:5,saltskin:4,greenthumb:3,longears:3,glareeyes:3,nighteyes:3,luckymole:3,rootsense:5,toughsole:7,icefeet:5,longstride:7,stonebones:5,lightbones:5,diggerhands:7,gripfingers:7,deeplungs:12,waterhump:9};
const GLOWC='#ffd488';
function adaptOn(L,k){const age=k.age||'adult',y=age==='child'||age==='kid'?k.yr||8:age==='teen'?15:30,b=L.body,S=L.seed,A={};let n=0;for(const a of k.adapt||[])if(AD_AT[a]!==undefined&&y>=AD_AT[a]){A[a]=1;n++}if(!n)return;const u=y<13?.55:y<20?.85:1;L.ad=A;
 if(A.longstride){b.leg*=1+.15*u;b.tor*=1-.02*u;b.lw*=.97}
 if(A.stonebones){b.sh+=1.2*u;b.ch+=1.5*u;b.wa+=1.6*u;b.hi+=1.2*u;b.aw+=1*u;b.lw+=1.3*u;b.leg*=1-.06*u;b.neck*=.85;L.nk=1.22}
 if(A.lightbones){b.sh-=.9*u;b.ch-=.9*u;b.wa-=.7*u;b.hi-=.6*u;b.aw-=.6*u;b.lw-=.9*u;b.neck*=1.12;b.belly*=.6;L.nk=.82}
 if(A.stonebones&&A.lightbones)L.nk=1;
 if(A.deeplungs)b.ch+=.5*u;if(A.waterhump){b.sh+=.35*u;b.ch+=.35*u}
 if(A.rootsense||A.toughsole)L.bare=A.toughsole?2:1;if(A.icefeet)L.wideft=1+.36*u;
 if(L.bare){L.boots=L.skin;L.bh=b.leg*.42;L.socks=L.skin}
 L.handK=A.diggerhands?'big':A.gripfingers?'long':null;if(A.greenthumb)L.tips=TIPC(L.skin);
 {const c=hex(L.skin);L.downC=c[0]+c[1]+c[2]<330?mix(L.skin,'#e8d8c0',.5):mix(farFrom(L.hair[1],L.skin)>150?L.hair[1]:'#7a4a30',L.skin,.52)};L.saltC=mix(L.skin,'#fff4e6',farFrom(L.skin,'#fff4e6')>330?.46:.55);L.moleAt=S%2}
// ---- hands
const HANDS={big:{rest:['.4444','44443','44433','.332.'],grip:['4543','3443','2332'],flat:['44443','33332','.222.'],fist:['444','443','332'],open:['4.4.4','44443','.4433','.333.']},long:{rest:['.44','443','.43','.3.'],grip:['4543','3432','2.21'],flat:['44443','33332'],fist:['444','332'],open:['4.4.4','4.4.3','.443.','.33..']}};
function handOn(f,h,L,m,k,fl){let r=L.handK&&HANDS[L.handK][k]||HAND[k];if(!r)return;if(fl)r=r.map(q=>[...q].reverse().join(''));const x=Math.round(h[0]-r[0].length/2),y=Math.round(h[1]-1);f.map(x,y,r,mat(m));if(m!==L.skin)return;
 const A=L.ad;if(A.saltskin){for(const[i,j]of[[1,0],[1,1],[2,1]])if(r[j]&&+r[j][i])f.raw(x+i,y+j,L.saltC,4)}
 if(A.glowmarks&&r[0][1]&&r[0][1]!=='.')f.raw(x+1,y,GLOWC,3.4);
 if(L.tips){const j=k==='open'?0:r.length-1;for(let i=0;i<r[j].length;i++)if(r[j][i]!=='.')f.raw(x+i,y+j,L.tips,+r[j][i]+.6);const t=fl?r[0].length-1:0;for(let q=0;q<r.length-1;q++)if(r[q][t]!=='.'){f.raw(x+t,y+q,L.tips,3.6);break}}}
// fine hair along the forearm, or at the cuff when the sleeve is down
function armOn(f,a,L,sl,t){if(!L.ad.softfur||sl.glove)return;const ro=sl.roll,p=ro==null?.86:Math.max(0,ro)+.12,c=L.downC,w=f.w;const k=f.line([mid(a.E,a.H,p),mid(a.E,a.H,.97)],ro==null?3:3.4);for(let y=k.b[1];y<=k.b[3];y++)for(let x=k.b[0];x<=k.b[2];x++){const i=y*w+x;if(!k[i])continue;const edge=!k[i-1]||!k[i+1];if(edge?(y&1)===0||ro==null:(x+y*2)%4===0)f.raw(x,y,c,edge?3.4:2.8)}}
// ---- the head. s.hx sets points in head-box numbers, small and large alike
function headOn(f,s,L,o){const A=L.ad,D=s.dir,big=!!f.xf;if(D==='back')return;const side=D==='side';if(big){faceOn(f,s,L,o);return}
 if(A.saltskin)s.hx(side?'6,6,4 5,7,4 6,2,4':'2,7,4 3,7,4 8,4,4 6,2,4',L.saltC);
 if(A.glowmarks)s.hx(side?'6,7,3.6 4,7,3':'2,7,3.6 8,7,3',GLOWC);
 if(!o.shut){if(A.nighteyes)s.hx(side?'7,4,1':'3,4,1 7,4,1',INK);if(A.glareeyes)s.hx(side?'6,5,4':'2,5,4 6,5,4','#bcdce0')}
 if(A.luckymole)s.hx(side?'6,7,.6':L.moleAt?'7,7,.6':'3,7,.6','#4a2428')}
function earsOn(f,s,L){if(!L.ad.longears||s.dir==='back')return;const h=L.hat&&L.hat[0];if(['scarfhead','hood','flap','helmet','fur'].includes(h))return;const sk=L.skin,z=L.body.up<6?.76:1,p=q=>s.hp(Fig.pts(q).map(([x,y])=>{const c=x<5?.6:9;return[c+(x-c)*z,5+(y-5)*z]}));
 if(f.xf){f.paint(f.soft(p('.9,4.3 .1,3.7 -1.5,2.1 -1.15,4 -.5,6 .3,7.2 1,6.6')),sk,{t:3.3,c:.7});f.paint(f.soft(p('.4,4.8 -.8,3.3 -.5,4.8 .3,6.2')),mix(sk,'#a8443c',.22),{t:2.2,c:.3,cast:0});f.paint(f.soft(p('8.9,4.5 9.3,3.9 10.2,2.7 10.1,4.3 9.5,6.2 8.8,6.4')),sk,{t:2.5,c:.5});return}
 if(s.dir==='side')s.hx('3,5,3 2,5,2.4 2,4,4 1,3,4 3,6,2',sk);else s.hx('0,5,3.4 0,6,2.4 -1,4,4 -1,5,3 9,5,2.6 9,4,3',sk)}
// ---- the large face
function faceOn(f,s,L,o){const A=L.ad,p=s.hp,sk=L.skin,F=null,dot=(q,m,t)=>{for(const w of q.split(' ')){const[x,y,z]=w.split(',').map(Number),[[a,b]]=f.P(p(`${x},${y}`));f.raw(Math.round(a),Math.round(b),m,z===undefined?t:z)}};
 if(A.saltskin){const on=f.soft(p(jawOf(L.face)));for(const q of['1.3,6 2.5,6.5 2.9,7.6 2.1,8.2 1.3,7.4','6.1,1.9 7.6,1.7 8.3,2.8 7.2,3 6.4,2.7','7.4,6.4 8.4,5.8 8.3,7.6 7.6,7.9','3.6,9 4.8,9.3 4.6,10 3.7,9.8']){const k=f.soft(p(q));f.dye(k,L.saltC,on);f.shade(k,.25,on)}dot('3.2,6.6 1.6,5.7 7,3.4 5.9,2.3 7,6.9 3.1,8.4 8,8.2 5.2,9.3',L.saltC,3.6)}
 if(A.glowmarks){for(const[x,y]of[[1.8,6.2],[2.7,6.9],[3.6,6.3],[2,7.5],[3.3,7.6],[7,6.5],[7.8,6.1],[7.9,7.1],[7.2,3],[2.6,2.6]]){const[[a,b]]=f.P(p(`${x},${y}`)),X=Math.round(a),Y=Math.round(b);f.raw(X,Y,GLOWC,4.6);f.raw(X,Y+1,sk,2.2)}}
 if(A.luckymole){const[[a,b]]=f.P(p(L.moleAt?'7.2,7.35':'2.7,7.5')),X=Math.round(a),Y=Math.round(b);f.raw(X,Y,'#4a2428',2);f.raw(X+1,Y,'#4a2428',1.4);f.raw(X,Y+1,'#4a2428',1.2);f.raw(X+1,Y+1,sk,2)}}
// at the collar of the portrait: down on the neck, and for hands worth seeing, one resting on the chest
function chestOn(f,s,L){const A=L.ad;if(A.softfur){const y=Math.round((s.neck[1]+.6-f.xf.oy)*f.k),c=L.downC,w=f.w,R=mat(L.skin);for(let j=y-9;j<y+7;j++)for(let x=0;x<w;x++){const i=j*w+x;if(j<0||j>=f.h||f.m[i]!==R)continue;const low=j>y-5;if(low&&hash2(x,j)<(j>y-1?.36:.14))f.raw(x,j,c,2.6+(x&1))}}}
function chestHand(f,s,L){const A=L.ad;if(!(L.tips||L.handK||A.softfur)||L.missing&&L.missing.arm)return;const g=L.sleeve.glove;if(g)return;const big=L.handK==='big',long=L.handK==='long',kid=L.body.up<6,q=f.k,O=f.xf,T=(x,y)=>[x/q+O.ox,y/q+O.oy],Z=big?1.2:kid?.85:1,X=A.softfur?36:43,Y=A.softfur?56:61,sk=L.skin,at=(x,y)=>T(X+x*Z,Y+y*Z);
 f.paint(f.line([A.softfur?T(63,64):T(60,70),at(6,4)],11.5*Z/q,9.5*Z/q),A.softfur||L.sleeve.roll!=null&&L.sleeve.roll<.6?sk:L.sleeve.col,{t:3,c:.8});if(A.softfur){const k=f.last,w=f.w;for(let j=k.b[1];j<=k.b[3];j++)for(let x=k.b[0];x<=k.b[2];x++){const i=j*w+x;if(!k[i])continue;if((x+j*3)%8<2)f.raw(x,j,L.downC,3);if(!k[i-w]&&x%3){f.raw(x,j,L.downC,3);if(x%3===1)f.raw(x,j-1,L.downC,3.4)}}f.paint(f.line([T(66,56),T(58,74)],10*Z/q),L.sleeve.col,{t:3,c:.8})}
 const palm=f.soft([[-5.4,-4.6],[-1,-6],[4,-4],[6.6,0],[6,4.6],[1,5.6],[-4.6,3],[-6.4,-.6]].map(([x,y])=>at(x,y)));f.paint(palm,sk,{t:3.3,c:.55});
 const w=(big?3.7:long?2.7:3)*Z/q,l=long?1.42:big?1:1.05,tip=L.tips;
 [[-5,2.1,-13,.6],[-5.6,-.8,-14.6,-3.2],[-4.4,-3.2,-13,-7],[-2,-4.6,-9.2,-9.6]].reverse().forEach(([x,y,a,b],i)=>{const e=[x+(a-x)*l,y+(b-y)*l],m=[x+(e[0]-x)*.5,y+(e[1]-y)*.5-.7];f.paint(f.line([at(x+1,y),at(...m),at(...e)],w,w,w*(long?.92:.86)),sk,{t:3.3,c:.75,cast:.45});if(tip)f.dye(f.line([at(x+(e[0]-x)*.74,y+(e[1]-y)*.74-.3),at(...e)],w*1.15),tip,f.last);if(big||long){const[a1,b1]=f.P([at(e[0]+.4,e[1]-.2)])[0];f.raw(Math.round(a1),Math.round(b1),tip?mix(tip,'#fff2d0',.4):mix(sk,'#fff0dc',.5),4)}});
 f.paint(f.line([at(2.4,-3.6),at(-.6,-8.2),at(-3.4,-11.6)],w*1.12,w*1.08,w*.9),sk,{t:3.4,c:.75});if(tip)f.dye(f.line([at(-1.2,-9),at(-3.4,-11.6)],w*1.25),tip,f.last);
 if(A.saltskin){f.dye(f.soft([[-2,-3],[2,-2.6],[3,1],[-.6,2],[-3,0]].map(([x,y])=>at(x,y))),L.saltC,palm)}
 if(A.glowmarks)for(const[x,y]of[[0,-1],[3,1.4]]){const[a,b]=f.P([at(x,y)])[0];f.raw(Math.round(a),Math.round(b),GLOWC,4.4)}}
// ---- where they grew up, lightly, in the cloth and the weather on the face. Only people made after this was written carry k.from
const FROMC={salt:['#e8dcc8',.13],cold:['#4a5a78',.1],dark:['#2c2444',.17],dry:['#c89a62',.15],deep:['#5e5668',.14],wind:['#8a94a0',.1]};
function fromOn(L,k){const c=FROMC[k.from];if(!c||L.baby)return;const S=L.seed,z=h=>h&&h!==L.skin?mix(h,c[0],c[1]):h,kid=k.age==='child'||k.age==='kid';if(L.legs)L.legs=z(L.legs);if(L.sleeve.col)L.sleeve={...L.sleeve,col:z(L.sleeve.col)};L.wear=L.wear.map(([a,h,o])=>['necklace','bandage','armplate','tattoo'].includes(a)?[a,h,o]:[a,typeof h==='string'?z(h):h,o]);
 const neck=L.wear.some(w=>['scarf','shawl','cape','poncho'].includes(w[0])),acc=ACC[S%ACC.length];if(k.from==='cold'){L.face.blush=1;if(!neck&&S%3<2)L.wear.push(['scarf',z(acc),{short:1}]);if(!kid&&L.sleeve.roll==null&&S%5<2&&!L.sleeve.glove)L.sleeve.glove='#6a4a34'}
 if(k.from==='wind'){L.face.blush=1;if(!neck&&S%2)L.wear.push(['scarf',z(acc),{short:1}])}if((k.from==='dry'||k.from==='salt')&&L.sleeve.roll==null&&!L.wear.some(w=>w[0]==='coat')&&S%2)L.sleeve.roll=.15}
