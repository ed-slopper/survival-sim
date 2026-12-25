globalThis.look=(R=15,V=8)=>J(`(()=>{const l=L(),m=G.me,X=Math.floor(m.x),Y=Math.floor(m.y);let o='d'+G.day+' h'+G.hour.toFixed(1)+' me '+m.x.toFixed(1)+','+m.y.toFixed(1)+(G.deep?' BELOW':'')+' tool '+G.tool+'\\n';const F=new Set((l.finds||[]).map(f=>l.I(f.x,f.y)));
for(let b=-${V};b<=${V};b++){let s='';for(let a=-${R};a<=${R};a++){if(!l.in(X+a,Y+b)){s+=' ';continue}const i=l.I(X+a,Y+b);s+=!a&&!b?'@':F.has(i)?'?':l.water[i]?'~':l.can&&l.can[i]?'v':l.solid[i]?'#':l.plots&&l.plots.has(i)?'o':l.live&&l.live[i]?'p':'.'}o+=s+'\\n'}
const n={};for(const p of l.props||[])if(Math.abs(p.x-m.x)<${R}&&Math.abs(p.y-m.y)<${V})(n[p.t]=n[p.t]||[]).push(p.x.toFixed(0)+','+p.y.toFixed(0));for(const p of l.marks||[])if(Math.abs(p.x-m.x)<${R}&&Math.abs(p.y-m.y)<${V})(n['m:'+p.t]=n['m:'+p.t]||[]).push(p.x.toFixed(0)+','+p.y.toFixed(0));
for(const k in n)o+=k+': '+n[k].slice(0,8).join(' ')+(n[k].length>8?' +'+(n[k].length-8):'')+'\\n';return o})()`);
globalThis.hold=async(k,s)=>{for(const q of k)J(`keys['${q}']=1`);await w(s);for(const q of k)J(`keys['${q}']=0`);await f(3)};
globalThis.say=()=>{const a=[...new Set(XLOG.splice(0))];if(a.length)console.log(a.join('\n'))};
// what a slow sweep of the mouse over the visible screen would name
globalThis.hover=(R=15,V=8)=>J(`(()=>{const l=L(),m=G.me,X=Math.floor(m.x),Y=Math.floor(m.y),n={},T0=UI.near,mv=mouse.moved;let got=null;UI.near=function(...a){got=a};const ov=Game.over,hi=Game.hi,ht=Game.ht;
for(let b=-${V};b<=${V};b++)for(let a=-${R};a<=${R};a++){const x=X+a,y=Y+b;if(!l.in(x,y))continue;const i=l.I(x,y);Game.over={x,y,i,wx:x+.5,wy:y+.6};Game.hi=i;Game.ht=-9;mouse.moved=performance.now();got=null;try{Game.hover()}catch(e){got=['ERR '+e.message]}if(got&&got[0]){const k=got.filter(q=>typeof q==='string').join(' | ');(n[k]=n[k]||[]).push(x+','+y)}}
UI.near=T0;Game.over=ov;Game.hi=hi;Game.ht=ht;return Object.entries(n).map(([k,v])=>'  '+k+' @ '+v.slice(0,3).join(' ')+(v.length>3?' x'+v.length:'')).join('\\n')})()`);
// walking by clicks on bare ground, screen by screen
globalThis.go=async(x,y,n=30)=>{while(n--){const mx=J('G.me.x'),my=J('G.me.y'),d=Math.hypot(x-mx,y-my);if(d<1.6)return true;const s=Math.min(1,10/d),a=await at(Math.floor(mx+(x-mx)*s),Math.floor(my+(y-my)*s),'');if(Math.hypot(a[0]-mx,a[1]-my)<.5)return[a,'stuck']}return'far'};
globalThis.see=(a,b)=>console.log(look(a,b)+hover(a||15,b||8));
