// ---------- the morning: runners lengthen, roots reach on, borrowed things wilt
function morning(l){if(!v3(l))return;const m=mem(l);for(const i of Object.keys(m.m)){const p=l.live[i]&&useOf(SP(l.live[i]));if(!p){delete m.m[i];reg(l).delete(+i);continue}const q=m.m[i],z=size(l,+i,p);if(climbs(p)&&q.v!==undefined){q.old=vineLen(l,reg(l).get(+i)||{i:+i,r:99});q.v=mn(30,q.v+.4+.5*z+(l.wet[i]>.3?.2:0))}else if(p.v==='bridge')q.v=mn(12,(q.v||1)+1+z*.6);else if(p.v==='store'&&(p.a||{}).what==='water')q.n=mn(rd((p.a.n||3)),(q.n||0)+1)}m.t={};mastDay(l);if(G.uh&&G.day-G.uh.d>1)G.uh=null;if(G.wear&&G.wear.d<G.day)G.wear=null;scT=-9}
function fresh(l){l._us=1;const m=mem(l);for(const[a,b]of m.rk){const p=l.props.find(p=>p.rock&&tileOf(l,p)===a);if(!p)continue;if((l.gone||[]).includes(b)){l.solid[a]=0;l.props.splice(l.props.indexOf(p),1);l._low=null}else rockTo(l,p,b,1)}reg(l)}
// climbing something thin: it carries you once
let was=null;function tear(l){const S=ST();if(!S)return;const c=S.climbing();if(c&&!was){const m=G.me;let b=null;for(const v of reg(l).values())if(hy(v.fx+.5-m.x,0)<2&&m.y>v.fy-v.r-2&&m.y<v.fy+2.5)b=v;was=b||1}else if(!c&&was){const v=was;was=null;if(v.i!==undefined){const p=P(l,v.i);if(p)note(l,p);const q=mem(l).m[v.i];if(q&&(q.old||0)<vineLen(l,v)-1.5&&(q.old||0)+.9<v.r){q.v=mx(2,q.old||0);Juice.sound('snip');Juice.leaves(G.me.x,G.me.y-.5,12,leafRamp(SP(l.live[v.i])))}}}}
let tied=0;function tie(){if(tied)return;tied=1;const wrap=(o,k,f)=>{const w=o&&o[k];if(w)o[k]=function(...a){return f.call(this,w.bind(this),...a)}};
 if(ST()&&Start.GRIP)Start.GRIP.push(grip);
 wrap(Season,'holds',(w,l,i)=>w(l,i)||holds(l,i));wrap(Wild,'pace',w=>w()*(buf.pace&&buf.pace.t>G.time?buf.pace.k:1));
 wrap(Game,'move',function(w,l,m,dx,dy){if(m===G.me&&moving()&&!self.legs)return;return w(l,m,dx,dy)});
 wrap(Game,'chill',function(w,l,m){const k=w(l,m);return m===G.me&&v3(l)&&k>0&&k<.97&&(worn('cold')||buf.warm&&buf.warm.t>G.time||under('cold'))?.97:k});
 wrap(Game,'save',function(w){if(self.bed){const b=self.bed;if(Game.busy&&G.land.n===b[2]&&!G.deep){const l=G.land,q=open(l,b[0],b[1])?[b[0],b[1]]:nearLand(l,b[0],b[1],[l.pod[0],l.pod[1]+1.2]);G.me.x=q[0];G.me.y=q[1]}self.bed=null}return w()});
 wrap(Plant,'trim',function(w,i){const l=L(),p=v3(l)?P(l,i):null,r=w(i);if(v3(l)){done(l,i%l.W,i/l.W|0,'cut');if(p&&(p.u.on==='cut'))soon.push({t:G.time+.3,f:()=>l.live[i]&&fire(l,p,{kind:'cut'})})}return r});
 wrap(Plant,'shake',function(w,i){const l=L();if(v3(l))done(l,i%l.W,i/l.W|0,'shake');return w(i)});
 const sg=Habit.Run.prototype.sig;Habit.Run.prototype.sig=function(k,x,y,r,src,dep=0,ch){if(!mute&&this.l===volL&&near_.length)hear(this.l,k,x,y,r,src&&src.k==='p'?src.i:-1,dep+1);if(k==='note'&&this.l===volL)done(this.l,x,y,'sung');return sg.apply(this,arguments)};
 if(typeof Mutate!=='undefined'&&Mutate.hurtYou)wrap(Mutate,'hurtYou',(w,...a)=>worn('thorns')?true:w(...a));
 if(typeof Muse!=='undefined'&&Muse.next){let k=0;wrap(Muse,'next',w=>todo.length&&++k%2?()=>think():w())}}
const init=()=>{tie();vines.delete(G.land);mo=null;hold=null;buf={};volL=null;W(G.land,0);if(G.me)G.me.hz=0};
const self={V,verb,works,Art,SHAPE,LAID,LEVEL,WORD,feel,offer,weigh,vary,plain,body,child,keep,tell,verse,ahead,done,chance,tier,know,fire,at,P,mem,M,moving,holds,safe,under,worn,grip,vineAt,vineLen,reg,wayBack,spot,shoveRock,BYID,near:()=>near_,state:()=>({mo,hold,buf,ice,soon,steps,near:near_}),scan,active,
 set spot_(v){spotAt=v},init,tick(l,dt){tick(l,dt);if(v3(l))tear(l)},draw,morning,thing,do:do_};
if(typeof Odd!=='undefined'&&Odd.PLAN)shapes();
return self})();
