'use strict';
// ---------- the half megabyte edition: what stands in for the parts that stayed at home. Loads after phone.js, just before main.js
// var, so that a script above may ask "is there one?" before this line has run
var Family={near:[],where:null,act:new Map(),people:[],me(){return null},look:k=>k,mine:()=>G.look,shine:()=>1,age:()=>30,age_:()=>30,slot:h=>h>=21.3||h<5.8?'night':'work',goal:()=>null};
// "you have a house" keeps the crates out of the game. Nobody has a house here
var Homes={mine:()=>MINI.none,EXT:{},YARD:{}};
const MINI=(()=>{const none={land:-1};
// ---- the frames of the pages arrive as letters: a line of colours, then a letter a dot
MINIPIC.split('\n\n').forEach((t,n)=>{const[pal,...r]=t.split('\n'),P=pal.split(' ').map(h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16)||0).concat(h?h.length>6?parseInt(h.slice(6),16):255:0)),c=document.createElement('canvas');c.width=r[0].length;c.height=r.length;const x=c.getContext('2d'),d=x.createImageData(c.width,c.height);
 r.join('').split('').forEach((q,i)=>{const a=q.charCodeAt(0);d.data.set(P[a<58?a+4:a<91?a-65:a-71],i*4)});x.putImageData(d,0,0);document.documentElement.style.setProperty('--p'+n,'url('+c.toDataURL()+')')});
// ---- the land: no crates, they are a house in pieces
const st=Land.prototype.start;Land.prototype.start=function(){for(const p of this.props)if(p.t==='crate')for(let b=-1;b<1;b++)for(let a=-1;a<1;a++){const i=this.I(p.x+a*.5,p.y+b*.5-.01);if(this.in(p.x+a*.5,p.y+b*.5-.01)&&!this.floor[i])this.solid[i]=0}this.props=this.props.filter(p=>p.t!=='crate');return st.call(this)};
// ---- sound: the game's own synthesizer, nothing is asked for from outside
if(typeof Sound!=='undefined'){Sound.get=async()=>null;Sound.pack=async()=>null;Sound.none=true;Sound.noAir=true;Sound.N={};Sound.setVoice=null}
// ---- no local AI, no villagers: their buttons go
if(typeof Muse!=='undefined'){Muse.find=async()=>{};Muse.wake=()=>{}}
const t=UI.tabSettings;UI.tabSettings=function(p){const r=t.apply(this,arguments),w=p.querySelector('.settings');if(w){const u=w.querySelector('.uis');if(u)u.remove();for(const b of[...w.querySelectorAll('button,p')])if(/hurt villagers|Local AI|local AI|Electric piano/.test(b.textContent))b.remove()}return r};
return{none}})();
