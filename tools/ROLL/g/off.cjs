// the puppet game's rules in node: game/ scripts + quiet.js, no browser
const vm=require('vm'),fs=require('fs');const B='/home/user/game-plan/puppet-game',g=B+'/game';
const nop=()=>P;const P=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='length'?0:k===Symbol.iterator?function*(){}:P,apply:()=>P,construct:()=>P,set:()=>true,has:()=>true});
const store={};function Storage(){}Object.assign(Storage.prototype,{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}});
const X={setTimeout:(f,ms,...r)=>{setImmediate(()=>f(...r));return 1},setInterval:()=>0,clearTimeout(){},clearInterval(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},addEventListener(){},removeEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),navigator:{getGamepads:()=>[],language:'en'},location:{search:'?new',reload(){}},Storage,localStorage:new Storage(),fetch:()=>new Promise(()=>{}),document:P,Image:P,Audio:P,AudioContext:P,OffscreenCanvas:P,ImageData:P,Path2D:P,Worker:P,Blob:P,URL:P,innerWidth:1280,innerHeight:720,devicePixelRatio:1,getComputedStyle:()=>P};
let a=(+process.env.SEED||5)*7919;Math.random=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
X.START_HANDS=1;for(const k in X)Object.defineProperty(globalThis,k,{value:X[k],writable:true,configurable:true});globalThis.window=globalThis;globalThis.self=globalThis;
const L=[...fs.readFileSync(g+'/index.html','utf8').matchAll(/src=([\w/.-]+\.js)/g)].map(m=>m[1]);L.splice(L.indexOf('src/main.js'),0,'../quiet.js');
const t0=performance.now();for(const f of L){let t=fs.readFileSync(g+'/'+f,'utf8');if(f==='src/main.js')t=t.replace(/^Game\.boot\(\);/m,'');try{vm.runInThisContext(t,{filename:f})}catch(e){console.log('!!',f,e.message,(e.stack||'').split('\n')[1])}}
exports.ms=performance.now()-t0;exports.run=s=>vm.runInThisContext(s);exports.store=store;exports.P=P;
