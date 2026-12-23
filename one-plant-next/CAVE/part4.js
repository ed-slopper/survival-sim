// ---------- what the game asks
const S={T,resin,sappy,hotAt,kindle,sapDay,heatDay,hots,torches,TORCH,struck,mouthV,ways,full,plan,walk,level,levels,power,owns,near:bright,lit,up,put,wick,night,rope,plants,EARTH,isLit,key(){},stand,st,
 get scene(){return scene},calm(){scene=null;pend=null},
 init(){tie();PA.init();made.clear();scene=pend=null;if(UN())UN().st(G.land)},
 morning(l){if(G.torch)G.torch=null;G.tor=[];if(l.deep||l.kind)return;sapDay(l);heatDay(l);PA.morning(l);if(v3(l))night(l)},
 block(l,x,y){if(!v3(l))return false;for(const q of sunks(l)){const s=l.ex&&l.ex.cave&&l.ex.cave[q.v];if(!s||!s.pit)continue;const r=s.open?1.65:s.pit.n?1.05+s.pit.n*.12:0;if(r&&hy(x-q.x-.5,(y-q.y-.5)*1.55)<r)return true}return false},
 // in the black nothing shows itself, but a hand still finds it
 thing(o,l){if(scene)return null;const T=S.find(o,l);return T&&(l.cave||l.dark)&&!feel&&T.t!=='torch'&&seen(l,T.x,T.y)<.16?null:T},
 find(o,l){for(const q of torches(l))if(hy(o.wx-q.x,o.wy-q.y+.5)<.7&&!G.torch&&!(G.tool==='trim'&&G.inv.trims.length))return{t:'torch',own:S,q,x:q.x,y:q.y+.2,name:'',sub:''};if(v3(l)){if(l.mouth&&ab(o.wx-l.mouth[0]-.5)<1.7&&o.wy>l.mouth[1]-3&&o.wy<l.mouth[1]+.2)return{t:'cmouth',own:S,x:l.mouth[0]+.5,y:l.mouth[1]+.2,name:'',sub:''};const q=near(l,o.wx,o.wy,2.3);if(!q)return null;const s=st(l,q.v);return{t:s.open?'cdown':'cpit',own:S,q,x:q.x+.5,y:q.y+1.5,name:'',sub:''}}
  if(l.shaft)return null;for(const p of plants(l))if((p.n>=3||isLit(SP(p.s))||PA.shine(SP(p.s))>.1&&G.day>p.d)&&hy(o.wx-p.x,o.wy-p.y+.5)<.8&&(isLit(SP(p.s))?!(G.glow&&G.glow.n>=4):G.inv.trims.length<G.pocket&&G.tool!=='trim'))return{t:'clamp',own:S,p,x:p.x,y:p.y+.2,name:'',sub:''};
  if(rope_(l)&&ab(o.wx-l.drop[0])<.9&&o.wy>l.drop[1]-3.4&&o.wy<l.drop[1]+.7)return{t:'cup',own:S,x:l.drop[0],y:l.drop[1]+.3,name:'',sub:''};
  if(!l.cave)return null;if(UN()){const u=UN().find(l,o);if(u)return{...u,own:S,name:'',sub:''}}const[ex,ey]=l.E,[hx,hy_]=l.X;if(!l.M&&ab(o.wx-ex)<2.1&&o.wy>ey-4.5&&o.wy<ey+.9)return{t:'cup',own:S,x:ex,y:ey+.7,name:'',sub:''};
  if(hy(o.wx-hx,(o.wy-hy_)*1.4)<1.75)return{t:l.lv.x>=full(l)?'chole':'csag',own:S,x:hx,y:hy_+.6,name:'',sub:''};return null},
 do(X){const l=L();if(X.t==='torch'){G.torch={s:X.q.s,left:X.q.left,t:G.time};G.tor=G.tor.filter(q=>q!==X.q);Juice.sound('pick');UI.sig='';UI.bar();return}if(X.t[0]==='u'&&UN())UN().act(l,X);else if(X.t==='cpit')digPit(l,X.q);else if(X.t==='cdown'){const c=level(l,X.q.v,0);Juice.sound('crumble');go(c,...foot(c),()=>land_(c))}else if(X.t==='cmouth')walkIn(l);else if(X.t==='cup')up(l);else if(X.t==='csag')digFloor(l);else if(X.t==='chole')down(l);
  else if(X.t==='clamp'){if(!isLit(SP(X.p.s))){if(X.p.cut!==G.day){X.p.cut=G.day;G.inv.trims.push(X.p.s);Juice.sound('snip');Juice.leaves(X.p.x,X.p.y-.6,5,leafRamp(SP(X.p.s)));UI.sig='';UI.bar()}else Juice.sound('leaf');return}const g=G.glow;G.glow=g&&g.s===X.p.s?{s:g.s,n:mn(4,g.n+1)}:{s:X.p.s,n:1};Juice.sound('snip');Juice.leaves(X.p.x,X.p.y-.6,5,leafRamp(SP(X.p.s)));Juice.sparks(X.p.x,X.p.y-.7,6,'#bfffe8');UI.sig='';UI.bar()}},
 use(l,o,tool,first){const m=G.me,x=o.wx,y=o.wy;if(tool==='can'&&typeof Water!=='undefined'){if(l.water[o.i]){if(first){Water.fill(o);m.sw=.3;m.swT=G.time;Juice.sound('fill')}}else if(first)Water.pour(o.x,o.y);return true}
  if(l.cave&&tool!=='can'){const T_=S.find(o,l);if(T_&&T_.t==='csag'){digFloor(l);return true}if(T_&&/^u/.test(T_.t)){UN().act(l,T_);return true}if(l.at(x,y)>-.12&&digWall(l,o))return true}
  if(/^(seed|trim|glow)$/.test(tool)&&canPlant()&&first){if(!free(l,x,y))return l.cave;const id=tool==='glow'?G.glow.s:tool==='trim'?G.inv.trims.pop():curSeed();put(l,x,y,id,tool==='glow'?3:0);if(tool==='glow')spend();else{if(tool==='seed'&&!--G.inv.seeds[id])delete G.inv.seeds[id];UI.sig='';UI.bar()}m.sw=.12;return true}
  if(l.cave&&l.water[o.i]&&first&&typeof Water!=='undefined'&&Water.scoop&&/^(seed|hand|trim|glow)$/.test(tool)){if(Water.scoop(o)){m.sw=.3;m.swT=G.time;Juice.sound('fill')}return true}
  if(l.cave&&first&&digWall(l,o))return true;return !!l.cave},
 tick(l,dt){burnTick(l,dt);if((l.cave||l.dark)&&!scene)listen(l);if(pend&&!Space.to){const p=pend;pend=null;if((G.deep||null)===(p.s||null)&&p.f)p.f()}if(scene){ride(dt);return}if(UN())UN().tick(l,dt);const m=G.me;if(l.mouth&&v3(l)&&!Space.to){const dx=m.x-l.mouth[0]-.5,dy=m.y-l.mouth[1];if(ab(dx)<1.3&&dy<.42&&dy>-1.6&&m.vy<-.2)walkIn(l)}if(!l.cave)return;if(l.M&&m.y>l.M[1]&&!Space.to)up(l);if(m.mv&&wade(l,m.x,m.y)&&G.time-(S.wt||-9)>.34){S.wt=G.time;GL.ripple&&GL.ripple(m.x*TS,m.y*TS,.7);Juice.noise({f:700,d:.12,v:.05,q:.7})}},draw};
// ---------- joining on, once
let feel=0,tied=0;function tie(){if(tied)return;tied=1;const wrap=(o,k,f)=>{const was=o&&o[k];if(was)o[k]=function(...a){return f.call(this,was.bind(this),...a)}};
 wrap(Game,'move',(was,l,m,dx,dy)=>{if(scene&&m===G.me)return;return l.F?move(l,m,dx,dy):was(l,m,dx,dy)});
 wrap(Game,'chill',(was,l,m)=>scene&&m===G.me?0:l.cave?slow(l,m):was(l,m));
 wrap(Game,'free',(was,l,x,y)=>l.F?x>1&&y>1&&x<l.W-2&&y<l.H-2&&stand(l,x+.5,y+.72):was(l,x,y));
 wrap(Game,'click',(was,first)=>{if(scene)return;return was(first)});wrap(Game,'act',(was,o,only)=>{if(scene)return true;const l=L(),m=G.me;if(!l.cave&&!l.dark||!o)return was(o,only);feel=1;try{let q=o;if(only&&!Game.thing(o))for(const c of[l.E,l.X,l.M?0:l.drop])if(c&&hy(c[0]-m.x,(c[1]-m.y)*1.2)<2.6){const z={x:fl(c[0]),y:fl(c[1]),i:l.I(c[0],c[1]),wx:c[0],wy:c[1]};if(S.find(z,l)){q=z;break}}const r=was(q,only);return r||(only&&l.cave&&!l.shaft&&!(m.sw>0)?digWall(l,q):r)}finally{feel=0}});
 wrap(Plant,'trim',(was,i)=>{const l=G.land,s=SP(l.live[i]),r=was(i);if(sappy(s)){const x=i%l.W+.5,y=(i/l.W|0)+.9;ooze.push({x,y,t:G.time});if(ooze.length>12)ooze.shift();for(let k=0;k<5;k++)Juice.bit({x:x+(rnd()-.5)*.4,y,z:.7,vx:(rnd()-.5)*.5,vy:0,vz:.2,g:2.2,c:k%2?'#ffcf5a':'#e09a2c',w:1,l:1.1,e:.2})}return r});
 wrap(UI,'pick',function(was,k){const v=G.inv&&G.inv.trims;if(k==='trim'&&G.tool==='trim'&&v&&v.length>1){let n=v.length,t=v[n-1];do v.unshift(v.pop());while(--n&&v[v.length-1]===t);this.sig=''}return was(k)});
 if(typeof Season!=='undefined'&&Season.on)Season.on('strike',struck);
 wrap(Game,'useAt',function(was,o,tool,first=true){const l=L();if(scene)return;if(tool==='trim'&&first&&o&&kindle(l,o.wx,o.wy))return;if(tool==='torch'){if(first&&G.torch&&G.me.sw<=0&&hy(o.wx-G.me.x,o.wy-G.me.y)<2.6&&pk(l)&&(l.F?stand(l,o.wx,o.wy)&&!wade(l,o.wx,o.wy):!l.solid[o.i]&&!l.water[o.i])){(G.tor=G.tor||[]).push({p:pk(l),x:+o.wx.toFixed(2),y:+o.wy.toFixed(2),s:G.torch.s,left:G.torch.left});G.torch=null;G.me.sw=.2;G.me.swT=G.time;Juice.sound('plant');UI.sig='';UI.bar()}return}if((l.cave||l.dark)&&G.me.sw<=0&&o){if(l.cave&&tool!=='blade')this.face(o.wx,o.wy);if(tool!=='blade'&&S.use(l,o,tool,first))return}
  if(tool==='glow'){if(!l.deep&&G.glow&&first&&Plant.put(o.i,'trim',G.glow.s))spend();return}
  if(v3(l)){const q=near(l,o.wx,o.wy,2.3);if(q&&!['can','snips'].includes(tool)){if(!st(l,q.v).open)digPit(l,q);return}}return was(o,tool,first)});
 wrap(Game,'toTop',was=>{scene=pend=null;return was()});
 wrap(UI,'tools',was=>{const o=was(),g=G.glow,s=g&&g.n>0&&SP(g.s);if(s)o.push({k:'glow',ic:sprite('sp'+s.id,()=>A.sprig(s)),t:'',n:g.n});if(G.torch)o.push({k:'torch',ic:sprite('branch',A.branch),t:''});return o});
 wrap(UI,'clock',function(was){was();const l=L();if(l&&(l.cave||l.dark)){$('#dayt').textContent='Day '+G.day;$('#greent').textContent=''}});
 if(typeof Bag!=='undefined')void 0}
S.kit={space,bite,tiles,go,foot,beside,st,power};
return S})();
