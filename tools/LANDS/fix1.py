s=open('art1.js').read()
a=s.index("const H=x=>{const u=clamp((x-x0)/(x1-x0));return h*mn(1,u*9");b=s.index("for(let x=fl(x0);x<x1;x++){const t=H(x),sl=",a)
s=s[:a]+"x0=mx(x0,0);x1=mn(x1,p.w);const rw=mn(20,(x1-x0)*.24),H=x=>{const u=clamp((x-x0)/(x1-x0));return h*smooth(clamp((x-x0+1)/rw))*(Math.pow(1-u,1.5)*.9+.1)*(.78+vnoise(x/9+s*3,s)*.5)*mn(1,(1-u)*9)};"+s[b:]
s=s.replace("const crack=(p,r,x,y,n,dx=.2)=>{for(let i=0;i<n;i++){if(p.has(x|0,y|0)){raw(p,x,y,40,0,0,'#2a1d2c',0,1);if(p.has((x|0)+1,y|0)&&i%3)raw(p,x+1,y,40,-.4,0,p.m[(y|0)*p.w+(x|0)+1],.7)}y++;x+=(r.next()-.5+dx)*1.9;if(r.chance(.08)&&n-i>8)crack(p,r,x,y,(n-i)*.5|0,-dx*2)}}",
"const crack=(p,r,x,y,n,dx=.2,d=0)=>{for(let i=0;i<n;i++){if(p.has(x|0,y|0)){const q=(y|0)*p.w+(x|0);p.t[q]=mn(p.t[q],0)-1.7;if(i%9<4&&!d&&p.has((x|0)+1,y|0))p.t[q+1]-=1}y++;if(r.chance(.45))x+=r.next()<.5+dx?1:-1;if(d<1&&r.chance(.05)&&n-i>8)crack(p,r,x,y,(n-i)*.4|0,-dx*2,1)}}")
s=s.replace("glassW(p,24,46,11,14,20,{k:v});glassW(p,54,20+v%2*6,10,13,20,{k:v+3});","glassW(p,24,44,11,14,20,{k:v});glassW(p,v%2?40:58,46,10,13,20,{k:v+3});")
s=s.replace("mats:[C.brick,C.brick,C.plaster],k:v,top:x=>14+","mats:[C.brick,C.brick],k:v,top:x=>14+")
s=s.replace("vnoise(x/9+v*3,y/9)>.52)raw(p,x,y,4,0,0,[C.copper,C.ochre,C.hull][v%3],-.4+(x%6===0?.5:0))","vnoise(x/14+v*3,y/14)>.46)raw(p,x,y,4,0,0,[C.copper,C.ochre,C.hull][v%3],-.4+(x%8===0?-.6:x%8===1?.4:0))")
s=s.replace("rubble(p,r,W*.5,W-8,H-2,6","rubble(p,r,W*.55,W-8,H-2,6")
open('art1.js','w').write(s)
