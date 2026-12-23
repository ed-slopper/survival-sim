D='/home/user/game-plan/one-plant-next/PLACES/'
def ed(f,subs):
    t=open(D+f).read()
    for a,b in subs:
        assert t.count(a)==1,(f,t.count(a),a[:90]);t=t.replace(a,b)
    open(D+f,'w').write(t)
ed('places.js',[
 (" // rows that went under\n",""" // the lamps of a room take on its colour. Rows stand in the water of the small hall
 const HU=[[.62,1,.8],[.55,.75,1],[.45,.95,.95],[1,.74,.44],[.84,.9,1]];for(const l of s.li){const R=s.rooms[l.rm];if(!R||!R.pl||l.film||!l.c)continue;const k=R===s.by.S?.18:R.pl.hue===3?.3:.55,h=HU[R.pl.hue];l.c=l.c.map((c,i)=>lerp(c,h[i],k))}
 if(v.th==='cinema'){const R=s.by.O;for(let y=R.y+7,k=0;y<R.y+R.h-3;y+=2,k++)for(let x=R.x+4+(k%2)*2;x<R.x+R.w-4;x+=6)if([-1,0,1].every(a=>s.wild[I(x+a,y)])&&r.chance(.75))s.ob.push({t:'p_drown',v:r.int(4),x:x+.5+r.range(-.6,.6),y:y+.8,w:1,h:1,solid:[],rm:R.id,rn:1})}
 // rows that went under
"""),
])
ed('places-draw.js',[
 (" p_run:[14,8"," // the tops of a row, standing in water\n p_drown:[70,20,(p,v)=>{const n=3+v%2;for(let i=0;i<n;i++){const x=4+i*15+(v>1?6:0),h=8+hash2(i,v)*5,t=hash2(i,v+5)>.7?3:0;for(let b=0;b<h;b++)for(let a=0;a<13;a++){if(b<2&&(a<2||a>10))continue;p.set(x+a+Math.round(t*(h-b)/h),17-h+b,8,(a-6)*.05,b<2?-.5:0,['#2a1a20','#4a2c34','#6a4048','#8a5c60','#b08a88'],(b<2?1:0)-(b/h)*.8+(a===0||a===12?-.8:0))}}for(let x=1;x<69;x++){if(hash2(x>>2,v)>.3)p.px(x,17,'#6aa8d8',0,{z:40,e:.25});if(hash2(x>>3,v+2)>.6)p.px(x,19,'#3a78b0',0,{z:40,e:.15})}},{line:0}],\n p_run:[14,8"),
 ("stage(B,R){","stage(B,R){put(B,'p_sky',0,many(R,R.fl_?[33,31,29]:[5,7,9],[5,6,4]),7);put(B,'p_sand',0,many(R,[27,26,18,19],[1,2]),2);"),
])
