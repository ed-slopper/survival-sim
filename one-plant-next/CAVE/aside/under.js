'use strict';
// ---------- under the garden. A cave lies below the land in its true place, and the two work on each other.
// Roots: what stands above sends its roots down into the hollow right below it. Old and tall means thick. Cut it, and the piece below breaks off.
// Earth: the mud came in floods, and every flood has its own colour. A handful of it carried up changes what stands in it. Nothing of this is said anywhere.
// Kept in the save: land.ex.cave[v].pk[k] = hollows behind a high edge [{x,y,cx,cy,f,sd}], .rt[k] = what hung there last time, .rb = what broke; land.ex.earth = {tile:[kind,times left]}; G.inv.earth = {kind:n}
// First the rules, which draw nothing and can serve any look: over, zones, zoneAt, pockets, roots, holds, turn, earthDay, below, put. Then the pictures.
const Under=(()=>{
const fl=Math.floor,mn=Math.min,mx=Math.max,ab=Math.abs,rd=Math.round,hy=(a,b)=>Math.sqrt(a*a+b*b),Q=4;
// 0 rust red, 1 violet, 2 pale clay, 3 salt grey, 4 black. c: from shade to light
const EARTH=[{n:'Rust',g:'ember',part:'stem',c:['#3a1512','#6b2a1c','#a3472a','#cf6f42','#eba274'],hue:12},{n:'Violet',g:'sweet',part:'flowers',c:['#22143a','#432a63','#6d4a92','#9873ba','#c7a8dc'],hue:285},
 {n:'Pale',c:['#6d6a66','#99958c','#c3beb0','#e2dccd','#f7f3e6'],hue:0},{n:'Ash',g:'salty',part:'leaves',c:['#262d38','#465262','#6e7f8e','#9fb0ba','#d4e0e2'],hue:200},{n:'Black',g:'giant',part:'stem',c:['#0b090c','#19151a','#2b2529','#443b3c','#665a55'],hue:30}],
 BEDS=[[0,2],[1,2,0],[3,1,2],[3,4,1],[4,1,3]],CAP=9,LAST=3,HOLD=.6;
// ---------- where a cave lies: add this to a place in it and you have the place above
function over(s){if(s._ov)return s._ov;const l=s.land;let o;if(s.k===0){const q=s.M?[l.mouth[0]+.5-s.M[0],l.mouth[1]-s.M[1]]:null,c=q?null:(l.sunk||[]).find(q=>q.v===s.id);o=q||(c?[c.x+.5-s.E[0],c.y+.5-s.E[1]]:[0,0])}else{const u=Cave.level(l,s.id,s.k-1),a=over(u);o=[a[0]+u.X[0]-s.E[0],a[1]+u.X[1]-s.E[1]]}return s._ov=o}
const tile=(s,x,y)=>{const o=over(s),l=s.land,X=fl(x+o[0]),Y=fl(y+o[1]);return l.in(X,Y)?l.I(X,Y):-1},grows=(l,i)=>i>=0&&!l.solid[i]&&!l.water[i]&&!l.can[i]&&!l.floor[i];
// ---------- the layers. A few places in every cave where one flood lies bare, wall and floor
function zones(s){if(s._z)return s._z;const r=new Rng(s.land.seed*13+s.id*71+s.k*907+5),B=BEDS[mn(s.k,BEDS.length-1)],z=[];for(let t=0;t<400&&z.length<2;t++){const x=r.range(7,s.W-7),y=r.range(8,s.H-7);if(s.at(x,y)>-.5||s.at(x,y-2.6)<.2&&s.at(x,y-1.6)<.2||hy(x-s.E[0],y-s.E[1])<4.5||hy(x-s.X[0],y-s.X[1])<5||s.M&&hy(x-s.M[0],y-s.M[1])<8||z.some(q=>hy(q.x-x,q.y-y)<13))continue;z.push({x,y,r:r.range(4.2,5.6),k:B[(z.length+(s.land.seed+s.k)%2)%B.length]})}
 for(const p of pockets(s))z.push({x:p.cx,y:p.cy,r:4.4,k:p.e});return s._z=z}
const zoneAt=(s,x,y)=>{let b=-1,v=1;for(const z of zones(s)){const d=hy(x-z.x,(y-z.y)*1.1)/z.r;if(d<v){v=d;b=z.k}}return b};
// ---------- hollows behind a high edge. Too high for a hand, stone all round: only what hangs down there helps
function choose(s){const r=new Rng(s.land.seed*17+s.id*41+s.k*389+3),l=s.land,C=[],far=l.home||[0,0];for(let y=12;y<s.H-5;y+=.5)for(let x=8;x<s.W-8;x+=.75){if(!Cave.stand(s,x,y+.5)||s.at(x,y)>-.1||s.at(x,y-.8)<.05||hy(x-s.E[0],y-s.E[1])<4||hy(x-s.X[0],y-s.X[1])<4)continue;const cx=x+r.range(-1.2,1.2),cy=y-5.6;if(cy<6.5)continue;let ok=1;for(let b=-3.4;b<=3.1&&ok;b+=.6)for(let a=-4.8;a<=4.8;a+=.6)if(hy(a/4.8,b/3.4)<1&&s.at(cx+a,cy+b)<.35){ok=0;break}if(!ok)continue;const i=tile(s,x,y-1);if(!grows(l,i))continue;let n=0;for(let v=-2;v<3;v++)for(let u=-2;u<3;u++)if(grows(l,i+u+v*l.W))n++;if(n<14)continue;
  const wall=l.wall?l.wall[i]:0;C.push([wall*2.2+hy(i%l.W-far[0],fl(i/l.W)-far[1])*.12+r.range(0,6),x,y,cx,cy])}
 C.sort((a,b)=>a[0]-b[0]);const o=[];for(const[,x,y,cx,cy]of C){if(o.length>1)break;if(o.some(p=>hy(p.x-x,p.y-y)<14)||(s.lv.bites||[]).some(b=>hy(b[0]-cx,b[1]-cy)<5.5))continue;const B=BEDS[mn(s.k+1,BEDS.length-1)];o.push({x:+x.toFixed(2),y:+y.toFixed(2),cx:+cx.toFixed(2),cy:+cy.toFixed(2),sd:r.int(900),e:B[r.int(B.length)]})}return o}
function pockets(s){if(s._pk)return s._pk;const a=s.c.pk=s.c.pk||{};if(!a[s.k])a[s.k]=choose(s);return s._pk=a[s.k]}
// a low broken room, wider than high, never the same on both sides
const room=(p,x,y)=>{const u=x-p.cx,v=y-p.cy,h=p.sd%2?1:-1,n=(vnoise(fl(x/1.1)*.7+p.sd,fl(y/.9)*.8)-.5)*1.1+(vnoise(x*1.3+p.sd,y*1.3)-.5)*.3;return mn(mx(ab(u+h*.4)-2.3,ab(v-.35)-1),mx(ab(u-h*1.7)-1.5,ab(v+.35)-1.25),mx(ab(u+h*2.4)-.9,ab(v-.1)-.6))+n*.7};
// cut into the earth when a level is made. What was there before stays as it was
function fit(s){if(!s.cave||s.shaft||s._fit)return;s._fit=1;for(const p of pockets(s)){for(let j=fl((p.cy-4)*Q);j<(p.cy+3.4)*Q;j++)for(let i=fl((p.cx-5.5)*Q);i<(p.cx+5.5)*Q;i++){if(i<9||j<17||i>=s.gw-9||j>=s.gh-9)continue;const X=(i+.5)/Q,Y=(j+.5)/Q,d=room(p,X,Y),k=j*s.gw+i;if(d<s.F[k])s.F[k]=mx(d,-3)}
  let b=null;for(let r=0;r<4&&!b;r+=.25)for(let a=0;a<12;a++){const x=p.cx+Math.cos(a*.524)*r*1.2,y=p.cy+.4+Math.sin(a*.524)*r*.6;if(Cave.stand(s,x,y)&&s.at(x,y)<-.3){b=[x,y];break}}p.in=b||[p.cx,p.cy]}zones(s)}
const hard=(s,x,y)=>!s.cave||s.shaft?false:pockets(s).some(p=>hy((x-p.cx)/6,(y-p.cy)/4.4)<1),inside=(s,x,y)=>pockets(s).find(p=>hy((x-p.cx)/5.4,(y-p.cy)/3.6)<1);
// ---------- roots
const force=(l,i,k)=>{const id=l.live[i],s=id&&SP(id);if(!s)return 0;const e=Flora.as?Flora.as(l,i,s)||s:s,h=Flora.height(e.look);let deep=0;for(const q of s.genes||[])if(q.g==='deep'||q.g==='grip')deep+=.3*(q.n||1);return clamp((l.age[i]-8)/44)*clamp(.12+h*.17,.1,.8)*(1+deep)/(1+k*.45)};
// everything that comes through, thickest first: {x,y where it shows, w how strong, s whose, big}
function roots(s){const l=s.land,o=over(s),cell=new Map(),k=s.k;
 for(let y=3;y<s.H-2;y++)for(let x=3;x<s.W-3;x++){if(s.at(x+.5,y+.5)>-.15&&s.at(x+.5,y+1.5)>-.15)continue;const i=tile(s,x+.5,y+.5);if(i<0||!l.live[i])continue;const v=force(l,i,k);if(v<.05)continue;const c=fl(x/3)+fl(y/3)*40;let q=cell.get(c);if(!q)cell.set(c,q={w:0,m:0,x:0,y:0,s:0});q.w+=v;q.x+=(x+.5)*v;q.y+=(y+.5)*v;if(v>q.m){q.m=v;q.s=l.live[i]}}
 const out=[];const f=l.flora&&l.flora.f;for(const g of f&&f.g||[]){if(g.cut||g.log)continue;const x=g.x-o[0],y=g.y-o[1],age=clamp((G.day-g.d)/30)*(g.r||1);if(x<3||y<4||x>s.W-3||y>s.H-3||age<.1)continue;const q=wallBy(s,x,y,3.4);if(q)out.push({x:q[0],y:q[1],w:1+age,s:g.sp,big:1})}
 for(const q of cell.values()){const w=mn(1.6,q.w*.55);if(w<.16)continue;const x=q.x/q.w,y=q.y/q.w,p=wallBy(s,x,y,2.4);if(p&&!out.some(a=>hy(a.x-p[0],a.y-p[1])<(a.big?2:1.1)))out.push({x:p[0],y:p[1],w,s:q.s})}
 return out.sort((a,b)=>b.w-a.w).slice(0,34)}
// the nearest place where a wall comes down to the floor
const wallBy=(s,x,y,R)=>{let b=null,v=R;for(let j=-R;j<=R;j+=.5)for(let i=-R;i<=R;i+=.5){const X=x+i,Y=y+j,d=hy(i,j);if(d<v&&s.at(X,Y)<-.1&&s.at(X,Y-.7)>0&&s.at(X-.7,Y-1)>0&&s.at(X+.7,Y-1)>0){v=d;b=[X,Y]}}return b};
// how well what hangs at the edge would hold somebody
function holds(s,p){const l=s.land,i=tile(s,p.x,p.y-1.5);if(i<0)return 0;let v=0,m=0,id=0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const j=i+a+b*l.W;if(j<0||j>=l.N||!l.live[j])continue;const q=force(l,j,s.k);v+=q;if(q>m){m=q;id=l.live[j]}}const o=over(s);for(const g of l.flora&&l.flora.f&&l.flora.f.g||[])if(!g.cut&&!g.log&&hy(g.x-o[0]-p.x,g.y-o[1]-p.y+1.5)<3.2){v+=1.5*clamp((G.day-g.d)/14);id=g.sp}return{w:v,s:id}}
// looked at once when somebody comes in, and once every morning. What was thick and is gone has broken off
function look(s){fit(s);const c=s.c,R=roots(s),was=(c.rt=c.rt||{})[s.k]||[],now=[];for(const q of R)if(q.w>.3)now.push([rd(q.x),rd(q.y),rd(q.w*10),q.s]);c.rb=(c.rb||[]).filter(b=>G.day-b[4]<7);
 for(const[x,y,w,id]of was)if(w>4&&!R.some(q=>q.w*10>w*.35&&hy(q.x-x,q.y-y)<2.6)&&c.rb.length<14)c.rb.push([s.k,x,y,id,G.day,w]);c.rt[s.k]=now.slice(0,24);for(const p of pockets(s))p.h=holds(s,p);s._r=R;s._rd=G.day}
// ---------- what a coloured earth makes of a plant. First its look, the second time it can do something
const adj=(s,k)=>{const b=(s.base||s.name).replace(/^(Rust|Violet|Ash|Black) /,''),a=EARTH[k].n+' '+b;return G.species.some(q=>q.name===a)?a+' '+(G.species.length+1):a};
function turn(id,k){const s=SP(id);if(!s||s.gift)return id;if(k===2)return Pale.lighter(id,.34);const old=G.species.find(q=>q.clay===k&&q.parent===id);if(old)return old.id;const E=EARTH[k],deep=s.clay===k,has=(s.genes||[]).find(q=>q.g===E.g);if(has&&(has.n||1)>=3)return id;
 const c=JSON.parse(JSON.stringify(s));for(const q of['id','k','tw','grew','sap','wick','paled','saw','used','usedDay','nm','ai'])delete c[q];const L=c.look;L.gen=(L.gen||0)+1;L.flowers=1;const to=(a,b,t)=>((a+(((b-a+540)%360)-180)*t)%360+360)%360;L.bloom=+to(L.bloom,E.hue,.8).toFixed(1);
 if(k===0){L.hue=clamp(L.hue-24,58,200);L.sat=clamp((L.sat||.42)+.07,.3,.6)}else if(k===1)L.hue=clamp(L.hue+16,58,200);else if(k===3){L.hue=clamp(lerp(L.hue,178,.5),58,200);L.sat=.3;if(!L.odd)L.form=['aloe','rosette','agave'][(s.look.seed||1)%3]}else{L.lit=.34;L.hue=clamp(L.hue+10,58,200)}
 if(L.pale)L.pale=+mx(0,L.pale-(k===4?.3:.1)).toFixed(2);let r=null;if(deep||has){if(has){r=c.genes.find(q=>q.g===E.g);r.n=(r.n||1)+1}else c.genes.push(r={g:E.g,part:E.part,when:'always',n:1});const f=GENES[E.g].look;if(f)L[f]=1;c.rule=ruleText(r)}
 Object.assign(c,{parent:id,clay:k,fam:s.fam||s.id,fate:r?'new':'small',name:adj(s,k),note:'',count:0,best:0,day:G.day,rar:mx(s.rar||0,r?1:0)});c.base=(s.base||s.name).replace(/^(Rust|Violet|Ash|Black) /,'');addSpecies(c);return c.id}
const bed=l=>{const x=l.ex=l.ex||{};return x.earth=x.earth||{}};
// a handful put down. It takes a plant, and it is washed out after a few
function put(l,i,k){const b=bed(l);if(!grows(l,i)||l.busy[i]||i===l.homeI)return false;b[i]=[k,LAST];l.soil[i]=mx(l.soil[i],.5);l.dirty=true;return true}
// a hollow keeps its damp, and the ground right over it is soft: what drifts by settles there first. Only over hollows somebody has been near
function soften(l){const C=l.ex&&l.ex.cave;for(const v in C||{})for(const k in C[v].pk||{}){if(+k>=Cave.levels(l))continue;const s=Cave.level(l,+v,+k);for(const p of pockets(s)){const i=tile(s,p.x,p.y-1.5);if(i<0)continue;for(let b=-2;b<3;b++)for(let a=-3;a<4;a++){const j=i+a+b*l.W,d=hy(a/1.4,b)+(hash2(i+a,b+9)-.5)*.6;if(d<2&&j>0&&j<l.N&&grows(l,j)&&l.soil[j]<.5-d*.1){l.soil[j]=.5-d*.1;l.dirty=true}}}}}
function earthDay(l){soften(l);const b=l.ex&&l.ex.earth;if(!b)return;let n=0;for(const i in b){const q=b[i],id=l.live[i];if(!id||l.age[i]<9||rnd()>.55)continue;const to=turn(id,q[0]);if(to===id)continue;l.live[i]=to;l.root[i]=mx(l.root[i],220);n++;if(--q[1]<=0)delete b[i];else if(l.age[i]>40)l.age[i]=40}if(n){l.dirty=true;l.count&&l.count()}}
// the same below: what is planted in a layer takes after it
function below(s,p){const k=zoneAt(s,p.x,p.y);if(k<0||p.n<3)return;p.e=(p.e||0)+1;if(p.e>2){p.e=0;p.s=turn(p.s,k)}}
// a bite out of the wall
function took(s,x,y){const k=s.cave?zoneAt(s,x,y):-1;if(k<0){if(!G.tools||G.tools.shovel||G.tools.scrap)G.inv.dirt=mn(99,(G.inv.dirt||0)+1);return}const e=G.inv.earth=G.inv.earth||{};e[k]=mn(CAP,(e[k]||0)+1);UI.sig='';UI.bar();for(let i=0;i<9;i++)Juice.bit({x:x+(rnd()-.5)*.7,y:y+.3,z:.5+rnd(),vx:(rnd()-.5)*1.6,vy:rnd()*.6,vz:1+rnd(),g:6,c:EARTH[k].c[2+i%3],w:1+i%2,l:.7})}
// ---------- up over the edge, and down again. Down always works
let mo=null;const go=(s,a,b)=>{const m=G.me;m.go=null;m.vx=m.vy=0;mo={s,t:0,a:[m.x,m.y],b,m:a};Juice.sound('creak')};
function find(s,o){if(mo)return null;for(const p of pockets(s)){const m=G.me,up=inside(s,m.x,m.y)===p;if(up){if(hy(o.wx-p.in[0],o.wy-p.cy-1.2)<1.7&&o.wy>p.cy-.2)return{t:'uoff',p,x:p.in[0],y:p.in[1]}}else if(hy(o.wx-p.x,(o.wy-p.y+1)*.7)<1.35&&o.wy<p.y+1.1)return{t:'uon',p,x:p.x,y:p.y+.55}}return null}
function act(s,X){const p=X.p,m=G.me;if(X.t==='uoff'){const b=foot(s,p);go(s,1,b);return}
 if((p.h&&p.h.w||0)>=HOLD)return go(s,0,p.in);if(m.sw>.05)return;m.sw=.3;m.swT=G.time;Juice.noise({f:900,to:300,d:.25,v:.08,q:.7});Juice.dust(p.x,p.y-.9,5,s.D[2]);if(p.h&&p.h.w>.12)Juice.sound('snip')}
const foot=(s,p)=>{for(let r=.4;r<4;r+=.3)for(const a of[1.57,1,2.1,.4,2.7]){const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;if(Cave.stand(s,x,y))return[x,y]}return[p.x,p.y+.8]};
function tick(l,dt){if(mo){if(mo.s!==l){mo=null;return}const m=G.me;mo.t+=dt/1.15;const u=mn(1,mo.t),e=smooth(u);m.x=lerp(mo.a[0],mo.b[0],e);m.y=lerp(mo.a[1],mo.b[1],e);m.vx=m.vy=0;m.mv=true;m.step+=dt*4;m.dir=mo.m?0:1;if(rnd()<dt*9)Juice.dust(m.x,m.y,1,l.D[2]);if(u>=1){mo=null;Juice.sound('step');Juice.dust(m.x,m.y,6,l.D[2]);}return}
 if(l.cave&&!l.shaft&&l._rd!==G.day)look(l)}
// ================= pictures
const sprite=(k,f)=>Atlas.get('un_'+k,f),WOOD=['#190f13','#32221e','#51392c','#7a5c42','#a5876a'];
const tint=s=>{const v=s?Pale.shine(s):0,k=s&&s.look||{};return WOOD.map((c,i)=>{let q=mix(c,ramp(k.hue||100,.3,.4)[i],.16);if(v>.1)q=mix(q,['#4d5458','#7d8783','#b0bab0','#dbe2d4','#f6f8ee'][i],v*.85);if(k.ember)q=mix(q,['#3a1210','#6a2418','#a8431f','#e0752c','#ffb95a'][i],.5);return q})};
// roots in a tangle: many, thin and thick, at every angle, forking, crossing, never one alone and never straight down
function tangle(v,w,B,W,H){const p=new Sculpt(W,H,v+3),g=new Rng(v*97+rd(w*10)+11),n=rd(3+w*4);const f=(x,y,a,l,t,d)=>{let X=x,Y=y;const P=[[X,Y]],N=mx(4,rd(l/6));for(let i=0;i<N;i++){a+=g.range(-.62,.62);a+=(1.57-a)*.1;X+=Math.cos(a)*l/N;Y+=Math.sin(a)*l/N;if(Y>H-2||X<2||X>W-3)break;P.push([X,Y])}if(P.length<2)return;p.stroke(P,t,mx(.3,t*.35),B,{z:3+t*2+g.range(0,3),t:g.range(-.4,.3)});if(d>0)for(let i=1;i<P.length;i++)if(g.chance(.62))f(P[i][0],P[i][1],a+g.pick([-1,1])*g.range(.5,1.3),l*g.range(.3,.6),t*.55,d-1)};
 for(let i=0;i<n;i++){const u=(i+.5)/n;f(W*(.1+.8*u)+g.range(-5,5),g.range(0,5),1.57+(u-.5)*-g.range(.2,1.5)+g.range(-.55,.55),H*g.range(.42,.98),mn(2.6,.6+w*g.range(.35,1.15)),2)}return p.bake()}
// the big ones: elbows and forks that come out of the wall and go on over the floor
function arms(v,B){const W=132,H=96,p=new Sculpt(W,H,v+5),g=new Rng(v*53+7),f=(x,y,a,l,t,d)=>{const P=[[x,y]];let X=x,Y=y;const N=mx(4,rd(l/9));for(let i=0;i<N;i++){a+=g.range(-.7,.7);X+=Math.cos(a)*l/N;Y+=mx(-.5,Math.sin(a))*l/N*.8;if(X<3||X>W-4||Y>H-4)break;P.push([X,Y])}if(P.length<2)return;p.stroke(P,t,t*.5,B,{z:4+t*2,t:g.range(-.3,.2)});if(d)for(let i=1;i<P.length;i++)if(g.chance(.75))f(P[i][0],P[i][1],a+g.pick([-1,1])*g.range(.5,1.4),l*g.range(.35,.7),t*g.range(.4,.65),d-1)},s=v%2?1:-1;
 for(const[x,a,l,t]of[[.3,.9,92,4.2],[.62,2.1,70,3.1],[.46,.35,78,2.7],[.75,1.2,60,2]])f(s>0?W*x:W*(1-x),g.range(1,7),s>0?a:Math.PI-a,l,t,2);return p.bake()}
const fallen=(v,B)=>{const p=new Sculpt(44,22,v+2),g=new Rng(v*31+5);for(let i=0;i<5;i++)p.stroke(p.curve(g.range(6,30),g.range(6,18),g.range(-.8,.8),g.range(8,18),g.range(-.9,.9),6),g.range(.6,1.7),.4,B,{z:4+i,t:g.range(-.5,.2)});return p.bake()};
// a broken edge high in the wall: blocks and spilled earth, one side higher than the other
const edge=(v,D,E)=>{const p=new Sculpt(76,30,v+4),g=new Rng(v*43+9),s=v%2?1:-1;for(let i=0;i<15;i++){const u=g.range(-1,1),x=38+u*32,y=11+(u*s+1)*3.4+g.range(-2,2);p.ball(x,y,g.range(2.4,6),g.range(1.8,3.6),i%3?D:M.stone2,{z:4+i*.4,t:g.range(-.6,.4)})}for(let i=0;i<20;i++)p.px(8+g.int(60),14+g.int(13),E,g.range(-.6,1),{z:30,flat:0});return p.bake()};
const clod=k=>{const p=new Sculpt(20,20,3+k),D=EARTH[k].c;p.ball(10,14,7,4.2,D,{});p.ball(8,10.5,3.8,2.9,D,{z:4,t:.3});p.ball(13,11.5,2.6,2,D,{z:5,t:.1});for(let i=0;i<8;i++)p.px(4+hash2(i,k)*12,9+hash2(k,i)*8,D,i%2?1.2:-1.4,{z:20,flat:0});return p.bake()};
const spill=(k,v)=>{const p=new Sculpt(26,20,k*3+v),D=EARTH[k].c;for(let y=0;y<20;y++)for(let x=0;x<26;x++){const r=hy((x-13)/11.5,(y-10)/8)+(vnoise(x/4+v*7,y/3+k)-.5)*.75,q=hash2(x+k*9,y*3+v);if(r<.8||r<1.05&&q>.5)p.set(x,y,1,0,0,D,-.1+(vnoise(x/3+v,y/2.4)-.5)*2+(q>.95?.8:q<.06?-.9:0))}return p.bake({line:0})};
function draw(l,w){const t=w.t,see=(x,y,q)=>x>w.x0-q&&x<w.x1+q&&y>w.y0-q&&y<w.y1+q+3;
 if(!l.cave){const b=!l.deep&&!l.kind&&l.ex&&l.ex.earth;if(b)for(const i in b){const x=i%l.W,y=fl(i/l.W);if(see(x,y,2)){const k=b[i][0],v=fl(hash2(x,y)*3);GL.sprite(sprite('sp'+k+v,()=>spill(k,v)),(x+.5)*TS,(y+.5)*TS+10,{flat:1,sink:0,z:-7e8,a:b[i][1]<2?.7:1})}}return}
 if(l.shaft)return;if(!l._r)look(l);const m=G.me;
 for(const q of l._r){if(!see(q.x,q.y,6))continue;const s=SP(q.s),B=()=>tint(s),v=fl(hash2(rd(q.x*3),rd(q.y*3))*4),z=q.big?3:q.w>.9?2:q.w>.45?1:0,id=s?s.id:0,p=q.big?sprite('a'+id+'_'+v,()=>arms(v,B())):sprite('t'+id+'_'+z+v,()=>tangle(v+z*9,[.25,.6,1.1][z],B(),[38,50,64][z],[26,40,52][z]));
  const br=t-(q.b||-9);if(m.mv&&br>1.8&&hy(m.x-q.x,m.y-q.y)<1.2){q.b=t;if(!q.big)Juice.noise({f:2400,d:.09,v:.02,q:.8})}const sw=q.big?0:Math.sin(t*.55+q.x)*.35+(br<1.6?Math.sin(br*7)*Math.exp(-br*2)*2.2:0),sh=s?Pale.shine(s):0;
  GL.sprite(p,q.x*TS-sw*p.h/16,(q.y-(q.big?1.3:1.5))*TS+p.h,{sink:0,flat:1,z:q.big?(q.y-.1)*TS:q.y*TS-1,sway:sw,flip:v%2,em:sh>.1?.1+sh*.3:0});if(sh>.25)GL.light(q.x*TS,q.y*TS-10,54+sh*34,[.84,.98,.9],.3*sh,0,16);
  // what is wet above drips below
  const i=tile(l,q.x,q.y-1);if(i>=0&&l.land.wet[i]>.35&&rnd()<.006)Juice.bit({x:q.x+(rnd()-.5)*1.2,y:q.y+.2,z:1.7,vx:0,vy:0,vz:0,g:8,c:'#a8ccd6',w:1,l:.7})}
 for(const[k,x,y,id,,wt]of l.c.rb||[])if(k===l.k&&see(x,y,3)){const s=SP(id),v=(x+y)%3;GL.sprite(sprite('f'+(s?s.id:0)+'_'+v,()=>fallen(v,tint(s))),x*TS,(y+.8)*TS,{sink:1,flat:1,z:(y+.6)*TS,s:wt>9?1.25:1,flip:x%2})}
 for(const p of pockets(l)){if(!see(p.x,p.y,8))continue;const v=p.sd%4,q=sprite('e'+l.land.n%5+l.k+'_'+v+p.e,()=>edge(v,l.D,EARTH[p.e].c));GL.sprite(q,p.x*TS,(p.y-2.05)*TS+q.h/2,{sink:0,flat:1,z:p.y*TS-6});if(p.h&&p.h.w>.12){const s=SP(p.h.s),z=p.h.w>=HOLD?p.h.w>1.6?3:2:1,a=sprite('c'+(s?s.id:0)+'_'+z+v,()=>tangle(v+40+z,[0,.35,1.2,1.9][z],tint(s),[0,34,58,72][z],[0,22,50,54][z]));GL.sprite(a,p.x*TS,(p.y-2.2)*TS+a.h,{sink:0,flat:1,z:p.y*TS-4,em:s&&Pale.shine(s)>.1?.12+.3*Pale.shine(s):0})}}}
// ---------- joining on. The cave calls the rest
let tied=0;function init(){mo=null;if(tied)return;tied=1;const wrap=(o,k,f)=>{const was=o&&o[k];if(was)o[k]=function(...a){return f.call(this,was.bind(this),...a)}};
 wrap(UI,'tools',was=>{const o=was(),e=G.inv&&G.inv.earth||{};for(const k in e)if(e[k]>0)o.push({k:'earth'+k,ic:sprite('cl'+k,()=>clod(+k)),t:'',n:e[k]});return o});
 wrap(Game,'useAt',(was,o,tool,first=true)=>{if(!/^earth\d$/.test(tool||''))return was(o,tool,first);const l=L(),m=G.me,k=+tool[5],e=G.inv.earth||{};if(!first||!o||l.deep||l.kind||!(e[k]>0)||m.sw>.05||hy(o.wx-m.x,o.wy-m.y)>3)return;if(!put(l,o.i,k)){Juice.sound('no');return}m.sw=.16;m.swT=G.time;Game.face(o.wx,o.wy);if(--e[k]<=0){delete e[k];G.tool='seed'}Juice.sound('plant');Juice.dust(o.x+.5,o.y+.7,8,EARTH[k].c[2]);UI.sig='';UI.bar()});
 const u0=GL.uni;GL.uni=(n,g,u,H)=>{if(u0)u0(n,g,u,H);if(n!=='cave'||!u.zn)return;const l=G.deep,z=l&&l.cave&&!l.shaft?zones(l):[],a=new Float32Array(16),c=new Float32Array(12);for(let i=0;i<4&&i<z.length;i++){a.set([z[i].x*TS,z[i].y*TS,z[i].r*TS,1],i*4);c.set(hex(EARTH[z[i].k].c[3]).map(v=>v/255),i*3)}g.uniform4fv(u.zn,a);g.uniform3fv(u.zc,c)}}
return{EARTH,over,tile,zones,zoneAt,pockets,fit,hard,inside,roots,holds,look,turn,put,earthDay,below,took,find,act,tick,draw,init,HOLD,get moving(){return!!mo}}})();
