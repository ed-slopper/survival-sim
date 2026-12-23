// the real engine files in one node context, nothing drawn
const fs=require('fs'),vm=require('vm');const D='/home/user/game-plan/one-plant/';
const el=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='style'?{}:el(),apply:()=>el(),set:()=>true});
const box={console,setTimeout,clearTimeout,performance,location:{search:'?ai=off'},URLSearchParams,document:{createElement:el,querySelector:()=>null,getElementById:()=>null,head:el(),body:el(),documentElement:el(),hidden:false,addEventListener(){}},navigator:{},localStorage:{getItem:()=>null,setItem(){}},addEventListener(){},matchMedia:()=>({matches:false}),devicePixelRatio:1,requestAnimationFrame(){}};box.window=box;vm.createContext(box);
module.exports=(files,tail)=>{let src='';for(const f of files)src+=fs.readFileSync(f[0]==='/'?f:D+f,'utf8').replace(/^'use strict';/,'')+'\n;';vm.runInContext(src+tail,box,{filename:'all.js'});return box};
