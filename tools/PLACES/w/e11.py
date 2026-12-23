D='/home/user/game-plan/one-plant-next/PLACES/'
def ed(f,subs):
    t=open(D+f).read()
    for a,b in subs:
        assert t.count(a)==1,(f,t.count(a),a[:90]);t=t.replace(a,b)
    open(D+f,'w').write(t)
ed('places.js',[
 ("for(const c of'GC')at(c).dress=()=>{};return P}}","""for(const c of'GC')at(c).dress=()=>{};return P},
 // everything hangs from the roof, out of reach of the water that came every spring. One lets it down
 market(P){const at=c=>P.rooms.find(q=>q.c===c),S=at('S'),y2=at('A').y,x=S.x+S.w+4;P.W=x+24;P.drop=S.h-6;S.pre=D.hall;S.dress=()=>{};
  Object.assign(at('O'),{x,y:24,w:14,h:11,pre:D.stall});P.rooms.push({c:'L',x,y:7,w:19,h:11,fl:'boards',f:[M.wood,M.wood,M.iron],wl:'blocks',w_:[M.stone2,M.wood,M.iron],pre:D.loft},{c:'K',x:x+3,y:43,w:17,h:26,wh:56,fl:'slab',wl:'blocks',w_:[M.stone2,C.silver,M.iron],pre:D.cold});at('A').pre=D.scale;
  P.j.push(['O','L'],['L','S',undefined,'winch'],['O','K'],['G','K',undefined,'cold']);P.lk.push(['L','winch','O>K']);P.steps=[['O','L'],['O','K']];
  const pl={S:{cut:(u,v)=>Math.min(u,1-u)+v<.16||Math.min(u,1-u)+1-v<.14,t:[[1,.75,6,9],[2,.15,8,7],[0,.3,4,4]],hue:4,big:['p_slab','p_lath','p_awn']},O:{cut:(u,v)=>u>.75&&v<.25,t:[[2,.8,4,3]],k:.4,hue:3},L:{cut:(u,v)=>v<.5-Math.min(u,1-u)*2,t:[[1,.8,3,4],[2,.35,4,2]],k:.5,hue:3},K:{cut:(u,v)=>u+v<.2||1-u+1-v<.24,t:[[1,.35,5,4],[0,.75,4,4]],k:.6,hue:1},A:{cut:(u,v)=>u<.16&&v>.55,t:[[2,.7,5,3],[1,.2,2,3]],k:.7,hue:3},M:{cut:(u,v)=>u>.85&&v>.5,t:[[0,.85,4,5],[2,.4,3,2]],k:.7,hue:3},B:{cut:(u,v)=>u+v<.25,t:[[1,.8,4,4]],k:.7,hue:4},G:{cut:(u,v)=>1-u+1-v<.3,t:[[0,.9,3,3]],k:.5,hue:2}};for(const c in pl)at(c).pl=pl[c];for(const c of'OLK')at(c).dress=()=>{};return P},
 // one walks under the water before one walks in it, and the deep end is the way on
 pool(P){const at=c=>P.rooms.find(q=>q.c===c),S=at('S'),x=S.x+S.w+5,o=S.pre,q=S.dress;P.W=x+34;P.drop=S.h-4;S.pre=(B,R)=>{B.pool(R.cx-14,R.y+8,28,9,1)};S.dress=(B,R)=>{const n=B.s.ob.length;q(B,R);B.s.ob=B.s.ob.filter((q,i)=>{if(i<n||!/^(chairL|ring|lockers|bench)$/.test(q.t)||hash2(q.x*3,q.y*7)>.6)return true;for(const i of q.solid||[])B.s.solid[i]=0;return false});B.re()};
  Object.assign(at('O'),{x:x+2,y:7,w:16,h:10,pre:D.lost,dress:()=>{}});P.rooms.push({c:'D',x,y:28,w:30,h:24,wh:92,fl:'tile',wl:'tiles',pre:D.deep,dress:()=>{}},{c:'U',x:x+1,y:62,w:28,h:9,wh:64,fl:'slab',f:[M.stone2,C.silver,M.iron],wl:'blocks',w_:[M.stone2,C.navy,M.iron],pre:D.below,dress:()=>{}});at('G').pre=D.boiler;at('G').dress=()=>{};P.H=Math.max(P.H,75);
  P.j=P.j.filter(j=>j[1]!=='O');P.j.push(['S','O'],['O','D'],['G','U'],['U','D'],['D','S',undefined,'deck']);P.lk.push(['O','root','O>D']);P.steps=[['O','D'],['U','D']];
  const pl={S:{cut:(u,v)=>u<.12&&v<.3||1-u<.1&&v>.75,t:[[0,.72,6,8],[2,.75,8,4],[1,.2,3,4]],k:.9,hue:1},O:{cut:(u,v)=>u<.2&&v<.35,t:[[2,.85,4,3],[0,.9,2,3]],k:.5,hue:3},D:{cut:(u,v)=>Math.min(u,1-u)+v*.7<.14,t:[[0,.85,4,5],[1,.3,3,3],[2,.55,4,2]],k:.6,hue:2},U:{cut:(u,v)=>u>.9&&v<.4,t:[[2,.2,4,3],[1,.9,3,4]],k:.35,hue:2},A:{cut:(u,v)=>u+1-v<.24,t:[[1,.15,3,4],[2,.6,4,2]],k:.7,hue:3},M:{cut:(u,v)=>u<.16&&v<.45,t:[[2,.8,5,4]],k:.7,hue:2},B:{cut:(u,v)=>1-u+1-v<.26,t:[[0,.8,3,4],[3,.1,2,3]],k:.7,hue:4},G:{cut:(u,v)=>u<.12&&v>.6,t:[[1,.9,3,3]],k:.5,hue:3}};for(const c in pl)at(c).pl=pl[c];return P}}"""),
 # lanes for winch room etc
 ("// where it runs now: 0 to 3","""// the winch in the loft: five turns, and all that hangs in the hall comes down, and with it the lift to the cellar
const winch=K=>(R,d)=>{const{B,res}=K;let q=null;for(const[a,b]of[[0,4],[-1,4],[1,4],[0,5],[-2,5],[2,5],[-3,4],[3,4]])if(!q)q=B.put('p_winch',0,R.cx+a-2,R.y+b,4,1,{keep:1,job:'winch',n:0});if(!q)return false;res(q.x-3,q.y,6,2);R.src=q;d.why='';return true};
// where it runs now: 0 to 3"""),
 ("function puzzles(PZ,K){const{B,s,res}=K;","function puzzles(PZ,K){const{B,s,res}=K;PZ.winch=winch(K);"),
 ("const DO={\n","""const DO={
 winch(s,q){const m=me(),R=s.rooms[q.rm];if(m.sw>.05||R.done||q.n>=5)return;m.sw=.3;m.swT=T();q.n++;q.at=T();Juice.sound('creak');Juice.shake(.4+q.n*.25);if(q.n<5)return;s.v.let=1;s.fall=T()+(s.dark?.3:1.2);if(!s.dark)Ruins.look(s,[{x:s.by.S.cx,y:s.by.S.cy,go:1.1,hold:3.6}]);Vaults._.solve(s,R)},
 // a net of seed, hung up dry by somebody long ago
 net(s,q){const m=me();if(m.sw>.05)return;m.sw=.3;m.swT=T();q.at=T();if(!s.v.let||s.fall!==-1)return Juice.sound('no');q.n=(q.n||0)+1;Juice.sound('snip');Juice.shake(.4);if(q.n<3)return;q.v=1;s.v.haul=1;Juice.sound('reveal',1);gift(s,'sweet','seed',5,q.x,q.y+.4);save()},
 // the plug wheel: four turns, and the deep water goes
 drain(s,q){const m=me();if(q.v||m.sw>.05)return;m.sw=.3;m.swT=T();q.n=(q.n||0)+1;q.at=T();Juice.sound('creak');Juice.shake(.4+q.n*.25);if(q.n<4)return;q.v=1;s.v.drain=1;s.sink=T()+(s.dark?0:.8);Juice.sound('fill');const p=s.deep_;if(!s.dark)Ruins.look(s,[{x:p[0]+p[2]/2,y:p[1]+p[3]/2+2,go:.9,hold:5}]);save()},
 // what shone at the bottom
 lum(s,q){const m=me();if(m.sw>.05)return;m.sw=.3;m.swT=T();q.at=T();if(q.v)return;q.v=1;s.v.haul=1;Juice.sound('snip');Juice.sound('bloom');gift(s,'glow','trim',3,q.x,q.y+.6);save()},
"""),
 ("// straight up into the light,","""// a plant nobody has up there yet
function gift(s,g,k,n,x,y){const p=SP(G.species[0].id),q=makeSpecies(p,{g:GENES[g]?g:'water',part:GENES[g]?GENES[g].parts[0]:'leaves',when:'always',seed:s.v.seed%99991});if(typeof Muse!=='undefined'&&Muse.book)try{Muse.book({g,part:q.genes[0].part,when:'always'})}catch(e){}const a=addSpecies(q)||q;for(let i=0;i<n;i++)Drops.add(k,x+(rnd()-.5)*1.4,y+rnd()*.4,{id:(a.id||q.id)})}
// straight up into the light,"""),
 ("const NAMES={","const NAMES={winch:q=>['',q.n>=5?'':'Turn it'],net:q=>['',q.v?'':'Pull'],drain:q=>['',q.v?'':'Turn it'],lum:q=>['',q.v?'':'Cut a piece'],"),
 ("if(q.job==='lid'&&v.back)q.v=1}","if(q.job==='lid'&&v.back)q.v=1;if(q.job==='winch'&&v.let)q.n=5;if(q.job==='drain'&&v.drain){q.v=1;q.n=4}if((q.job==='net'||q.job==='lum')&&v.haul)q.v=1}\n if(v.th==='market'){s.fall=v.let?-1:0;for(const q of s.ob)if(q.t==='p_load'){q.sol=q.solid;if(!v.let){for(const i of q.solid)s.solid[i]=0;q.solid=[]}}}\n if(v.th==='pool'&&s.deep_){const p=s.deep_;s.rim=new Uint8Array(s.N);for(let y=0;y<p[3];y++)for(let x=0;x<p[2];x++){const i=s.I(p[0]+x,p[1]+y),e=x===0||y===0||x===p[2]-1||y===p[3]-1,st=x>=p[2]-5&&x<=p[2]-3;if(e&&!(st&&y===p[3]-1))s.rim[i]=1;if(v.drain)s.water[i]=0}}"),
 ("block:(l,x,y)=>!!(","block:(l,x,y)=>!!(l.rim&&l.v.drain&&l.in(x,y)&&l.rim[l.I(x,y)])||!!("),
 (" for(const q of s.ob)if(q.up_)",""" // the loads: down in three seconds, each at its own pace, and then they stand in the way like anything else
 if(s.fall>0&&T()>s.fall+4){s.fall=-1;for(const q of s.ob)if(q.t==='p_load'){q.solid=q.sol;for(const i of q.solid)s.solid[i]=1}const m=me();for(let k=1;s.solid[s.I(m.x,m.y)]&&k<5;k++)if(!s.solid[s.I(m.x,m.y+k)])m.y+=k}
 if(s.fall>0)for(const q of s.ob)if(q.t==='p_load'&&!q.hit&&hang(s,q)<=0){q.hit=1;Juice.sound('stone');Juice.shake(1.6);if(!s.dark)Juice.dust(q.x,q.y,18,'#b8a890')}
 if(s.sink>0&&T()>s.sink+4){s.sink=-1;const p=s.deep_;for(let y=0;y<p[3];y++)for(let x=0;x<p[2];x++)s.water[s.I(p[0]+x,p[1]+y)]=0;s.dirty=true;Juice.sound('pour')}
 for(const q of s.ob)if(q.up_)"""),
 ("// ---------- things one does\n","// how high a load still hangs, in pixels\nconst hang=(s,q)=>s.fall===-1?0:s.fall>0?Math.max(0,q.ht*(1-Math.pow(clamp((T()-s.fall-q.dl)/2.2),2))):q.ht;\n// ---------- things one does\n"),
 ("puzzles,flow,","puzzles,flow,hang,"),
 ("if(R===s.by.S)T_.push","if(R===s.by.S)T_.push") if False else ("const spare=(R,x,y)=>","const dp=s.deep_,spare=(R,x,y)=>dp&&R.c==='D'&&x>=dp[0]-1&&x<=dp[0]+dp[2]&&y>=dp[1]-1&&y<=dp[1]+dp[3]+1||s.v.cap&&R===s.by.G&&Math.abs(x-R.cx)<7&&y<=R.y+7||"),
])
