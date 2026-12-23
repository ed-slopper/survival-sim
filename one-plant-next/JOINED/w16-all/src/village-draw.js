'use strict';
// ---------- how family and neighbours look at work, and how a swap looks. The rules are in village.js; another look can take this file's place.
// Loads after village.js and works-draw.js, before main.js. Two poses are added to figures.js by the patch: low (down on the knees, hands to the ground) and give (both hands held out)
const VillageDraw=(()=>{
const PLANK=['#43242a','#6d3f30','#9a6640','#c4935c','#e8c48a'],STRAW=['#5a3420','#8f5c2c','#c48f42','#e6bd66','#fbe4a2'];
const A={
 bench:v=>mk(30,17,p=>{const W=PLANK;for(const x of[3,24])p.rect(x,7,3,9,W,{nx:x<9?-.2:.2});p.rect(6,11,18,2,W,{z:-1,t:-.7});for(let i=0;i<3;i++)p.rect(1+(i%2),2+i*2,28-(i%3),2,W,{z:4,ny:-.5,t:.4-(i%2)*.25});p.rect(1,8,28,1,W,{z:4,ny:.5,t:-.4});p.stroke([[7+v*3,4],[14+v*3,5]],.3,.3,W,{z:12,t:-1})}),
 bowl:v=>mk(9,6,p=>{const c=v===1?['#3a2c3e','#5f4c56','#8c7472','#b9a08e','#e2cdb0']:['#4a2230','#7c3d34','#b0623f','#d98f55','#f6c587'];p.ball(4.5,2.8,3.8,2.4,c,{});p.ball(4.5,1.8,3,1,'#24151f',{z:8});if(v===2){p.px(1,2,'#24151f',0,{z:20});p.px(1,1,'#24151f',0,{z:20})}if(v===3)p.ball(4.5,1.7,2.4,.8,'#c98a42',{z:9})}),
 cart:()=>mk(36,24,p=>{const W=PLANK;for(let i=0;i<4;i++)p.rect(5,6+i*2,24,2,W,{z:4,t:.4-(i%2)*.3});p.rect(4,4,2,11,W,{z:6});p.rect(28,4,2,11,W,{z:6});p.stroke([[29,13],[35,19]],1,.8,W,{z:7});p.ball(13,17,5.6,5.6,W,{z:8,t:-.6});p.ball(13,17,3.8,3.8,'#2a1a20',{z:9});p.stroke([[8,17],[18,17]],.6,.6,W,{z:12});p.stroke([[13,12],[13,22]],.6,.6,W,{z:12})}),
 grass:()=>mk(13,11,p=>{for(let i=0;i<7;i++)p.stroke([[6.5,9],[2+i*1.5,1.4+Math.abs(i-3)*.7]],.6,.4,M.leaf||M.moss,{t:.3-(i%3)*.4});p.stroke([[4.6,7],[8.4,7]],.5,.5,STRAW,{z:9})})};
const S=(n,...a)=>Atlas.get('vl_'+n+a.join('_'),()=>A[n](...a));
const pic=id=>id==='clay'||id==='wood'?icon(id):/^find:/.test(id)?findIcon(FIND[+id.slice(5)]):typeof Food!=='undefined'&&Food.icon?Food.icon(id):Wild.icon(id);
const tint=id=>{try{return Game.quant(Food.tint(id)||'#c98a3c')}catch(e){return'#c98a3c'}};
let fly=[];const toss=(id,x0,y0,x1,y1,n=1,wait=0)=>{for(let k=0;k<Math.min(3,n);k++)fly.push({id,x0,y0,x1:x1+(k-.5)*.2,y1,t:-wait-k*.08,d:.34})};
// quieter the further off, and mostly still: a day has many hands in it
const snd=(a,n,k)=>{const m=G.me,d=m?Math.hypot(m.x-a.x,m.y-a.y):99;if(d<7)Juice.sound(n,k,1)};
Village.on.push((e,a,o)=>{const y=a.y,x=a.x,f=a.flip?-1:1,kid=Family.age_(a)<13;
 if(e==='beat'){const F=o.face;if(!F)return;if(o.pose==='reach'){const i=G.land.I(F[0],F[1]);Juice.wob(i,.6);if(rnd()<.5&&G.land.live[i])Juice.leaves(F[0],F[1]-.3,1,leafRamp(SP(G.land.live[i])))}else if(o.pose==='low'&&(o.k==='pick'||o.k==='dig'))Juice.dust(F[0],F[1],2,G.land.L.dirt[2])}
 else if(e==='pick'){toss(o.id,o.x,o.y-(o.root?.1:1),x,y-(kid?.7:1.1),o.n);if(o.root)Juice.dust(o.x,o.y,5,G.land.L.dirt[2]);else Juice.leaves(o.x,o.y-.6,2,M.leaf||M.moss);snd(a,'pick',1)}
 else if(e==='egg'||e==='lift')snd(a,'pick',0);
 else if(e==='dip'){for(let k=0;k<5;k++)Juice.drop(x+f*.5+(rnd()-.5)*.5,y);snd(a,'fill',0)}
 else if(e==='pour'){for(let k=0;k<7;k++)Juice.drop(o.x+(rnd()-.5)*.6,o.y+(rnd()-.5)*.2);snd(a,'pour',0)}
 else if(e==='feed'){Juice.leaves(o.x,o.y-.3,3,M.moss);if(rnd()<.5)Juice.heart(o.x,o.y-1.2)}
 else if(e==='eat'){a.eat=G.time;a.eatI=o.id}
 else if(e==='warm')Juice.heart(x,y-(kid?1.9:2.8));
 else if(e==='plant'){Juice.dust(o.x,o.y,8,G.land.L.dirt[2]);snd(a,'plant',0)}
 else if(e==='gift'){Juice.heart(x,y-(kid?1.9:2.8));Juice.sound('pet',3)}
 else if(e==='swap'){for(let k=0;k<2;k++)Juice.heart(x+(k-.5)*.6,y-2.6)}});
// what somebody carries, between the two hands before the belly
const hold=(a,id,wet)=>{const kid=Family.age_(a)<13,h=kid?11:18,X=a.x*TS+(a.dir===2?(a.flip?-1:1)*(kid?6:9):0),Y=a.y*TS-h+(a.mv?Math.sin(a.step*Math.PI)*.6:0);if(a.dir===1)return;if(wet){if(rnd()<.05)Juice.drop(X/TS,a.y);return}const s=id==='_g'?S('grass'):pic(id);GL.sprite(s,X,Y+4,{flat:1,sink:0,z:a.y*TS+1.6,sx:.62,sy:.62,sh:0})};
let sn=0,snT=-9;const snows=l=>{if(G.time-snT>3||G.time<snT){snT=G.time;try{const w=typeof Season!=='undefined'&&Season.at(l);sn=!!w&&(w.snow>0||w.cover>.15)}catch(e){sn=0}}return sn};
const draw=(l,v)=>{if(l.deep||l!==G.land||l.kind||!G.people||!G.self){fly=[];return}const dt=Math.min(.1,Math.max(0,v.t-(draw.t||0)));draw.t=v.t;
 for(const a of Family.near){if(a.in||a.x<v.x0-2||a.x>v.x1+2||a.y<v.y0-1||a.y>v.y1+3)continue;
  if(a.vk){const s=a.vk.st[a.vi];if(a.ld)hold(a,a.ld.id,a.ld.wet);else if(a.vk.k==='herd'&&s&&s.pose==='give'&&a.vs)hold(a,'_g')}
  // somebody at their own door, with what they have on a bench before them
  if(a.bench){const X=a.x*TS,Y=a.y*TS+9,q=a.p.vl,hv=q&&q.hv||{},ids=Object.keys(hv).filter(k=>hv[k]>0).sort((x,y)=>(y===q.mk)-(x===q.mk)).slice(0,3),s=[];for(const id of ids)for(let k=0;k<Math.min(id===q.mk?3:1,hv[id])&&s.length<5;k++)s.push(id);GL.sprite(S('bench',a.id%3),X,Y,{z:Y,gy:Y,sink:0});s.forEach((id,k)=>GL.sprite(pic(id),X+(k-(s.length-1)/2)*5.2,Y-9+(k%2),{flat:1,sink:0,z:Y+.2+k*.01,sx:.5,sy:.5,sh:0}))}
  if(a.eat!==undefined&&v.t-a.eat<5&&a.pose==='sit'){const u=v.t-a.eat,kid=Family.age_(a)<13,up=Math.abs(Math.sin(u*2.2)),X=a.x*TS+(a.dir===2?(a.flip?-1:1)*5:0);if(a.dir!==1&&u<4)GL.sprite(pic(a.eatI),X,a.y*TS-(kid?6:9)-up*(kid?5:8),{flat:1,sink:0,z:a.y*TS+1.6,sx:.5*(1-u/7),sy:.5*(1-u/7),sh:0});if(up<.1&&rnd()<.3)Juice.bit({x:X/TS,y:a.y,z:kid?.7:1.1,vx:(rnd()-.5)*.6,vy:0,vz:.2,g:5,c:tint(a.eatI),w:1,l:.4})}}
 // two old stories: a cart left on the path, and seven bowls on the first night of snow
 const bn=Village.bend(l),sg=Village.saga('bend');if(bn&&bn[0]>v.x0-3&&bn[0]<v.x1+3){if(sg===1)GL.sprite(S('cart'),bn[0]*TS,bn[1]*TS+6,{z:bn[1]*TS+6,gy:bn[1]*TS+6,sink:0});else if(sg===4&&Village.stands(l))GL.sprite(S('bench',1),bn[0]*TS+15,bn[1]*TS+9,{z:bn[1]*TS+9,gy:bn[1]*TS+9,sink:0})}
 const sb=Village.saga('bowls'),F=l.fire;if(sb&&F&&F[0]>0&&v.x0<F[0]+6&&v.x1>F[0]-6&&snows(l)&&(G.hour>17||G.hour<9)){const n=sb===3&&G.hour>17?5:sb===4?6:sb===5?8:7;for(let k=0;k<n;k++){const X=(F[0]-1.8+k*.58)*TS,Y=(F[1]-1.1)*TS+hash2(k,3);GL.sprite(S('bowl',k===n-1?2:sb===2&&k%2?3:k%3===1?1:0),X,Y,{z:Y,gy:Y,sink:0})}}
 for(const f of fly){f.t+=dt;if(f.t<0)continue;const u=clamp(f.t/f.d);GL.sprite(pic(f.id),lerp(f.x0,f.x1,u)*TS,(lerp(f.y0,f.y1,u)-Math.sin(u*Math.PI)*.8)*TS+6,{flat:1,sink:0,z:1e6,sx:.6,sy:.6,rot:u*2})}fly=fly.filter(f=>f.t<f.d)};
// ---- swaps: what you give, what you get, one press. No word, no number: as many as are drawn
const CSS='.flove{display:none!important}.vsw{display:flex;gap:8px;flex-wrap:wrap;width:100%}.fch .vsw button{display:flex;align-items:center;gap:0;padding:3px 2px;min-height:50px}.vsw button canvas{margin:0 -6px}.vsw button i{display:block;width:26px;height:18px;margin:0 7px;background:#8a4e2c;clip-path:polygon(0 35%,60% 35%,60% 0,100% 50%,60% 100%,60% 65%,0 65%)}.vsw button.no canvas.w{filter:brightness(.25) sepia(1);opacity:.42}.vsw button.no{opacity:.75}.vsw button.ask{outline:3px solid #cf5247;outline-offset:1px}';
let css=0;const row=(p,again)=>{const L_=Village.offers(p);if(!L_.length)return null;const w=el('div','vsw');for(const o of L_){const b=el('button','');for(let k=0;k<o.m;k++)b.append(artOf(pic(o.want),40,'w'));b.append(el('i'));for(let k=0;k<o.n;k++)b.append(artOf(pic(o.give),40));if(Village.have(o.want)<o.m)b.className='no';let sure=0;
 b.onmousedown=e=>{e.stopPropagation();const r=Village.swap(p,o,sure);if(r==='no'){Juice.sound('no');return}if(r==='last'){sure=1;b.className='ask';Juice.sound('ui',1);return}Juice.sound('good',2);again()};w.append(b)}return w};
let tied=0;const init=()=>{if(tied)return;tied=1;const F=Family;
 const was=F.choices;F.choices=function(p,show){const o=was.call(this,p,show);try{if(!css){css=1;const e=document.createElement('style');e.textContent=CSS;document.head.append(e)}const r=row(p,()=>show([['A fair swap. Thank you.']],'happy'));if(r)return[r,...o.filter(b=>b)]}catch(e){console.warn('village',e)}return o};
 // sharing a home is one press, a child needs no asking at all
 F.hearts=function(p,show,bye){const s=this.me();if(!s||!Village.mayAsk(p))return[];return[this.btn('Share a home',()=>{if(this.ask(p))show([['Yes. Of course yes. I will go and get my things.']],'love',[bye])})]}};
return{init,draw,pic,row}})();
