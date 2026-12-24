'use strict';
// ---------- the belt in three parts: your empty hand on the left, what you own in the middle, the bag on the right, a small gap between.
// The number keys go from left to right: 1 is always the hand, 2 to 9 and 0 what you own. The bag has its own key; its pocket is only there for fingers, who have no keys
const Belt=(()=>{
let L_=null,R_=null,bagOn=0,acc=0,sig='';
const SK=['#4a2620','#83463a','#bd7a5a','#e0a57c','#f6d0a6'];
const handArt=()=>Atlas.get('belthand',()=>mk(26,28,p=>{p.ball(13,18,6.6,6.4,SK,{});p.ball(13,24,4.6,3.6,SK,{t:-.4});for(const[x,y,a,b]of[[8.4,14,6.4,6.6],[11.6,13,11,3.6],[14.8,13,15.4,4],[18,14.4,19.6,7]])p.stroke([[x,y],[a,b]],1.9,1.7,SK,{z:4});p.stroke([[18,20],[23,15.4]],2.1,1.7,SK,{z:5})}));
const sprigArt=()=>Atlas.get('sprig',Start.A.sprig),none=()=>!UI.slots.some(s=>s.k===G.tool);
const side=c=>{const d=el('div','side '+c);d.id='bar';d.onmousedown=e=>e.stopPropagation();$('#ui').append(d);return d};
function make(){if(L_)return;L_=side('left');R_=side('right');const h=el('div','slot handslot');h.title='Empty hand';h.onmousedown=e=>{e.stopPropagation();hand()};h.append(el('span','',''),el('i','','1'));L_.append(h);document.head.append(Object.assign(document.createElement('style'),{textContent:'#bar.side{transition:none}.side .bagslot{margin-left:0!important}#bar.none{visibility:hidden}@media(any-pointer:fine){#ui .bagslot,#ui>#bar.side.right{display:none}}'}));addEventListener('resize',()=>{sig='';place()})}
function place(){const b=$('#bar'),w=b.classList.contains('none')?0:b.offsetWidth,g=w?12:6,a=L_.offsetWidth,c=R_.offsetWidth,W=innerWidth;let l=W/2-w/2-g-a,r=W/2+w/2+g;
 const tight=w&&(l<2||r+c>W-2);L_.style.transform=R_.style.transform='none';L_.style.left=(tight?4:l)+'px';R_.style.left=(tight?W-c-4:r)+'px';L_.style.marginBottom=R_.style.marginBottom=tight?b.offsetHeight+4+'px':''}
function hand(){bagOn=0;UI.tray(false);G.tool='';Juice.sound('ui',0);UI.sig='';UI.bar()}
const bar=UI.bar;UI.bar=function(){const r=bar.call(this);make();const b=$('#bar'),k=b.querySelector('.bagslot')||R_.querySelector('.bagslot');if(k&&k.parentNode!==R_)R_.append(k);if(G.tool&&!none())bagOn=0;
 const h=L_.firstChild,on=!bagOn&&(G.tool===''||none()),sp=!!(G.sprig&&!G.deep),q=[this.slots.map(s=>s.k).join(),on,sp,bagOn,b.offsetWidth].join('|');if(q!==sig){sig=q;b.classList.toggle('none',!this.slots.length);h.classList.toggle('on',on);if(k)k.classList.toggle('on',!!bagOn);const s=h.querySelector('span');if(s.dataset.k!==(sp?'p':'h')){s.dataset.k=sp?'p':'h';s.innerHTML='';s.append(artOf(sp?sprigArt():handArt(),40))}place()}return r};
const pick=UI.pick;UI.pick=function(k){bagOn=0;return pick.call(this,k)};
// d: how far the wheel turned
function roll(d){acc+=Math.max(-100,Math.min(100,d));if(Math.abs(acc)<50)return;const s=acc>0?1:-1;acc=0;const o=['',...UI.slots.map(x=>x.k),...matchMedia('(any-pointer:fine)').matches?[]:['\tbag']],at=bagOn?o.length-1:Math.max(0,o.indexOf(G.tool)),n=o[(at+s+o.length)%o.length];
 if(n==='')hand();else if(n==='\tbag'){G.tool='';bagOn=1;UI.tray(false);Juice.sound('ui',9);UI.sig='';UI.bar();UI.name('Bag')}else{bagOn=0;G.tool=n;Juice.sound('ui',at);UI.sig='';UI.bar();UI.name(UI.slots.find(x=>x.k===n).t)}}
const click=Game.click;Game.click=function(f){if(bagOn&&f){bagOn=0;mouse.down=false;UI.sig='';UI.bar();UI.menu('Bag');return}if(!bagOn)return click.call(this,f)};
addEventListener('keydown',e=>{if(e.key==='1'&&!e.repeat&&!UI.open&&!Game.paused&&!Game.demo&&!$('.maker'))hand()});
return{roll,hand,bag:()=>!!bagOn}})();
