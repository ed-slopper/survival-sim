p='/home/user/game-plan/one-plant-next/PLACES/places.js';t=open(p).read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:80]);t=t.replace(a,b)
# --- shapes for the rooms of the theater
sub("const g=at('G').dress,b=at('P').dress;","""Object.assign(at('S'),{pl:{cut:(u,v)=>Math.min(u,1-u)<.12*(1-v*1.9),t:[[0,.78,8,17],[1,.2,5,6],[1,.88,5,9],[2,.62,7,4]],hue:0}});
  Object.assign(at('L'),{pl:{cut:(u,v)=>u>.93&&v<.45,t:[[2,.27,7,6],[1,.9,5,9],[3,.62,3,3],[0,.95,3,5]],led:[6,.36,.72,.5],hue:3}});
  Object.assign(at('O'),{pl:{cut:(u,v)=>u+v*.8<.2||1-u+v*.8<.2,t:[[0,.95,4,5],[1,.6,4,3]],still:[.56,.5,.36,.24],hue:1}});
  Object.assign(at('G'),{pl:{cut:(u,v)=>u<.1&&v<.4||u>.84&&v>.6,t:[[2,.4,5,4],[0,.7,3,6],[1,.2,3,5]],hue:0}});
  Object.assign(at('P'),{pl:{cut:(u,v)=>u<.2&&v<.35,t:[[0,.9,2.5,3]],k:.5,hue:3}});
  Object.assign(at('F'),{pl:{cut:()=>0,t:[[2,.2,6,8],[2,.8,7,6],[1,.4,3,4]],hue:4}});
  const pl={U:{cut:(u,v)=>u>.68&&v>.55||u<.12&&v<.3,t:[[0,.8,3,4],[2,.45,4,2]],hue:2},W:{cut:()=>0,t:[[0,.13,2,2],[1,.3,2.4,2],[0,.5,2.6,2],[1,.7,2.4,2],[0,.88,2,2]],k:.35,hue:3},T:{cut:(u,v)=>u+v<.24||1-u+v<.3||u+1-v<.22,t:[[1,.55,4,5],[2,.7,4,3],[3,.86,3,3]],led:[9,.0,.55,.36],hue:4},R:{cut:(u,v)=>v<.62-Math.min(u,1-u)*2.1,t:[[0,.9,3,4],[2,.8,4,3]],k:.7,hue:1}};for(const c in pl)at(c).pl=pl[c];
  const g=at('G').dress,b=at('P').dress;at('S').dress=D.seats;at('L').dress_=1;""")
sub("['T','R']);\n  P.lk.push","['T','R'],['G','R',undefined,'fly']);\n  P.lk.push")
sub("P.steps=[['G','U'],['T','R'],['P','T']];return P}","P.steps=[['G','U'],['T','R'],['P','T'],['R','G']];return P}")
sub("P.steps=[['G','C'],['O','C']];return P}}","""P.steps=[['G','C'],['O','C']];for(const q of P.lk)if(q[1]==='bells')q[1]='gutter';
  const pl={S:{cut:(u,v)=>Math.min(u,1-u)+v*.5<.1,t:[[0,.12,5,6],[1,.62,5,6],[2,.12,6,4],[2,.9,6,3]],k:.8,hue:0},A:{cut:(u,v)=>u+v*.8<.24||1-u+v*.8<.24,t:[[1,.9,3,5],[2,.3,4,2]],hue:4},M:{cut:(u,v)=>u<.18&&v<.4,t:[[2,.75,5,3],[0,.9,3,4]],k:.7,hue:2},B:{cut:(u,v)=>u+1-v<.2||1-u+1-v<.2,t:[[3,.06,2,3]],k:.45,hue:3},G:{cut:(u,v)=>u>.8&&v<.3||u<.14&&v>.7,t:[[1,.85,3,4],[2,.4,3,2]],k:.7,hue:3},O:{cut:(u,v)=>u+v<.26||1-u+1-v<.3,t:[[0,.9,2.4,2.5]],k:.5,hue:3},C:{cut:(u,v)=>u+v*2<.3||1-u+v*2<.3,t:[[0,.45,4,4],[1,.7,4,5],[0,.95,3,3]],k:.8,hue:1}};for(const c in pl)at(c).pl=pl[c];return P}}""")
# --- eating the outline
sub("const has=v=>","""// ---------- the outline of a room. Real walls are cut at an angle (pl.cut), then mud and fallen ceiling lie along the edges (pl.t: side 0 left 1 right 2 front 3 back, where, how wide, how deep). Doors, the rope and one way two tiles wide stay clear
// s.bk 1 = mud lies there; s.led 1 = the edge of a higher floor; s.wild 1 = water that nobody let in
function eat(s,v,seed){if(!has(v)||!s.plan2)return;const W=s.W,r=new Rng(seed+911),kp=s.kp;s.bk=new Uint8Array(s.N);s.led=new Uint8Array(s.N);s.wild=new Uint8Array(s.N);const near=(x,y,n)=>{for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++)if(s.in(x+a,y+b)&&kp[s.I(x+a,y+b)])return 1;return 0};
 const ok=()=>{const see=new Uint8Array(s.N),f=(x,y)=>{for(const i of[y*W+x,y*W+x+1,y*W+W+x,y*W+W+x+1])if(s.solid[i]||s.can[i]||s.water[i])return 0;return 1},x0=fl(s.stair[0]),y0=fl(s.stair[1]);if(!f(x0,y0))return 0;const q=[y0*W+x0];see[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(!see[j]&&f(j%W,j/W|0)){see[j]=1;q.push(j)}}
  for(const R of s.rooms)for(const m of R.mouth){let g=0;for(let b=-2;b<=1;b++)for(let a=-2;a<=1;a++)if(see[s.I(m[0]+a,m[1]+b)])g=1;if(!g)return 0}s.sw2=see;return 1};
 for(const R of s.rooms){const q=R.pl;if(!q)continue;const sd=r.next()*900,old=[];
  for(let k=1;k>.05;k-=.2){for(const[i,a,b,c,d]of old.splice(0)){s.solid[i]=a;s.can[i]=b;s.bk[i]=0;s.water[i]=c;s.led[i]=0;s.wild[i]=0;s.cls[i]=d}
   const set=(i,f)=>{old.push([i,s.solid[i],s.can[i],s.water[i],s.cls[i]]);f(i)};
   for(let y=0;y<R.h;y++)for(let x=0;x<R.w;x++){const X=R.x+x,Y=R.y+y,i=s.I(X,Y);let u=(x+.5)/R.w;const v_=(y+.5)/R.h;if(R.fl_)u=1-u;if(near(X,Y,1))continue;if(q.cut(u,v_)&&k>.3&&!near(X,Y,2)){set(i,i=>{s.solid[i]=1;s.can[i]=1});continue}
    const e=[R.fl_?R.w-1-x:x,R.fl_?x:R.w-1-x,R.h-1-y,y],w=(q.k||1);let mud=0;for(let a=0;a<4&&!mud;a++){const p=a<2?y:R.fl_?R.w-1-x:x,L=a<2?R.h:R.w;let d=a===3?0:(vnoise(p/4.2+sd+a*40,a+.5)*3.4-.7)*w;for(const t of q.t)if(t[0]===a){const z=(p-t[1]*L)/t[2];d+=t[3]*Math.exp(-z*z)*(.8+vnoise(p/2.3+sd,a+7)*.4)}if(e[a]<d*k-.2)mud=1}
    if(mud&&!near(X,Y,1))set(i,i=>{s.solid[i]=1;s.bk[i]=1})}
   if(q.still)for(let y=0;y<R.h;y++)for(let x=0;x<R.w;x++){const i=s.I(R.x+x,R.y+y),u=(R.fl_?1-(x+.5)/R.w:(x+.5)/R.w),a=(u-q.still[0])/q.still[2],b=((y+.5)/R.h-q.still[1])/q.still[3];if(!s.solid[i]&&a*a+b*b+(vnoise(x/3+sd,y/2.4)-.5)*.7<k*.95&&!near(R.x+x,R.y+y,1))set(i,i=>{s.water[i]=1;s.wild[i]=1})}
   if(q.led&&k>.3){const[y,a,b,st]=q.led,m=x=>R.fl_?R.w-1-x:x,Y=R.y+y;let run=0;for(let x=Math.round(a*R.w);x<b*R.w;x++){const X=R.x+m(x),i=s.I(X,Y),stp=Math.abs(x-st*R.w)<2.1;if(s.solid[i]||near(X,Y,0))continue;if(stp)set(i,i=>{s.cls[i]=2});else set(i,i=>{s.solid[i]=1;s.led[i]=1});run++}}
   if(ok())break}
  // what nobody could get to is mud
  ok();for(let y=R.y;y<R.y+R.h;y++)for(let x=R.x;x<R.x+R.w;x++){const i=s.I(x,y);if(!s.solid[i]&&!s.water[i]&&!kp[i]&&!s.sw2[i]&&!s.sw2[i-1]&&!s.sw2[i-W]&&!s.sw2[i-W-1]&&!s.cls[i]){s.solid[i]=1;s.bk[i]=1}}}}
const has=v=>""")
open(p,'w').write(t)
