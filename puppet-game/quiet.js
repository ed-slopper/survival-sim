'use strict';
// ---------- the big game without its own picture. Loads just before main.js. The rules run as they are; what they would draw is only written down in a list,
// name by name and place by place, and the stage (stage.js) puts puppets there. No sheet of pictures is ever made
const Quiet=(()=>{
const S={list:[],lights:[],on:false,names:null},none=()=>{},one=[0,0,0,0];
const pic=(w,h)=>({data:new Uint8ClampedArray(Math.max(1,w*h*4)),width:w,height:h});
// the store of pictures: every picture is a name, its size a guess, and how it would be made is kept in case somebody wants a small icon of it
const SIZE=[[/^p.*_0/,10,9],[/^p.*_1/,16,18],[/^p/,24,30],[/^fo_/,90,150],[/^me/,24,34]];
Object.assign(Atlas,{init(){this.c=this.n={width:1,height:1};this.cx=this.nx={getImageData:(x,y,w,h)=>pic(w,h),putImageData:none,drawImage:none,clearRect:none,fillRect:none}},
 get(name,make){let s=this.all[name];if(!s){s=this.all[name]={x:0,y:0,w:16,h:16,name,foot:0,sh:0,flex:0,mk:make};for(const q of SIZE)if(q[0].test(name)){s.w=q[1];s.h=q[2];break}}else if(!s.mk&&make)s.mk=make;return s},
 add(name,b){const s=this.get(name);s.w=b.w;s.h=b.h;return s},grow:none,flush:none,fresh:none,full:false,
 icon(s,size,cv){cv=cv||document.createElement('canvas');let b=null;try{b=s.raw||s.mk&&s.mk()}catch(e){}if(!b||!b.c){cv.width=cv.height=1;return cv}const w=b.w,h=b.h,k=Math.max(1,Math.floor(size/Math.max(w,h)));cv.width=w;cv.height=h;cv.getContext('2d').putImageData(b.c,0,0);cv.style.width=w*k+'px';cv.style.height=h*k+'px';return cv}});
// the picture itself: nothing but the size of what is looked at
for(const k in GL)if(typeof GL[k]==='function')GL[k]=none;
Object.assign(GL,{scale:1,w:640,h:704,q:0,crt:0,cv:null,hook:{ground:[],over:[],air:[]},init(cv){this.cv=cv},resize:none,
 sprite(s,X,Y,o){if(S.on&&s)S.list.push(s,X,Y,o||0)},light(x,y,r,c,k=1,cast=0,h=22){if(S.on&&k>.02)S.lights.push([x/TS,y/TS,r/TS,c,k,h/TS,cast])},end(e){S.env=e}});
Land.prototype.upload=function(){this.dirty=false;S.fresh=(S.fresh||0)+1;GL.land=this};
if(typeof Deep!=='undefined'&&Deep.prototype.upload&&Deep.prototype.upload!==Land.prototype.upload)Deep.prototype.upload=Land.prototype.upload;
if(typeof Seeds!=='undefined')Seeds.twigs=()=>[[-4,-14],[4,-14],[0,-19],[-3,-9],[3,-10]];
if(typeof Odd!=='undefined')Odd.tick=none;
// its own drawer for what is kept: never the garden of the other version
const LS=Storage.prototype,own=k=>typeof k==='string'&&k.startsWith('oneplant')?'puppetgame'+k.slice(8):k;
for(const f of['getItem','setItem','removeItem']){const was=LS[f];LS[f]=function(k,...a){return was.call(this,own(k),...a)}}
if(typeof Muse!=='undefined')Muse.find=async()=>{};
// one look at what stands where. x0..y1 tiles
S.read=(x,y,w,h,dt)=>{GL.w=w*TS;GL.h=h*TS;Game.shot=[x+w/2,y+h/2];Game.cam=[x*TS,y*TS];S.list.length=0;S.lights.length=0;S.on=true;try{S.draw.call(Game,dt)}finally{S.on=false}return S};
S.join=()=>{S.draw=Game.draw;Game.draw=none};
return S})();
