'use strict';
// ---------- the looks. Loaded after ui.js. Picks the frame set (skin.css + one theme) and adds the few bits of page it needs.
const Skin={names:{mix:'Mix','':'Plain',dug:'Dug up',notebook:'Notebook',picture:'Picture House'},
 get(){return document.documentElement.dataset.ui||''},
 set(n,keep=1){if(n)document.documentElement.dataset.ui=n;else delete document.documentElement.dataset.ui;if(keep)try{localStorage.oneplantUI=n}catch(e){}},
 // the cinema carpet is only for special places
 place(on){document.documentElement.classList.toggle('carpet',!!on)},
 // the knitted boxes grow to the next whole stitch, so the frame is never stretched or cut
 whole(d){const c=getComputedStyle(d),on=this.get()==='mix',card=d.id==='card',v=k=>parseFloat(c.getPropertyValue(k))||0,t=card?'--kc':'--ks';d.fit=d.fit||[0,0];
  for(const[i,p,size,a,b]of[[0,'--ax','width','borderLeftWidth','borderRightWidth'],[1,'--ay','height','borderTopWidth','borderBottomWidth']]){if(card&&!i)continue;const st=v(t+'wh'[i])*v('--s'),box=parseFloat(c[size])-parseFloat(c[a])-parseFloat(c[b])-d.fit[i],add=on&&st&&box>0?Math.ceil(box/st-.02)*st-box:0;if(Math.abs(add-d.fit[i])>.05){d.fit[i]=add;d.style.setProperty(p,add+'px')}}},
 watch(){if(typeof ResizeObserver==='undefined')return;const o=new ResizeObserver(l=>l.forEach(e=>this.whole(e.target)));for(const k of['sky','near','hp','card'])o.observe($('#'+k),{box:'border-box'})},
 init(first=''){let n=first;try{const s=localStorage.oneplantUI;if(s!==undefined&&s in this.names)n=s}catch(e){}this.set(n,0);
  const wrap=(o,k,f)=>{const was=o[k];o[k]=function(...a){const r=was.apply(this,a);f.apply(this,[r,...a]);return r}};
  if(UI.root)this.watch();else wrap(UI,'init',()=>this.watch());
  // the dial has a frame for every hour and seventeen steps of green
  wrap(UI,'clock',()=>{this.place(/cinema|arcade/.test(G.deep&&G.deep.v&&G.deep.v.th||''));const d=$('#dial'),h=Math.floor(G.hour)%24,g=Math.round(clamp(G.land.part/G.land.goal)*16);if(this.h!==h||this.g!==g){this.h=h;this.g=g;d.style.setProperty('--hr',h);d.style.setProperty('--gr',g)}});
  wrap(UI,'tabSettings',(r,p)=>{const w=p.querySelector('.settings');if(!w)return;const u=el('div','uis','<span>Look</span>');for(const k in this.names){const b=el('button',k===this.get()?'on':'',this.names[k]);b.onclick=()=>{this.set(k);Juice.sound('ui',2);UI.menu('Settings')};u.append(b)}w.insertBefore(u,w.children[2]||null)});
  // a portrait at the top of the family notes
  if(typeof Family!=='undefined')wrap(Family,'detail',(r,d,p)=>{if(!this.get()||!p||!P(p.id))return;const c=Family.face(p,'calm',128);c.classList.add('port');d.prepend(c)})}
};
Skin.init('mix');
