from ed import ed
ed('white.js',
("function soil(l){for(const[i]of l.wetland)l.soil[i]=mx(l.soil[i],.52)}","function soil(l){const q=l.white,h=l.hollow;l.crust=l.crust.filter(c=>!l.wetland.some(([i])=>ab(i%l.W-c.x)<5&&ab((i/l.W|0)-c.y)<2));const set=new Map(l.wetland);for(const[i,d]of l.wetland){const x=i%l.W,y=i/l.W|0;if(Math.hypot((x+.5-q.lx)/1.5,y+.5-q.ly+2)+(vnoise(x/2.2,y/2.2)-.5)*3.4<4)l.soil[i]=mx(l.soil[i],.52)}l.hollow=(x,y)=>{const d=set.get(y*l.W+x);return d===undefined?h(x,y):clamp((d-back(l))/3)*(.35+.65*vnoise(x/6,y/3.4))}}"),
("w=small?12:18,p=new Sculpt(w,14,v+9),r=new Rng(v*7+3),R_=small?3:5.6;","w=small?12:20,p=new Sculpt(w,14,v+9),r=new Rng(v*7+3),R_=small?3.6:7,H_=small?4:6.5+r.next()*2;"),
("top.push((x<R_*(.4+r.next()*.2)?x*1.4:mn(R_*1.05,(R_*2-x)*1.1+1)));","top.push(mn(H_,x*2.6+1.5,(R_*2-x)*1.5+1)-(x>R_*(.9+r.next()*.3)?1.4:0));"),
("mx(1,mn(R_*.95,top[x])*(.8+hash2(x>>1,v)*.3))","mx(1,top[x]*(.88+hash2(x>>2,v)*.2))"),
("q.heap=[l.pod[0]-3.6,l.pod[1]+1.1]","q.heap=[l.pod[0]+4.9,l.pod[1]+1.2]"),
)
ed('ways.js',("p.set(x+q*.3,y+q,2,0,0,dk,-1+ab(q)*.3);","for(let e=0;e<3;e++)p.set(x+q*.3+e,y+q,2,0,0,dk,-1+ab(q)*.3);"))
