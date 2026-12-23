import re
D='/home/user/game-plan/one-plant-next/PLACES/'
def ed(f,subs):
    t=open(D+f).read()
    for a,b in subs:
        assert t.count(a)==1,(f,t.count(a),a[:90]);t=t.replace(a,b)
    open(D+f,'w').write(t)
t=open(D+'places-draw.js').read()
t=re.sub(r"const hang_=.*\n","",t);t=t.replace(",{rm:R.id,h:60});hang_(B,R)},",",{rm:R.id,h:60})},")
# coats: square shoulders, sleeves, wide hem
i=t.index(" p_coats:");j=t.index("\n p_stall:")
t=t[:i]+""" p_coats:[72,50,p=>{p.rect(2,2,68,5,M.wood,{z:3,t:.2});for(const x of[24,60])p.stroke([[x,5],[x,9],[x+3,10]],1,1,M.iron,{z:9,t:1});const coat=(x,y,w,h,m,z)=>{p.rect(x-w,y,w*2,h,m,{z,t:.1});p.rect(x-w,y,w*2,2,m,{z:z+1,t:1});for(const s of[-1,1])p.stroke([[x+s*w,y+3],[x+s*(w+5),y+h*.72]],3,2.6,m,{z:z-1,t:-.3});p.rect(x-1,y+3,1,h-3,m,{z:z+1,t:-1.2});for(const s of[-1,1])p.rect(x+(s<0?-w+2:3),y+h*.6|0,w-5,2,m,{z:z+2,t:-.9});p.rect(x-w,y+h-2,w*2,2,m,{z:z+1,t:-.8})};coat(24,12,14,34,C.navy,6);coat(27,10,8,19,C.terra,12)}],"""+t[j:]
i=t.index(" p_worn:");j=t.index("\n p_brake:")
t=t[:i]+""" p_worn:[92,34,p=>{for(const[x,y]of[[6,8],[30,11],[72,17]])for(const k of[0,8])for(let b=0;b<13;b++)for(let a=0;a<6;a++)if(hash2(a+x+k,b)>.14&&!(b===8))p.set(x+k+a,y+b-(k?2:0),1,0,0,M.wood,b<8?.75:.45)},{line:0}],"""+t[j:]
open(D+'places-draw.js','w').write(t)
ed('places-draw.js',[
 ("x:R.cx+1,y:R.y+6.2","x:R.cx+1.4,y:R.y+7"),
 ("[[p[0]-7,p[1]+3],[p[0]-7,p[1]+4],[p[0]-8,p[1]+3],[p[0]-7,p[1]+2]],6","[[p[0]-6,p[1]+4],[p[0]-6,p[1]+3],[p[0]-6,p[1]+5],[p[0]-7,p[1]+4]],6"),
 ("for(const x of[52,92])p.rect(x,30,5,80,C.white,{z:0,t:-.5});","for(const x of[52,92])p.rect(x,30,6,80,C.navy,{z:0,t:.2});p.rect(58,40,34,70,C.navy,{z:-3,t:-1});"),
 ("p.rect(x+1,y+5,2,107-y,C.white,{z:2,t:-.8})","p.rect(x+1,y+5,17,107-y,C.navy,{z:2,t:-.3-i*.06})"),
 ("p.rect(92,25,56,4,C.turq,{z:18,t:.9});p.rect(92,29,56,1,C.navy,{z:17,t:0})","p.rect(88,23,61,5,C.orange,{z:18,t:.7});p.rect(88,23,61,1,C.orange,{z:19,t:1.4});p.rect(88,28,61,2,C.navy,{z:17,t:0})"),
])
