'use strict';
// just before main.js: the person is the puppet, so nobody has to be made up first; the rules wait until the stage stands
Maker.start=done=>{const k={...randomLook(R),name:'',gift:0,seed:R.int(9999)};k.face=k.face||0;k.nose=k.nose||0;k.beard=k.beard||0;k.seek='any';k.extra=[];k.mark=0;Quiet.begin=()=>done(k)};
// effects and air each in one file, cut apart here; music comes later
if(typeof Sound!=='undefined'){const S=Sound,M=window.SMAP||{fx:{},amb:{}},whole={};S.file=false;const load=f=>whole[f]=whole[f]||fetch(f).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
S.get=async p=>{const[k,n]=p.split('/'),a=M[k]&&M[k][n];if(!a)return null;const b=await load(k+'.mp3');return b?b.slice(a[0],a[0]+a[1]):null};S.pack=async()=>null;for(const k in S.N)if(!M.fx[k+'_0'])delete S.N[k];if(!M.fx.vb_0)S.setVoice=()=>{};
const dec=S.decode;S.decode=async function(b){const d=await dec.call(this,b);if(!d||d.duration>30)return d;const c=d.getChannelData(0),n=c.length,m=Math.min(n>>2,d.sampleRate*.09|0);let i=0,j=n;while(i<m&&Math.abs(c[i])<.0012)i++;while(n-j<m&&Math.abs(c[j-1])<.0006)j--;if(i+n-j<200)return d;try{const o=Juice.ac.createBuffer(1,j-i,d.sampleRate);o.getChannelData(0).set(c.subarray(i,j));return o}catch(e){return d}}}
