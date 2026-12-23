'use strict';
// ---------- the look of the light: every effect has a name, a strength (Pace.v: 0 off, 1 light, 2 full) and a box on the Graphics page. Loaded after shade.js.
// Colour mood and Eyes adjusting live in the very last drawing step; the others are switches on what the engine, shade.js and weather.js already know how to do
const Light=(()=>{
const LIST=[['colour','Colour mood','Gold mornings, white noons, violet dusk, blue nights'],['eyes','Eyes adjusting','Bright light dazzles for a moment, the dark opens slowly'],['beams','Light beams','Sun coming past cliffs and trees, seen in the air'],['bounce','Bounced colour','Bright things colour what stands beside them'],['water','Real water','You see into it, and light plays on the bed'],['wet','Wet surfaces','Mud shines after rain, puddles mirror'],['leaves','Glowing leaves','The sun shines through thin leaves'],['tiny','Tiny shadows','Every stone and crack has its own shade'],['air','Living air','Dust, pollen and embers drift by'],['moon','Moonlight','Night has its own light and shadows'],['haze','Distance haze','Far and deep things sink into the air'],['fire','Dancing firelight','Flames flicker, and so do the shadows'],
 ['cliff','Cliff shadows','Walls throw their true shadow'],['plant','Plant shadows','And so does all that stands'],['glow','Glow','A soft shine round bright things'],['refl','Reflections','Water mirrors what stands beside it'],['mist','Mist','Morning mist and fog'],['wind','Wind in plants','Leaves and grass move']];
const READY={colour:1,eyes:1,beams:1,haze:1,cliff:1,plant:1,glow:1,refl:1,mist:1,wind:1};
const P_=()=>typeof Pace!=='undefined'&&Pace.v?Pace:null,own={};
// how strong an effect is right now
const v=id=>{const p=P_();if(p)return p.v[id]===undefined?2:p.v[id];return own[id]===false?0:2};
const sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
// ================= colour mood. [hour of the sky table, tint of the dark parts, tint of the bright parts, colourfulness, contrast]
const MOOD=[[0,[.76,.86,1.24],[.88,.97,1.14],.94,.10],[4.8,[.8,.85,1.2],[.94,.96,1.1],.95,.06],[6.3,[.94,.88,1.14],[1.08,.98,.9],1.02,.05],[8.2,[.94,.97,1.08],[1.04,1.01,.93],1.0,.1],[12,[.95,.99,1.06],[1.01,1.01,.99],1.02,.15],[15.5,[.95,.97,1.07],[1.03,1.01,.94],1.02,.12],[18,[.93,.87,1.12],[1.12,1,.82],1.07,.12],[19.5,[.85,.77,1.22],[1.14,.88,.93],1.06,.1],[21,[.76,.82,1.24],[.9,.94,1.15],.97,.1],[24,[.76,.86,1.24],[.88,.97,1.14],.94,.10]];
const LANDS_=[[1,1,1],[1.02,1,.97],[.98,1.01,1.02],[1.01,.99,1.02],[.99,1.02,.98]];
const at=h=>{let i=0;while(MOOD[i+1][0]<h)i++;const a=MOOD[i],b=MOOD[i+1],t=smooth((h-a[0])/(b[0]-a[0])),m=(p,q)=>p.map((z,k)=>lerp(z,q[k],t));return[m(a[1],b[1]),m(a[2],b[2]),lerp(a[3],b[3],t),lerp(a[4],b[4],t)]};
let now=null,tick=0,see=null,U=null;
function mood(e,dt){let q;if(!e.sky)q=[[.94,.98,1.08],[1.05,1,.94],1.04,.08];else{const h=typeof Season!=='undefined'&&Season.clock?Season.clock(G.hour):G.hour;q=at((h+24)%24);const l=G.land,T=LANDS_[(l&&l.n||0)%5];let w=null;try{w=Season.at(l)}catch(x){}
  if(w){const g=clamp(w.cloud*.6+w.rain*.5+w.fog*.4),s=clamp(w.storm||0),n=clamp((w.snow||0)+(w.cover||0)*1.5),d=clamp(w.dust||0),mixT=(a,b,k)=>a.map((z,i)=>lerp(z,b[i],k));q[0]=mixT(q[0],[.86,.95,1.14],g*.7);q[1]=mixT(q[1],[.97,1,1.03],g*.75);q[2]=lerp(q[2],.97,g*.8);q[0]=mixT(q[0],[.78,.95,1.08],s*.6);q[3]+=s*.12;q[0]=mixT(q[0],[.8,.92,1.24],n*.5);q[0]=mixT(q[0],[1,.86,.8],d*.7);q[1]=mixT(q[1],[1.16,.95,.7],d*.7)}
  q[1]=q[1].map((z,i)=>z*T[i])}
 const f=[...q[0],...q[1],q[2],q[3]];if(!now||now.deep!==!e.sky)now=Object.assign(f.slice(),{deep:!e.sky});else{const k=1-Math.exp(-dt/1.4);for(let i=0;i<8;i++)now[i]=lerp(now[i],f[i],k)}return now}
// ================= the eye. It knows how bright it was, and is slow to follow: quicker into the light than into the dark
function eye(e,dt){const L=v=>v[0]*.3+v[1]*.59+v[2]*.11,m=G.me;let b=e.sky?L(e.amb)*.9+L(e.sunC)*.9*(typeof Shade!=='undefined'&&Shade.lit&&m&&!Shade.lit(m.x,m.y)?.45:1):.16;b=clamp(b,.1,1.4);
 if(!see)see={a:b,k:1};const q=Math.log(b/see.a),rate=q>0?1.25:3.6;see.a*=Math.exp(q*(1-Math.exp(-dt/rate)));const soft=typeof G!=='undefined'&&G.softSky?.45:1,want=clamp(Math.pow(b/see.a,.42),.7,1.7);see.k=1+(want-1)*(want>1?soft:1);
 // a dazzled eye never sees it coming at once: the change itself takes a moment
 see.s=see.s===undefined?see.k:lerp(see.s,see.k,1-Math.exp(-dt/.28));return see.s}
// ================= before each picture
function frame(e){const t=e.time,dt=clamp(t-tick,0,.1);tick=t;
 const c=v('cliff');if(typeof Shade!=='undefined'){Shade.on=c>0;Shade.beam=v('beams');Shade.haze=v('haze')}
 if(!v('beams'))e.ray=0;if(!v('mist'))e.mist=0;if(!v('refl'))e.refl=0;if(!v('wind'))e.wind=.001;if(!v('plant')){e.lightK=e.sunK;e.sunK=0}GL.noglow=!v('glow');
 const a=v('colour')?mood(e,dt):null,x=v('eyes')?eye(e,dt):1;if(!v('eyes'))see=null;U={a,x}}
const swap=(s,list)=>{for(const[a,b]of list){if(s.split(a).length!==2){console.warn('light: the engine has changed',a.slice(0,60));return null}s=s.replace(a,()=>b)}return s};
const ADD={out:s=>swap(s,[['uniform vec3 fadeC;','uniform vec3 fadeC;uniform vec3 mS,mH;uniform vec4 mT;'],
 [' c+=texture(b1,su).rgb*.42+texture(b2,su).rgb*.4;',' c*=mT.w;if(mT.z>0.)c+=(texture(b1,su).rgb*.42+texture(b2,su).rgb*.4)*mT.z;'],
 [' vec2 v=uv-.5;c*=1.-vig',` if(mT.x>0.){float l9=dot(c,vec3(.3,.59,.11));vec3 g=mix(mS,mH,smoothstep(.03,.66,l9)),q=c*g;q*=mix(1.,l9/max(dot(q,vec3(.3,.59,.11)),.001),.7);q=max(mix(vec3(l9),q,mT.x),0.);vec3 z=min(q,1.);c=mix(q,z*z*(3.-2.*z)+q-z,mT.y);}
 vec2 v=uv-.5;c*=1.-vig`]])};
const p0=GL.patch,u0=GL.uni,x0=GL.fx,e0=GL.end;
GL.patch=(k,s)=>{const t=p0?p0(k,s):s;return ADD[k]&&ADD[k](t)||t};
GL.uni=(k,g,u,H)=>{if(u0)u0(k,g,u,H);if(k==='out'&&u.mT){const a=U&&U.a;g.uniform3f(u.mS,...(a?a.slice(0,3):[1,1,1]));g.uniform3f(u.mH,...(a?a.slice(3,6):[1,1,1]));const x=U?U.x:1;g.uniform4f(u.mT,a?a[6]:0,a?a[7]:0,GL.noglow?0:1+Math.max(0,x-1)*1.1,x)}};
GL.fx=(a,k,s,X,Y,o)=>{if(x0)x0(a,k,s,X,Y,o);if(!still)return;a[k-4]=0};
let still=0;
GL.end=e=>{try{still=!v('wind');frame(e)}catch(x){console.error('light',x)}return e0(e)};
// ================= the page
const css='#menu.show.gfx{background:none!important;place-content:center end;padding-right:1vw}#menu.show.gfx::after{display:none!important}#menu.gfx>.page{width:min(560px,60vw)!important;grid-template-columns:1fr!important}#menu.gfx .page::after{display:none!important}.gfxp{grid-column:1!important;display:block!important;overflow:auto}.gfxr{display:grid!important;grid-template-columns:30px 1fr;align-items:center;text-align:left;width:100%!important;margin:0 0 5px!important;gap:8px}.gfxr i{font-style:normal;width:18px;height:18px;line-height:16px;text-align:center;border:2px solid currentColor;border-radius:3px;justify-self:center}.gfxr small{display:block;opacity:.72;line-height:1.15}.gfxr.off{opacity:.6}.gfxt{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}.gfxt button{margin:0!important}.gfxt button.on{outline:2px solid currentColor;outline-offset:-4px}.gfxp>b{display:block;margin:8px 0 4px}';
function page(p){if(!document.getElementById('gfxcss')){const s=document.createElement('style');s.id='gfxcss';s.textContent=css;document.head.append(s)}document.getElementById('menu').classList.add('gfx');
 const w=el('div','settings gfxp'),Q=P_(),want=id=>Q?Q.want(id):own[id]!==false,rows=[];w.append(el('b','bagh','Graphics. Look past this page, it changes at once'));
 const bar=()=>{const d=el('div','gfxt');w.append(d);return d},bt=(d,t,f,on)=>{const b=el('button',on?'on':'',t);b.onclick=()=>{f(b);Juice.sound('ui',2)};d.append(b);return b};
 const show=()=>{const R=Q&&Q.resting?Q.resting():[];for(const[id,b]of rows){const on=want(id),r=R.find(q=>q.id===id);b.classList.toggle('off',!on);b.firstChild.textContent=on?'✓':'';b.setAttribute('aria-pressed',on);b.lastChild.lastChild.textContent=on&&r?(r.how==='lighter'?'Lighter for now, to keep the game quick':'Resting for now, to keep the game quick'):b.why}};
 const pre=bar();for(const[k,t]of[['everything','Everything'],['balanced','Balanced'],['fast','Fast']])bt(pre,t,()=>{if(Q)Q.preset(k);else for(const[id]of LIST)own[id]=k==='everything'||k==='balanced'&&!['tiny','bounce','beams'].includes(id)||k==='fast'&&['colour','cliff','plant','wind','eyes','moon'].includes(id);show()});
 const sc=bar(),N=['Sharp pixels','Soft screen','Old TV'];const sb=N.map((t,i)=>bt(sc,t,()=>{GL.screen(i);sb.forEach((b,j)=>b.classList.toggle('on',j===i))},GL.crt===i));
 if(Q&&Q.setAim){w.append(el('b','','Aim for this many pictures a second'));const a=bar(),A=[[30,'30'],[45,'45'],[60,'60'],[90,'90'],[120,'120'],[0,'As the screen']],ab=A.map(([n,t],i)=>bt(a,t,()=>{Q.setAim(n);ab.forEach((b,j)=>b.classList.toggle('on',j===i))},Q.aim===n));const z=bar();const on=t=>q=>t+(q?': on':': off');const s1=on('Rests effects by itself when slow'),s2=on('Show the speed');bt(z,s1(Q.self),b=>{Q.setSelf(!Q.self);b.textContent=s1(Q.self);show()});bt(z,s2(Q.meter),b=>{Q.setMeter(!Q.meter);b.textContent=s2(Q.meter)})}
 for(const[id,t,d]of LIST){if(!READY[id])continue;const b=el('button','gfxr'),x=el('span','');x.append(el('span','',t),el('small','',d));b.append(el('i',''),x);b.why=d;b.onclick=()=>{if(Q)Q.choose(id,!want(id));else own[id]=!want(id);Juice.sound('ui',2);show()};rows.push([id,b]);w.append(b)}
 const back=bar();bt(back,'Done',()=>UI.menu('Settings'));p.append(w);show();const iv=setInterval(()=>w.isConnected?show():clearInterval(iv),1000)}
const hook=()=>{if(typeof UI==='undefined'||UI.tabGraphics)return;UI.tabGraphics=page;const was=UI.tabSettings;UI.tabSettings=function(p){was.call(this,p);const w=p.querySelector('.settings'),b=el('button','','Graphics');b.onclick=()=>this.menu('Graphics');w.insertBefore(b,w.querySelector('button'))}};hook();
return{v,LIST,READY,own,frame,get now(){return now},get see(){return see}}})();
