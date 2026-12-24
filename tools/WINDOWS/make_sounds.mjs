// node make_sounds.mjs <out folder>: makes the hand-built sounds of the game as ogg (needs ffmpeg). No recordings, no model: only maths.
// A drop falling in water is a small bubble that rings: a sine whose pitch climbs a little while it dies away. Many of them, big and small, over a breath of noise, are a splash
import fs from'fs';import{spawnSync}from'child_process';import path from'path';
const OUT=process.argv[2],SR=44100;fs.mkdirSync(OUT,{recursive:true});
let seed=1;const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+R()*(b-a),lr=(a,b)=>a*Math.pow(b/a,R());
const buf=s=>new Float32Array(SR*s|0);
// a ringing bubble: f pitch, v loudness, d how long, up how far the pitch climbs
const bub=(o,at,f,v,d,up=.25)=>{let p=R()*6;const n=d*6*SR|0,s=at*SR|0;for(let i=0;i<n&&s+i<o.length;i++){const t=i/SR;p+=6.28318*f*(1+up*Math.min(1,t/d/2))/SR;o[s+i]+=v*Math.sin(p)*Math.exp(-t/d)*Math.min(1,t/.0012)}};
// a breath of noise between two gliding edges (lo, hi in Hz). env(u) with u 0..1
const air=(o,at,d,v,lo,hi,env)=>{const n=d*SR|0,s=at*SR|0;let a=0,b=0,c=0,e=0;for(let i=0;i<n&&s+i<o.length;i++){const u=i/n,w=R()*2-1,k=x=>1-Math.exp(-6.28318*x/SR),kh=k(typeof hi==='function'?hi(u):hi),kl=k(typeof lo==='function'?lo(u):lo);a+=(w-a)*kh;b+=(a-b)*kh;c+=(b-c)*kl;e+=(b-c-e)*kl;o[s+i]+=v*(b-c-e)*env(u)}};
const hit=(a=.01,k=5)=>u=>Math.min(1,u/a)*Math.exp(-k*u)*(1-u),hump=u=>Math.sin(Math.PI*u)**1.5;
const thud=(o,at,f,to,v,d)=>{let p=0;const s=at*SR|0;for(let i=0;i<d*5*SR&&s+i<o.length;i++){const t=i/SR;p+=6.28318*(to+(f-to)*Math.exp(-t/.028))/SR;o[s+i]+=v*Math.sin(p)*Math.exp(-t/d)*Math.min(1,t/.002)}};
const grains=(o,at,d,n,v,lo,hi,len=[.004,.02],sh=u=>1-u)=>{for(let k=0;k<n;k++){const u=R();air(o,at+u*d,lr(...len),v*sh(u)*rr(.3,1),lo,lr(lo*1.5,hi),hit(.05,4))}};
const drops=(o,at,d,n,v,lo,hi,sh=u=>1-u)=>{for(let k=0;k<n;k++){const u=R(),f=lr(lo,hi);bub(o,at+u*d,f,v*sh(u)*rr(.25,1)*Math.pow(lo/f,.35),Math.min(.05,14/f),rr(.05,.5))}};
// name: [how many versions, seconds, loudness in the game in dB, what happens]
const S={
 // water
 scoop:[4,.95,-3,o=>{bub(o,.02,rr(210,280),.5,.05,.7);air(o,0,.3,.9,300,u=>2600-1500*u,hit(.08,3.4));drops(o,.03,.4,26,.42,420,2600);bub(o,.2+R()*.06,rr(420,560),.3,.03,.6);drops(o,.42,.42,7,.3,900,3200)}],
 pourh:[4,1.15,-3,o=>{air(o,0,.75,.55,700,u=>5200-2600*u,u=>Math.min(1,u*9)*(1-u)**1.2);drops(o,0,.62,54,.34,520,3400,u=>1-u*.6);for(let k=0;k<9;k++)air(o,rr(.02,.6),.05,.9,120,rr(500,900),hit(.04,4));drops(o,.62,.45,6,.26,800,2400)}],
 drip:[6,.32,-9,o=>{const f=lr(620,1900);bub(o,.004,f,.6,.03,rr(.25,.7));if(R()<.6)bub(o,rr(.05,.09),f*rr(1.2,1.6),.22,.018,.3);air(o,0,.02,.3,1500,6000,hit())}],
 flick:[3,.62,-5,o=>{for(const a of[0,.21]){air(o,a,.13,.7,700,u=>1500+3800*u,hump);drops(o,a+.05,.2,14,.3,1300,4600);grains(o,a+.06,.2,10,.6,1800,7000)}}],
 gulp:[3,.62,-5,o=>{const f=rr(210,260);bub(o,.03,f,.7,.045,1.1);bub(o,.09,f*1.7,.35,.03,.6);air(o,0,.12,.5,250,1100,hump);bub(o,.33,f*.85,.5,.05,.9);air(o,.42,.16,.15,900,2600,hump)}],
 wade:[4,.7,-6,o=>{air(o,0,.34,1,250,u=>900+1300*u,u=>Math.min(1,u*7)*(1-u)**1.6);drops(o,.02,.4,20,.36,330,1700);bub(o,.05,rr(170,230),.4,.05,.6)}],
 brook:[5,2.4,-13,o=>{const w=u=>Math.sin(Math.PI*u);air(o,0,2.4,.28,350,1700,w);drops(o,.05,2.1,130,.3,380,2300,u=>.35+.65*w(u));for(let k=0;k<5;k++){const a=rr(.1,1.9),f=rr(300,560);for(let j=0;j<4;j++)bub(o,a+j*rr(.03,.055),f*(1+j*.13),.2*w(a/2.4),.035,.5)}}],
 // earth and feet
 open:[4,1.05,-2,o=>{for(let k=0;k<4;k++){const a=k*.07+R()*.04;air(o,a,.05,1.6,300,rr(1400,2600),hit(.02,5));thud(o,a,rr(150,220),80,.35,.03)}grains(o,.12,.55,60,.9,350,3600,[.004,.03]);air(o,.1,.6,.6,90,520,hit(.1,3));for(let k=0;k<3;k++)bub(o,.4+k*.11,rr(260,420),.13,.03,.4)}],
 stamp:[3,.85,2,o=>{thud(o,0,190,46,1.1,.075);air(o,0,.16,2,60,420,hit(.01,5));grains(o,.004,.26,60,1.2,700,6500,[.003,.022]);air(o,.01,.22,.9,900,4200,hit(.01,6));grains(o,.25,.4,16,.45,500,2600)}],
 grind:[4,.34,-5,o=>{air(o,0,.24,.8,260,u=>900+900*Math.sin(3.14*u),hump);grains(o,.01,.2,55,1,600,5200,[.003,.012],hump)}],
 legup:[2,.4,-12,o=>{air(o,0,.3,.6,500,u=>1200+1500*u,hump);grains(o,.03,.22,16,.35,900,4000,[.006,.02],hump)}],
 // leaves and small things
 leaf:[5,.5,-9,o=>{const n=3+R()*3|0;for(let k=0;k<n;k++)air(o,k*rr(.04,.07),rr(.07,.14),.5*rr(.5,1),1500,rr(4200,8200),hump);grains(o,0,.34,26,.5,2200,8800,[.002,.01],hump)}],
 perk:[3,.95,-6,o=>{for(let k=0;k<7;k++)air(o,k*.05+R()*.015,.09,.18+k*.05,1300+k*150,3200+k*600,hump);grains(o,.05,.45,30,.45,2400,9000,[.002,.008],hump);const f=[587,698,784][R()*3|0];for(let k=0;k<3;k++)bub(o,.22+k*.1,f*[1,1.335,1.5][k],.13,.11,0)}],
 seedfall:[4,.28,-8,o=>{const n=2+R()*2|0;for(let k=0;k<n;k++){const a=k*rr(.045,.075),f=rr(1500,2500);bub(o,a,f,.4/(k+1),.007,0);bub(o,a,f*1.62,.2/(k+1),.004,0);air(o,a,.012,.6/(k+1),1500,7000,hit())}}],
 bag:[3,.42,-9,o=>{air(o,0,.16,.5,400,2600,hump);air(o,.14,.2,.6,500,3400,hump);grains(o,.02,.3,22,.4,900,5000,[.004,.02],hump)}],
 break:[3,.75,-3,o=>{for(let k=0;k<5;k++){const a=k*k*.022+R()*.01;air(o,a,.03,1.6/(k+1)+.4,500,rr(2600,5200),hit(.01,6))}bub(o,.004,rr(500,700),.4,.02,-.2);grains(o,.1,.45,26,.55,900,5600,[.003,.016])}],
 // small lives
 chirp:[6,.8,-14,o=>{const f=rr(2500,3700),n=2+R()*4|0,k0=R();for(let k=0;k<n;k++){const a=.02+k*rr(.09,.15),d=rr(.04,.08),s=a*SR|0,b=f*rr(.88,1.14);let p=0;for(let i=0;i<d*SR&&s+i<o.length;i++){const u=i/(d*SR);p+=6.28318*b*(1+(k0<.5?.24*Math.sin(3.14*u):.3*(1-u)))/SR;o[s+i]+=.5*Math.sin(p+.5*Math.sin(p*.5))*Math.sin(3.14*u)**1.2}}}],
 cricket:[3,1.1,-22,o=>{const f=rr(4100,4800);for(let g=0;g<3;g++)for(let k=0;k<3;k++){const s=(.03+g*.34+k*.034)*SR|0;for(let i=0;i<.022*SR;i++)o[s+i]+=.5*Math.sin(6.28318*f*i/SR)*Math.sin(3.14*i/(.022*SR))}}],
 buzz:[3,.95,-17,o=>{const f=rr(170,215);let p=0;for(let i=0;i<.9*SR;i++){const u=i/(.9*SR);p+=f*(1+.05*Math.sin(u*9)+.05*u)/SR;const x=(p%1)*2-1;o[i]+=.3*(x*x*x-.4*x)*Math.sin(3.14*u)**1.5}}],
 nibble:[4,.42,-10,o=>{for(let k=0;k<4;k++)grains(o,k*.09,.04,7,.8,900,5200,[.003,.01])}],
 gust:[3,3,-15,o=>{const c=rr(.35,.6),e=u=>Math.exp(-(((u-c)/.24)**2))*Math.sin(3.14*u);air(o,0,3,1,160,u=>380+900*e(u),e);air(o,0,3,.3,900,u=>1500+2200*e(u),u=>e(u)**2)}]
};
const LV={},N={};for(const n in S){const[c,sec,lv,f]=S[n];N[n]=c;LV[n]=lv;for(let i=0;i<c;i++){seed=[...n].reduce((a,x)=>a*31+x.charCodeAt(0)|0,7)+i*977;const o=buf(sec);f(o);
 // no click at the ends, no rumble below hearing, then the same loudness for all: the loudest 50 ms sit at -16 dB, peaks stay below -1.5 dB
 let hp=0,pr=0;for(let k=0;k<o.length;k++){const x=o[k];hp=.996*(hp+x-pr);pr=x;o[k]=hp}const fd=SR*.03|0;for(let k=0;k<fd;k++)o[o.length-1-k]*=k/fd;for(let k=0;k<40;k++)o[k]*=k/40;
 let pk=0,rm=0;const w=SR*.05|0;for(let a=0;a+w<=o.length;a+=w>>1){let e=0;for(let k=a;k<a+w;k++){e+=o[k]*o[k];pk=Math.max(pk,Math.abs(o[k]))}rm=Math.max(rm,Math.sqrt(e/w))}if(!(pk>0)||!isFinite(pk))throw Error('silent or broken: '+n+i);
 const g=Math.min(.16/rm,.84/pk),b=Buffer.alloc(o.length*2);for(let k=0;k<o.length;k++)b.writeInt16LE(Math.max(-32767,Math.min(32767,o[k]*g*32767|0)),k*2);
 const r=spawnSync('ffmpeg',['-v','error','-y','-f','s16le','-ar',String(SR),'-ac','1','-i','-','-c:a','libvorbis','-q:a','3','-map_metadata','-1',path.join(OUT,n+'_'+i+'.ogg')],{input:b});if(r.status)throw Error(String(r.stderr))}}
console.log(JSON.stringify({N,LV}));
