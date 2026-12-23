'use strict';
// ---------- how the vessels look, sound and are handled. The rules are in works.js; another look can take this file's place.
// Loads after works.js, before main.js. One press: put in, or take out. Kept pressed and swept over others: the same for each. Kept still: lift the whole thing, with all that is in it
const WorksDraw=(()=>{
const CLAY=['#4a2230','#7c3d34','#b0623f','#d98f55','#f6c587'],CLAY2=['#3a2c3e','#5f4c56','#8c7472','#b9a08e','#e2cdb0'],STRAW=['#5a3420','#8f5c2c','#c48f42','#e6bd66','#fbe4a2'],PLANK=['#43242a','#6d3f30','#9a6640','#c4935c','#e8c48a'],GREY=['#3b3342','#5e545e','#8a7f82','#b3a8a0','#d9cfbe'],SOOT=['#191320','#2a2230','#413844','#61565f','#8b7f82'],PANE=['#2c4a4e','#4b7a72','#7fae98','#b4d8bd','#ecfbe2'],HOLE='#24151f';
const five=c=>[mix('#2a1024',c,.45),mix('#4a1c30',c,.72),c,mix(c,'#ffe6a8',.3),mix(c,'#fffae0',.62)],q=c=>Game.quant(c);
const A={
 jug:v=>mk(28,25,p=>{const m=v===1?CLAY2:CLAY,k=v===2?1:-1;p.stroke([[14+k*7,8],[14+k*12,9],[14+k*11.6,14],[14+k*8,16]],1.5,1.3,m,{z:-1});p.ball(14,15.5,10.6,7.6,m,{});p.rect(7,20,14,3,m,{z:1,ny:.55});p.ball(14.5,9.5,7.4,3.4,m,{z:3});for(let x=3;x<26;x++)for(const[y,k]of[[13,.2],[14,-.4],[17,-.9]]){const n=Math.abs(x-14)/10.6;if(n<.93&&p.has(x,y+(n>.7?-1:0)))p.set(x,y+(n>.7?-1:0),12,(x-14)/12,0,v===1?M.moss:M.cream,k-n*.5)}p.ball(14.5,7.4,6.6,2.2,m,{z:9,t:.6});p.ball(14.5,7.2,4.8,1.4,HOLE,{z:14});for(const[x,y]of[[17,8],[18,8],[18,9],[17,9],[19,8]])p.px(x,y,HOLE,0,{z:24});p.stroke([[18,9],[17,12],[19,14.6],[18,17]],.35,.3,HOLE,{z:22})}),
 soup:c=>mk(12,5,p=>{const m=five(c);p.ball(6,2.5,4.8,1.6,m,{t:.4});p.px(4,2,m[4],0);p.px(5,2,m[4],0)}),
 lid:()=>mk(18,7,p=>{p.ball(9,3.8,7.8,2.6,PLANK,{});p.stroke([[3,3],[15,4.4]],.4,.4,PLANK,{z:8,t:-1.2});p.stroke([[7,2.4],[9,.9],[11.4,2.6]],.8,.8,STRAW,{z:10})}),
 jar:(v,c,k)=>mk(21,23,p=>{const m=c&&five(c);p.rect(3,6,15,15,PANE,{ny:.1});for(let y=6;y<21;y++){for(const[x,n,t]of[[3,-.8,-.3],[4,-.6,.2],[17,.8,-.6],[16,.5,-.2]])p.set(x,y,3,n,0,PANE,t)}p.ball(10.5,20,7.6,2,PANE,{z:1});if(m){const top=k?8:10;for(let y=top;y<20;y++)for(let x=5;x<16;x++)p.set(x,y,6,(x-10.5)/9,0,m,(vnoise(x/2.2+v*9,y/2)-.5)*2.2);p.rect(5,top,11,1,m,{z:9,t:1.2})}else p.rect(5,17,11,2,PANE,{z:3,t:-.7});for(const y of[8,9,10,12])p.px(5,y,'#f6fff0',0,{z:20});p.ball(10.5,5,8,2.2,PANE,{z:4,t:.4});if(!m)p.ball(10.5,4.6,5.8,1.3,'#3a5450',{z:12});for(const[x,y]of[[14,5],[15,5],[15,6],[14,6],[16,5]])p.px(x,y,'#3a5450',0,{z:24});for(const[x,y]of[[14,7],[13,8],[14,9],[13,10],[13,11]])p.px(x,y,'#ecfbe2',0,{z:24})}),
 cloth:v=>mk(22,10,p=>{const m=[M.red,M.cream,['#26365a','#3c5a86','#5f8cb0','#9cc2cf','#d8efe8']][v];p.ball(11,3.6,8,3.2,m,{});for(let x=2;x<20;x++){const d=6+(x*7%4>1?1:0);for(let y=4;y<d+1;y++)p.set(x,y,4,(x-11)/12,.3,m,(x%3===0)?-.9:0)}for(let x=5;x<18;x+=4)for(let y=2;y<7;y+=3)p.px(x,y,m[4],0,{z:20});p.rect(3,5,16,1,STRAW,{z:14})}),
 pot:(v,c)=>mk(38,37,p=>{const m=c&&five(c);for(const[a,b]of[[4,33],[34,33],[22,30]])p.stroke([[a,b],[19,3]],1.1,.9,PLANK,{z:-8});p.stroke([[16,5],[22,4]],1.2,1.2,PLANK,{z:2});p.stroke([[12,17],[12.4,10],[19,5],[25.6,10],[26,17]],.6,.6,M.iron,{z:0});for(let i=0;i<7;i++){const a=i/7*TAU+.3;p.ball(19+Math.cos(a)*13.4,32+Math.sin(a)*2.6,3.4,2.4,GREY,{z:Math.sin(a)*5,t:hash2(i,v)*.6-.4})}p.ball(19,21.4,11.4,7.6,SOOT,{z:6,t:.3});p.ball(19,16,10.4,2.8,SOOT,{z:14,t:.9});p.ball(19,15.8,8.4,1.9,m||HOLE,{z:18,t:.3});for(const[x,y]of[[11,15],[12,15],[11,16],[12,16],[13,16],[12,17]])p.px(x,y,HOLE,0,{z:30});p.stroke([[13,17],[14.4,20],[13.4,22.6]],.35,.3,HOLE,{z:22});if(m)for(const[x,y]of[[15,15],[21,16],[24,15]])p.px(x,y,m[4],0,{z:40});p.stroke([[10,19],[14,24],[20,25.4]],.5,.4,SOOT,{z:20,t:1.2})}),
 bury:(d,D)=>mk(38,20,p=>{p.ball(19,16,17,3.4,D,{t:-.2});p.ball(19,12-(3-d)*1.6,10.4,3,SOOT,{z:4,t:.9});p.ball(19,11.8-(3-d)*1.6,8.2,1.9,HOLE,{z:9});if(d===3)p.ball(21,12.6,5.6,1.3,D,{z:10,t:-.3});if(d<3)p.ball(19,14,10.8,4,SOOT,{z:1});p.stroke([[9,12-(3-d)*1.6],[7,8-(3-d)*1.5],[11,5-(3-d)],[17,7-(3-d)]],.7,.6,M.iron,{z:7});for(let i=0;i<9;i++){const x=3+i*4,h=hash2(i,d);p.ball(x,15.6+(i%2)*1.4,3.4+h,2+h*(d===3?1.6:.7),D,{z:12,t:h*.5-.2})}p.ball(28,10.6-(3-d)*1.2,2.6,1.3,D,{z:10})}),
 spoon:()=>mk(12,13,p=>{p.stroke([[3,12],[8.6,2.4]],.9,.8,PLANK,{t:.4});p.ball(9,2.6,2,1.6,PLANK,{z:4,t:.6})}),
 flame:f=>mk(20,10,p=>{for(let i=0;i<5;i++){const h=3+hash2(i,f)*5,x=3+i*3.4;for(let y=0;y<h;y++){const w=(y<2?.7+y*.35:1-y/h)*2;for(let a=-w;a<=w;a+=.5)p.px(x+a+Math.sin(y*.8+f+i)*.7,9-y,y<h*.3?'#ffb545':y<h*.66?'#ff9a38':'#d9482a',0,{e:.6,z:5+i})}}}),
 table:v=>mk(38,24,p=>{const W=PLANK;for(const x of[4,31])p.rect(x,9,4,14,W,{nx:x<9?-.2:.2});p.rect(8,15,24,2,W,{z:-1,t:-.7});for(let i=0;i<4;i++)p.rect(1+(i%2),2+i*2,36-(i%3),2,W,{z:4,ny:-.5,t:.5-(i%2)*.25});p.rect(1,10,36,2,W,{z:4,ny:.5,t:-.3});for(const x of[6,32])p.px(x,5,M.iron[1],0,{z:20});p.stroke([[12,4],[19,5],[24,4]],.3,.3,W,{z:12,t:-1})})};
const S=(n,...a)=>Atlas.get('wk_'+n+a.join('_'),()=>A[n](...a)),plain=(t,v=0)=>t==='jar'?S('jar',v,0,0):t==='pot'?S('pot',v,0):t==='table'?S('table',v):S('jug',v);
// ---- what is going on with each one just now: a squash, a hop, things in the air
const live=new WeakMap(),of=p=>{let o=live.get(p);if(!o)live.set(p,o={sq:-9,k:0,hop:-9,off:-9,b:0});return o};let fly=[];
const mid=p=>[p.x+Works.w(p)/2,p.y+.9],toss=(id,n,x0,y0,x1,y1,p,f,wait=0)=>{for(let k=0;k<Math.min(6,n);k++)fly.push({id,x0:x0+(rnd()-.5)*.3,y0,x1:x1+(rnd()-.5)*.35,y1,t:-wait-k*.055,d:.3+rnd()*.06,h:1+rnd()*.5,p,f:k===0&&f})};
const near=p=>{const m=G.me;return m?Math.hypot(m.x-p.x,m.y-p.y):99},vol=p=>clamp(1.15-near(p)/11);
const snd={plop:(p,k=0)=>{const v=vol(p);if(v<=0)return;Juice.tone(250+k*36,{from:1.9,sl:.07,d:.11,v:.2*v});Juice.noise({f:600,d:.05,v:.1*v,ty:'lowpass'})},bub:p=>{const v=vol(p);if(v>0)Juice.tone(330+rnd()*280,{from:.6,sl:.05,d:.06,v:.035*v})},lid:p=>{const v=vol(p);if(v<=0)return;Juice.noise({f:900,d:.06,v:.12*v,q:2});[4,6].forEach((s,i)=>Juice.tone(Juice.note(s),{t:'triangle',v:.09*v,d:.32,at:.05+i*.08,r:1}))},set:p=>{Juice.noise({f:420,d:.12,v:.3,ty:'lowpass'});Juice.tone(120,{v:.2,d:.12,to:.6})}};
Works.on.push((e,l,p,d)=>{if(!p||l!==G.land||G.deep||Game.busy||!G.me)return;const o=of(p),[x,y]=mid(p),m=d&&d.who&&d.who.x!==undefined?d.who:G.me,t=G.time,far=near(p)>26;if(far)return;
 if(e==='put')toss(d.id,d.n,m.x,m.y-.9,x,y-.6,p,k=>{o.sq=G.time;snd.plop(p,k)});
 else if(e==='take'){o.sq=t;o.off=-9;toss(d.id,d.n,x,y-.5,m.x,m.y-.9,p,m===G.me&&(()=>Juice.sound('pick',2)));if(!p.s)snd.plop(p,3)}
 else if(e==='fall'){const W=l.W,X=d.i!==undefined?d.i%W+.5:d.x,Y=d.i!==undefined?(d.i/W|0)-.6:d.y-.3;if(X!==undefined)toss(d.id,d.n,X,Y,x,y-.4,p,()=>{o.sq=G.time;snd.plop(p,1)})}
 else if(e==='done'){o.off=t;snd.lid(p)}
 else if(e==='dig'){o.sq=t;Juice.sound('dig');Juice.dust(x,y,d.left?9:16,l.L.dirt[1]);if(!d.left){o.hop=t+.1;Juice.sparks(x,y-.5,10,'#ffe08a');Juice.sound('good')}}
 else if(e==='stand'){o.sq=t;snd.set(p);Juice.dust(x,y,8,l.L.dirt[2]);for(const q of d||[])of(q).hop=t+.12}
 else if(e==='eaten')o.sq=t});
// ---- drawing
const icon=id=>Works.F().icon(id),tint=id=>q(Works.F().tint(id)||'#c98a3c');
const pile=(b,X,Y,z,W)=>{const s=[];for(const[id,n]of b.s)for(let k=0;k<Math.min(6,Math.ceil(n/2.5));k++)s.push(id);const c=7,m=Math.min(s.length,14);for(let k=0;k<m;k++){const r=k/c|0,a=k%c-(Math.min(c,m-r*c)-1)/2,h=hash2(k+b.x,b.y+b.v)-.5;GL.sprite(icon(s[k]),X+a*4.7+h*1.2,Y-r*3.4+Math.abs(a)*.4+2,{flat:1,sink:0,z:z+.1+k*.01-r*.02,sx:.56,sy:.56,rot:h*.7,sh:0})}};
const one=(l,p,w,ghost)=>{const o=of(p),t=w.t,W=Works.w(p),X=(p.x+W/2)*TS,Y=(p.y+1)*TS-1,z=Y,a=G.time-o.sq,h=G.time-o.hop,s=a<.34&&a>=0?Math.sin(a/.34*Math.PI*2)*(1-a/.34)*.16:0,hy=h>0&&h<.24?-Math.sin(h/.24*Math.PI)*3:0,E={z,gy:Y,sink:0,sx:1+s,sy:1-s,...ghost},E2=k=>({...E,flat:1,z:z+k}),v=p.v||0,on=p.id!==undefined&&!fly.some(f=>f.p===p&&f.f&&f.t<f.d&&p.w<.01),r=on?Works.look(p):null,dn=r&&r.done,busy=r&&!dn,c=r?tint(r.id):0,sp=busy?Works.help(l,p):1,id=(p.x*7+p.y*13)%10;
 const Yh=Y+hy,wob=busy?Math.sin(t*(5+3*sp)+id)*(Math.sin(t*1.3*sp+id*2)>.35?1:.15):0;
 if(p.t==='table'){GL.sprite(S('table',v),X,Yh,E);if(p.s.length)pile(p,X,Yh-14,z+.4,2)}
 else if(p.t==='jug'){GL.sprite(S('jug',v),X,Yh,E);if(dn){GL.sprite(S('soup',c),X+.5,Yh-14,E2(.2));const u=clamp((G.time-o.off)/.3);GL.sprite(S('lid'),X+lerp(0,10,u),Yh-lerp(15,1,u)-Math.sin(u*Math.PI)*8,{...E2(.4),rot:u*1.15})}else if(on)GL.sprite(S('lid'),X+.5+wob*.3,Yh-14-Math.max(0,wob)*1.6,{...E2(.4),rot:wob*.07})}
 else if(p.t==='jar'){GL.sprite(S('jar',v,c,dn?1:0),X,Yh,E);if(on&&!dn)GL.sprite(S('cloth',v),X,Yh-13+wob*.4,{...E2(.4),sy:1+wob*.05});if(dn){const u=clamp((G.time-o.off)/.3);GL.sprite(S('cloth',v),X+u*11,Yh-lerp(13,-1,u)-Math.sin(u*3.14)*7,{...E2(.4),rot:u*.12,sy:1-u*.25})}}
 else if(p.t==='pot'&&p.bur){const D=l.L.dirt;GL.sprite(Atlas.get('wk_bury'+p.bur+'_'+l.n%5,()=>A.bury(p.bur,D)),X,Yh+2,E);if(!ghost&&Math.sin(t*.9+id)>.985)Juice.bit({x:X/TS+.3,y:p.y+.9,z:.6,vx:0,vy:0,vz:0,g:0,c:'#fff3c4',w:1,l:.35,e:1})}
 else if(p.t==='pot'){if(on&&!dn){GL.sprite(S('flame',(t*9|0)%5),X,Yh-1,{...E2(.3),glow:.12});if(!ghost)GL.light(X/TS,Y/TS-.4,2.6,[1,.6,.3],.55)}GL.sprite(S('pot',v,c),X,Yh,E);if(dn)GL.sprite(S('spoon'),X+6,Yh-19,E2(.5))}
 // it can be seen working, and, near by, heard
 if(busy&&!ghost&&(o.b-=w.dt*sp)<0&&Juice.bits.length<500){o.b=.35+rnd()*.7;const x=X/TS,y=p.y+.95;if(p.t==='jug'||p.t==='pot'){for(let k=0;k<2;k++)Juice.bit({x:x+(rnd()-.5)*.5,y,z:p.t==='jug'?.95:1.05,vx:(rnd()-.5)*.5,vy:0,vz:.5+rnd()*.5,g:p.t==='jug'?1.4:-.1,c:p.t==='jug'?mix(c,'#fff4e0',.55):'#e8dccb',w:rnd()<.5?2:1,l:.5+rnd()*.4});snd.bub(p)}}
 if(dn&&!ghost&&(o.b-=w.dt)<0){o.b=1.5+rnd()*2;Juice.bit({x:X/TS+(rnd()-.5)*.6,y:p.y+.95,z:1+rnd()*.3,vx:0,vy:0,vz:.35,g:0,c:'#fff3c4',w:1,l:.6,e:1})}};
let last=0;const draw=(l,w)=>{w={...w,dt:clamp(w.t-last,0,.1)};last=w.t;if(l.deep){fly=[];return}for(const p of Works.list(l))if(p.x>w.x0-4&&p.x<w.x1+4&&p.y>w.y0-4&&p.y<w.y1+4)one(l,p,w);
 for(const f of fly){f.t+=w.dt;if(f.t<0)continue;const u=clamp(f.t/f.d),x=lerp(f.x0,f.x1,u),y=lerp(f.y0,f.y1,u)-Math.sin(u*Math.PI)*f.h;GL.sprite(icon(f.id),x*TS,y*TS+6,{flat:1,sink:0,z:1e6,sx:.6,sy:.6,rot:u*2});if(u>=1&&f.f){f.f();f.f=null}}fly=fly.filter(f=>f.t<f.d);
 const k=kindOf(G.tool),o=Game.over;if(k&&o&&!UI.open&&!Game.thing(o)){const W=Works.T[k].w,x=o.x-(W>1?0:0),ok=Works.ground(l,x,o.y,W)&&!over(x,o.y,W);one(l,{t:k,v:vOf(k),x,y:o.y,s:[]},w,{a:ok?.62:.4,flat:1,z:1e6,mul:ok?null:[1,.45,.4]})}};
// ---- hands
const kindOf=k=>k&&k.startsWith&&k.startsWith('w_')&&Works.hand().some(p=>p.t===k.slice(2))?k.slice(2):null,vOf=t=>{const h=Works.hand().filter(p=>p.t===t);return h.length?h[h.length-1].v:0};
const over=(x,y,W)=>G.me.x>x-.3&&G.me.x<x+W+.3&&G.me.y>y-.1&&G.me.y<y+1.2;
const ids=()=>{const P=G.pantry||{};return Object.keys(P).filter(id=>P[id]>0&&Works.F().takes(id))},food=()=>{const o=ids();if(!o.length)return null;if(!o.includes(G.foodSel))G.foodSel=o[0];return G.foodSel};
const redo=()=>{UI.sig='';UI.bar()},keep=(id,n)=>{Wild.add(id,n);if(!food()||G.tool!=='food')G.foodSel=id;redo()},no=p=>{of(p).hop=G.time;Juice.sound('no')};
// the very same vessel tapped once more: within a third of a second it is one tap, within a second and a half it takes back what was just put in
let taps=0,mine={t:-9};
// verb: in a sweep only the same again. Gives back what was done: 'put', 'take' or ''
const use=(p,verb)=>{const o=mine,N=taps;if(p.bur){if(!verb)Works.dig(p);return''}if(!verb&&o.p===p&&G.time-o.t<.35)return'';const did=act(p,verb,!verb&&o.p===p&&o.did==='put'&&N-o.n<=1&&G.time-o.t<1.5);mine={p,t:G.time,did,n:N};return did};
const act=(p,verb,back)=>{const l=G.land;Works.run(l);const f=food(),h=G.tool==='food'&&f,have=h?G.pantry[f]:0;
 if(back){const r=Works.undo(p);if(r){keep(r.id,r.n);return'take'}}
 // the hand has food and there is room for it: a whole load goes in
 if(h&&verb!=='take'&&(p.s||p.id===undefined||p.id===f&&p.w<.02&&p.n<Works.MAX)){Wild.sync();const n=Works.put(p,f,have);if(n){Wild.spend(f,n);redo();return'put'}}
 if(verb==='put')return'';if(verb==='take'&&!p.s&&Works.state(p)!=='ready')return'';
 const r=Works.take(p);if(r){keep(r.id,r.n);return'take'}if(verb)return'';
 if(p.id!==undefined&&!p.s){of(p).sq=G.time;snd.bub(p);return''}
 // nothing in the hand, but something in the bag: it is in the hand now, and the next press puts it in
 if(!h&&f){let b=f,bv=-1;for(const id of ids()){const v=p.s?0:Works.fit(p.t,id);if(v>bv){bv=v;b=id}}G.foodSel=b;G.tool='food';Juice.sound('ui',3);redo();of(p).hop=G.time;return''}no(p);return''};
let press=null;const held=()=>mouse.down||keys.e||keys[' '];
const lift=p=>{if(!Works.lift(G.land,p)){of(p).sq=G.time;return void Juice.sound('no')}G.tool='w_'+p.t;Juice.sound('pick',1);Juice.dust(...mid(p),6,G.land.L.dirt[2]);redo()};
const place=(o,k)=>{const l=G.land,W=Works.T[k].w,m=G.me;if(L()!==l||!Works.ground(l,o.x,o.y,W)||over(o.x,o.y,W)){Juice.sound('no');return}const h=Works.hand(),i=h.map(p=>p.t).lastIndexOf(k),p=h.splice(i,1)[0];Works.add(l,p,o.x,o.y);if(!kindOf('w_'+k)){const n=Works.hand()[0];G.tool=n?'w_'+n.t:food()?'food':''}redo()};
let tied=0;const tie=()=>{if(tied)return;tied=1;const wrap=(o,k,f)=>{const w=o[k];o[k]=function(...a){return f.call(this,w.bind(this),...a)}};
 wrap(UI,'tools',w=>{const o=w(),f=food(),h={};for(const q of o)if(q.k==='grow')q.t='';if(f)o.push({k:'food',ic:icon(f),t:Works.F().name(f),n:G.pantry[f]});for(const p of Works.hand())h[p.t]=(h[p.t]||0)+1;for(const t in h)o.push({k:'w_'+t,ic:plain(t,vOf(t)),t:'',n:h[t]>1?h[t]:undefined});return o});
 wrap(Game,'click',function(w,first){if(first)taps++;return w(first)});
 wrap(UI,'tray',function(w,on){const r=w(on);for(const e of $('#tray').children){e.title='';e.onmouseenter=null}return r});
 wrap(UI,'pick',function(w,k){if(k==='food'&&G.tool==='food'){const o=ids();if(o.length>1){G.foodSel=o[(o.indexOf(G.foodSel)+1)%o.length];Juice.sound('ui',2);redo();UI.name(Works.F().name(G.foodSel));return}}return w(k)});
 wrap(Game,'useAt',function(w,o,k,first=true){const t=kindOf(k);if(t){if(first&&!G.deep){this.face(o.x+.5,o.y+.6);place(o,t)}return}if(k==='food'||k&&k.startsWith&&k.startsWith('w_'))return;return w(o,k,first)});
 if(typeof Bag!=='undefined'&&typeof Start!=='undefined'&&Start.bag)wrap(Start,'bag',function(w,o){const r=w(o);for(const q of o)if(q.g==='To eat'&&!q.hold){const id=ids().find(id=>Works.F().name(id)===q.t);if(id)q.hold=()=>{G.foodSel=id;G.tool='food'}}return r})};
Object.assign(Works,{draw,thing(o,l){if(l.deep||!Works.list(l).length)return null;let p=Works.at(l,o.wx,o.wy);if(!p)for(const q of Works.list(l)){const W=Works.w(q),up=W>1?1:.6;if(o.wx>q.x+.05&&o.wx<q.x+W-.05&&o.wy>q.y-up&&o.wy<q.y&&(!p||q.y>p.y))p=q}if(!p)return null;const W=Works.w(p);return{t:'work',own:Works,p,x:clamp(G.me.x,p.x+.5,p.x+W-.5),y:p.y+(G.me.y<p.y?0:1),name:'',sub:'',plain:p.s?!p.s.length&&!food():Works.state(p)==='busy'&&p.w>.04}},
 do(T){const p=T.p;if(held()){if(!mouse.down)taps++;press={p,t:0,did:new Set()};of(p).sq=G.time}else{taps++;use(p)}}});
const init=Works.init,tick=Works.tick;// ?works=1: a yard to try it in, three vessels, the table and something to put in
const yard=()=>{const l=G.land,s=l&&l.ex&&l.ex.works;if(!s||s.yard||Game.demo||!l.v3||!/[?&]works=1/.test(location.search))return;s.yard=1;if(G.sprig)return void(s.yard=0);const m=G.me;for(let q=0;q<900;q++){const x=Math.floor(m.x)-4+(q%30-15),y=Math.floor(m.y)-2+((q/30|0)-15);let ok=1;for(let k=-1;k<11&&ok;k++)for(let j=-1;j<2;j++)if(!l.in(x+k,y+j)||!Works.ground(l,x+k,y+j,1)||!Game.free(l,x+k,y+j))ok=0;if(!ok||over(x,y,10))continue;[['pot',0],['jug',3],['jar',5],['table',7]].forEach(([t,k],v)=>Works.add(l,Works.make(t,v%3),x+k,y));m.x=x+4.5;m.y=y+1.9;break}for(const[id,n]of[['grape',18],['apple',18],['pumpkin',12],['grain',12]])Wild.add(id,n);redo()};
Works.init=()=>{tie();fly=[];press=null;init()};
const under=()=>{const o=Game.over,T=mouse.down&&o&&Works.thing(o,G.land);return T&&T.p};
Works.tick=(l,dt)=>{tick(l,dt);if(!l.deep)yard();if(!press)return;const P=press,p=P.p,q=under();P.t+=dt;if(G.deep||UI.open||!Works.list(G.land).includes(p)){press=null;return}
 if(P.verb!==undefined){if(!held()){press=null;return}if(q&&P.verb&&!P.did.has(q)&&Game.reach(clamp(G.me.x,q.x+.5,q.x+Works.w(q)-.5),q.y+.6,4.6)){P.did.add(q);use(q,P.verb)}}
 else if(q&&q!==p){P.did.add(p);P.verb=use(p)}else if(!held()){press=null;use(p)}else if(P.t>.5){press=null;mouse.down=false;keys.e=keys[' ']=0;lift(p)}};
return{S,plain,A,use,lift,place,get fly(){return fly}}})();
