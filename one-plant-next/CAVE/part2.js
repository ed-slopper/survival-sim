// ---------- one level as a place to walk in
let made=new Map(),scene=null,pend=null,hits={x:0,y:0,n:0},noT=-9;
function level(l,id,k){const key=l.n+'.'+l.seed+'.'+id+'.'+k;if(made.has(key))return made.get(key);const n=levels(l),c=st(l,id),lv=lvl(c,k),p=plan(l.seed+id*37,k,k===n-1,mouthV(l)===id,l.blocks&&l.blocks[0]&&(l.blocks[0].lots||l.blocks)||null,c.nw?l.n%5:undefined);
 const s=space(l,p.F.slice(),p.A.slice(),W,H,k);Object.assign(s,{key,id,k,last:k===n-1,c,lv,p,E:p.E,X:p.X,M:p.M,blk:p.things.filter(t=>t.b).map(t=>[t.x,t.y,t.b]),home:[fl(p.E[0]),fl(p.E[1])+1]});for(const b of lv.bites)bite(s,b[0],b[1],b[2]||.66,1);tiles(s);made.set(key,s);return s}
function space(l,F,A,w,h,k=0){const c=layers(l,k),s=new Space({w,h,kind:'cave',name:'',dirt:c.D,lamp:0,light:{amb:[0,0,0],sunC:[0,0,0],mist:0}});s.can.fill(0);s.pal.vein=c.v;s.pal.str=c.s;s.pal.grav=c.g;Object.assign(s,{L:l.L,cave:1,dark:1,land:l,F,A,gw:w*Q,gh:h*Q,D:c.D});
 s.at=(x,y)=>{const u=x*Q-.5,v=y*Q-.5,i=fl(u),j=fl(v),a=u-i,b=v-j,g=(p,q)=>F[clamp(q,0,s.gh-1)*s.gw+clamp(p,0,s.gw-1)];return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b};
 s.upload=function(){Land.prototype.upload.call(this);const N=F.length;for(let i=0;i<N;i++)A[i*4]=clamp(.5+F[i]/6)*255;GL.data('cF',this.gw,this.gh,A,true)};return s}
const tiles=s=>{for(let y=0;y<s.H;y++)for(let x=0;x<s.W;x++){const i=y*s.W+x;s.solid[i]=s.at(x+.5,y+.6)>0?1:0;s.water[i]=!s.solid[i]&&s.A[(fl((y+.55)*Q)*s.gw+fl((x+.5)*Q))*4+2]>132?1:0;s.wet[i]=0}};
// take a round piece of earth away
function bite(s,x,y,r=.66,quiet){const g=s.gw;for(let j=fl((y-r-1.6)*Q);j<(y+r+1.6)*Q;j++)for(let i=fl((x-r-1.6)*Q);i<(x+r+1.6)*Q;i++){if(i<1||j<1||i>=g-1||j>=s.gh-1)continue;const k=j*g+i,X=(i+.5)/Q,Y=(j+.5)/Q,d=hy(X-x,Y-y)-r*(1+(vnoise(X*2.2,Y*2.2)-.5)*.4);if(d<s.F[k])s.F[k]=mx(d,-3)}if(!quiet){tiles(s);s.dirty=true}}
// ---------- walking. The body slides along round walls
const stand=(s,x,y)=>{for(const a of[-.25,0,.25])for(const b of[-.2,0])if(s.at(x+a,y+b)>-.02)return false;for(const b of s.blk||[])if(hy(x-b[0],(y-b[1])*1.35)<b[2]+.2)return false;if(s.X&&s.lv&&s.lv.x>=full(s)&&hy(x-s.X[0],(y-s.X[1])*1.5)<1.3)return false;return true};
const full=s=>s.M?QUOTA*DAYS:s.last?18:12;
function move(s,m,dx,dy){const d=hy(dx,dy);if(d<1e-6)return;for(const a of[0,.45,-.45,.85,-.85,1.2,-1.2,1.45,-1.45]){const c=Math.cos(a),n=Math.sin(a),k=a?mx(.35,c):1,x=m.x+(dx*c-dy*n)*k,y=m.y+(dx*n+dy*c)*k;if(stand(s,x,y)){m.x=x;m.y=y;if(a>.9||a<-.9)touch(s,1);return}}touch(s,0);
 if(!stand(s,m.x,m.y))for(let r=.1;r<8;r+=.15)for(let a=0;a<14;a++){const x=m.x+Math.cos(a*.449)*r,y=m.y+Math.sin(a*.449)*r;if(stand(s,x,y)){m.x=x;m.y=y;return}}}
// narrow places and water make you slow
const slow=(s,m)=>{const o=-s.at(m.x,m.y-.1);return clamp(.42+o*.62,.5,1)*(wade(s,m.x,m.y)?.72:1)},wade=(s,x,y)=>!!s.A&&s.A[(clamp(fl(y*Q),0,s.gh-1)*s.gw+clamp(fl(x*Q),0,s.gw-1))*4+2]>130;
// ---------- going from place to place. Everything keeps its spot on the screen, the old dims, the new comes up
function go(s,x,y,f){if(Space.to)return;const m=G.me;m.go=null;if(!G.deep)G.back=[m.x,m.y];Space.stack=[];Space.to=s?{s,x,y}:{back:{in:null},x,y};pend={s,f}}
const quiet=n=>Juice.sound(n);
// the three ways up: out of the ground, out of a level, up the rope
function up(s){s=s||G.deep;if(scene||Space.to||!s)return;if(s.way!==undefined){UN().leave(s);return}if(s.cave){if(s.k>0){const u=level(s.land,s.id,s.k-1);climb();go(u,...beside(u))}else if(s.M){const q=s.land.mouth;go(null,q[0]+.5,q[1]+.7,()=>{UI.sig=''})}else{const q=spot(s.land,s.id);climb();go(null,q.x+.5,q.y+3,()=>{UI.sig=''})}}
 else{const l=G.land,id=s.v?s.v.id:0;rope(l,id,-1)}}
const climb=()=>{quiet('shake');const m=G.me;for(let k=0;k<8;k++)Juice.dust(m.x,m.y-.4,1,'#5a4038')};
const beside=u=>{const[x,y]=u.X;for(let r=1.9;r<6;r+=.3)for(const a of[1.57,1,2.1,.4,2.7,0,3.14,-1.57]){const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r*.8;if(stand(u,X,Y))return[X,Y]}return[x,y+2]},foot=s=>{if(s.M)return[s.M[0],s.M[1]-1.3];const[x,y]=s.E;for(let r=1.3;r<5;r+=.3)for(const a of[1.57,1.1,2,.5,2.6]){const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r*.85;if(stand(s,X,Y))return[X,Y]}return[x,y+1.5]};
function land_(s){Juice.sound('fall');Juice.shake(1.6);const m=G.me;Juice.dust(m.x,m.y,18,s.D[2])}
function down(s){if(scene||Space.to)return;if(!s.last){const n=level(s.land,s.id,s.k+1);Juice.sound('crumble');go(n,...foot(n),()=>land_(n));return}
 // the odd hole
 if(s.c.rope>=2)return rope(s.land,s.id,1);const m=G.me;if(scene)return;
 const tr=G.inv.trims;if((G.glow&&G.glow.n>0||tr.length)&&!s.c.pl.some(p=>p.k===s.k&&hy(p.x-s.X[0],p.y-s.X[1])<2.7)){const q=beside(s);put(s,m.y<s.X[1]-1.2||hy(m.x-q[0],m.y-q[1])>2?m.x:q[0],m.y<s.X[1]-1.2?m.y:q[1],G.glow&&G.glow.n>0?G.glow.s:tr[tr.length-1],G.glow&&G.glow.n>0?3:0);if(G.glow&&G.glow.n>0)spend();else{tr.pop();UI.sig='';UI.bar()}return}
 if(!s.fallT||G.time-s.fallT>3.2){s.fallT=G.time;m.sw=.2;m.swT=G.time;s.c.saw=1}}
// ---------- the place on the surface
function spot(l,id){const q=sunks(l).find(q=>q.v===id)||{x:l.pod?fl(l.pod[0]):9,y:l.pod?fl(l.pod[1])+2:9,v:id};return q}
const near=(l,x,y,r=2.6)=>sunks(l).find(q=>hy(x-q.x-.5,(y-q.y-.5)*1.2)<r);
const owns=(l,o)=>!!near(l,o.wx,o.wy);
function digPit(l,q){const m=G.me,s=st(l,q.v),p=s.pit;if(m.sw>.05||s.open)return;m.sw=G.tools&&!tooled()?.42:.34;m.swT=G.time;if(tooled())G.tool=UI.slots&&UI.slots.some(x=>x.k==='shovel')?'shovel':G.tool;Game.face(q.x+.5,q.y+.5);const D=l.L.dirt;
 if(p.w){Juice.sound('splash');for(let k=0;k<9;k++)Juice.drop(q.x+.5+(rnd()-.5)*1.6,q.y+.5+(rnd()-.5));GL.ripple&&GL.ripple((q.x+.5)*TS,(q.y+.8)*TS,.8);return}
 p.q+=power();s.hit=G.time;Juice.sound('dig');Juice.dust(q.x+.5+(rnd()-.5)*1.5,q.y+1+(rnd()-.5)*.5,9,D[rnd()<.5?0:1]);Juice.shake(.6);G.inv.dirt=tooled()?mn(99,(G.inv.dirt||0)+(p.q%3?0:1)):G.inv.dirt;
 if(p.q<QUOTA)return;p.q=0;p.n++;p.d=G.day;
 if(p.n<DAYS){p.w=1;s.fillT=G.time;Juice.sound('fill');return}
 // through
 s.open=1;p.w=0;for(let k=0;k<3;k++)Juice.dust(q.x+.5,q.y+.6,22,D[k]);Juice.sound('crumble');Juice.shake(5);Juice.stop(.08);
 const c=level(l,q.v,0);
 go(c,...foot(c),()=>{land_(c);Juice.dust(c.E[0],c.E[1],40,c.D[2]);UI.sig=''})}
// walking in at the mouth: no scene, only the dark
function walkIn(l){if(scene||Space.to||G.deep)return;const id=mouthV(l),s=st(l,id),c=level(l,id,0);s.open=1;go(c,...foot(c),()=>{UI.sig=''})}
// ---------- digging inside. Soft mud goes quickly, old earth slowly, and nothing is ever closed for good
// the first earth in front of the hand: straight on, or a little to either side where a gap is too narrow for you
function reach(s,cx,cy,a){let b=null;for(const o of[0,.32,-.32])for(let t=.1;t<1.75;t+=.06){const x=cx+Math.cos(a)*t-Math.sin(a)*o,y=cy+Math.sin(a)*t+Math.cos(a)*o;if(s.at(x,y)>-.02){if(!b||t<b[2]-.3)b=[x,y,t];break}}return b}
function digWall(s,o){const m=G.me,cx=m.x,cy=m.y-.15,a=Math.atan2(o.wy-cy,o.wx-cx);const h=reach(s,cx,cy,a);if(!h)return false;const[x,y]=h;
 if(m.sw>.05)return true;m.sw=.34;m.swT=G.time;Game.face(x,y);const i=(fl(y*Q)*s.gw+fl(x*Q))*4,so=s.A[i+1]>70;if(x<2.6||y<4.2||x>s.W-2.6||y>s.H-2.6){Juice.sound('stone');return true}
 if(UN()&&UN().hard(s,x,y))return true;
 if(hy(hits.x-x,hits.y-y)>.55)hits={x,y,n:0};hits.n+=power()*(so?1:.34);Juice.sound('dig');Juice.dust(x,y+.2,7,s.D[so?2:1]);Juice.shake(.5);if(hits.n<3)return true;hits.n=0;const X=+(x+Math.cos(a)*.34).toFixed(2),Y=+(y+Math.sin(a)*.34).toFixed(2);s.lv.bites.push([X,Y]);bite(s,X,Y);Juice.sound('crumble');Juice.dust(X,Y+.3,18,s.D[2]);return true}
function digFloor(s){const m=G.me,[x,y]=s.X;if(m.sw>.05)return;m.sw=.34;m.swT=G.time;Game.face(x,y);s.hitT=G.time;const P=s.M&&s.c.pit;
 if(P&&P.w){Juice.sound('splash');for(let k=0;k<7;k++)Juice.drop(x+(rnd()-.5)*1.6,y+(rnd()-.5)*.8);GL.ripple&&GL.ripple(x*TS,y*TS,.8);return}
 s.lv.x+=power();if(P&&s.lv.x<full(s)&&s.lv.x>=(P.n+1)*QUOTA){P.n++;P.w=1;s.lv.x=P.n*QUOTA;Juice.sound('fill')}Juice.sound('dig');Juice.dust(x+(rnd()-.5)*1.4,y+.3+(rnd()-.5)*.5,8,s.D[1]);Juice.shake(.7);if(s.lv.x<full(s))return;s.lv.x=full(s);
 Juice.sound('crumble');Juice.shake(3.4);Juice.stop(.07);Juice.dust(x,y+.3,40,s.D[2]);if(!stand(s,m.x,m.y)){const b=beside(s);m.x=b[0];m.y=b[1]}if(s.last){Juice.sound('stone');s.fallT=G.time}s.dirty=true;if(!Game.manual)setTimeout(()=>Game.save(),60)}
// ---------- plants in the dark
const isLit=s=>!!(s&&s.look&&s.look.glow),spend=()=>{if(--G.glow.n<=0)G.glow=null;UI.sig='';UI.bar()};
const plants=s=>s.cave?s.c?s.c.pl.filter(p=>p.k===s.k):[]:s.v?s.v.grow||[]:[];
function free(s,x,y){if(s.cave)return stand(s,x,y)&&s.at(x,y)<-.3&&!wade(s,x,y)&&!(s.X&&hy(x-s.X[0],y-s.X[1])<1.35&&!s.lv.open&&s.lv.x>0)&&plants(s).every(p=>hy(p.x-x,p.y-y)>.7);const i=s.I(x,y);return s.in(x,y)&&!s.solid[i]&&!s.water[i]&&!s.can[i]&&plants(s).every(p=>hy(p.x-x,p.y-y)>.7)}
function put(s,x,y,id,n=0){const p={x:+x.toFixed(2),y:+y.toFixed(2),s:id,n:isLit(SP(id))?3:n,d:G.day};if(s.cave){p.k=s.k;s.c.pl.push(p)}else(s.v.grow=s.v.grow||[]).push(p);p.t=G.time;Juice.sound('plant');Juice.dust(x,y+.1,7,s.D?s.D[1]:'#5a4038');return p}
// what the dark makes of it: every plant loses its green down here, night after night, and the palest begin to give light of their own. The child is one kind for each parent, so the same plant always learns the same thing
function wick(id){const s=SP(id);if(!s||isLit(s))return id;if(PA.shine(s)<.8){const q=PA.lighter(id,PA.shine(s)<.1?.4:.28);if(q!==id)return q}let c=G.species.find(q=>q.wick&&q.parent===id);if(c)return c.id;const n=G.species.filter(q=>q.wick).length,g=G.land.n%2?'moon':'glow',hue=[172,190,268,204,150][G.land.n%5];c=child_(id,g,{part:'leaves',bloom:hue,seed:G.land.seed+id*13,place:'dark',name:T.names[n]});c.wick=1;c.rar=2;c.look.glow=1;c.look.bloom=hue;if(!c.look.flowers)c.look.flowers=1;addSpecies(c);return c.id}
// three nights to settle, then a step lighter every second night. Where day still falls in nothing changes much
const fade=p=>{if(p.n<3){p.n++;if(p.n>=3){p.s=wick(p.s);p.b=0}else if(p.n===2&&PA.shine(SP(p.s))>.1)p.s=wick(p.s)}else if(!isLit(SP(p.s))&&(p.b=(p.b||0)+1)>1){p.b=0;p.s=wick(p.s)}};
function night(l){for(const v of l.vaults||[])for(const p of v.grow||[])fade(p);
 for(const q of ways(l)){const s=l.ex&&l.ex.cave&&l.ex.cave[q.v];if(!s||!s.pit)continue;if(s.pit.w){s.pit.w=0;s.pit.q=0}
  for(const p of s.pl){const c=level(l,q.v,p.k);const day=p.k===0&&(c.M?hy(p.x-c.M[0],p.y-c.M[1])<3.6:hy(p.x-c.E[0],p.y-c.E[1])<3);if(day){if(p.n<3)p.n++}else fade(p);
   if(c.last&&c.lv.x>=full(c)&&hy(p.x-c.X[0],p.y-c.X[1])<3)p.ro=mn(2,(p.ro||0)+1)}const c=s.pl.filter(p=>p.ro);s.rope=mx(s.rope||0,...c.map(p=>p.ro))}}
// ---------- on the rope. A shaft through the earth, then nothing on any side
function rope(l,id,dir){const m=G.me,s=st(l,id),v=vaultOf(l,id),q=s.pl.filter(p=>p.ro).sort((a,b)=>b.ro-a.ro)[0];const sh=shaft(l,id);sh.sid=q?q.s:1;const y=dir>0?4.2:sh.H-7;scene={s:sh,dir,y:y,v:0,t:0,id,l,wait:1};go(sh,sh.W/2,y,()=>{scene.wait=0});quiet('creak');void v}
function shaft(l,id){const key=l.n+'.'+l.seed+'.'+id+'.shaft';if(made.has(key))return made.get(key);const w=30,h=40,g=w*Q,F=new Float32Array(g*h*Q),A=new Uint8Array(F.length*4),sd=l.seed%700;for(let j=0;j<h*Q;j++)for(let i=0;i<g;i++){const x=(i+.5)/Q,y=(j+.5)/Q,k=j*g+i,W1=(x-w/2)*(sd%2?1:-1),c=fl(y/2.3+hash2(sd,4)*2+(vnoise(x/1.7,sd)-.5)*.4),lg=hash2(c*3,sd+1)>.5?2.1+hash2(c,sd)*1.6:9,e=mx(-W1-lg-ab(y*.3%1-.5)*.7-(vnoise(x/1.1,y/.8+sd)-.5)*.9,W1-11),b=9.6+(vnoise(x/3.2+sd,1)-.5)*2.6+(vnoise(x/1.1,sd)-.5)*.6-y;F[k]=clamp(mn(e,b),-3,3);A[k*4+3]=255}
 const s=space(l,F,A,w,h,levels(l));Object.assign(s,{key,shaft:1,home:[w>>1,4],blk:[]});made.set(key,s);return s}
function ride(dt){const c=scene,m=G.me;m.go=null;m.vx=m.vy=0;m.mv=false;m.sw=0;m.dir=c.dir>0?0:1;m.flip=false;if(G.deep===c.s||c.wait){Game.liftT=G.time;if(G.deep!==c.s)return;m.x=c.s.W/2+Math.sin(G.time*.9)*.13*clamp((c.y-9)/8);m.y=c.y}else{if(!Space.to&&!c.wait)scene=null;return}if(c.wait||Space.to)return;
 c.t+=dt;const k=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+(Input.ay||0),aim=k>.3?1:k<-.3?-1:c.dir;c.v=lerp(c.v,aim*3.1*(.72+.28*Math.sin(c.t*3.1)),1-Math.pow(.05,dt));c.y+=c.v*dt;const n=fl(c.t*1.1);if(n!==c.n){c.n=n;Juice.sound('shake',3)}m.y=c.y;
 if(rnd()<dt*5)Juice.bit({x:m.x+(rnd()-.5)*15,y:m.y+3,z:9,vx:0,vy:0,vz:-2,g:9,c:'#86a6b4',w:1,l:1.1});
 if(c.y>c.s.H-6.4&&c.v>0){const l=c.l,v=vaultOf(l,c.id),t=v&&typeof Ruins!=='undefined'&&Ruins.drop&&Ruins.drop(l,v);if(!t){c.v=0;c.y=c.s.H-6.5;c.dir=-1;return}v.dig=3;v.roped=1;scene=null;go(t,t.drop[0],t.drop[1],()=>{Juice.sound('splash');Juice.dust(G.me.x,G.me.y,6,'#4a3a38');for(let i=0;i<8;i++)Juice.drop(G.me.x+(rnd()-.5),G.me.y+(rnd()-.5)*.6);G.me.dir=0;t.landed&&t.landed()})}
 else if(c.y<3.4&&c.v<0){const u=level(c.l,c.id,levels(c.l)-1);scene=null;climb();go(u,...beside(u))}}
// ---------- the light you carry. One place for all of it: caves, ruins, the land at night
const tint=s=>hex(hsl(s.look.bloom,.62,.7)).map(v=>v/255);
const lit=()=>{if(G.torch)return{r:205,k:1.5*flick(G.time,G.torch.left),c:FIRE,torch:1};const g=G.glow,s=g&&g.n>0&&SP(g.s);if(s)return{r:222*fire_(s),k:1.32,c:tint(s),s};const p=palest();return!p?null:isLit(p)?{r:222*fire_(p),k:1.32,c:tint(p),s:p}:{...PA.lamp(p),s:p,pale:1}};
// the lightest of the cuttings you have with you. A green one shows nothing
const palest=()=>{let b=null,v=.1;for(const id of G.inv&&G.inv.trims||[]){const s=SP(id),q=s?isLit(s)?2:PA.shine(s):0;if(q>v){v=q;b=s}}return b};
// how good a lamp a kind is: every step of glow or moonlight bred into it, and a little for each generation it has been kept
const fire_=s=>{let n=0;for(const q of s.genes||[])if(q.g==='glow'||q.g==='moon')n+=q.n||1;return mn(1.45,1+.075*mn(5,mx(0,n-1))+.02*mn(8,mx(0,(s.look.gen||1)-1)))};
// what the eye can make out, a good deal more than what counts as lit for those who live down here (bright)
function seen(s,x,y){const q=lit(),m=G.me;let b=bright(s,x,y);if(q)b=mx(b,clamp(1.15-hy(x-m.x,(y-m.y)*1.2)/(q.torch?16:q.r/22)));for(const p of plants(s)){const v=glim(p);if(v)b=mx(b,clamp(1.1-hy(x-p.x,(y-p.y)*1.2)/(9*v)))}return b}
function bright(s,x,y){const m=G.me,q=lit();let b=q?clamp(1.15-hy(x-m.x,(y-m.y)*1.2)/(q.torch?10.5:mn(6.2,q.r/20.6))):0;for(const t of torches(s))b=mx(b,clamp(1.15-hy(x-t.x,(y-t.y)*1.2)/10.5));if(s.M)b=mx(b,clamp(1.3-hy(x-s.M[0],y-s.M[1])/9));else if(s.cave&&s.k===0&&s.E)b=mx(b,clamp(1.2-hy(x-s.E[0],y-s.E[1])/7));for(const p of plants(s)){const v=glim(p);if(v)b=mx(b,clamp(1.1-hy(x-p.x,(y-p.y)*1.2)/(6*v)))}return b}
// how much light stands in a plant down here: 1 a lamp, less a shimmer, 0 nothing
const glim=p=>{const s=SP(p.s);return isLit(s)?1:PA.shine(s)>.1?.3+.5*PA.shine(s):0};
