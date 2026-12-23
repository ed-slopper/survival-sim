def line(f,start,new):
    L=open(f).read().split('\n');n=[i for i,l in enumerate(L) if l.startswith(start)]
    assert len(n)==1,(f,start,len(n))
    if new is None: del L[n[0]]
    else: L[n[0]]=new
    open(f,'w').write('\n'.join(L))
line('d4.js',"one('a1_b_feet'","""one('a1_b_feet','clasps',84,38,'f',5,p=>{bx(p,1,14,82,10,6,C.white,{t:.1});for(let i=0;i<4;i++)p.ball(12+i*20,19,8,3,C.white,{z:12,t:-.25});for(const x of[4,38,70])bx(p,x,28,10,2,8,C.white,{z:2,t:-.2});for(let i=0;i<9;i++){const x=7+i*8.8,y=18+(i%3);p.ball(x,y,2,1.7,i===4?M.gold:M.brass,{z:26,t:.3});p.px(x,y,C.char,0,{z:60});p.stroke([[x-2,y+2],[x+3,y+1]],.5,.3,M.brass,{z:28,t:.9})}crack(p,60,15,8,'#8a8496')},{lit:1.1});""")
s=open('d4.js').read()
s=s.replace("one('a1_c_gate','projgreen',72,68,'f',4,p=>{","one('a1_c_gate','projgreen',72,92,'f',4,p=>{p.ball(58,10,9,9,M.wood,{z:1});p.ball(58,10,7,7,M.cream,{z:12,t:.8,e:.15});for(let i=0;i<12;i++){const a=i/12*TAU;p.px(58+Math.cos(a)*5.6,10+Math.sin(a)*5.6,INK)}p.stroke([[58,10],[62,11]],.6,.6,INK,{z:60});p.stroke([[58,10],[62,13]],.35,.35,INK,{z:60});p.stroke([[58,10],[59,5]],.3,.3,RED,{z:62});const dn=24,q0=p;p=Object.create(q0);for(const k of['ball','rect','px','set'])p[k]=(x,y,...a)=>q0[k](x,y+dn,...a);p.stroke=(a,...b)=>q0.stroke(a.map(([x,y])=>[x,y+dn]),...b);")
open('d4.js','w').write(s)
line('d5.js',"one('a2_m_gun'","""one('a2_m_gun','datedshelf',64,48,'f',4,p=>{for(const x of[1,60])p.rect(x,0,3,47,M.iron,{z:2,t:.2});p.rect(3,2,58,43,C.char,{z:0,t:-.3});for(let r=0;r<2;r++){bx(p,2,19+r*20,60,4,3,C.white,{z:5});p.rect(4,25+r*20,56,1,C.silver,{z:12})}const st=(x,y)=>{p.rect(x,y,6,3,M.cream,{z:60,flat:0,t:.6});p.px(x+1,y+1,'#4a5ab0',0,{z:90});p.px(x+2,y+1,'#4a5ab0',0,{z:90});p.px(x+4,y+1,'#4a5ab0',0,{z:90})};for(let r=0;r<2;r++)for(let i=0;i<5-r;i++){can(p,5+i*7+r*3,14-r*6,(i*2+r)%4,14+r);st(5+i*7+r*3,17-r*6)}p.ball(50,12,7,7.6,C.navy,{z:14,t:.1});p.rect(43,7,14,2,C.navy,{z:26,t:1});hand(p,44,9,'SLT',M.cream[3],{wob:0});st(47,16);bx(p,8,29,26,4,8,C.ochre,{z:14,t:.2});for(let i=0;i<8;i++){p.rect(10+i*3,25,2,7,M.cream,{z:26+i,t:.4});p.px(10+i*3,24,C.char,0,{z:40})}st(17,36);for(let i=0;i<3;i++){can(p,40+i*7,33,i+1,14);st(40+i*7,36)}for(let i=0;i<46;i++)p.px(4+hash2(i,1)*56,[12,19,33,39][i%4]+hash2(1,i)*2,'#a89c98',0,{z:95})});""")
line('d5.js',"one('a3_ticket'",None);line('d5.js',"one('a3_bowl'",None)
line('d5.js',"one('a3_umbrella'","""one('a3_umbrella','sumcase',48,54,'f',3,p=>cased(p,48,54,(p,x,y)=>{paper(p,x-13|0,y-26,26,27,{blank:1,z:14,t:.8});for(let r=0;r<8;r++)p.rect(x-12|0,y-23+r*3,24,1,'#a8c4dc',{z:50,flat:1});p.rect(x-9|0,y-26,1,27,'#e0a0a8',{z:51,flat:1});tx(p,x-6|0,y-22,'3+4','#5a5868');for(let r=0;r<4;r++)words(p,x-6|0,y-15+r*3,13-(r%2)*3,'#5a5868',r+3,70);const c='#d02a38';p.stroke([[x-3,y-6],[x+3,y]],.5,.5,c,{z:80});p.stroke([[x+3,y-6],[x-3,y]],.5,.5,c,{z:80});p.stroke([[x-4,y-3],[x+4,y-4]],.35,.35,c,{z:81});p.stroke([[x+6,y-5],[x+8,y-2],[x+12,y-10]],.6,.6,c,{z:82})}),{lit:1.3});""")
s=open('d5.js').read();s=s.replace("const m=i===4?M.gold:C.green,x=7","const m=C.green,x=7");open('d5.js','w').write(s)
s=open('d7.js').read()
a="p.stroke([[30,42],[31,30]],1.4,1.1,M.gold,{z:44,t:.8});p.stroke([[31,31],[36,24],[43,22]],4,.3,M.gold,{z:46,leaf:1,t:1});"
assert a in s
s=s.replace(a,"p.stroke([[60,14],[66,8],[69,2]],3.6,.4,M.gold,{z:-6,leaf:1,t:1});").replace("'leafwheel',66,72","'leafwheel',72,72")
open('d7.js','w').write(s)
s=open('d8.js').read()
s=s.replace("const w=a[0]/TS/2;return s.ob.some(o=>o!==q&&!o.wl&&o.job","const w=a[0]/TS/2;if(s.ob.some(o=>o!==q&&o.wl&&o.lore&&o.rm===q.rm&&Math.abs(o.x-q.x)<w+A[o.t][0]/TS/2-.1&&(q.y-o.y)*TS<a[1]-o.up-3))return true;return s.ob.some(o=>o!==q&&!o.wl&&o.job")
s=s.replace("const hidden=(s,q)=>{const a=A[q.t],h=a[1]/TS;if(h<2.1)return false;","const hidden=(s,q)=>{const a=A[q.t],h=a[1]/TS;if(h<1.2)return false;")
s=s.replace("Math.max(0,5-Math.hypot(u.x-X,u.y-y-1))*1.3}","Math.max(0,(u.main||e.main?7:5)-Math.hypot(u.x-X,u.y-y-1))*(u.main||e.main?2.4:1.3)}")
s=s.replace("q+=sw>6?(sw-6)*.12:0;","q+=e.main?Math.abs(sw-2)*.9:sw>6?(sw-6)*.12:0;")
s=s.replace("else for(const q of s.ob)if(q.lore&&","else{if(e.main&&s.hal)cost+=Math.min(9,s.hal[s.I(X,R.y+1)])*.7;for(const q of s.ob)if(q.lore&&",1).replace("Math.max(0,q.y-R.y-3))*.9;c.push([cost,X,out])}","Math.max(0,q.y-R.y-3))*(q.main||e.main?2:.9)}c.push([cost,X,out])}")
s=s.replace("q.lk=e.k;if(first)q.also=1;","q.lk=e.k;if(e.main)q.main=1;if(first)q.also=1;")
s=s.replace("if(k.lit&&!q.also){","if((k.lit||e.main)&&!q.also){").replace("k:.42*k.lit,rm","k:.42*(k.lit||.6)+(e.main?.3:0),rm")
s=s.replace("L.slice().sort((a,b)=>(","L.slice().sort((a,b)=>(b.main||0)-(a.main||0)||(")
open('d8.js','w').write(s)
