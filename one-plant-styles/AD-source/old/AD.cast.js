// ============================================================ 6. THE PEOPLE. Only choices from here on: body, skin, hair, face, clothes, props, stance.
const WHO={
 man:{body:{},skin:SK.fair,turn:1,hair:{k:'tousle',col:'#6a4028'},face:{smile:1},legs:'#46588c',boots:'#7a4a2c',sleeve:{col:'#c4442e'},carry:9,
  pose:{hip:-1,chest:.4,tS:-.06,tH:.08,fL:[-3.4,0],fR:[5,-.6],hL:[-9.4,-28.4],hR:[8.4,-19.6],sway:.4},
  under(f,s){W_.shirt(f,s,'#e2d0a4')},over(f,s){W_.coat(f,s,'#c4442e',{len:1.45,gap:.36});W_.strap(f,s,'#8a5a30','#94804a');W_.scarf(f,s,'#d8982e')},propL(f,s,h){PROP.pot(f,[h[0]-1,h[1]-.6])},hL:'flat'},
 woman:{body:{sh:5.7,ch:5,wa:3.9,hi:5.1,leg:22,tor:11.8,neck:1.4,aw:3.7,lw:5.2},skin:'#cc8456',turn:1,hair:{k:'plait',col:'#5c2630',tie:'#e0b040',fall:'10,6 10.6,11 9.4,16.6'},face:{smile:1,soft:1,lash:1,lip:1,thin:1,blush:1,kind:1},hat:['straw','#dcae4c','#b8433a'],legs:'#7c5a3c',boots:'#5a3428',bh:7.4,sleeve:{col:'#ecdcb2',roll:.12},carry:9,
  pose:{hip:1.2,chest:-.2,tS:.06,tH:-.1,fL:[-4.8,-.4],fR:[3.6,0],hL:[-11,-30],hR:[6,-20.6],hx:-.4},
  under(f,s){W_.shirt(f,s,'#ecdcb2',{neck:SK.tan})},over(f,s){W_.vest(f,s,'#3f8060');W_.tied(f,s,'#8c4468')},back(f,s,h){PROP.hoe(f,h)},hL:'grip'},
 wizard:{body:{sh:6,ch:5.8,wa:5.2,hi:5.6,leg:20.8,tor:12.8,flare:4.2,stoop:.4},skin:SK.old,turn:-1,hair:{k:'side',col:'#d8d2d2'},brow:'#d8d2d2',beard:['long','#d8d2d2'],face:{old:1,nomouth:1},hat:['wizard','#454a9c','#a8743c'],legs:'#4a3a54',boots:'#6a4030',sleeve:{col:'#4a4fa0',w:1.8},carry:7,
  pose:{hip:.4,fL:[-3,0],fR:[4,-.5],hL:[-12,-27],hR:[4.6,-23],sway:.4,tS:-.05},
  under(f,s){W_.skirt(f,s,'#7a5580',2.36)},over(f,s){W_.coat(f,s,'#4a4fa0',{len:2.36,gap:.24,wide:1.14,trim:1});W_.belt(f,s,'#a8743c',.92)},back(f,s,h){PROP.staff(f,h)},hL:'grip',hR:'flat'},
 shop:{body:{sh:7.2,ch:8.8,wa:12.8,hi:12,leg:19.4,tor:15,belly:8,lw:7,aw:5,flare:.4,neck:2,up:7.4,fo:7},skin:SK.rose,turn:-1,hair:{k:'side',col:'#5a3428'},beard:['tache','#5a3428'],face:{wide:1,red:1,nomouth:1,kind:1},legs:'#554868',boots:'#6a4030',sleeve:{col:'#ead9b0',roll:.05},
  pose:{fL:[-5,0],fR:[5.6,-.6],hL:[-12.4,-21],hR:[7,-24],tS:.05},
  under(f,s){W_.shirt(f,s,'#ead9b0',{len:1.04})},over(f,s){W_.vest(f,s,'#8e3440');W_.apron(f,s,'#3f8482',.84,1.5,{w:.9});if(s.dir==='front'){f.paint(f.poly([[53,53.6],[57,53],[57.4,60],[53.6,60.6]]),'#ead9b0',{t:3.3});f.pen([[55,55],[55.4,59.6]],2,f.last)}},hL:'fist',hR:'flat'},
 soldier:{body:{sh:6.8,ch:5.8,wa:4.8,hi:5.2,leg:21.8,tor:12.6,flare:3.4},skin:SK.old,turn:1,hair:{k:'side',col:'#e2dcd6'},brow:'#e2dcd6',beard:['tache','#e2dcd6'],face:{old:1,nomouth:1},hat:['kepi','#3f4c78','#b03a34'],legs:'#8e3a40',boots:'#3c2a34',bh:6.6,sleeve:{col:'#62749c',cuff:'#b03a34'},carry:11,
  pose:{hip:.6,fL:[-3,0],fR:[4.4,-.5],hL:[-11.6,-24],hR:[7,-20],sway:-.4,tS:.05,tH:-.04},
  under(){},over(f,s){W_.coat(f,s,'#62749c',{len:2.1,gap:0,but:'#e0b040',but2:1,collar:'#b03a34'});W_.belt(f,s,'#7a4628',.88,'#e8c050');
   if(s.dir==='front'){const q=(u,v,c,t)=>{const[x,y]=s.T(u,v);f.px(x|0,y|0,c,t)};q(.6,.26,'#c8402f',4);q(.6,.34,'#e8c050',5)}},
  // his other sleeve is empty: folded up and pinned
  noarm(f,s,a){const[x,y]=a.S;f.paint(f.line([[x,y],[x+(s.dir==='back'?-1:1),y+6.4]],5,5.4),'#62749c',{t:2.7,n:.2});f.paint(f.poly([[x-1.8,y+7.4],[x+3.4,y+8.4],[x+1.8,y+2.8],[x-2,y+3.4]]),'#62749c',{t:3.2});f.px(x|0,y+4|0,'#fff0c8',5)},back(f,s,h){PROP.cane(f,h)},hL:'fist'},
 miner:{body:{sh:6.6,ch:5.8,wa:4.7,hi:5.6,leg:21.4,tor:12,lw:5.8,aw:4.8},skin:SK.brown,turn:1,hair:{k:'plait',col:'#3e2430',tie:'#c4442e',fall:'.2,6.6 -1.2,11 -.4,16.4'},face:{soft:1,lash:1,smile:1},hat:['helmet','#e0a430'],legs:'#a87434',boots:'#4a2e2a',bh:5.6,patch:1,sleeve:{col:'#35827e',roll:.02},carry:11,
  pose:{hip:-1,chest:.2,tS:-.06,tH:.08,fL:[-3.4,0],fR:[5,-.5],hL:[-10.8,-21],hR:[8.6,-29],hx:-.4},
  under(f,s){W_.shirt(f,s,'#35827e')},over(f,s){const z=s.dir==='back';if(!z)f.paint(f.poly(s.uv('-.62,.3 .66,.3 .8,.95 -.78,.95')),'#a87434',{t:3.2});for(const k of[-.52,.56])f.paint(f.line(s.uv(z?`${k},0 0,.6 ${-k*.2},.9`:`${k},0 ${k},.34`),1.6),'#a87434',{t:3,c:.4});W_.belt(f,s,'#7a4628',.92,'#e8c050');if(!z)for(const k of[-.5,.56]){const[x,y]=s.T(k,.34);f.px(x|0,y|0,'#e8c050',5)}W_.scarf(f,s,'#c4442e',{short:1})},
  propL(f,s,h){PROP.lantern(f,h)},hL:'fist',hR:'grip',backR(f,s,h){PROP.pick(f,h)}},
 music:{body:{sh:6,ch:5,wa:4.1,hi:4.5,leg:24.6,tor:12.6,lw:4.7,aw:3.9,up:7,fo:6.8},skin:SK.deep,turn:-1,hair:{k:'curls',col:'#34202e'},face:{smile:1},hat:['cap','#6a5a4c'],legs:'#3e4a68',boots:'#4a2e2a',sleeve:{col:'#8a3f5e'},
  pose:{hip:1,chest:0,tS:.07,tH:-.08,fL:[-5,-.4],fR:[3,0],hL:[-3,-25.4],hR:[11.4,-32.6],sway:.5},
  under(f,s){W_.shirt(f,s,'#e2d0a4')},over(f,s){W_.coat(f,s,'#8a3f5e',{len:1.8,gap:.34,flap:.1});W_.scarf(f,s,'#d8982e')},mid(f,s){if(s.dir==='front'&&!s.walk)PROP.guitar(f,[44,51],[58.6,42]);else{const z=s.dir==='side',[x,y]=s.T(z?-1.2:0,.5);PROP.guitar(f,[x-1,y+4],[x+(z?-3:5),y-8])}},hL:'flat',hR:'grip'},
 gran:{body:{sh:5.6,ch:6,wa:6.2,hi:6.6,leg:17,tor:11.8,stoop:1.2,flare:2,neck:2,up:5.8,fo:5.6},skin:SK.old,turn:-1,hair:{k:'bun',col:'#e0d8d4'},brow:'#a89a9a',face:{old:1,smile:1,blush:1,soft:1,kind:1},legs:'#54486a',boots:'#6a4030',sleeve:{col:'#54609a'},carry:7,
  pose:{fL:[-3,0],fR:[3.6,-.4],hL:[-11,-21],hR:[8.6,-19],hip:.6},
  under(f,s){W_.shirt(f,s,'#54609a');W_.skirt(f,s,'#54609a',2.05)},over(f,s){W_.apron(f,s,'#e6d6ac',.84,1.8,{w:.62})},late(f,s){W_.shawl(f,s,'#c05a74',{edge:'#f0dcb4'})},back(f,s,h){PROP.cane(f,h)},propR(f,s,h){PROP.basket(f,h)},hL:'fist',hR:'fist'},
 child:{body:{sh:4.7,ch:4.6,wa:4.7,hi:4.4,leg:13.6,tor:9.4,neck:2,up:4.6,fo:4.4,lw:4.4,aw:3.8,flare:1},skin:SK.fair,turn:-1,hair:{k:'tousle',col:'#8a5230'},face:{smile:1,soft:1,blush:1,freck:1},legs:'#46588c',shorts:SK.fair,boots:'#7a4a2c',sleeve:{col:'#d8982e',w:.5},carry:3,
  pose:{hip:.4,fL:[-2.6,0],fR:[3.8,-.6],hL:[-8.6,-16],hR:[5.6,-11.4],tS:-.05},
  under(f,s){W_.shirt(f,s,'#d8982e',{len:1.2});f.shade(f.line(s.uv('-1,.56 1,.56'),1.2),1.2)},over(f,s){W_.scarf(f,s,'#3c8a88')},back(f,s,h){PROP.stick(f,h)},hL:'fist'},
 hunter:{body:{sh:8.8,ch:8,wa:7,hi:7,leg:21,tor:13.8,lw:6.8,aw:6,flare:1.8,up:7.4,fo:7},skin:SK.tan,turn:-1,hair:{k:'tousle',col:'#5e3626'},beard:['full','#5e3626'],face:{wide:1,nomouth:1,kind:1},hat:['fur','#7a5638','#b08a5c'],legs:'#5a5068',boots:'#5a3828',bh:8,sleeve:{col:'#8a6034',w:.4},carry:8,
  pose:{hip:-.6,fL:[-4.4,0],fR:[6.2,-.6],hL:[-14,-26],hR:[11.4,-19.6],tS:.04},
  under(){},over(f,s){W_.coat(f,s,'#8a6034',{len:1.62,gap:0,rag:.25,wide:1.06});W_.belt(f,s,'#5e3626',.92,'#e8c050');W_.strap(f,s,'#5e3626')},late(f,s){W_.fur(f,s,'#c09a6c');if(s.dir==='back')PROP.quiver(f,s,-1)},behind(f,s){if(s.dir!=='back')PROP.quiver(f,s,s.dir==='side'?-1.2:1)},back(f,s,h){PROP.bow(f,h,s.dir==='back'?1:-1)},hL:'grip',hR:'fist'}};

// ============================================================ 7. PUTTING ONE TOGETHER, in the same order for everybody
function build(L,dir='front',fr=null){const f=new Fig(96,80);f.cx=GX;const s=skel(L,dir,fr),side=dir==='side',back=dir==='back',sk=L.skin,idle=dir==='front'&&!s.walk;
 // the hand that carries the big thing is on the picture's left from the front, on the right from behind
 const main=back?s.armR:s.armL,oth=back?s.armL:s.armR,has=idle||L.carry;
 if(L.behind)L.behind(f,s);if(L.back&&has)L.back(f,s,main.H);if(L.backR&&idle)L.backR(f,s,oth.H);
 if(side&&!L.noarm)arm(f,s,s.armR,L.sleeve,sk,{t:2});
 const lg=(g,t,d)=>{if(L.shorts){f.paint(f.line([g.h,g.kn,g.an],4,3.4,3),L.shorts,{t,c:.7});boot(f,g,L.boots,d,{t:t-.2,k:.86});f.paint(f.line([add(g.an,0,-1.6),g.an],3.4),'#e6d6ac',{t,cast:0});f.paint(f.line([g.h,[lerp(g.h[0],g.kn[0],.9),lerp(g.h[1],g.kn[1],.9)]],5,5.2),L.legs,{t})}else{boot(f,g,L.boots,d,{t:t-.2,k:s.b.lw>6.5?1.12:1});leg(f,s,g,L.legs,{t});if(L.bh){const u=clamp((L.bh-2.6)/(g.an[1]-g.kn[1]));f.paint(f.line([[lerp(g.an[0],g.kn[0],u),lerp(g.an[1],g.kn[1],u)],g.an],s.b.lw*.84,s.b.lw*.76),L.boots,{t:t-.1,cast:0})}}};
 lg(s.legR,2.5,side?1:back?0:1);lg(s.legL,3,side?1:back?0:-1);if(L.patch&&dir==='front'){const[x,y]=s.legL.kn;f.paint(f.poly([[x-2,y-1.6],[x+1.4,y-1.6],[x+1.4,y+1.8],[x-2,y+1.8]]),'#5f8a78',{t:3.1,cast:0,c:.4})}
 if(L.legs)W_.seat(f,s,L.legs);neck(f,s,L);L.under(f,s);L.over(f,s);if(L.mid&&!back&&!side)L.mid(f,s);
 const far=()=>L.noarm?L.noarm(f,s,oth):arm(f,s,oth,L.sleeve,sk,{t:back?3:2.6,hand:idle?L.hR:'rest',fl:1}),near=()=>{if(L.propL&&has)L.propL(f,s,main.H);arm(f,s,main,L.sleeve,sk,{t:back?2.7:3.1,hand:has?L.hL:'rest'})};
 if(!side){far();if(L.propR&&!back)L.propR(f,s,oth.H)}near();
 if(L.late)L.late(f,s);if(L.mid&&(back||side))L.mid(f,s);
 head(f,s,L);HAIR[L.hair.k](f,s,L.hair.col,L.hair);if(L.beard&&!back)BEARD[L.beard[0]](f,s,L.beard[1]);if(L.hat)HAT[L.hat[0]](f,s,...L.hat.slice(1));
 return f}
