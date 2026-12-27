'use strict';
// ---------- sound. Real recordings and music from the audio folder. If a file is missing or not loaded yet, the old
// synth in juice.js plays instead, at once. Loads after juice.js and takes over Juice.sound, Juice.music and Juice.wake.
const Sound={
 // how many versions of each effect there are in audio/fx (name_0.ogg, name_1.ogg ...)
 N:/*N*/{birth:1,bite:2,bow:3,capsule:1,chop:4,cook:2,creak:3,crumble:3,dig:4,door:2,eat:3,fall:2,fill:2,fire:2,fruit:3,goodbye:1,hit:4,hurt:3,kiss:2,morning:1,n_gui_50:1,n_gui_62:1,n_kal_67:1,n_kal_79:1,n_pia_55:1,n_pia_67:1,n_swell:1,pick:4,place:3,plant:3,pour:3,reel:2,roar:2,sad:2,shake:4,sleep:1,snip:4,spit:3,splash:3,squish:3,step0:6,step1:6,steps:1,stone:2,swing:4,trap:2,va:30,vb:15,vc:15,wind:2,scoop:4,pourh:4,drip:6,flick:3,gulp:3,wade:4,brook:5,open:4,stamp:3,grind:4,legup:2,leaf:5,perk:3,seedfall:4,bag:3,break:3,chirp:6,cricket:3,buzz:3,nibble:4,gust:3}/*N*/,
 MUS:/*M*/['birth','dust','evening','frost','goodbye','green','hunt','love','mall','morning','night','orchard','salt','temple','title']/*M*/,AMB:['dust','green','night','cave','rain','house'],
 // loudness of each effect in dB, next to a normal one
 LV:/*L*/{bite:-3,bow:-2,cook:-6,creak:-5,crumble:-1,door:-5,eat:-3,fall:2,fill:-3,fire:-2,fruit:-3,hurt:-3,kiss:-8,pick:-3,place:-2,plant:-3,pour:-3,reel:-4,shake:-2,snip:-3,spit:-5,splash:-2,step0:-12,step1:-12,steps:-5,swing:-5,trap:-1,wind:-10,birth:-2,goodbye:-3,sad:-6,sleep:-6,morning:-6,n_swell:-2,scoop:-3,pourh:-3,drip:-9,flick:-5,gulp:-5,wade:-6,brook:-13,open:-2,stamp:2,grind:-5,legup:-12,leaf:-9,perk:-6,seedfall:-8,bag:-9,break:-3,chirp:-14,cricket:-22,buzz:-17,nibble:-10,gust:-15}/*L*/,
 file:location.protocol==='file:',buf:{},bad:{},last:{},when:{},live:0,base:392,
 synth:Juice.sound,synthMusic:Juice.music,synthWake:Juice.wake,
 // ---- starting up, on the first key or click
 wake(){Sound.synthWake.call(Juice);const a=Juice.ac;if(!a||this.on)return;this.on=true;
  const ir=(sec,dark)=>{const n=a.sampleRate*sec|0,b=a.createBuffer(2,n,a.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const u=i/n,f=dark*(1-u*.75);l+=((Math.random()*2-1)-l)*f;d[i]=l*Math.pow(1-u,3.2)*Math.min(1,i/(a.sampleRate*.012))}for(let q=0;q<7;q++)d[(a.sampleRate*(.013+Math.random()*.07))|0]+=(Math.random()<.5?-1:1)*.5}return b};
  const g=(v,to)=>{const x=a.createGain();x.gain.value=v;x.connect(to);return x};
  // fx -> Juice.out. Underground, part of everything also goes through a big stone room
  this.fx=g(1,Juice.out);this.duckG=g(1,Juice.mus);this.amb=g(.5,Juice.out);this.cave=a.createConvolver();this.cave.buffer=ir(3.4,.32);this.cave.connect(g(.8,Juice.out));this.sendFx=a.createGain();this.sendFx.gain.value=0;this.fx.connect(this.sendFx);this.sendFx.connect(this.cave);
  this.cave2=a.createConvolver();this.cave2.buffer=this.cave.buffer;this.cave2.connect(g(.5,Juice.mus));this.sendMus=a.createGain();this.sendMus.gain.value=0;this.duckG.connect(this.sendMus);this.sendMus.connect(this.cave2);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){a.suspend();this.els(e=>e.pause())}else{a.resume();this.els(e=>e.play().catch(()=>{}))}});this.pool=[];if(this.file)for(let i=0;i<4;i++){const e=new Audio('data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==');e.play().catch(()=>{});this.pool.push(e)} // players opened during the click keep the right to play later
  try{this.setVoice(localStorage.getItem('voiceKind')||this.kind)}catch(e){}if(typeof Family!=='undefined'&&Family.pitch){const q=Family.pitch;Family.pitch=function(p){try{Sound.who={p,a:this.age(p),t:performance.now()}}catch(e){}return q.call(this,p)}} // the family gives only a number, so remember whose it was
  this.preload()},
 els(f){for(const t of this.tracks)if(t.el)f(t.el)},
 // ---- files. Served: fetch each small file. Opened from disk, where fetch is not allowed: one script that holds them all
 decode(b){return new Promise(ok=>{try{const p=Juice.ac.decodeAudioData(b,ok,()=>ok(null));p&&p.catch&&p.catch(()=>ok(null))}catch(e){ok(null)}})},
 async get(path){if(this.file)return null;try{const r=await fetch('audio/'+path+'.ogg');return r.ok?await r.arrayBuffer():null}catch(e){return null}},
 pack(n){this.packs=this.packs||{};return this.packs[n]=this.packs[n]||new Promise(ok=>{const s=document.createElement('script');s.src='audio/pack-'+n+'.js';s.onload=()=>ok(window.SOUND_PACK||null);s.onerror=()=>ok(null);document.head.append(s)})},
 async preload(){const all=[];for(const n in this.N)for(let i=0;i<this.N[n];i++)all.push(n+'_'+i);const first=/^(scoop|pourh|flick|drip|perk|open|step|shake|pick|plant|dig|pour|n_|place|snip|v[abc])/;all.sort((a,b)=>first.test(b)-first.test(a));if(!all.length)return;
  const probe=await this.get('fx/'+all[0]);let pk=null;if(!probe){pk=await this.pack('fx');if(!pk){this.none=true;return}}
  const one=async n=>{let b;if(pk){const s=pk[n];if(!s)return;const q=atob(s),u=new Uint8Array(q.length);for(let i=0;i<u.length;i++)u[i]=q.charCodeAt(i);delete pk[n];b=u.buffer}else b=n===all[0]?probe:await this.get('fx/'+n);const d=b&&await this.decode(b);if(d)this.buf[n]=d};
  let i=0;const run=async()=>{while(i<all.length){await one(all[i++]);if(pk)await new Promise(r=>setTimeout(r,8))}};await Promise.all([run(),run(),run()]);this.ready=true},
 // a version we did not just hear
 pickOne(n){const c=this.N[n]||0,h=[];for(let i=0;i<c;i++)if(this.buf[n+'_'+i]&&(c<2||i!==this.last[n]))h.push(i);if(!h.length)return null;const i=h[Math.random()*h.length|0];this.last[n]=i;return this.buf[n+'_'+i]},
 // ---- playing. p is where it happens: {g loudness, pan, lp dullness}
 spot(x,y){if(x===undefined||x===null||!G.me)return{g:1,pan:0,lp:0};if(y===undefined)y=G.me.y;const dx=x-G.me.x,dy=y-G.me.y,d=Math.hypot(dx,dy);return{g:d>30?0:1/(1+d*d/60),pan:clamp(dx/13,-.85,.85),lp:d>5?Math.max(1400,16000/(1+(d-5)*.32)):0}},
 play(b,p,o={}){const a=Juice.ac;if(!b||!p.g||this.live>44)return false;const t=a.currentTime+(o.at||0),s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.playbackRate.value=(o.rate||1)*(o.exact?1:.955+Math.random()*.09);g.gain.value=(o.v===undefined?1:o.v)*p.g*(o.exact?1:.86+Math.random()*.24);let e=g;s.connect(g);
  if(p.lp){const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=p.lp;e.connect(f);e=f}const pan=p.pan+(o.pan||0);if(pan&&a.createStereoPanner){const q=a.createStereoPanner();q.pan.value=clamp(pan,-1,1);e.connect(q);e=q}e.connect(this.fx);
  if(o.d){g.gain.setValueAtTime(g.gain.value,t+o.d);g.gain.linearRampToValueAtTime(0,t+o.d+.08);}this.live++;s.onended=()=>{this.live--;s.disconnect();e.disconnect()};s.start(t);if(o.d)s.stop(t+o.d+.1);return true},
 db(n){return Math.pow(10,(this.LV[n]||0)/20)},
 f(n,p,o={}){return this.play(this.pickOne(n),p,{...o,v:(o.v===undefined?1:o.v)*this.db(n)})},
 // a played note on the shared five-note scale, so busy moments turn into a tune that fits the music
 ins:{kal:[67,79],pia:[55,67],gui:[50,62]},
 n(i,step,p,o={}){const m=69+12*Math.log2(Juice.note(step,this.base*(o.oct||1))/440);let c=this.ins[i][0];for(const x of this.ins[i])if(Math.abs(x-m)<Math.abs(c-m))c=x;return this.play(this.buf['n_'+i+'_'+c+'_0'],p,{exact:1,...o,rate:Math.pow(2,(m-c)/12),v:(o.v===undefined?.5:o.v)*(.92+Math.random()*.16)})},
 run(i,steps,p,o={}){steps.forEach((s,j)=>this.n(i,s,p,{...o,at:(o.at||0)+j*(o.gap||.07)+Math.random()*.008}))},
 // ---- voices. Clean single syllables, one steady pitch each; the melody of a sentence comes from the steps between them.
 // kind: a = round vowels, b = muted felt taps, c = a small soft radio voice. Change it with Sound.setVoice('b'). Everyone keeps their own pitch, speed and brightness
 kind:'a',BANK:[110,150,205,275,350],rnd:Math.random,setVoice(k){if('abc'.includes(k)){this.kind=k;try{localStorage.setItem('voiceKind',k)}catch(e){}}},
 seed(x){x=Math.imul(x,2654435761)+12345>>>0;return()=>{x=x+0x6D2B79F5>>>0;let t=Math.imul(x^x>>>15,x|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}},
 voice(id,age,me,body){const r=this.seed(id*7+3);let m=me==='he'?43.5:me==='she'?52.5:48;if(age<13)m=62-age*.35;else if(age<18)m+=(18-age)*.9;else if(age>60)m--;m+=(r()-.5)*5.5+([.7,0,-1.3,-2,1,-1][body]||0);const br=r();return{f:440*Math.pow(2,(m-69)/12),br,sp:(.88+r()*.3)*(age<13?1.08:age>60?.86:1),v:r()*6|0,st:.8+r()*.7}},
 // who is speaking: the person last asked about by the family, a moment ago. Otherwise k gives a voice: 1-4 deep, 5-8 middle, 9-11 a child, 30 or more is a pitch in Hz
 whose(k){const w=this.who;this.who=null;if(w&&performance.now()-w.t<400)return this.voice(w.p.id|0,w.a,w.p.me,w.p.look&&w.p.look.body||0);if(k>=30)return{...this.voice(k|0,30),f:clamp(k,85,380)};k=clamp(k||5,0,13)|0;return this.voice(900+k,k>8?8:30,k<5?'he':'she',0)},
 say(v,n,p,o={}){const a=Juice.ac,K='v'+this.kind,cn=(this.N[K]||0)/5;if(!a||!cn||!this.buf[K+'_0'])return false;if(!p.g)return true;const R=this.rnd,P=o.plan||[];
  if(!o.plan){let t=0,s=2*v.st,left=2+(R()*3|0);const q=R()<.3;for(let i=0;i<n;i++){const u=i/Math.max(1,n-1);s+=((2-4*u)*v.st-s)*.45+(R()-.5)*3.2*v.st;if(i===n-1)s=(q?3.2:-3.4)*v.st;P.push([t,Math.round(s*2)/2,(R()*4|0)+v.v,i?.8+.2*R():1]);let g=.118+R()*.03;if(--left<=0){g+=.075+R()*.05;left=2+(R()*3|0)}t+=g/v.sp}}
  let bi=0;this.BANK.forEach((b,i)=>{if(Math.abs(Math.log(b/v.f))<Math.abs(Math.log(this.BANK[bi]/v.f)))bi=i});const g=a.createGain(),f=a.createBiquadFilter();g.gain.value=.2*p.g*(o.v||1);f.type='lowpass';f.Q.value=.5;f.frequency.value=Math.min(1500+1900*v.br,p.lp||9e9);let e=f;g.connect(f);const pan=clamp(p.pan+(o.pan||0),-1,1);if(pan&&a.createStereoPanner){e=a.createStereoPanner();e.pan.value=pan;f.connect(e)}e.connect(this.fx);
  let left=P.length;for(const[t,s,k,l]of P){const b=this.buf[K+'_'+(k%cn*5+bi)],x=a.createBufferSource(),h=a.createGain();if(!b){left--;continue}x.buffer=b;x.playbackRate.value=v.f*Math.pow(2,s/12)/this.BANK[bi];h.gain.value=l;x.connect(h);h.connect(g);x.onended=()=>{if(--left<=0)e.disconnect()};x.start(a.currentTime+.01+(o.at||0)+t)}return true},
 // ---- what each name does. Return false to use the synth
 R:{
  shake(S,k,p){return S.f('shake',p)&&S.n('kal',Math.min(14,k%15),p,{v:.3,at:.02})},
  // three soft notes going up
  deed(S,k,p){let ok=false;[4,6,9].forEach((n,i)=>{ok=S.n('kal',n,p,{v:.26,at:.02+i*.13})||ok});return ok},
  // a heavy stone shoved over dry earth
  boulder(S,k,p){return S.f('stone',p,{v:.34,rate:.8,d:1.2})},
  // leaves moved aside by a careful hand
  gather(S,k,p){return S.f('shake',p,{v:.32,rate:.62,d:.34})},
  pods(S,k,p){return S.f('shake',p,{v:.2,rate:1.9,d:.18})},
  pick(S,k,p){return S.f('pick',p)&&S.n('kal',4+Math.min(12,k),p,{v:.32,d:.5})},
  plant(S,k,p){return S.f('plant',p)&&S.n('gui',2,p,{v:.22,at:.05,d:.6})},
  crumble(S,k,p){return S.f('crumble',p)},
  snip(S,k,p){return S.f('snip',p)&&S.n('kal',4,p,{v:.16,at:.06,d:.5})},
  place(S,k,p){return S.f('place',p)&&S.n('gui',k,p,{v:.3,at:.02,d:.7})},
  good(S,k,p){return S.n('kal',4+k%9,p,{v:.42})&&S.n('kal',6+k%9,p,{v:.42,at:.075})},
  lucky(S,k,p){if(!S.n('kal',5,p,{v:.45}))return false;S.run('kal',[7,9,12],p,{at:.075,gap:.075,v:.45});S.duck(.6,1);return true},
  rise(S,k,p){return S.n('pia',k*2,p,{v:.55})&&S.n('gui',k*2+2,p,{v:.35,at:.03})&&S.n('kal',k*2+4,p,{v:.22,at:.06})},
  reveal(S,k,p){k=Math.min(3,k|0);const c=[[0,2,4,5],[0,2,4,5,7],[0,2,4,5,7,9],[0,2,4,5,7,9,10,12]][k];if(!S.n('pia',0,p,{v:.6,oct:.5}))return false;c.forEach((s,i)=>{S.n('pia',s+2,p,{v:.42,at:.04+i*.085,pan:(i%2-.5)*.3});S.n('kal',s+2,p,{v:.26,at:.06+i*.085,pan:(.5-i%2)*.5})});if(k>0)S.f('n_swell',p,{v:.3+k*.14,rate:S.base/392,exact:1});S.duck(.35,1.4+k*.7);return true},
  bloom(S,k,p){return S.n('kal',3+k%5,p,{v:.32})&&S.n('kal',5+k%5,p,{v:.3,at:.08})},
  find(S,k,p){if(!S.n('gui',0,p,{v:.5}))return false;S.run('kal',[4,7,9],p,{at:.1,gap:.11,v:.42});S.n('pia',5,p,{v:.35,at:.32});S.duck(.5,1.4);return true},
  wake(S,k,p){if(!S.n('gui',4,p,{v:.4}))return false;S.run('kal',[5,6,8],p,{at:.08,gap:.08,v:.32});return true},
  hit(S,k,p){return S.f('hit',p)&&(k?S.n('gui',4,p,{v:.35,at:.03}):true)},
  pet(S,k,p){if(!S.n('kal',6+k%3,p,{v:.26}))return false;S.run('kal',[7+k%3,8+k%3],p,{at:.08,gap:.08,v:.26});return true},
  seedfall(S,k,p){return S.f('seedfall',p,{at:.3})},perk(S,k,p){return S.f('perk',p)},
  // your own feet: a soft, dull pat, well under everything else
  step(S,k,p){return S.f(k?'step1':'step0',{...p,lp:k?1100:750},{v:.6,rate:.84})},
  no(S,k,p){return S.n('gui',-7,p,{v:.09,d:.09})},
  // a key on glass: a tick, a little body under it, gone in a fiftieth of a second. Always the same pitch
  ui(S,k,p){const a=Juice.ac;if(!S.clk)S.clk=[0,1,2].map(v=>{const R=a.sampleRate,n=R*.03|0,b=a.createBuffer(1,n,R),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const t=i/R;l+=((Math.random()*2-1)-l)*.45;d[i]=Math.min(1,t/.0004)*(l*.9*Math.exp(-t/.0016)+Math.sin(TAU*(1040+v*35)*t)*.3*Math.exp(-t/.003)+Math.sin(TAU*210*t)*.42*Math.exp(-t/.0055))}return b});return S.play(S.clk[Math.random()*3|0],p,{exact:1,v:.2})},
  sleep(S,k,p){S.duck(.2,4);return S.f('sleep',p,{exact:1})},morning(S,k,p){S.duck(.3,3);return S.f('morning',p,{exact:1})},
  birth(S,k,p){if(S.f('birth',p,{exact:1})){S.duck(.15,3.5);S.cue('birth',3);return true}S.cue('birth',1);return false},
  goodbye(S,k,p){S.cue('goodbye',5);S.duck(.1,5);return S.f('goodbye',p,{exact:1})},
  sad(S,k,p){S.duck(.4,2.5);return S.f('sad',p,{exact:1})},
  kiss(S,k,p){if(!S.played.love||S.clock-S.played.love>420)S.cue('love',2);return S.f('kiss',p)&&S.n('kal',7,p,{v:.2,at:.1})&&S.n('kal',9,p,{v:.2,at:.22})},
  capsule(S,k,p){S.duck(.15,6);return S.f('capsule',p,{exact:1})&&(S.play(S.buf.n_capsule_0,p,{exact:1,at:.6,v:.55}),true)},
  bow(S,k,p){S.hot=Math.max(S.hot,16);return S.f('bow',p)},roar(S,k,p){S.hot=Math.max(S.hot,14);return S.f('roar',p,{rate:k>1?1.12:.92})},
  // 0 = down stone steps. 1 or more = something small running off
  steps(S,k,p){if(!k)return S.f('steps',p);let ok=false;for(let i=0;i<7;i++)ok=S.f(k>1?'step1':'step0',p,{at:i*(k>1?.085:.13)+Math.random()*.015,v:3-i*.36,rate:k>1?1.25:1})||ok;return ok},
  wings(S,k,p){let ok=false;for(let i=0;i<6;i++)ok=S.f('shake',p,{at:i*.075,v:1.1-i*.15,rate:.8,d:.07})||ok;return ok},
  splash(S,k,p){return S.f('splash',p,{rate:k===2?1.35:k===1?1.12:1,v:k===2?.45:1})},
  talk(S,k,p){S.duck(.6,1.2);return S.say(S.whose(k),4+(S.rnd()*5|0),p)},
  quarrel(S,k,p){const a=S.whose(k||2),b={...S.whose(k+5||7),f:a.f<150?a.f*1.55:a.f*.68};let ok=false,t=0;for(let i=0;i<4;i++){const n=2+(S.rnd()*3|0),v=i%2?b:a;ok=S.say({...v,sp:v.sp*1.15,st:v.st*1.4},n,p,{at:t,pan:i%2?.25:-.25,v:1.1})||ok;t+=n*.115+.1}S.duck(.45,2.5);return ok},
  laugh(S,k,p){const v=S.whose(k);return S.say(v,0,p,{plan:[[0,3],[.15,4],[.29,2],[.43,0],[.58,-1]].map(([t,s],i)=>[t/v.sp,s*v.st,S.kind==='a'?0:i,.95-i*.13])})},
  cry(S,k,p){const v=S.whose(k);S.duck(.5,2);return S.say(v,0,p,{v:.7,plan:[[0,3],[.3,1],[.62,-1],[1.05,-3]].map(([t,s],i)=>[t,s,S.kind==='a'?2:1,.9-i*.15])})},
  baby(S,k,p){return S.say({f:330,br:.4,sp:1,st:1},0,p,{v:.75,plan:(S.rnd()<.5?[[0,2],[.2,5],[.42,3]]:[[0,4],[.24,1]]).map(([t,s],i)=>[t,s,S.kind==='a'?i%2*3:i,.9-i*.1])})}
 },
 // simple stand-ins for the new names, for when there are no files
 S2:{/* a foot in mud: a dull press, then the ground lets go of it */mud:j=>{const q=.85+Math.random()*.35;j.noise({f:420*q,to:150,d:.1,v:.085,ty:'lowpass'});j.tone(95*q,{v:.035,d:.08,to:.65});j.noise({f:240*q,to:950*q,d:.07,v:.05,ty:'lowpass',at:.1+Math.random()*.03})},door:j=>{j.noise({f:900,to:300,d:.12,v:.25});j.tone(120,{v:.2,d:.12,to:.6,at:.12})},creak:j=>{for(let i=0;i<4;i++)j.tone(170+Math.random()*60,{t:'triangle',v:.05,d:.14,at:i*.1,to:.8})},capsule:j=>{j.noise({f:3500,to:500,d:1.6,v:.2,q:.6});j.tone(70,{v:.15,d:1.8});[0,2,4,7].forEach((s,i)=>j.tone(j.note(s),{t:'triangle',v:.1,d:1.2,at:.9+i*.16,r:1}))},cry:j=>{for(let i=0;i<3;i++)j.tone(420-i*30,{v:.05,d:.3,at:i*.35,to:.75})},laugh:(j,k)=>{for(let i=0;i<4;i++)j.tone(230+k*20-i*12,{t:'triangle',v:.08,d:.1,at:i*.13,from:1.2})},baby:j=>{for(let i=0;i<3;i++)j.tone(480+Math.random()*120,{v:.07,d:.18,at:i*.24,from:.8})},kiss:j=>j.noise({f:2600,d:.05,v:.1,q:3}),bow:j=>{j.tone(190,{t:'triangle',v:.2,d:.16,to:.7});j.noise({f:1500,to:4000,d:.18,v:.12})},splash:j=>{j.noise({f:1400,to:400,d:.35,v:.3});j.tone(300,{v:.1,d:.12,to:2})},reel:j=>{for(let i=0;i<8;i++)j.noise({f:3200,d:.02,v:.09,q:4,at:i*.05})},bite:j=>{for(let i=0;i<2;i++)j.tone(260,{v:.16,d:.09,to:2,at:i*.12})},cook:j=>j.noise({f:5200,d:1.4,v:.08,q:.6}),eat:j=>{for(let i=0;i<3;i++)j.noise({f:1700,d:.07,v:.2,at:i*.2,q:1.4})},fire:j=>{j.noise({f:300,to:1400,d:.6,v:.22,ty:'lowpass'});for(let i=0;i<5;i++)j.noise({f:3000,d:.02,v:.14,at:.3+Math.random()*.8})},steps:j=>{for(let i=0;i<6;i++)j.noise({f:700,d:.06,v:.12,ty:'lowpass',at:i*.2})},stone:j=>{j.noise({f:260,to:160,d:1.4,v:.4,ty:'lowpass'});j.tone(60,{v:.3,d:.3,at:1.3,to:.7})},trap:j=>{j.noise({f:3000,d:.05,v:.4});j.tone(150,{t:'square',v:.1,d:.1,to:.6})},chop:j=>{j.noise({f:1300,to:300,d:.09,v:.42,ty:'lowpass'});j.tone(210,{t:'triangle',v:.25,d:.08,to:.7})},fall:j=>{for(let i=0;i<5;i++)j.noise({f:1800,d:.03,v:.2,at:i*.12});j.noise({f:900,to:150,d:.9,v:.5,ty:'lowpass',at:.8});j.tone(58,{v:.4,d:.5,at:.95,to:.6})},wind:j=>j.noise({f:420,to:800,d:1.8,v:.14,q:.8}),talk:(j,k)=>{const f=k>=30?k:105*Math.pow(2,k/8);for(let i=0;i<3;i++)j.tone(f*(1+(i%2)*.09),{t:'triangle',v:.07,d:.13,a:.03,at:i*.14,to:.92})},sad:j=>[4,2,0].forEach((s,i)=>j.tone(j.note(s)/2,{t:'triangle',v:.1,d:.9,at:i*.3,r:1})),quarrel:j=>{for(let i=0;i<5;i++)j.tone(i%2?260:150,{t:'triangle',v:.09,d:.12,at:i*.16,to:.8})},birth:j=>[0,2,4,7,9].forEach((s,i)=>j.tone(j.note(s),{t:'triangle',v:.14,d:1.2,at:i*.16,r:1})),goodbye:j=>[7,5,4,2,0].forEach((s,i)=>j.tone(j.note(s)/2,{t:'triangle',v:.12,d:1.6,at:i*.4,r:1})),fruit:j=>{j.noise({f:500,d:.09,v:.25,ty:'lowpass'});j.tone(150,{v:.15,d:.09,to:.7})},roar:j=>{j.noise({f:420,to:180,d:1.1,v:.42,q:.8});j.tone(85,{t:'sawtooth',v:.12,d:1,to:.6})}},
 sound(n,k=0,x,y){if(!Juice.ac||!Sound.on)return;const S=Sound,t=Juice.ac.currentTime;k=+k||0;const gap=n==='step'?.09:n==='talk'?.5:n==='no'?1.1:n==='ui'?.045:.028;if(t-(S.when[n]||-9)<gap){if(n==='no')S.when[n]=t;return}S.when[n]=t;
  const p=S.spot(x,y);if(!p.g)return;const r=S.R[n];let ok=false;try{ok=r?r(S,k,p):S.f(n,p)}catch(e){ok=false}
  if(!ok){if(S.S2[n])S.S2[n](Juice,k);else S.synth.call(Juice,n,k)}},
 // ---- music
 tracks:[],played:{},hist:[],hot:0,clock:0,gap:2,dk:1,dkT:0,rain:0,cueId:null,cueT:0,
 duck(to,sec){this.dk=Math.min(this.dk,to);this.dkT=Math.max(this.dkT,sec)},
 cue(id,wait=0){this.cueId=id;this.cueT=wait}, // play this piece next, once: Sound.cue('love')
 danger(sec=8){this.hot=Math.max(this.hot,sec)}, // call it while something is hunting or being hunted
 // what would suit this moment. Changes nothing, so anyone may ask
 mood(){if(typeof Game!=='undefined'&&Game.demo||!G.land)return'title';const d=G.deep,l=G.land,h=G.hour||12;
  if(this.hot>0)return'hunt';if(d&&!d.cave&&!d.dark){if(d.kind==='home')return h>20.5||h<5?'night':'evening';return/mall|shop|market|store|pool|cinema|picture house|arcade|museum/i.test(d.v&&d.v.ver>3&&!d.v.known?'':(d.name||'')+' '+(d.v&&d.v.th||''))?'mall':'temple'}
  if(h>=21||h<5)return'night';if(h>=17.3)return'evening';const gr=clamp((l.part||0)/(l.goal||.5)),first=(l.n||0)===0&&gr<.16,k=(l.n||0)%5;
  if(first)return h<9&&gr>.05?'morning':'dust';if(gr>.75)return h<11?'morning':'green';if(k===1)return'salt';if(k===2)return'orchard';if(k===3)return'frost';if(gr>.45&&h>11)return'green';return h<12?'morning':'dust'},
 hard:{hunt:1,temple:1,mall:1,title:1},whole:{title:1,green:1,dust:1},once:{birth:1,goodbye:1,love:1},soft:{mall:.5,night:.8,temple:.95},
 async tune(id){if(this.bufM&&this.bufM[id])return this.bufM[id];this.bufM=this.bufM||{};const b=await this.get('music/'+id),d=b&&await this.decode(b);if(d){const ks=Object.keys(this.bufM);while(ks.length>=3){const q=ks.shift();if(!this.tracks.some(t=>t.id===q))delete this.bufM[q]}this.bufM[id]=d}return d||null},
 start(id){if(this.bad[id]||this.none&&!this.file)return false;const t={id,v:0,to:1,sp:this.whole[id]?3:.4,t:0,len:80,ends:0};this.tracks.push(t);this.played[id]=this.clock;this.base=id==='salt'?440:392;const fail=()=>{this.bad[id]=1;t.dead=1;this.fails=(this.fails||0)+1;if(this.fails>2)for(const m of this.MUS)this.bad[m]=1};
  if(this.file){const e=t.el=this.pool.pop()||new Audio();e.src='audio/music/'+id+'.ogg';e.loop=!this.whole[id];e.volume=0;e.onerror=fail;e.onloadedmetadata=()=>t.len=e.duration||80;e.play().then(()=>{t.ok=1}).catch(()=>{if(!e.error)t.dead=1})}
  else this.tune(id).then(b=>{if(!b)return fail();if(t.to===0||t.dead)return t.dead=1;const a=Juice.ac,s=t.s=a.createBufferSource();s.buffer=b;s.loop=!this.whole[id];const g=t.g=a.createGain();g.gain.value=0;s.connect(g);g.connect(this.duckG);s.start();t.len=b.duration;t.ok=1});return true},
 stop(sec){for(const t of this.tracks)if(t.to>0){t.to=0;t.sp=1/sec}},
 now(){for(const t of this.tracks)if(t.to>0&&!t.dead)return t;return null},
 tick(dt){const a=Juice.ac;if(!a||!this.on)return;dt=Math.min(dt||0,.1);this.clock+=dt;this.hot=Math.max(0,this.hot-dt);this.dkT-=dt;if(this.dkT<=0)this.dk=1;this.dkv=lerp(this.dkv===undefined?1:this.dkv,this.dk,1-Math.exp(-dt*(this.dk<1?9:1.1)));this.duckG.gain.value=this.dkv;
  const vm=Juice.mvol;for(const t of this.tracks){if(t.ok)t.v=clamp(t.v+Math.sign(t.to-t.v)*dt*t.sp,0,1);t.t+=t.ok?dt:0;const v=Math.sin(t.v*Math.PI/2)*(this.soft[t.id]||1)*1.05;if(t.g)t.g.gain.value=v;if(t.el)t.el.volume=clamp(v*vm*this.dkv);if(t.to===0&&(t.v<=0||!t.ok))t.dead=1;if(t.dead){try{t.s&&t.s.stop()}catch(e){}if(t.g)t.g.disconnect();if(t.el){t.el.pause();t.el.onerror=t.el.onloadedmetadata=null;t.el.removeAttribute('src');t.el.load();this.pool.push(t.el)}}}
  this.tracks=this.tracks.filter(t=>!t.dead);
  const dn=G.deep,uw=dn?(dn.kind==='home'?.05:.42):0,q=1-Math.exp(-dt*2.5);this.sendFx.gain.value=lerp(this.sendFx.gain.value,uw,q);this.sendMus.gain.value=lerp(this.sendMus.gain.value,dn&&dn.kind!=='home'?.3:0,q);
  if((this.thT=(this.thT||0)-dt)<0){this.thT=.4;this.think(.4);this.air()}
  // only when the real pieces are missing: the old tune that writes itself
  if(this.MUS.length===0||this.bad[this.mood()]||this.none&&!this.file)this.synthMusic.call(Juice,dt)},
 think(dt){if(typeof Foes!=='undefined'&&G.me&&!(typeof Game!=='undefined'&&Game.demo))for(const m of Foes.list)if(!m.dead&&Math.hypot(m.x-G.me.x,m.y-G.me.y)<8){this.hot=Math.max(this.hot,7);break}
  if(Juice.mvol<=0){this.stop(1);return}const w=this.mood(),c=this.now();
  if(this.cueId){this.cueT-=dt;if(this.cueT<=0){const id=this.cueId;this.cueId=null;if(!c||c.id!==id){this.stop(3);this.start(id)}}return}
  if(c){const wh=this.whole[c.id],spent=wh?c.t>c.len-.1:c.t>c.len*(this.once[c.id]?1:c.id==='hunt'?99:c.rounds=c.rounds||(Math.random()<.35?2:1))-7; // each piece plays once or twice, then the land is quiet
   if(c.id!==w&&(this.once[c.id]?w==='hunt'||w!=='title'&&this.hard[w]&&c.id==='love':this.hard[w]||this.hard[c.id])){if(c.id==='hunt'&&c.t<18)return;this.stop(this.hard[w]?2.6:5);this.gap=this.hard[w]?.6:c.id==='title'?3:25}
   else if(spent){this.stop(wh?.3:7);this.gap=c.id==='title'&&w==='title'?9:20+Math.random()*40}this.w=w;return}
  this.gap-=dt;if(w!==this.w){if(this.hard[w])this.gap=Math.min(this.gap,1);else if(w==='evening'||w==='night'||w==='morning')this.gap=Math.min(this.gap,5+Math.random()*9);this.w=w}
  if(this.gap<=0){let id=w;if(!this.hard[w]&&this.hist[0]===w&&this.hist[1]===w)id={dust:'title',morning:'evening',green:'title',salt:'dust',orchard:'night',frost:'title',evening:'love',night:'frost'}[w]||w;if(this.start(id)){this.hist.unshift(id);this.hist.length=2;this.gap=9}else this.gap=20}},
 // ---- the sound of the place itself
 air(){if(!this.ambs){this.ambs={};this.loadAir();return}const W={dust:0,green:0,night:0,cave:0,rain:0,house:0},d=G.deep,h=G.hour||12,l=G.land;
  if(l&&G.me){if(d){if(d.kind==='home')W.house=.6;else W.cave=.9}else{let g=0,c=0;if(l.green)for(let b=-6;b<=6;b+=3)for(let a=-8;a<=8;a+=4){const x=G.me.x+a,y=G.me.y+b;if(l.in(x,y)){g+=l.green[l.I(x,y)]>0.4?1:0;c++}}g=c?g/c:0;const day=clamp((h-4.8)/1.4)*clamp((20-h)/1.6);W.dust=lerp(.75,.22,g);W.green=clamp(g*1.5)*day*.85;W.night=(1-day)*(.3+.6*g);if(l.fire){const q=Math.hypot(l.fire[0]+.5-G.me.x,l.fire[1]+.5-G.me.y);W.house=.7/(1+q*q/7);if(q>14)W.house=0}}
   if(typeof Game!=='undefined'&&Game.demo)W.green=Math.max(W.green,.5)}W.rain=d?0:clamp(this.rain);
  for(const n in this.ambs)this.ambs[n].gain.setTargetAtTime(W[n],Juice.ac.currentTime,d?.7:1.6)},
 async loadAir(){for(const n of this.AMB){let b=await this.get('amb/'+n);if(!b&&!this.noAir){const pk=await this.pack('amb');if(pk&&pk['amb_'+n]){const q=atob(pk['amb_'+n]),u=new Uint8Array(q.length);for(let i=0;i<u.length;i++)u[i]=q.charCodeAt(i);delete pk['amb_'+n];b=u.buffer}else this.noAir=true}const d=b&&await this.decode(b);if(!d){if(this.noAir)return;continue}const s=Juice.ac.createBufferSource(),g=Juice.ac.createGain();s.buffer=d;s.loop=true;g.gain.value=0;s.connect(g);g.connect(this.amb);s.start(0,Math.random()*d.duration*.8);this.ambs[n]=g}}
};
Juice.sound=Sound.sound;Juice.wake=()=>Sound.on?Sound.synthWake.call(Juice):Sound.wake();Juice.music=dt=>Sound.tick(dt);
// browsers allow sound only after a click or key, wherever it lands
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{if(!Sound.on||Juice.ac.state!=='running'&&!document.hidden)Juice.wake()},true);
