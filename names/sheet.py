from emb import *
cream='#f3e3bd'
P=[
('One Plant',dict(rows=[('One','grace',46,60,17),('Plant','grace',54,100,66)],cloth=cream,letters='#45384c',edge='#b98a52',em='sprout',at=(96,4))),
('Heirloom',dict(rows=[('Heirloom','pacifico',42,100,46)],cloth='#2f5a4a',letters='#f6cf72',edge='#d8973a',em='heart',at=(146,4),shape='oval')),
('The Last Cutting',dict(rows=[('The Last','caveat-brush',30,84,24),('Cutting','caveat-brush',52,100,58)],cloth='#f0d9a4',letters='#a8432f',edge='#6e4a34',em='scissors',at=(136,-2))),
('What the Mud Kept',dict(rows=[('What the','chewy',24,100,16),('Mud','chewy',46,100,44),('Kept','chewy',28,100,74)],cloth='#5a3426',letters='#f0b768',edge='#c9793c',shape='box')),
('Some Crappy Little Plant',dict(rows=[('some crappy','grace',27,78,8),('Little','lobster',34,76,40),('Plant','lobster',42,104,68)],cloth='#f7ebc8',letters='#4a9238',edge='#e0543f',em='weed',at=(120,24))),
('Mudflower',dict(rows=[('Mudflower','lilita-one',37,100,54)],cloth='#6b3f5c',letters='#f8b6c4',edge='#f0a040',em='flower',at=(91,8))),
('Weedling',dict(rows=[('Weedling','modak',44,100,52)],cloth='#fbe9b8',letters='#6aa83a',edge='#3f6f2c',em='weed',at=(152,2))),
('Seedfolk',dict(rows=[('Seedfolk','shrikhand',38,100,54)],cloth='#234a63',letters='#f6e0a8',edge='#e0743a',em='people',at=(91,10))),
('Rootkin',dict(rows=[('Rootkin','titan-one',40,100,30)],cloth='#e9c98a',letters='#7a3f2a',edge='#4a7a3a',em='root',at=(91,46))),
('Second Spring',dict(rows=[('Second','kaushan-script',34,84,28),('Spring','kaushan-script',42,108,60)],cloth='#f4a4a0',letters='#7a2440',edge='#fbeac0',em='flower',at=(134,2))),
('Carry the Green',dict(rows=[('Carry the','rye',21,100,20),('Green','rye',46,100,54)],cloth='#37602f',letters='#f7ebc8',edge='#d8973a',shape='box',two=(36,'#a8dc5a'))),
('Bring It Back Green',dict(rows=[('Bring it','lilita-one',22,70,18),('BACK','bungee',38,100,44),('green','pacifico',30,118,74)],cloth='#2c2148',letters='#f6cf72',edge='#5fae4a',two=(60,'#8fdc62'),em='sun',at=(118,2)))]
CW,CH=214,116;o=Image.new('RGBA',(CW*2,CH*6),'#6b5a48');px=o.load();random.seed(4)
for y in range(o.height):   # rough sacking under the patches
    for x in range(o.width):
        k=((x//2+y//2)%2)*7+random.randint(-5,5)+(6 if y%4==0 else 0)-(6 if x%4==0 else 0);px[x,y]=(98+k,76+k,72+k,255)
for i,(n,a) in enumerate(P):
    p=patch(**a);bb=p.getbbox();x=i%2*CW+(CW-(bb[2]-bb[0]))//2-bb[0];y=i//2*CH+(CH-(bb[3]-bb[1]))//2-bb[1];o.alpha_composite(p.crop(bb),(x+bb[0],y+bb[1]))
    if bb[0]<=0 or bb[2]>=280 or bb[1]<=0 or bb[3]>=160: print('clipped',n,bb)
o.convert('RGB').resize((o.width*4,o.height*4),0).save('names.png')
p=patch(**P[0][1]);p.crop(p.getbbox()).save('/home/user/game-plan/one-plant/ui/mix/title.png');print(p.getbbox())
