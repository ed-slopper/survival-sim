import re
def sub(f,start,new):
    L=open(f).read().split('\n');n=0
    for i,l in enumerate(L):
        if l.startswith(start): L[i]=new;n+=1
    assert n==1,(f,start,n)
    open(f,'w').write('\n'.join(L))
sub('d2.js','const slip=',"const slip=(p,x,y,m)=>{for(const a of[0,8]){for(let b=0;b<9;b++){const w=b<1||b>7?4:6,o=(6-w)/2;for(let c=0;c<w;c++)p.set(x+a+o+c,y+b,3+(b>3?3:0),(c-w/2)/6,b>6?.6:-.2,b<4?C.char:m,b<4?.7:(b===4?1.1:.1))}p.rect(x+a,y+1,1,3,m,{z:8,t:.6});p.rect(x+a+5,y+1,1,3,m,{z:8,t:-.4});p.px(x+a+2,y+6,m,2,{z:40})}};")
s=open('d2.js').read();s=s.replace("add('slippers',20,10,","add('slippers',20,12,");open('d2.js','w').write(s)
s=open('d5.js').read();s=s.replace("'sixpairs',120,14,","'sixpairs',120,16,").replace("tx(p,72,35,'19 JAN',INK)","tx(p,94,35,'19 JAN',INK)");open('d5.js','w').write(s)
s=open('d4.js').read()
s=s.replace("const marks=(p,x,y,n,st)=>{for(let i=0;i<n;i++){const L=y+Math.round((i<n*.6?0:(i-n*.6)*.45)+(i%7)*st);p.rect(x+(i*5%7),L,6,1,i%6?'#6a5a68':'#332838',{z:60,flat:1})}};",
"const marks=(p,x,y,n,st,L=8)=>{for(let i=0;i<n;i++){const Y=y+i;p.rect(x+(i&1?1:0),Y,i%5===0?L+3:L-(i%3)*2,1,i%5===0?'#332838':i&1?'#8a7a88':'#5a4a5c',{z:60,flat:1})}};")
i=s.index("const F=(x,y,k,c)=>");j=s.index("F(30,11,.72,'#b83a3a')")
s=s[:i]+"const F=(x,y,k,c)=>{for(const s of[0,1]){const X=x+s*Math.round(9*k),R=[[2,3],[1,4],[1,4],[1,4],[1,3],[1,3],[1,3],[1,3],[1,2]];for(let i=0;i<R.length*k;i++){const q=R[Math.min(8,i/k|0)];for(const a of q)p.rect(X+(s?5-a:a)*k|0,y+i,1,1,c,{z:60,flat:1})}p.rect(X+2*k|0,y,1,1,c,{z:60,flat:1});p.rect(X+2*k|0,y+(R.length*k|0),1,1,c,{z:60,flat:1})}};F(6,4,1,'#6f6a88');"+"F(29,6,.75,'#b83a3a')"+s[j+len("F(30,11,.72,'#b83a3a')"):]
s=s.replace("p.ball(24,9,16,5,C.white,{z:3,t:-.2});","")
# cabinet 42 wide
i=s.index("const wed=");j=s.index("one('a1_a_howto")
s=s[:i]+"""const wed=(p,v)=>{const m=C.navy;p.rect(3,11,36,34,m,{z:2,t:.2});bx(p,0,0,42,3,9,M.gold,{z:12,t:.2});p.rect(2,4,38,7,'#191640',{z:24,flat:1});tx(p,3,5,'WEDNESDAY','#ffe04a',1);
 for(const x of[2,37]){for(let y=11;y<34;y++)p.set(x+(x<9?0:0),y,18,x<9?-.4:.5,0,m,.6),p.set(x+1,y,19,0,0,m,.2),p.set(x+2,y,18,x<9?.4:-.4,0,M.gold,.1)}
 p.rect(5,12,32,20,C.char,{z:4,t:-.3});p.rect(7,13,28,18,'#0f1836',{z:8,flat:1,e:.5});
 if(v%2)for(let i=0;i<3;i++){tx(p,9,15+i*5,'HAL','#7dffa0',.95);tx(p,23,15+i*5,[70,71,72][i],'#ffdc6b',.95)}
 else{for(let i=0;i<5;i++){p.rect(9+i*5,24,4,3,'#58c0ff',{z:10,flat:1,e:.8});p.rect(9+i*5,23,2,1,'#ffffff',{z:10,flat:1,e:.8});if(i<3)p.rect(11+i*5,23,2,1,'#ff9ad0',{z:11,flat:1,e:.8})}p.rect(30,19,2,5,'#ffdc6b',{z:11,flat:1,e:.9});p.rect(30,17,2,2,'#ffd0b0',{z:11,flat:1,e:.9});tx(p,9,14,'TUE','#7dffa0',.9);p.rect(8,28,26,1,'#4a5ab0',{z:10,flat:1,e:.6})}
 for(let i=0;i<8;i++){p.px(9+i,14+i,'#ffffff',0,{z:12,e:.12})}
 bx(p,2,31,38,6,5,M.gold,{z:22,t:-.1});p.ball(10,31,2.4,2.4,M.red,{z:40,e:.35});p.rect(10,33,1,3,M.iron,{z:38});for(let i=0;i<3;i++)p.ball(20+i*6,34,1.9,1.4,[M.red,M.cream,C.turq][i],{z:36,e:.4});
 p.rect(3,42,36,17,m,{z:14,t:.1});for(let x=0;x<36;x++){const q=Math.sin(x*.42)*2;p.set(3+x,46+q|0,16,0,-.4,M.gold,.6);p.set(3+x,47+q|0,16,0,0,M.gold,-.2);p.set(3+x,55-q|0,16,0,-.3,M.gold,.1)}p.rect(14,46,14,9,C.char,{z:20});for(const x of[16,22]){p.rect(x,48,4,5,M.iron,{z:24,t:.3});p.px(x+2,50,'#ff7a5a',0,{z:60,e:.7})}patch(p,31,48,7,7,24)};
"""+s[j:]
s=s.replace("'cabinet',34,58,","'cabinet',42,60,")
s=s.replace("'tovemarks',26,64","'tovemarks',30,66").replace("p.rect(4,0,14,64,C.white,{z:2,t:.5});p.rect(4,0,1,64,C.white,{z:4,t:1.4});p.rect(17,0,2,64,C.white,{z:3,t:-1.2});marks(p,6,9,31,1.6);p.rect(6,45,8,1,'#5a4a68',{z:60,flat:1});tx(p,5,47,'TOVE','#5a4a68')","p.rect(4,0,22,66,C.white,{z:2,t:.5});p.rect(4,0,2,66,C.white,{z:4,t:1.4});p.rect(23,0,3,66,C.white,{z:3,t:-1.2});marks(p,9,8,31,1);p.rect(8,48,12,1,'#5a4a68',{z:60,flat:1});tx(p,7,51,'TOVE','#4a3a58')")
s=s.replace("marks(p,9,11,31,1.5);['TIL','BO','ADA','SAM'].forEach((s,i)=>{p.rect(8,38+i*5,4,1,['#d8483a','#ffdc6b','#7dffa0','#ffb0d0'][i],{z:60,flat:1});tx(p,13,36+i*5,s,['#d8483a','#ffdc6b','#9affb0','#ffb0d0'][i])})","marks(p,10,5,31,1);['TIL','BO','ADA'].forEach((s,i)=>{const c=['#c8382a','#fff0a0','#2a4a90'][i];p.rect(8,41+i*6,4,1,c,{z:60,flat:1});tx(p,13,39+i*6,s,c)})")
s=s.replace("p.ball(20,7,4,3,M.gold,{z:12,e:.1});","")
s=s.replace("'crate41',72,42","'crate41',74,42")
open('d4.js','w').write(s)
s=open('d5.js').read()
i=s.index("one('a2_s_umbrella'");j=s.index("one('a2_s_hooks'")
s=s[:i]+"""one('a2_s_umbrella','umbrellas',40,52,'f',2,p=>{for(let y=0;y<18;y++)for(let x=0;x<30;x++){const n=(x-14.5)/15;p.set(4+x,33+y,20+(1-n*n)*4,n*.8,0,M.brass,(y<2||y>15?.9:0)+(y===9?-.8:0))}for(let i=0;i<6;i++){const m=i===4?M.gold:C.green,x=7+i*4.6,l=[2,0,3,1,0,2][i],T=x+(i-2.5)*.8;for(let y=0;y<22;y++){const w=1+y*.09;for(let a=-w;a<=w;a++)p.set(Math.round(T+(x-T)*y/22+a),11+l+y,10+(i%2)*4+w-Math.abs(a),a/w*.6,0,m,(Math.abs(a)<.5?.7:0)+(y%8===6?-.7:0))}p.stroke([[T,11+l],[T,5+l],[T+1.4,3+l],[T+3,4+l],[T+3,6+l]],.7,.7,M.wood,{z:18,t:.5})}paper(p,22,36,9,11,{z:40,seed:4});p.stroke([[26,36],[24,33]],.3,.3,M.cream,{z:50})});
"""+s[j:]
i=s.index("for(let i=0;i<4;i++){const x=9+i*9.4;");j=s.index("for(let i=0;i<8;i++)p.rect(47,40+i*3")
s=s[:i]+"""p.rect(4,11,40,20,'#1e1830',{z:3,flat:1});for(let i=0;i<4;i++){const x=9+i*9.6|0;p.rect(x,12,1,3,M.brass,{z:40,t:1});p.rect(x-3,28,7,2,M.cream,{z:24,t:.4});if(i===2)continue;const m=[C.green,C.plum,0,C.blue][i],f=[C.lime,C.pink,0,C.silver][i];for(let y=0;y<7;y++)p.rect(x-2-(y>>1),21+y,5+(y>>1)*2,1,m,{z:12,nx:.1,t:.3});p.rect(x-2,15,5,6,f,{z:16,t:.4});p.px(x-1,17,'#1a1020');p.px(x+1,17,'#1a1020');p.rect(x-1,19,3,1,M.red,{z:40});if(!i)p.rect(x-3,19,3,2,f,{z:18,t:.2});if(i===3)for(const a of[-2,2])p.rect(x+a,13,1,3,f,{z:17,t:.6})}"""+s[j:]
open('d5.js','w').write(s)
s=open('d6.js').read()
s=s.replace("TB(p,8,9,'412',INK,2,0)","tx(p,9,10,'412',INK);p.rect(9,17,12,1,'#a89880',{z:60,flat:1})")
i=s.index("one('a4_under'")
s=s[:i]+"""one('a4_under','oldseal',52,58,'w',3.2,p=>{p.rect(2,2,44,54,M.stone,{z:3,t:.2});p.rect(2,2,44,1,M.stone,{z:4,t:1.2});p.rect(5,5,38,48,M.stone2,{z:1,t:-.9});for(let y=22;y<48;y++)for(let a=-2;a<3;a++)p.set(20+a+Math.round(Math.sin(y*.12)),y,8-Math.abs(a),a*.35,0,M.stone,.7);for(let i=0;i<20;i++){const u=i/19,w=Math.sin(Math.PI*Math.pow(u,.7))*5,X=20+u*15,Y=23-u*15;for(let b=-w;b<=w;b++)p.set(Math.round(X-b*.5),Math.round(Y+b),9-Math.abs(b)*.4,0,b/6,M.stone,Math.abs(b)<.7?-.5:.8)}for(const a of[-9,-5,5,9])p.stroke([[20,46],[20+a,51]],1.3,.7,M.stone,{z:8,t:.6});crack(p,8,8,20,'#3a3040');for(let y=0;y<56;y++)for(let x=0;x<11-y*.08;x++){const f=Math.sin(x*.9+y*.05);p.set(40+x,1+y,26+f,f*.5,0,M.wool,-.1+f*.4)}p.ball(43,3,1.4,1.4,M.iron,{z:44})},{lit:1.3});"""
s=s.replace("const x=11+i*2.6|0,y=13+(i%3);p.rect(x,y,6,3,M.cream,{z:34+i,ny:-.4,t:i%2?.6:.1})","const x=9+(i%3)*6,y=11+(i/3|0)*4;p.rect(x,y,5,3,M.cream,{z:44+i,ny:-.4,t:.7});p.rect(x,y+2,5,1,M.cream,{z:45+i,t:-1.2})").replace("p.ball(28,14,2.6,2.2,M.cream,{z:44,t:.1});crack(p,27,13,4,'#a89880')","p.ball(29,15,2.6,2.4,M.cream,{z:54,t:.2});p.px(29,15,'#a89880');p.px(30,14,'#a89880')").replace("p.ball(20,17,14,6,C.silver,{z:14,t:.3});p.ball(20,16,12,4.4,C.silver,{z:22,t:-.9});p.ball(20,24,6,3,C.white,{z:22,t:-.1});","p.ball(20,16,16,7.4,C.silver,{z:14,t:.6});p.ball(20,15,14,6,C.silver,{z:24,t:-1});p.ball(20,24,6,2.6,C.white,{z:36,t:0});")
open('d6.js','w').write(s)
