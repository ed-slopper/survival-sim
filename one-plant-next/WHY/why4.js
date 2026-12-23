// ---- 6 the lid. On the front of the bed somebody has just got out of. Open it, or break the bed up and it falls out. Nobody says anything
const bedOf=l=>l&&l.kind==='vault'&&l.v&&l.v.cap&&l.v.done&&!l.cine?l.capo:null,lk=v=>v.n+'.'+v.id+'.'+v.seed;
const lidSt=l=>st().lids[lk(l.v)]||0; // 0 shut, 1 open, 2 all in pieces
const broken=l=>!!(bedOf(l)&&st()&&lidSt(l)>1);
let hits=0,hitAt=-9,up=null;
function bedThing(o,l){const q=bedOf(l);if(!q||!st())return null;const k=lidSt(l),dx=o.wx-q.x,dy=o.wy-q.y;if(Math.abs(dx)>(k>1?2.6:1.9)||dy>(k>1?.7:.35)||dy<-6.2)return null;const t={t:'why',own:Why,x:q.x,y:q.y+.9};if(k>1){const[a,b]=dusty();return{...t,plain:1,name:a,sub:b}}if(Math.abs(dx)<1.05&&dy<-4.7&&!k)return{...t,lid:q,name:w('lid.name','A small lid'),sub:'Open'};return{...t,bed:q,name:'An empty bed',sub:'Break it up'}}
function found(how){const s=st(),first=!s.box;if(first){s.box={d:G.day,how};try{Lore.saw('why-box',1)}catch(e){}if(!Game.manual)setTimeout(()=>Game.save(),1500)}return first}
function gift(x,y){up={x,y,t:G.time,l:L()};G.inv.trims.push(1);UI.sig='';UI.bar&&UI.bar()}
// everything else in the room stops making a noise for a while
const hush=()=>{for(const S of[typeof Muse!=='undefined'&&Muse,typeof Sound!=='undefined'&&Sound])if(S&&typeof S.duck==='function'){try{S.duck(.02,12)}catch(e){}return}};
function openLid(T){const l=L(),q=T.lid;if(lidSt(l))return;st().lids[lk(l.v)]=1;Juice.sound('ui',0);hush();found('lid');gift(q.x,q.y-4)}
function breakBed(T){const s=st(),l=L(),q=T.bed;if(G.time-hitAt<.35)return;if(G.time-hitAt>9)hits=0;hitAt=G.time;hits++;const m=G.me;m.sw=.3;m.swT=G.time;Juice.shake(2+hits);Juice.sound('hit');Juice.sparks(q.x+(rnd()-.5)*2,q.y-2-rnd()*2,9,'#dbb678');Juice.dust(q.x,q.y-.2,6,'#b69c84');if(hits<3)return;
 hits=0;const had=lidSt(l);s.lids[lk(l.v)]=2;Juice.sound('crumble');Juice.shake(6);Juice.stop(.08);for(let i=0;i<70;i++)Juice.bit({x:q.x+(rnd()-.5)*3.4,y:q.y+rnd()*.3,z:rnd()*5,vx:(rnd()-.5)*3.4,vy:(rnd()-.3)*1.4,vz:rnd()*1.6,g:9,c:['#e0d8c4','#9b9490','#94693f','#b69c84','#4c4552'][i%5],w:i%4?2:3,l:.9+rnd()*.7});Juice.dust(q.x,q.y-.4,40,'#b69c84');ease(l);
 if(!had){hush();found('break');gift(q.x,q.y-.9);if(w('lid.break'))say(w('lid.break'))}}
// a bed in pieces is something you can walk over
function ease(l){const q=bedOf(l);if(!q||l._whyE)return;l._whyE=1;for(let y=Math.floor(q.y-1);y<=Math.floor(q.y);y++)for(let x=Math.floor(q.x-2);x<q.x+2;x++){const i=l.I(x,y);if(l.in(x,y)&&l.cls&&l.cls[i]!==2)l.solid[i]=0}}
function drawBed(l){const q=bedOf(l);if(!q)return;const k=lidSt(l),X=q.x*TS,Y=q.y*TS;if(k>1){ease(l);GL.sprite(Atlas.get('wy_wreck',()=>{const p=new Sculpt(92,42,4);scraps(p,30,26,2,1);scraps(p,64,30,5,.85);return p.bake()}),X,Y+7,{sink:0,z:Y-6,gy:Y-6})}else if(k)GL.sprite(Atlas.get('wy_box',boxArt),X,Y-76,{sink:0,z:Y+2,flat:1})}
function drawUp(l){if(!up||up.l!==l)return;const t=G.time-up.t;if(t>6||t<0){up=null;return}const m=G.me,u=smooth(clamp(t/1.3)),x=lerp(up.x,m.x,u),y=lerp(up.y,m.y-2.3,u),a=clamp((6-t)*1.4);GL.sprite(Atlas.get('wy_leaf',leafArt),x*TS,y*TS+10,{sink:0,flat:1,z:1e6-1,a});GL.light(x*TS,y*TS,46,[.95,1,.8],.5*a,0,16)}
// where you sleep. The bits lie to the left of the bedroll, and one of them has a hinge
// in the emptiest first land they lie where you woke up: l.wake, set by the land itself
function homeThing(o,l){const W=l.v3&&l.wake,A=W||l.pod,dx=o.wx-A[0]-(W?0:-1.5),dy=o.wy-A[1];if(Math.abs(dx)>(W?1.8:1.13)||dy<-1.5||dy>.8)return null;const T={t:'why',own:Why,home:1,x:A[0]-(W?0:.4),y:A[1]+1.1};if(l.n===0&&(box()||(G.lands||[]).length>3))return{...T,name:w('lid.name','A small lid'),sub:'Look'};const[a,b]=dusty();return{...T,home:0,plain:1,name:a,sub:b}}
function lookHome(){hush();const s=st();s.home=s.home||G.day;found('home');Lore.talk({n:'',say:w('near.home','')||w('lid.home','It is open.'),whole:1})}
// ---- 7 Clock City. A door with a window that does not open, and a typed list. One name under yours
function door(){Lore.talk({n:'',say:'A door. A typed list, pinned up. A window.',whole:1,ask:[['Read the list',()=>{UI.untalk();list()}],['Look through the window',()=>{UI.untalk();dark()}]]})}
function list(){const s=st(),me=Family.me()||{name:''},you=(G.was&&G.was.length?Family.get(G.was[0]):me)||me,N=[].concat(w('next.list',['41. {name}.'])),id='why_list',a=[N[0]];for(const n of[37,38,39,40])a.push(n+'. '+(who(n).name||'')+'.');for(const t of N.slice(1))a.push(fill(t,{name:you.name||'',n:42}));if(N.length<2)a.reverse();s.list=s.list||G.day;LORE.by[id]={id,k:'log',act:5,th:'land',t:'',x:[a.slice(0,1).join(),a.slice(1).join('\n')].filter(Boolean).length>1?[a.join('\n')]:[a[0]],by:''};Lore.open(id);delete G.lore.seen[id]}
// beds, going back farther than the light does. Nothing happens in it, ever
function darkArt(){const W=320,H=180,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#07060c';g.fillRect(0,0,W,H);const put=(s,x,y)=>{const q=document.createElement('canvas');q.width=s.w;q.height=s.h;q.getContext('2d').putImageData(s.c,0,0);g.drawImage(q,Math.round(x-s.w/2),Math.round(y-s.h))};
 const vx=92,vy=70;for(let i=13;i>=0;i--){const k=1/(1+i*.27),x=vx+196*k,y=vy+92*k,wd=Math.max(12,Math.round(62*k)),h=Math.round(wd*1.48);if(typeof Dress!=='undefined'){try{const p=new Sculpt(wd,h,i+2);Dress.capsule(p,0,0,wd,h,{fr:2,pw:0,op:0,hb:0});put(p.bake(),x,y)}catch(e){}}}
 // floor boards run away under them, and the light from the window you are at stops after the second
 const im=g.getImageData(0,0,W,H),d=im.data;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,bed=d[i]+d[i+1]+d[i+2]>60;let r=d[i],gg=d[i+1],b=d[i+2];if(!bed&&y>vy+4){const u=(x-vx)/(y-vy+.01),j=Math.abs(((u*3)%1+1)%1-.5)>.44,v=j?34:58+vnoise(u*9,y/5)*16;r=v*.9;gg=v*.88;b=v}
  const k=clamp((x-vx)/196)*clamp((y-10)/90,.35,1),q=Math.floor((Math.pow(k,2.6)*.62+.012+(((x&1)*2+(y&1)*3)%4/4-.4)*.05)*14)/14;d[i]=r*Math.max(.01,q)*.72;d[i+1]=gg*Math.max(.012,q)*.82;d[i+2]=b*Math.max(.022,q)*1.06}
 // your own breath on it, and the frame
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,e=Math.min(x,y,W-1-x,H-1-y);if(e<9){const m=e<2?[24,20,26]:e<8?[74+(e<4?20:0),50+(e<4?14:0),40]:[16,12,18];for(let j=0;j<3;j++)d[i+j]=m[j]*.7}else{const f=Math.max(0,1-Math.hypot((x-212)/52,(y-150)/24))*vnoise(x/3,y/3);if(f>.2&&(x+y)%2){d[i]+=9;d[i+1]+=11;d[i+2]+=16}}}
 g.putImageData(im,0,0);return c}
let glass=null;
function dark(){const m=$('#menu');if(!m)return;st().glass=st().glass||G.day;hush();glass=glass||darkArt();UI.open='glass';m.className='show';m.innerHTML='';const k=Math.max(1,Math.floor(Math.min(innerWidth/330,innerHeight/190)));glass.style.cssText='image-rendering:pixelated;width:'+320*k+'px;height:'+180*k+'px;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)';m.append(glass);m.onmousedown=()=>{m.onmousedown=null;UI.menu(null);if(w('next.window'))Lore.talk({n:'',say:w('next.window'),whole:1})}}
// ---- 8 joining on
function init(){if(!(G.hp>0))G.hp=G.maxHp;const s=G.why=G.why||{};s.v=2;for(const k of['at','f','said','lids'])s[k]=s[k]||{};s.none=s.none||[];s.card=s.card||{s:'shelf'};s.from=s.from||G.day;ask_=null;after=0;up=null;hits=0;s.t=s.t&&s.t.d===G.day?s.t:{d:G.day,a:0,h:0,w:0};for(const l of G.lands||[]){l._why=0;l._whyS=null}endings();join()}
let still=0,lx=0,ly=0,slow=0,morn=0,joined=0;
const did=()=>{const s=st();if(s&&s.t)s.t.a++};
function morning(){const s=st();if(!s)return;const t=s.t;if(t&&t.d===G.day-1&&!t.a&&t.h>=9&&t.w<45){s.none.push(t.d);if(s.none.length>12)s.none.shift()}s.t={d:G.day,a:0,h:0,w:0};if(box())helpers();morn=1}
function tick(l,dt){const s=st();if(!s||!G.me)return;const m=G.me;if(s.t){s.t.h+=dt*HPD;const q=Math.hypot(m.x-lx,m.y-ly);if(q<1.5)s.t.w+=q;lx=m.x;ly=m.y;still=m.mv?0:still+dt;if((still>45||m.sit||m.pose==='sit')&&s.idle!==G.day)s.idle=G.day}
 if(after&&!UI.open){const n=after;after=0;if(!full(n)&&!UI.talking)visit(n)}
 if((slow-=dt)>0)return;slow=.3;if(l.deep||l.kind)return;if(!l._why||morn){morn=0;mind(l)}if(l.n>4)return;if(box()){walkers(l);radio(l)}
 // draw the next one ready before you get to it, one picture at a time
 if(!l.v3||box())for(const n of ofLand(l.n)){const a=s.at[n];if(!a||Math.hypot(a[0]-m.x,a[1]-m.y)>26)continue;const all=Atlas.all,g=l._whyG&&l._whyG[n]?l._whyG[n][0]:0;if(!all['wy_h'+n+g+'_'+l.n]){art(l,n);break}const i=campOf(n).find(q=>!all['wy_i'+q[0]+q[3]+g+'_'+l.n]);if(i){art(l,n,i[0],i[3]);break}}}
function join(){if(joined||typeof Game==='undefined')return;joined=1;const wrap=(o,k,f)=>{if(!o||typeof o[k]!=='function')return;const was=o[k];o[k]=function(...a){return f.call(this,was.bind(this),...a)}};
 wrap(Game,'useAt',(was,...a)=>{did();return was(...a)});wrap(Game,'do',(was,T)=>{const F=T&&T.it&&Homes.FN&&Homes.FN[T.it.t],q=T&&(T.t==='pod'||T.t==='home'||T.t==='homeout'||T.q==='seat'||F&&(F.act==='sit'||F.act==='sleep'));if(!q)did();if(T&&(T.t==='beast'||T.t==='pal')&&st())st().idle=G.day;return was(T)});
 wrap(Family,'talk',(was,p)=>talkOf(p,was(p)));wrap(Family,'choices',(was,p,show)=>choices(p,show,Family.btn('Goodbye',()=>Family.close()))||was(p,show));
 if(typeof Plant!=='undefined'&&Plant.shake)wrap(Plant,'shake',(was,...a)=>{did();return was(...a)})}
return{init,morning,tick,thing,do:T=>T.plain?0:T.lid?openLid(T):T.bed?breakBed(T):T.home?lookHome():visit(T.n),draw:(l,e)=>{if(!st())return;if(l.kind==='vault')drawBed(l);else PEN(l,e);drawUp(l)},
 box,broken,homeArt,bitArt,shelf,shelfSeen,card,canAsk,question,answer,quote,count,page,mark,log,_:{CAMP,ITEM,heapArt,itemArt,stoneArt,doorArt,boxArt,leafArt,darkArt,scraps,mind,ofLand,place,visit,hit,helpers,finish,lean_,radio,odd,core,flood,who,full,remark,dark,list,found,stepN}}})();
