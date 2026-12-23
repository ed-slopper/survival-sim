'use strict';
// ---------- grass. Looks after itself: grows, seeds, gives way, and changes where kinds meet and by what a place asks of it. Nothing here is on a date.
// l.gk which kind (0 none), l.gh how high. Kept in land.ex.gr. G.gk = the kinds [name, traits, parents, day]. G.inv.gs grass seed, G.inv.hay
// Loads after herd.js, before main.js. A layer of Land.green: Land.count takes it in, the ground shader (gl.js, dG) draws it
const Grass=(()=>{
const{min,max,floor,round,abs,hypot}=Math,P=Land.prototype,TH=.5,BLADE=.06;
// a kind is twelve digits: food, growing back, height, spread, stands dry, cold, shade, salt, feet; then colour, form (0 fine 1 broad 2 tufts 3 stiff), seed heads
const T={food:0,grow:1,tall:2,run:3,dry:4,cold:5,shade:6,salt:7,feet:8,hue:9,form:10,head:11},
BASE=['444433224001','365522321312','323286233422','334326252123','222428142532','443425814710'],PLACE=['','wet','dry','salt','cold','shade'],
FIRST=[['Butter','Cream','Mead'],['Quick','April','Lark'],['Heron','Steeple','Long'],['Wander','Thread','Rover'],['Dust','Chalk','Ember'],['Rime','Winter','Owl'],['Eaves','Vault','Moss'],['Tide','Shore','Gull'],['Drover','Path','Heel']],
LAST=[['hair','bent','silk'],['ribbon','flag','blade'],['tussock','knot','cushion'],['reed','quill','spear']];
const tr=k=>{const q=G.gk[k-1];return q._||Object.defineProperty(q,'_',{value:[...q[1]].map(Number)})._},kinds=()=>G.gk||(G.gk=BASE.map((t,i)=>[['Common grass','Bank ribbon','Dust tussock','Tide tussock','Rime tussock','Eaves bent'][i],t,0,0]));
const name=t=>{const o=t.slice(0,9).map((v,i)=>[v-(i==3?3:i<4?1:0)+rnd()*2,i]).sort((a,b)=>b[0]-a[0]),used=new Set(G.gk.map(k=>k[0]));for(let n=0;n<40;n++){const s=R.pick(FIRST[o[min(2,n>>3)][1]])+' '+R.pick(LAST[t[10]]);if(!used.has(s))return s}return'Grass '+(G.gk.length+1)};
// a new kind, unless one just like it is already there
const born=(t,a,b)=>{const K=kinds();let s=1e9,at=0;K.forEach((q,i)=>{const d=tr(i+1).reduce((n,v,j)=>n+(j<9?abs(v-t[j]):j==10&&v!=t[j]?2:0),0);if(d<s){s=d;at=i+1}});if(s<3)return at;if(K.length>250)return a;K.push([name(t),t.join(''),b&&b!=a?[a,b]:[a],G.day]);return K.length};
const ask=(l,i)=>[4,5,6,7].map((n,j)=>[n,(j?l.need[[2,3,1][j-1]][i]-.16:l.need[0][i]-l.wet[i]*.5-l.soil[i]*.2-.4)]);
// two kinds make a third: each trait from one of them, one thing a step further, and that is what the place asks for if it asks
const cross=(l,i,a,b)=>{const A=tr(a),B=tr(b),t=A.map((v,j)=>rnd()<.5?v:B[j]),q=ask(l,i).sort((x,y)=>y[1]-x[1])[0],w=q[1]>.12&&rnd()<.7?q[0]:l.worn[i]>90?8:l.soil[i]>.75&&rnd()<.5?0:R.int(9);t[w]=min(9,t[w]+1+R.int(2));if(rnd()<.6){const z=R.int(9);if(z!=w)t[z]=max(0,t[z]-1)}if(rnd()<.25)t[9]=R.int(8);if(rnd()<.12)t[10]=R.int(4);if(rnd()<.2)t[11]=1+R.int(4);return born(t,a,b)};
// how well a kind stands here, 0 to 1
const fit=(l,i,t)=>{const n=l.need,s=l.soil[i];if(s<.12)return 0;let m=0,v=n[0][i]-l.wet[i]*.5-s*.25-.42-t[4]*.055;if(v>0)m+=v;v=n[2][i]-.16-t[5]*.085;if(v>0)m+=v;v=n[3][i]-.16-t[6]*.085;if(v>0)m+=v;v=n[1][i]-.16-t[7]*.085;if(v>0)m+=v;return clamp(1.1-m*2.4)};
const open=(l,i)=>!l.solid[i]&&!l.can[i]&&!l.water[i]&&!l.floor[i]&&!l.busy[i]&&!l.keep[i]&&!l.plots.has(i);
const native=(l,i)=>{const q=ask(l,i).sort((a,b)=>b[1]-a[1])[0];return l.wet[i]>.5?2:q[1]>.1?{4:3,7:4,5:5,6:6}[q[0]]:1};
const top=(l,i,t,u)=>255*(.3+.07*t[2])*(.45+.55*u)*(.6+.4*l.soil[i])*(l.live[i]?.4:1)*(l.worn[i]>90?.3+.07*t[8]:1),season=l=>{try{return Season.at(l).season}catch(e){return 1}};
const real=l=>l instanceof Land&&!l.deep&&!l.kind;
// ---- kept small: runs of kinds, then four bits of height for each tile that has any
const pack=l=>{const k=l.gk,o=[],h=[];let n=0;for(let i=0;i<l.N;i+=n){n=1;while(n<255&&k[i+n]===k[i]&&i+n<l.N)n++;o.push(k[i],n)}for(let i=0;i<l.N;i++)if(k[i])h.push(l.gh[i]>>4);const b=new Uint8Array(h.length+1>>1);h.forEach((v,i)=>b[i>>1]|=v<<(i&1)*4);const s=a=>btoa(a.reduce((q,v)=>q+String.fromCharCode(v),''));return[s(o),s(b)]};
const init=l=>{kinds();const x=l.ex=l.ex||{},g=x.gr;l.gk=new Uint8Array(l.N);l.gh=new Uint8Array(l.N);l.gd=1;
 if(g&&g.k){const s=a=>Uint8Array.from(atob(a),c=>c.charCodeAt(0)),o=s(g.k[0]),b=s(g.k[1]);let i=0,n=0;for(let j=0;j<o.length;j+=2){l.gk.fill(o[j]<=G.gk.length?o[j]:1,i,i+o[j+1]);i+=o[j+1]}for(i=0;i<l.N;i++)if(l.gk[i]){l.gh[i]=(b[n>>1]>>(n&1)*4&15)*16+8;n++}}
 else{x.gr={y:[]};// a garden from before there was grass: it stands between what already grows
  if(l.pop>30)for(let i=0;i<l.N;i++)if(l.green[i]>.12&&!l.live[i]&&open(l,i)&&l.soil[i]>.2&&vnoise(i%l.W/3,(i/l.W|0)/3)>.4){l.gk[i]=native(l,i);l.gh[i]=60+R.int(70)}}return l};
const has=l=>real(l)&&(l.gk||typeof G!=='undefined'&&G.lands&&G.lands.includes(l)&&init(l));
// ---- one breath: up, outward, and now and then something new
const near=[1,-1,0,0,1,1,-1,-1,0,0,1,-1,1,-1,1,-1];
const grow=(l,b)=>{for(const _ of growG(l,b));};
const growG=function*(l,b=1){if(!has(l))return;const{W,N,gk,gh,live}=l,ss=season(l),yr=[1.3,1,.6,.1][ss],add=[];
 for(let i=W+1;i<N-W-1;i++){if(i%5000===4999)yield;const k=gk[i];if(!k)continue;if(!open(l,i)){gk[i]=0;continue}const t=tr(k),u=fit(l,i,t),hm=top(l,i,t,u),h=gh[i],y=ss==3?.05+t[5]*.05:yr;
  if(u<.15&&rnd()<.05*b){gk[i]=0;continue}if(h<hm)gh[i]=min(hm,h+(3+t[1])*(.35+h/hm)*b*y*(l.wet[i]>.3||l.rain?1.4:1)*(.4+u)+rnd());else if(h>hm+6)gh[i]-=2;
  if(l.soil[i]<.6)l.soil[i]+=.004*b;
  if(h<hm*.6||rnd()>(.004+.0035*t[3])*Grass.RUN*b*yr*(l.wet[i]>.35?1.7:1)*(live[i]?1.3:1))continue;
  const r=R.int(8),far=rnd()<.04?3:1,j=i+(near[r]+near[r+8]*W)*far;if(j<W||j>=N-W||!open(l,j)||live[j]&&l.age[j]>9)continue;let q=0;for(let z=0;z<8;z++){const o=gk[j+near[z]+near[z+8]*W];if(o&&o!==k)q=o}
  const c=gk[j],f=fit(l,j,t);if(f<.3&&rnd()<.8)continue;if(c===k)continue;if(c&&!(f>fit(l,j,tr(c))+.06||t[3]+t[1]>tr(c)[3]+tr(c)[1]+1&&gh[j]<70))continue;
  add.push(j,rnd()<(q?.05:f<.6?.02:.003)?cross(l,j,k,q||k):k)}
 for(let q=0;q<add.length;q+=2){if(!gk[add[q]])gh[add[q]]=8;gk[add[q]]=add[q+1]}
 // the mud is full of old seed. Where life has loosened it, a blade comes up by itself
 for(let n=.03*Math.sqrt(l.pop||0)*Grass.RUN*b*yr;n>0;n--)if(rnd()<n){for(let z=0;z<30;z++){const i=l.I(2+R.int(W-4),2+R.int(l.H-4));if(!gk[i]&&!live[i]&&l.green[i]>.04&&l.soil[i]>.3&&open(l,i)){gk[i]=native(l,i);gh[i]=8;break}}}l.gd=1};
const seed0=l=>{const w=l._gw||(l._gw=new Uint16Array(l.N));w.set(l.live)},seedG=function*(l,b){const w=l._gw;for(let i=0;i<l.N;i++){if(i%20000===19999)yield;if(l.live[i]&&!w[i]&&l.age[i]<10&&l.root[i]<21&&i!==l.homeI&&!l.plots.has(i)&&rnd()>Soil.holds(l,i)){l.live[i]=0;if(rnd()<BLADE&&!l.gk[i]&&open(l,i)){l.gk[i]=native(l,i);l.gh[i]=8}}else if(l.live[i]&&!w[i]&&l.age[i]<10&&l.root[i]<21&&i!==l.homeI&&!l.plots.has(i)&&rnd()<(l.gk[i]&&l.gh[i]>(l.v3?14:70)?(l.v3?.985:.85):Grass.THIN-(l.v3?-.2:0))){l.live[i]=0;if(!l.gk[i]&&open(l,i)&&rnd()<.75){let k=0;for(let z=0;z<8;z++)k=l.gk[i+near[z]+near[z+8]*l.W]||k;l.gk[i]=k||native(l,i);l.gh[i]=8}}}yield;yield*growG(l,b);yield};P.grass0=function(){if(!has(this))return 0;seed0(this);return 1};P.grassG=function(b=1){return seedG(this,b)};
const step=P.step;P.step=function(b=1){if(typeof Game==='undefined'||Game.demo||!has(this))return step.call(this,b);const w=this._gw||(this._gw=new Uint16Array(this.N));w.set(this.live);const r=step.call(this,b);
 // what seeds itself is as often grass as it is a plant. What somebody planted stays what it is
 for(let i=0;i<this.N;i++)if(this.live[i]&&!w[i]&&this.age[i]<10&&this.root[i]<21&&i!==this.homeI&&!this.plots.has(i)&&rnd()>Soil.holds(this,i)){this.live[i]=0;if(rnd()<BLADE&&!this.gk[i]&&open(this,i)){this.gk[i]=native(this,i);this.gh[i]=8}}else if(this.live[i]&&!w[i]&&this.age[i]<10&&this.root[i]<21&&i!==this.homeI&&!this.plots.has(i)&&rnd()<(this.gk[i]&&this.gh[i]>(this.v3?14:70)?(this.v3?.985:.85):Grass.THIN-(this.v3?-.2:0))){this.live[i]=0;if(!this.gk[i]&&open(this,i)&&rnd()<.75){let k=0;for(let z=0;z<8;z++)k=this.gk[i+near[z]+near[z+8]*this.W]||k;this.gk[i]=k||native(this,i);this.gh[i]=8}}
 grow(this,b);this.count();return r};
const count=P.count;P.count=function(){const r=count.call(this);if(!this.gk)return r;const{W,N,gk,gh,green:g}=this,w=this._gr||(this._gr=new Float32Array(N));const H=this.H,hs=this._grr||(this._grr=new Uint8Array(H));let c=0;for(let y=0;y<H;y++){let v=0;for(let i=y*W,e=i+W;i<e;i++){if(gk[i]){v=1;w[i]=.4+min(.6,gh[i]/70);if(!this.live[i])c++}else w[i]=0}hs[y]=v}
 for(let y=1;y<H-1;y++)if(hs[y]||hs[y-1]||hs[y+1])for(let i=y*W+1,e=i+W-2;i<e;i++){if(!(w[i]||w[i-1]||w[i+1]||w[i-W]||w[i+W]))continue;const v=(w[i]*2.2+w[i-1]+w[i+1]+w[i-W]+w[i+W]+(w[i-W-1]+w[i-W+1]+w[i+W-1]+w[i+W+1])*.5)/5;g[i]=min(1,max(g[i],v,g[i]*.8+v*.6))}this.gn=c;this.part=Soil.life(this,(this.pop+c)/this.ok);this.peak=max(this.peak,this.part);return r};
// ---- for the card: colour, height, form, seed heads
const ripe=(l,i)=>l.gk&&l.gk[i]&&l.gh[i]>top(l,i,tr(l.gk[i]),1)*.72&&l.gh[i]>70&&season(l)<3&&!(l.live[i]&&l.age[i]>9);
const send=l=>{l.gd=0;const N=l.N,a=l.tG||(l.tG=new Uint8Array(N*4));for(let i=0,k=0;i<N;i++,k+=4){const g=l.gk[i];if(!g){a[k+1]=0;continue}const t=tr(g);a[k]=t[9];a[k+1]=max(1,l.gh[i]);a[k+2]=t[10];a[k+3]=ripe(l,i)?t[11]:0}GL.data('dG',l.W,l.H,a)};
const up=P.upload,NO=new Uint8Array(4);P.upload=function(){const r=up.call(this);if(has(this))send(this);else GL.data('dG',1,1,NO);return r};
// ---- eating. An animal takes the best near it; bitten to the root again and again it leaves bare earth
const BIG={horse:[42,9],cow:[42,9],donkey:[36,7],sheep:[26,6],goat:[26,6],pig:[20,3]};
// a grown plant over the grass keeps it from them
const bare=(l,i)=>l.gk&&l.gk[i]&&!(l.live[i]&&l.age[i]>9),lure=(l,i)=>bare(l,i)?.25+tr(l.gk[i])[0]*.1*min(1,l.gh[i]/70):l.green[i]*.6;
const bite=(l,i,a)=>{const k=l.gk&&l.gk[i],B=BIG[a.k];if(!B||!bare(l,i))return 0;const t=tr(k),h=l.gh[i],n=min(B[0],max(0,h-26));if(a.gD!==G.day){a.gD=G.day;a.gn=a.gs=0}a.gn++;if(n>8){l.gh[i]=h-n;a.gs+=(.35+t[0]*.075)*min(1,n/18);if(rnd()<.3)a.gi=k}else{l.gh[i]=max(0,h-(13-t[8]));a.gs+=.1;if(l.gh[i]<4){l.gk[i]=0;l.gh[i]=0;l.dirtyCount=1}}l.gd=1;return 1};
const fine=a=>a.w===undefined?1:a.w;
const morning=l=>{if(!has(l)||!real(l))return;const x=l.ex.gr,H=typeof Herd!=='undefined'&&l.ex.herd?l.ex.herd:{a:[],d:[]},W=l.W;
 // dung: comes back thicker, and what comes back may be a richer kind
 for(const e of H.d)if(e.d<G.day)for(let z=0;z<9;z++){const i=l.I(e.x,e.y)+(z<8?near[z]+near[z+8]*W:0),k=l.gk[i];if(k){l.gh[i]=min(250,l.gh[i]+16);if(rnd()<.004)l.gk[i]=cross(l,i,k,k)}else if(rnd()<.05&&open(l,i)&&!l.live[i]&&l.soil[i]>.2){l.gk[i]=native(l,i);l.gh[i]=20}}
 for(const a of H.a){const B=BIG[a.k];if(!B)continue;const D=G.day-1;let n=a.gD===D?a.gn:0,s=a.gD===D?a.gs:0;
  // hours nobody saw. Hay stands in where the meadow is short
  for(let m=0;n<B[1]&&m<B[1]*2;m++){let b=0,v=.3;for(let z=0;z<8;z++){const X=a.x+(rnd()-.5)*(13+m),Y=a.y+(rnd()-.5)*(10+m),i=l.I(X,Y);if(l.in(X,Y)&&bare(l,i)&&l.gh[i]>45&&lure(l,i)>v){v=lure(l,i);b=i}}if(b){a.gD=G.day;a.gn=a.gs=0;bite(l,b,a);s+=a.gs;n++;continue}const p=x.y.find(p=>p[3]>0&&hypot(p[0]-a.x,p[1]-a.y)<16);if(p){p[3]-=.25;s+=.3+tr(p[2])[0]*.06;n++;a.gi=p[2]}else if(m>B[1]){s+=.3*l.green[l.I(a.x,a.y)];n++}}
  a.gn=a.gs=0;a.gD=G.day;a.ga=lerp(a.ga===undefined?.45:a.ga,s/B[1],.22);const w=a.ga<.2?0:a.ga<.46?1:a.ga<.62?2:3,was=fine(a);if(w!==was){a.w=was+Math.sign(w-was);const q=Herd.state(a);q.g=null}
  const t=a.gi&&a.gi<=G.gk.length?tr(a.gi):0,c=[.86,1,1.06,1.12][fine(a)];a.co=[0,1,2].map(j=>round((c+(t&&a.w>1?[[0,0,0],[-.03,0,.05],[.05,.02,-.05],[.02,.03,.05],[-.02,.03,0],[.07,-.01,-.03],[.03,-.02,.05],[.02,.04,-.04]][t[9]][j]:0))*100)/100);
  if(a.w>1){if(rnd()<.045*a.w){a.fn=max(a.fn||0,2);a.fd=G.day}if(a.tr<45)a.tr+=.5*(a.w-1)}else if(a.w===0&&a.tr>15)a.tr-=.4;
  if(a.b===G.day&&a.mu&&!a.gb){a.gb=1;const m=H.a.find(q=>q.id===a.mu);if(m&&m.w!==undefined){a.z=clamp(round((a.z+.03*(m.w-1))*25)/25,.86,1.2);a.tm=clamp(a.tm-.05*(m.w-1),.05,.95);a.ga=m.ga;a.w=m.w;a.gi=m.gi}}}
 x.y=x.y.filter(p=>(p[3]-=.02)>0)};
// ---- the hands. Shears cut it: hay, and the seed if it stood ripe. Seed is sown and hay is laid by pointing at the ground
const inv=()=>{const v=G.inv;v.gs=v.gs||{};return v},sel=()=>{const s=inv().gs;if(!(s[G.gsel]>0))G.gsel=+Object.keys(s).find(k=>s[k]>0)||0;return G.gsel};
const pluck=(l,i,cut)=>{const k=l.gk[i],h=l.gh[i],r=ripe(l,i),v=inv(),x=i%l.W+.5,y=(i/l.W|0)+.7;if(!k||!cut&&!r||h<48)return 0;if(r){let c=k;for(let z=0;z<8;z++){const o=l.gk[i+near[z]+near[z+8]*l.W];// what blew over from next door
  if(o&&o!==k&&rnd()<.06)c=cross(l,i,k,o)}v.gs[c]=(v.gs[c]||0)+2;G.gsel=c}if(cut){v.hay=min(99,(v.hay||0)+(h>120?2:1));v.hk=k;l.gh[i]=30}else l.gh[i]=h*.68;l.gd=1;G.me.sw=.2;Juice.leaves(x,y,7,l.L.grass);Juice.sound(cut?'snip':'pick',2);UI.sig='';return 1};
const use=(o,tool,first)=>{const l=L(),i=o.i,m=G.me;if(l!==G.land||!has(l))return 0;const g=l.gk[i],pl=l.live[i]&&l.age[i]>9;
 if(tool==='snips'&&!pl&&g){Game.lastT===i&&!first||pluck(l,i,1);return 1}if(tool==='hand'&&!pl&&g&&first)return pluck(l,i);
 if(tool==='gseed'||tool==='hay'){if(Game.lastT===i&&!first)return 1;const v=inv(),k=tool==='hay'?v.hk:sel();if(!open(l,i)||pl||tool==='gseed'&&(!k||l.soil[i]<.12||g===k)){if(first)Juice.sound('no');return 1}
  if(tool==='hay'){if(!v.hay)return 1;const p=l.ex.gr.y.find(p=>hypot(p[0]-o.x-.5,p[1]-o.y-.7)<1);if(p){p[3]++;p[2]=k}else l.ex.gr.y.push([o.x+.5,o.y+.7,k||1,1]);v.hay--}
  else{v.gs[k]--;l.gk[i]=k;l.gh[i]=12;l.live[i]=0;for(let z=0;z<4;z++){const j=i+near[z]+near[z+8]*l.W;if(rnd()<.4&&!l.gk[j]&&!l.live[j]&&open(l,j)&&l.soil[j]>.12){l.gk[j]=k;l.gh[j]=9}}l.count();l.dirty=true}
  m.sw=.12;Juice.sound('plant');Juice.dust(o.x+.5,o.y+.6,3,l.L.dirt[3]);UI.sig='';return 1}
 if(tool==='shovel'&&g&&!pl){l.gk[i]=0;l.gh[i]=0;l.soil[i]=min(1,l.soil[i]+.05);l.count();l.dirty=true}return 0};
const wrap=(o,n,f)=>{const w=o[n];o[n]=function(...a){return f.call(this,(...b)=>w&&w.apply(this,b.length?b:a),...a)}};
const sheaf=c=>mk(20,20,p=>{for(let i=0;i<7;i++)p.stroke([[10+(i-3)*.7,17],[10+(i-3)*.5,11],[10+(i-3)*2.3,3+i%2*2]],1.2,.7,ramp(c,.5,.55),{z:i%3});p.stroke([[7,11.5],[13,11.5]],1.1,1.1,M.wood,{z:9})}),
grain=t=>mk(20,20,p=>{const m=ramp([95,170,48,150,120,18,280,75][t[9]],.42,.56);p.stroke([[9,18],[10,9],[13,3]],.8,.5,m,{});for(let i=0;i<6;i++)p.ball(12.6-i*.6+(i%2?2:-2),4+i*1.7,1.5,1.9,m,{z:i,t:.4})});
let tied=0,ut=0;const tie=()=>{if(tied)return;tied=1;
 wrap(Game,'useAt',function(w,o,tool,first=true){if(G.me.sw>0||!o)return;if(['snips','hand','gseed','hay'].includes(tool)&&!L().deep)this.face(o.x+.5,o.y+.6);if(use(o,tool,first)){this.lastT=o.i;return}return w()});
 wrap(Game,'act',function(w,o,only){if(w())return true;const l=G.land;if(!only&&G.tool!==''||!o||L()!==l||!ripe(l,o.i))return false;if(this.reach(o.x+.5,o.y+.7))pluck(l,o.i);else this.walk(o,o.x+.5,o.y+.9);return true});
 wrap(Game,'save',function(w){if(!this.demo&&G.lands)for(const l of G.lands)if(l.gk)l.ex.gr.k=pack(l);return w()});
 wrap(UI,'tools',w=>{const r=w(),v=inv(),k=sel(),at=1+r.findIndex(q=>q.k==='seed'),o=[];if(k&&k<=G.gk.length){const t=tr(k);o.push({k:'gseed',ic:Atlas.get('i_gs'+t[9],()=>grain(t)),t:G.gk[k-1][0]+' seed',n:v.gs[k]})}if(v.hay)o.push({k:'hay',ic:Atlas.get('i_hay',()=>sheaf(46)),t:'Hay',n:v.hay});if(o[0])r.splice(at,0,...o);return r});
 wrap(UI,'pick',function(w,k){if(k==='gseed'&&G.tool===k){const s=inv().gs,a=Object.keys(s).filter(q=>s[q]>0);G.gsel=+a[(a.indexOf(''+G.gsel)+1)%a.length]}return w()});
 if(typeof Wild!=='undefined'){wrap(Wild,'peek',(w,o)=>{const r=w(),l=L();return r||l!==G.land||!l.gk||!l.gk[o.i]?r:[G.gk[l.gk[o.i]-1][0],ripe(l,o.i)?'In seed':'']});
  // a ridden animal goes as well as it has eaten; what grew up dry and hard makes light feet
  wrap(Wild,'pace',w=>{const a=typeof Herd!=='undefined'&&Herd.ride,t=a&&a.gi&&a.gi<=G.gk.length&&tr(a.gi);return w()*(a?.95+.05*fine(a)+(t&&a.w>1?max(0,t[4]-4)*.012:0):1)});
  // hares and deer crop grass before they touch young plants
  wrap(Wild,'graze',(w,l,r)=>{if(has(l)&&r)for(let t=0;t<900&&r.eat>0;t++){const i=R.int(l.N);if(l.gk[i]&&l.gh[i]>60){l.gh[i]-=24;r.eat--;l.gd=1}}return w()})}};
// tie in when a garden opens
wrap(Season,'init',(w,...a)=>{const r=w();tie();for(const l of G.lands||[]){l.gk=null;if(has(l))l.count()}return r});
wrap(Season,'morning',(w,l)=>{const r=w();try{morning(l||G.land)}catch(e){console.warn('grass',e)}return r});
wrap(Season,'tick',(w,l,dt)=>{const r=w();if((ut-=dt)<0){ut=.8;const g=G.land;if(l===g&&g.gd&&g.gk&&GL.land===g)send(g)}return r});
wrap(Season,'draw',(w,l,v)=>{const r=w();if(l===G.land&&l.gk&&!Game.demo)for(const p of l.ex.gr.y)if(p[0]>v.x0-1&&p[0]<v.x1+1&&p[1]>v.y0-1&&p[1]<v.y1+2)GL.sprite(Atlas.get('hayp'+min(2,p[3]/3|0),()=>mk(26,18,q=>{const n=min(2,p[3]/3|0),m=ramp(44,.46,.55);q.ball(13,17-3-n*2,7+n*2,4+n*2,m,{});for(let i=0;i<16;i++)q.stroke([[13+(hash2(i,3)-.5)*16,17-hash2(i,5)*(6+n*4)],[13+(hash2(i,7)-.5)*20,17-hash2(i,9)*(5+n*4)]],.5,.4,m,{z:9+i%3,t:hash2(i,1)-.4})})),p[0]*TS,p[1]*TS+2,{z:p[1]*TS});return r});
return{THIN:TH,RUN:1.6,lure,bite,grow,cross,tr,ripe,pluck,native,fit,use,pack,init,has,season,
 // hay out of the hand (herd.js asks)
 give:take=>{const v=inv();if(!(v.hay>0))return 0;if(take){v.hay--;UI.sig=''}return 1}}})();
