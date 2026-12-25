const T=process.env.TAG||'x';module.exports=async({p,shot,ev,tap,log})=>{
await p.evaluate(()=>{window.pt=(x,y)=>{const k=GL.scale;return[(x*TS-Game.cam[0])*k,(y*TS-Game.cam[1])*k]};window.free1=(r0,r1,f)=>{const l=G.land,m=G.me;let b=null,bd=99;for(let y=-r1;y<=r1;y++)for(let x=-r1;x<=r1;x++){const X=(m.x|0)+x,Y=(m.y|0)+y,d=Math.hypot(x,y);if(d<r0||d>r1||!l.in(X,Y)||d>bd||!f(l,l.I(X,Y),X,Y))continue;const q=pt(X+.5,Y+.6);if(q[0]<30||q[1]<60||q[0]>innerWidth-30||q[1]>innerHeight-90)continue;const e=document.elementFromPoint(...q);if(e&&e.closest('#tuse,#tact,#ui button,#bar'))continue;bd=d;b=[X,Y,...q]}return b}});
const st=async n=>console.log(n,await ev(()=>JSON.stringify({day:G.day,hour:+G.hour.toFixed(1),sprig:G.sprig,tip:G.tip,tool:G.tool,slots:UI.slots.map(s=>s.k).join(),me:[+G.me.x.toFixed(1),+G.me.y.toFixed(1)],home:!!G.land.live[G.land.homeI],wet:+G.land.wet[G.land.homeI].toFixed(2),seeds:JSON.stringify(G.inv.seeds),trims:G.inv.trims.length,dirt:G.inv.dirt||0,deep:G.deep&&(G.deep.kind||1),story:!!document.querySelector('.story'),hint:document.querySelector('#hint')?.innerText})));
if(await ev(()=>!!document.querySelector('.maker'))){const b=await ev(()=>{const e=[...document.querySelectorAll('.maker button')].find(b=>/Begin/.test(b.textContent)),r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});await ev(()=>{Game.manual=false});await tap(...b);await p.waitForTimeout(2500);await shot(T+'s.png')}
await st('start');await shot(T+'0.png');
for(let k=0;k<14&&await ev(()=>!!document.querySelector('.story'));k++){await p.waitForTimeout(700);await tap(300,200);}
await ev(()=>{Game.manual=true;fast(5);run(.2)});await st('awake');await shot(T+'1.png');
if(await ev(()=>!G.sprig&&!G.tools)){console.log('NOT HOLDING');}
const go=async(name,f,r0,r1,s=5)=>{const q=await ev(([f,a,b])=>free1(a,b,eval(f)),[f,r0,r1]);if(!q){console.log(name,'no spot');return null}await tap(q[2],q[3]);await ev(s=>{fast(s-.2);run(.2)},s);await st(name+' '+q.map(v=>v|0));return q};
await go('plant','(l,i,x,y)=>Start.takes(l,i)',0,9,5);await shot(T+'2.png');
// water with the hands: find the spring or any pool
await ev(()=>{const l=G.land,w=l.spring;G.me.x=w[0]+.5;G.me.y=w[1]+2.4;for(let k=0;k<20&&(l.solid[l.I(G.me.x,G.me.y)]||l.water[l.I(G.me.x,G.me.y)]);k++)G.me.y+=.5;G.me.go=null;Game.cam=null;G.hour=9;run(1)});await shot(T+'3.png');
for(let k=0;k<3&&!await ev(()=>Water.hands&&Water.hands()||G.cup);k++)await go('scoop','(l,i,x,y)=>l.water[i]||Math.hypot(x-l.spring[0],y-l.spring[1])<1.5',0,7,4);
console.log('hands full',await ev(()=>JSON.stringify([Water.hands&&Water.hands(),G.cup])));
await ev(()=>{const l=G.land,x=l.homeI%l.W,y=l.homeI/l.W|0;for(const[a,b]of[[3,1],[-3,1],[0,3],[2,2],[0,-3]])if(Game.free(l,x+a,y+b)){G.me.x=x+a+.5;G.me.y=y+b+.5;break}G.me.go=null;Game.cam=null;run(.3)});
const h=await ev(()=>pt(G.land.homeI%G.land.W+.5,(G.land.homeI/G.land.W|0)+.6));await tap(h[0],h[1]);await ev(()=>{fast(4);run(.1)});await st('water plant');await shot(T+'4.png');
// digging by hand
for(let k=0;k<7;k++){const q=await ev(()=>{if(!window.DG){const q=free1(1.2,5,(l,i,x,y)=>!l.solid[i]&&!l.water[i]&&!l.can[i]&&!l.busy[i]&&!l.plots.has(i)&&!l.live[i]&&!Start.isWall(l,x,y));window.DG=q&&[q[0],q[1]]}return DG&&pt(DG[0]+.5,DG[1]+.6)});if(!q)break;await tap(q[0],q[1]);await ev(()=>{fast(1.1);run(.1)})}
console.log('dug',await ev(()=>{const l=G.land,i=l.I(...DG);return JSON.stringify([DG,l.soil[i],Water.of&&Object.keys(Water.of(l)).join()])}));await st('dig');await shot(T+'5.png');
// bed
await ev(()=>{G.hour=20;G.me.x=G.land.pod[0];G.me.y=G.land.pod[1]+2.2;G.me.go=null;Game.cam=null;run(1)});await shot(T+'6.png');
const b=await ev(()=>pt(G.land.pod[0],G.land.pod[1]-.3));await tap(b[0],b[1]);await ev(()=>{fast(8);run(.1)});await p.waitForTimeout(400);await ev(()=>run(3));await st('slept');
if(await ev(()=>G.day<2)){const a=await ev(()=>{const e=document.querySelector('#tact');const r=e.getBoundingClientRect();return e.classList.contains('on')&&[r.x+r.width/2,r.y+r.height/2]});console.log('act button',a);if(a){await tap(...a);await ev(()=>{fast(9);run(.1)});await st('slept by patch')}}
await ev(()=>{for(let d=0;d<4;d++){Game.newDay();G.hour=9}calm();const l=G.land;const x=l.homeI%l.W,y=l.homeI/l.W|0;for(const[a,b]of[[3,1],[-3,1],[0,3],[2,2],[0,-3]])if(Game.free(l,x+a,y+b)){G.me.x=x+a+.5;G.me.y=y+b+.5;break}G.me.go=null;Game.cam=null;run(.5)});
const h2=await ev(()=>pt(G.land.homeI%G.land.W+.5,(G.land.homeI/G.land.W|0)+.4));await tap(...h2);await ev(()=>{fast(5);run(.1)});await st('shake for seeds');
await go('sow','(l,i,x,y)=>Start.takes(l,i)',0,9,5);console.log('plots',await ev(()=>G.land.plots.size));await shot(T+'7.png');
}
