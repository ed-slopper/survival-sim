'use strict';
// ---------- what things are made of. An axe that comes down on stone dinks and jumps back, wood takes it with a dull knock, water splashes; a foot that comes down does the same in its own way.
// Knock.at(o,l): what lies under the hand {k: made of, x, y: where it stands, p: the thing itself}. Knock.hit(q,l,by): what then happens, by 'axe' or 'foot'
const Knock=(()=>{
const OF={rock:'stone',column:'stone',face:'stone',church:'stone',wside:'stone',wfront:'stone',window:'glass',lamp:'metal',lantern:'metal',ladder:'wood',crate:'wood',chest:'wood',table:'wood',deadtree:'wood',st_trunk:'wood',beam:'wood',jar:'clay',pot:'clay',jug:'clay',planter:'clay',pebbles:'pebble',fire:'fire'},
 SAID={pod:'stone',face:'stone',gate:'stone',stairs:'stone',wall:'stone',chest:'wood',crates:'wood',work:'wood',scrap:'metal',why:'metal',drop:'metal'},HARD={stone:1,metal:1,glass:1,clay:1,pebble:1};
const box={column:[.6,2.4],church:[5,4],window:[1.2,1.8],lamp:[.5,2.2],ladder:[.6,1.8],deadtree:[.6,2.4],st_trunk:[1.8,1]};
function at(o,l){if(!o||!l||l.deep)return null;const wx=o.wx===undefined?o.x+.5:o.wx,wy=o.wy===undefined?o.y+.6:o.wy;let b=null,bd=9;
 for(const p of l.props||[]){const k=OF[p.t]||(p.rock?'stone':0);if(!k)continue;const[w,h]=box[p.t]||[.75,1.1],dx=Math.abs(wx-p.x),up=p.y-wy;if(dx>w||up<-.35||up>h)continue;const d=dx+Math.abs(up)*.4;if(d<bd){bd=d;b={k,x:p.x,y:p.y,p,w:mnw(w)}}}
 if(b)return b;const T=Game.thing(o);if(T)return SAID[T.t]?{k:SAID[T.t],x:wx,y:wy+.2,T:1,w:.7}:null;
 const q=l.parts&&l.parts.get(o.i);if(q)return{k:/lantern|shaker/.test(q.t)?'metal':/pot|jar|jug|planter/.test(q.t)?'clay':'wood',x:o.x+.5,y:o.y+.9,p:q,w:.6};
 if(l.water[o.i])return{k:'water',x:o.x+.5,y:o.y+.7,w:.8};
 if(l.solid[o.i]){for(const h of G.homes||[])if((h.land||0)===l.n&&Math.abs(wx-h.x)<5&&wy<h.y+1&&wy>h.y-6)return{k:'wood',x:wx,y:wy,wall:1,w:.6};return{k:'stone',x:wx,y:wy,wall:1,w:.6}}
 if(l.can[o.i])return null;if(l.live[o.i]||l.plots.has(o.i))return{k:'plant',x:o.x+.5,y:o.y+.86,i:o.i,w:.6};return{k:l.floor[o.i]?'stone':'earth',x:wx,y:wy,flat:1,i:o.i,w:.6}}
const mnw=w=>Math.min(w,1);
const bits=(x,y,z,n,cs,v=1)=>{for(let k=0;k<n;k++){const a=rnd()*TAU;Juice.bit({x,y,z,vx:Math.cos(a)*(.8+rnd()*2)*v,vy:Math.sin(a)*(.4+rnd())*v,vz:1+rnd()*2.4*v,g:9,c:cs[rnd()*cs.length|0],w:rnd()<.4?2:1,l:.5+rnd()*.5})}};
const GREY=['#6d6480','#8d849c','#b8aeb4','#d8ccc4'],WOOD=['#6b4a32','#a4672e','#c89a5a','#e2c08a'];
// true when it is too hard: whatever came down jumps back
function hit(q,l,by){if(!q)return false;const{k,x,y}=q,foot=by==='foot',z=foot?.1:q.flat||k==='pebble'?.1:.55,D=l.L.dirt;if(q.p&&!q.p.tree)q.p.hit=G.time;
 if(HARD[k]){if(!foot){Juice.sound('dink',k==='metal'?1:k==='clay'||k==='glass'?2:0,x,y);Juice.stop(.045);Juice.shake(1.3);for(let i=0;i<(k==='metal'?12:8);i++){const a=rnd()*TAU,s=1.5+rnd()*4;Juice.bit({x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.5,vz:1+rnd()*3,g:7,c:rnd()<.4?'#fffbe8':'#ffc46a',w:1,l:.18+rnd()*.3,e:1})}bits(x,y,z,k==='metal'?0:4,GREY,.8)}
  else{Juice.sound('stamp');if(k!=='stone'&&k!=='pebble')Juice.sound('dink',k==='metal'?1:2,x,y);Juice.shake(1.6);Juice.dust(x,y,6,D[2]);if(k==='pebble'){bits(x,y,z,14,GREY,1.5);Juice.sound('grind')}}return true}
 if(k==='wood'){Juice.sound('chop',0);if(foot)Juice.sound('stamp');Juice.shake(foot?1.6:.8);bits(x,y,z,foot?5:8,WOOD);return false}
 if(k==='water'){Juice.sound('splash',foot?0:1);const n=foot?26:12;for(let i=0;i<n;i++){const a=rnd()*TAU,s=(foot?1.6:1)*(.6+rnd()*2);Juice.bit({x,y,z:.1,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.5,vz:1.6+rnd()*(foot?4.2:2.6),g:11,c:rnd()<.4?'#d6f7ff':'#6fc0dc',w:rnd()<.3?2:1,l:.7})}Juice.drop(x,y);if(foot)Juice.shake(1);return false}
 if(k==='fire'){Juice.sound('fire');Juice.sparks(x,y-.2,foot?22:14,'#ff9a40');return false}
 if(k==='plant'){Juice.sound('leaf');if(Juice.rustle)Juice.rustle(q.i,2);const s=SP(l.live[q.i]);if(s)Juice.leaves(x,y-.3,4,leafRamp(s));return false}
 Juice.sound(foot?'stamp':'dig');Juice.dust(x,y,foot?16:7,D[1]);Juice.shake(foot?2.4:.4);return false}
// steel on stone, a sheet of metal, a pot: a few notes that do not fit together and die at once. Made here, no files
if(typeof Sound!=='undefined'&&Sound.R){const M=[[.34,.55,.0016,[[2310,.5,.05],[3790,.42,.034],[5480,.3,.022],[7650,.2,.014],[410,.5,.012]]],[.9,.3,.001,[[612,.4,.2],[1390,.42,.17],[2270,.36,.12],[3640,.26,.08],[5210,.18,.05]]],[.3,.4,.002,[[960,.6,.04],[2140,.35,.028],[3420,.2,.016]]]],B={};
 Sound.R.dink=(S,k,p)=>{const a=Juice.ac,m=M[k]||M[0],v=rnd()*3|0,id=k+'_'+v;if(!B[id]){const R_=a.sampleRate,n=R_*m[0]|0,b=a.createBuffer(1,n,R_),d=b.getChannelData(0),t9=1+(v-1)*.05;for(let i=0;i<n;i++){const t=i/R_;let s=(rnd()*2-1)*m[1]*Math.exp(-t/m[2]);for(const[f,g,q]of m[3])s+=Math.sin(TAU*f*t9*t)*g*Math.exp(-t/q);d[i]=s*.55*Math.min(1,t/.0003)*Math.min(1,(n-i)/200)}B[id]=b}return S.play(B[id],p,{exact:1,v:k===1?.5:.6})}}
return{at,hit,HARD}})();
