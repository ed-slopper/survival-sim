p='/home/user/game-plan/one-plant-next/PLACES/patch.py';t=open(p).read()
a='''sub(V,"const c=o?s.cls[i]===2?3","const c=o?s.bk&&s.bk[i]?5:s.led&&s.led[i]?6:s.cls[i]===2?3")'''
assert a in t
t=t.replace(a,'''sub(V,"const c=o?(s.cls[i]===2?3","const c=o?(s.bk&&s.bk[i]?5:s.led&&s.led[i]?6:s.cls[i]===2?3")
sub(V,"else if(q===4){let up=0;","else if(q===4){if(s.wild&&s.wild[ty*W+(x>>4)]){cd[p+3]=0;continue}let up=0;")''')
open(p,'w').write(t)
p='/home/user/game-plan/one-plant-next/PLACES/places-draw.js';t=open(p).read()
# new pictures
t=t.replace(" p_broom:[16,44",""" // what shines, in five colours: pale green, blue, teal, amber, cold white
 p_glow:[26,22,(p,v)=>{const c=[GLO,['#1f3f70','#336ab0','#58a8f0','#a8dcff','#f0faff'],['#14505a','#1f8a90','#46c8c0','#a8fff0','#effffa'],['#6a3010','#b0601c','#f0a040','#ffd890','#fff6dc'],['#3a4664','#66789c','#a0b4d0','#d8e6f6','#ffffff']][v%5],g=new Rng(v*13+3);for(let i=0;i<5;i++){const x=5+i*4+g.range(-1,1),h=4+g.next()*11,q=2.4+g.next()*2.6;p.stroke([[x,21],[x+g.range(-1.5,1.5),21-h]],1,.7,M.cream,{z:4+i,t:-.6});for(let b=0;b<q;b++)for(let a=-q;a<=q;a++)if(Math.abs(a)<q-b*.7)p.set(x+a,21-h-b*.8,9+i,a/q*.6,-.3,c,.7-b*.2,.75)}}],
 // a sheet of plaster ceiling that came down whole, with its laths, half in the mud
 p_slab:[118,58,(p,v)=>{const k=v%2?-1:1,X=x=>k>0?x:117-x;for(let y=4;y<50;y++)for(let x=4;x<114;x++){const e=y-(12+x*.12+(hash2(Math.floor(x/9),v)*9|0)),f=y-(38+Math.sin(x*.05+v)*6+(hash2(Math.floor(x/7),v+3)*5|0));if(e<0||f>0)continue;const lath=hash2(Math.floor(x/12),Math.floor(y/8)+v*9)>.8||e<3&&x>60;if(lath)p.set(X(x),y,8,0,0,M.wood,(y%4===0?-1:.2)+(hash2(x>>4,y>>2)-.5)*.5);else{const q=(x+y*2)%46;p.set(X(x),y,12,.05*k,-.15,CL,-.2+(e<2?1:0)-(f>-3?.9:0)-(q<1?.9:q<2?-.5:0)+(vnoise(x/11,y/8)-.5)*.9)}}for(let x=8;x<110;x++){const h=6+vnoise(x/8,v)*9;for(let y=0;y<h;y++)p.set(x,57-y,30,(vnoise(x/6,v+4)-.5),-.4,M.mud,(h-y<2?.9:0)-.2-y*.01)}}],
 // laths and a beam end, sticking out
 p_lath:[84,54,(p,v)=>{const g=new Rng(v+5);p.stroke([[10,50],[58,8]],4.4,3.4,M.wood,{z:10,t:.1});p.stroke([[13,46],[58,6]],1,1,M.wood,{z:15,t:1});for(let i=0;i<6;i++){const x=22+i*10;p.stroke([[x,50],[x+g.range(-14,18),12+g.next()*18]],1.3,1,i%3?M.wood:CL,{z:6+i,t:g.range(-.4,.6)})}for(let x=2;x<82;x++){const h=5+vnoise(x/7,v+2)*10*Math.sin(x/84*Math.PI);for(let y=0;y<h;y++)p.set(x,53-y,30,(vnoise(x/6,v+4)-.5),-.4,M.mud,(h-y<2?.9:0)-.2)}}],
 p_stone:[64,40,(p,v)=>{const g=new Rng(v+9);for(const[x,y,w,h]of[[4,10,30,20],[28,4,28,18],[36,18,24,15]]){const t=g.range(-.4,.2);p.rect(x,y,w,h,M.stone2,{z:6+y/4,t});p.rect(x,y,w,4,M.stone2,{z:8+y/4,t:t+.9});p.rect(x,y+h-2,w,2,M.stone2,{z:7+y/4,t:-1})}for(let x=2;x<62;x++){const h=5+vnoise(x/7,v+2)*9;for(let y=0;y<h;y++)p.set(x,39-y,30,(vnoise(x/6,v+4)-.5),-.4,M.mud,(h-y<2?.9:0)-.2)}}],
 // the great lamp of the hall of doors. It came down
 p_lamp:[128,64,p=>{for(let y=0;y<30;y++)for(let x=0;x<3;x++)p.set(92+x+Math.sin(y*.2)*3-y*.5,y,4,0,0,M.iron,(y%5<2?-.7:.6));for(const[r,Y,z]of[[54,40,10],[36,33,18],[18,26,26]]){for(let k=0;k<170;k++){const a=k/170*TAU,x=60+Math.cos(a)*r,y=Y+Math.sin(a)*r*.32+Math.cos(a)*7;if(hash2(k>>3,r)>.86)continue;p.rect(x-1,y-1,3,4,M.brass,{z:z+Math.sin(a)*6,t:.3+Math.sin(a)*.4})}for(let k=0;k<r/4;k++){const a=k/(r/4)*TAU+.2,x=60+Math.cos(a)*r,y=Y+Math.sin(a)*r*.32+Math.cos(a)*7;if(hash2(k,r+2)>.7)continue;p.rect(x-1,y+3,3,5+hash2(k,r)*6,['#4a5a6a','#7a90a4','#b8ccd8','#e8f4fa','#ffffff'],{z:z+8,t:.2,e:.06})}}p.rect(57,14,7,26,M.brass,{z:30,t:.6})}],
 // the drum that let the lamp down and up again
 p_drum:[86,60,p=>{for(const x of[4,74]){p.stroke([[x+4,8],[x-3,58]],2.6,2.6,M.wood,{z:5,t:0});p.stroke([[x+4,8],[x+11,58]],2.6,2.6,M.wood,{z:6,t:.3})}p.rect(12,8,62,32,M.wood,{z:12,t:-.3});for(let y=8;y<40;y+=6)p.rect(12,y,62,1,M.wood,{z:14,t:.9-(y-8)*.05});for(let x=22;x<60;x+=4)p.rect(x+(x%3),7,3,34,CL,{z:18,t:-.2+Math.sin(x)*.3});p.stroke([[58,40],[54,59]],1.4,1.4,CL,{z:20,t:.4});p.rect(1,20,86,5,M.iron,{z:16,t:.2});p.stroke([[80,22],[80,46]],1.8,1.8,M.iron,{z:24,t:.5});p.rect(77,44,9,4,M.wood,{z:26,t:.7})}],
 // a painted sky on laths, big, leaning
 p_sky:[124,74,p=>{for(let y=4;y<72;y++)for(let x=3;x<121;x++){if(x>84&&y<24+Math.floor((x-84)/9)*7)continue;const c=vnoise(x/22,y/9)>.62;p.set(x,y,3,Math.sin(x*.13)*.18,0,c?CL:C.navy,c?.2:.5-(y/72)*.9+(vnoise(x/14,y/12)-.5)*.6)}const m=[36,26];for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++)if(x*x+y*y<160&&(x-6)*(x-6)+(y+3)*(y+3)>120)p.set(m[0]+x,m[1]+y,9,0,0,M.brass,.9);for(const y of[2,70])p.rect(1,y,y<9?84:122,3,M.wood,{z:10,t:.3});for(const x of[1,82,120])p.rect(x,x>90?52:2,3,x>90?20:70,M.wood,{z:9,t:.1})}],
 // ---- the gutters
 p_spout:[30,40,(p,v)=>{p.ball(15,34,11,5,M.stone2,{z:3,t:-.2});p.rect(9,20,12,14,M.stone2,{z:6,t:0});p.rect(7,17,16,5,M.stone2,{z:9,t:.6});const k=v&1?1:-1;p.rect(13,8,5,10,CU,{z:12,t:.3});p.stroke([[15,9],[15+k*11,13]],2.6,2.2,CU,{z:18,t:.5});p.rect(15+k*11-1,12,3,5,CU,{z:20,t:-.4});p.rect(10,5,11,3,M.brass,{z:22,t:.8})}],
 p_bucket:[46,54,(p,v)=>{for(const x of[7,37])for(let y=0;y<24;y++)p.rect(x,y,2,1,M.iron,{z:4,t:y%4<2?.8:-.6});p.rect(4,22,38,4,M.iron,{z:14,t:.6});for(let y=24;y<52;y++){const w=19-(y>40?(y-40)*.5:0);for(let x=-w;x<w;x++)p.set(23+x,y,8+Math.sqrt(1-(x/w)**2)*8,x/w*.9,0,M.stone2,.1+(vnoise(x/5,y/5)-.5)*.6-((y===33||y===43)?.9:0))}p.ball(23,24,17,4,C.char,{z:22,t:-.4});if(v)p.ball(23,24,15,3,['#1d4a78','#2f78b0','#58a8e0','#a8dcff','#f0faff'],{z:30,t:.5})}],
 p_broom:[16,44""")
# swap
t=t.replace("if(n==='p_kettle')return[n,s.v.pow?1:0];","if(n==='p_kettle')return[n,s.v.pow?1:0];if(n==='p_bucket')return[n,s.rooms[q.rm].done?1:0];")
# rooms
t=t.replace(" pegs(B,R){",""" // rows that no longer stand in line
 seats(B,R){const r=new Rng(B.s.v.seed+31),old=SEATS;let n=0;for(let y=R.y+7,k=0;y<R.y+R.h-3;y+=3,k++)for(const o of[4,9,14,27,32,37]){if(k===3||r.chance(.24)&&!(y<R.y+18&&(o===37||o===32)))continue;const a=r.int(2)-(o>20?1:0),b=r.int(2);if(B.put('r4_seats',(k*3+o)%6,R.x+o+a,y+b,5,1,{job:'seat',opt:1,ck:1}))n+=5}R.seats=n;
  for(let y=R.y+6;y<R.y+R.h;y+=6)for(const x of[R.x+.6,R.x+R.w-.6])B.light(x,y,90,[1,.66,.36],.6,{rm:R.id,h:20});for(let y=R.y+9;y<R.y+R.h;y+=8)for(const o of[8,23,38])B.light(R.x+o,y,230,[1,.76,.5],.8,{rm:R.id,h:60});for(const s of[-1,1])onw(B,'exit',0,R.cx+s*21.2,66),onw(B,'sconce',0,R.cx+s*18.6,46)},
 lamp(B,R){put(B,'p_lamp',0,many(R,R.fl_?[24,22,26,18,30]:[29,31,27,35,23],[10,9,11,8]),6);},
 pegs(B,R){""",1).replace("r=new Rng(B.s.v.seed+31),old=SEATS;","r=new Rng(B.s.v.seed+31);")
t=t.replace("roof(B,R){for(const o of[4,16])if(free(R,R.x+o,6))onw(B,'p_beam',o&1,R.x+o,8);put(B,'p_beam',0,many(R,[2,14],[8,9]),1);","roof(B,R){put(B,'p_drum',0,many(R,R.fl_?[13,12,14,11]:[5,6,4,7],[5,6,7,4]),4);put(B,'p_sky',0,many(R,R.fl_?[2,3,1,4]:[12,11,13,10],[5,6,12,11]),7);put(B,'p_beam',0,many(R,[2,14,8],[11,12,10]),3);")
# painting
t=t.replace("// what changes with time:","""// ---------- mud, strata and ledges, pixel by pixel. The edge wanders: no wall runs straight where something came in
const nz=(x,y,sd)=>(fbm(x/26+sd,y/21+sd)-.5)*30+(vnoise(x/5+sd,y/4)-.5)*5;
Places.px={
 // new kinds in the square: 5 mud, 6 the lip of a higher floor. Gives how deep in the mud each pixel is
 edge(s,k,w,h,X0,Y0,near,sd){const a=near([0,0,0,0,0,1]),b=near([1,1,1,1,1,0,1]),c=near([1,0,1,0,0,0,0]),f=near([1,1,1,1,0,1,1]),bd=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,q=k[i];if(q===2||q===3||q===6)continue;const n=nz(x+X0,y+Y0,sd);if(q===4){if(s.wild[((y+Y0)>>4)*s.W+((x+X0)>>4)]&&f[i]<4+n*.35)k[i]=1;continue}const d=q===5?b[i]:-a[i],e=d+n*(q===5?.75:.6);if(q===5){if(e>0||c[i]<2)bd[i]=Math.max(.5,e);else k[i]=1}else if(q===1){if(a[i]<26&&e>0){k[i]=5;bd[i]=e}else{const g=5+n*.55-c[i];if(g>0&&c[i]<14){k[i]=5;bd[i]=g}}}else bd[i]=0}return bd},
 mud(J,i,x,y,o,q,S_,T){const w=J.w,sd=J.seed;o.nx=0;o.ny=0;o.e=0;if(q===6){const f=y&15;o.nx=0;S_.fl(x,y,o,S_.f);if(f<4){o.l=Math.min(4,o.l+.5);if(f===3)o.l=3.7;return 1.05}o.m=S_.w[0];const h=hash2(Math.floor((x+((f>>3)&1)*9)/19),y>>3);o.l=(f===4?.5:1.9+(h-.5)*.9)-((x+((f>>3)&1)*9)%19===0||f===10?1:0);o.ny=.5;return .92-f*.03}
  const d=J.bd[i],gx=(J.bd[i+1]||0)-(J.bd[i-1]||0),gy=(J.bd[i+w]||0)-(J.bd[i-w]||0);o.m=T.mud;if(d<1.4){o.l=.5;return .75}
  o.nx=-gx*.34;o.ny=-gy*.34;const lm=vnoise(x/9+sd,y/6+sd),big=vnoise(x/23+sd*2,y/15);
  // steps in the slope: each flood left a rim
  const st=(d+big*9)%13;o.l=1.75+(lm-.5)*1.5+(d<3.6?1.1:0)+(st<1.3?1:st>11.4?-.8:0);
  // stones and broken things in it, few and large
  const cx=Math.floor(x/38),cy=Math.floor(y/27),a=hash2(cx+7,cy+(sd|0));if(a>.62&&d>5){const X=(cx+.3+hash2(cy,cx)*.4)*38,Y=(cy+.35+hash2(cx,cy+3)*.3)*27,u=(x-X)/(7+a*8),v=(y-Y)/(4+a*4),z=Math.max(Math.abs(u+v*.4),Math.abs(v))+(lm-.5)*.3;if(z<1){o.m=a>.87?M.wood:a>.76?S_.w[0]:M.stone2;o.l=v<-.45?3.1:1.9+(hash2(x>>1,y>>1)-.5)*.5-(v>.6?1:0);o.nx=u*.4;o.ny=v<-.4?-.5:.1}else if(z<1.18)o.l-=1}
  return Math.max(.2,1.02-Math.max(0,d-10)*.021)},
 // earth in layers, where there was only black
 rock(J,i,x,y,o,S_,T,cap){const d=J.dR[i],sd=J.seed,n=vnoise(x/17+sd,y/13+sd);if(d<=4&&n>.6&&d>0){o.m=cap;o.l=d<=1?3.2:2.2;return d<=1?.85:.7}
  const f=y+fbm(x/70+sd,y/90)*46+(vnoise(x/6,y/5)-.5)*4,b=Math.floor(f/11),z=((f%11)+11)%11,h=hash2(b,(sd|0)%50);o.m=h>.72?M.stone2:h>.5?C.char:T.mud;o.l=1.5+(h-.5)*1.1+(z<1.2?1:z>9.6?-.8:0)+(vnoise(x/4,y/3)-.5)*.9;o.ny=z<1.2?-.4:0;if(hash2(x>>2,y>>2)>.985)o.l=3;return Math.max(.05,.6-d*.0165)},
 // mud that leans against a wall
 wall(s,o,x,y,b,hh,T,sd){const ty=(y+b+1)>>4,dp=t=>{let n=0;while(n<5&&s.in(t,ty+n)&&s.bk[(ty+n)*s.W+t])n++;return n},u=(x-8)/16,t=Math.floor(u),f=u-t,m=lerp(dp(t),dp(t+1),f*f*(3-2*f));if(m<=.05)return;const h=m*15+(vnoise(x/11+sd,3)-.5)*22*Math.min(1,m)+(vnoise(x/4,b/6)-.5)*4-3;if(b>h)return;const e=h-b;o.m=T.mud;o.e=0;o.nx=(dp(t+1)-dp(t))*-.18;o.ny=e<3?-.5:.05;o.l=(e<1.5?3:1.8)+(vnoise(x/9+sd,y/6+sd)-.5)*1.5+(((e+vnoise(x/20,y/20)*9)%14)<1.3?.8:0)},
 // worn, but in large patches: one tone lighter where people walked, darker toward the walls
 floor(o,x,y,ru,s){const n=vnoise(x/74+ru.sd,y/52+ru.sd);if(n>.6)o.l-=(n-.6)*2.4;const m=vnoise(x/40+ru.sd*3,y/22+ru.sd);if(m>.86){o.m=C.navy;o.nx=o.ny=0;o.e=0;o.l=m>.9?1:1.7;if(m>.88&&((x+(y>>1)*7)%83<17)&&y%6===0)o.l=3.2}}};
// what changes with time:""",1)
t=t.replace(" for(const q of s.ob){if(q.t==='p_vessel'",""" // each room has a light of its own, small enough to leave the dark dark
 const LC=[[.35,1,.72],[.4,.7,1],[.3,.95,.95],[1,.68,.32],[.74,.84,1]];for(const R of s.rooms)for(const[x,y,c]of R.own||[]){const k=.8+.2*Math.sin(t*.8+x);GL.light(x*TS,(y-.5)*TS,s.dark?66:R.w*R.h>400?200:150,LC[c],(s.dark?.42:.95)*k,0,16)}
 // the bath master's water
 for(const R of s.rooms){if(!R.gut)continue;const g=R.gut,L=(a,b,on,u0)=>{const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2));for(let i=0;i<=n;i++){const u=i/n,x=(a[0]+(b[0]-a[0])*u)*TS,y=(a[1]+(b[1]-a[1])*u)*TS;GL.sprite(Vaults.art('p_run',0),x,y+4,{flat:1,sink:0,z:-7.8e8});if(on>u)GL.sprite(Vaults.art('p_run',1+((t*9-i)%3+3)%3|0),x,y+4,{flat:1,sink:0,z:-7.7e8})}};
  const a=[g.a.x,g.a.y+.1],b=[g.b.x,g.b.y+.1],c=[g.c.x,g.c.y+.1],dt=t-(g.at||-9),F=Places.flow(R),e=F[2];L([g.a.x,R.y+.4],a,2);for(const m of[b,c])L(a,m,F[1][0]===m[0]?Math.min(1,dt/.6):0);g.p.forEach((q,i)=>{L(i<2?b:c,q,q===e?clamp((dt-.6)/.8):0);if(i!==g.k)GL.sprite(Vaults.art('p_drain',0),q[0]*TS,q[1]*TS+8,{flat:1,sink:0,z:-7.6e8})});if(!s.dark||Math.hypot(m.x-R.cx,m.y-R.cy)<12)GL.light(e[0]*TS,e[1]*TS,50,[.5,.8,1],.35*clamp(dt-1),0,10)}
 for(const q of s.ob){if(q.t==='p_vessel'""",1)
t=t.replace(" p_broom:[16,44",""" p_run:[14,8,(p,v)=>{p.rect(0,0,14,8,M.stone2,{z:1,t:-.5});p.rect(1,1,12,6,C.char,{z:2,t:-.4});if(v){p.rect(1,1,12,6,['#1d4a78','#2f78b0','#58a8e0','#a8dcff','#f0faff'],{z:3,t:-.2,e:.12});p.rect(1+v*3,2+v%2,4,1,'#e8f8ff',{z:5,flat:1,e:.4});p.rect(9-v*2,5,3,1,'#bfe8ff',{z:5,flat:1,e:.3})}},{line:0}],
 p_drain:[24,16,p=>{for(let y=0;y<16;y++)for(let x=0;x<24;x++){const a=(x-11.5)/11.5,b=(y-7.5)/7.5,d=Math.max(Math.abs(a)+Math.abs(b)*.5,Math.abs(b)+Math.abs(a)*.3);if(d<1)p.set(x,y,1,0,0,d>.8?M.stone2:C.char,d>.8?.4:-1)}for(let x=6;x<20;x+=4)p.rect(x,3,2,10,M.iron,{z:4,t:.2})},{line:0}],
 p_broom:[16,44""",1)
open(p,'w').write(t)
p='/home/user/game-plan/one-plant-next/PLACES/places.js';t=open(p).read()
t=t.replace("at('L').dress=(B,R)=>{l(B,R);D.vessel(B,R,'jar')}","at('L').dress=(B,R)=>{D.lamp(B,R);l(B,R);D.vessel(B,R,'jar')}").replace("at('S').dress=D.seats;at('L').dress_=1;","at('S').dress=D.seats;")
open(p,'w').write(t)
