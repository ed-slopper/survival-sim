from emb import *
import emb
EM['moon']=["..yyy....",".yYyy....","yYy......","yYy......","yYy......","yYyy...y.",".yYyyyyy.","..yYYYy..","...yyy..."]
EM['wheat']=["....y....","...yYy...",".y.yYy.y.","yYy.y.yYy",".yYyGyYy.","y.yYGYy.y","Yy.yGy.yY",".yY.G.Yy.","..yYGYy..","....G....","....G...."]
EM['drop']=["....b....","...bBb...","...bBb...","..bBBBb..",".bBBBBBb.",".bBBBBBb.","..bBBBb..","...bbb..."]
EM['leaf']=["......gg.","....gGGg.","..gGGGgG.",".gGGgGGg.",".gGgGGg..",".gGGGg...",".Ggg.....","G........"]
EM['sunrise']=["....y....",".y.....y.","...yyy...","y.yYYYy.y",".yYYYYYy.","yYYYYYYYy","ooooooooo",".ooooooo."]
P=[
('Sunfallow Valley? no',None),
('Sunfallow',dict(rows=[('Sunfallow','milonga',46,100,52)],cloth='#a8482e',letters='#fbd98a',edge='#f0a040',em='sunrise',at=(91,4))),
('Moonsilt Hollow',dict(rows=[('Moonsilt','sansita-swashed',44,96,28),('Hollow','sansita-swashed',34,110,62)],cloth='#2a2a55',letters='#f3e6c2',edge='#8f9ad0',em='moon',at=(160,-12))),
('Everfallow',dict(rows=[('Everfallow','berkshire-swash',42,100,52)],cloth='#f0dca8',letters='#5a6b2c',edge='#8e4f30',em='wheat',at=(91,0))),
('Rainroot Hollow',dict(rows=[('Rainroot','merienda',36,96,28),('Hollow','merienda',30,110,60)],cloth='#2f5f74',letters='#e8f0d8',edge='#74b8b0',em='drop',at=(158,-8))),
('Loamlight',dict(rows=[('Loamlight','oregano',56,100,50)],cloth='#4a2c22',letters='#f8c65a',edge='#c9793c',em='sprout',at=(136,-4))),
('Fallowmere',dict(rows=[('Fallowmere','almendra',42,100,52)],cloth='#39604a',letters='#f2e2b4',edge='#c9a45a',shape='oval')),
('Dawnroot Valley',dict(rows=[('Dawnroot','lobster',44,96,28),('Basin','lobster',36,112,64)],cloth='#f2b48c',letters='#7a2f3a',edge='#fbe9c0',em='sunrise',at=(160,-8))),
('Undermere',dict(rows=[('Undermere','fondamento',46,100,46)],cloth='#1f3a48',letters='#a9dcd0',edge='#5f8f98',shape='box')),
('Mossfall',dict(rows=[('Mossfall','berkshire-swash',46,100,50)],cloth='#dfe2b0',letters='#3f6f35',edge='#6d8a3c',em='leaf',at=(158,-4))),
('Starfallow',dict(rows=[('Lowbloom','milonga',44,96,28),('Vale','milonga',36,122,62)],cloth='#6b3f5c',letters='#f8c3c8',edge='#e0a050',em='flower',at=(164,-10)))][1:]
CW,CH=250,120;o=Image.new('RGBA',(CW*2,CH*5),'#6b5a48');px=o.load();random.seed(4)
for y in range(o.height):
    for x in range(o.width):
        k=((x//2+y//2)%2)*7+random.randint(-5,5)+(6 if y%4==0 else 0)-(6 if x%4==0 else 0);px[x,y]=(98+k,76+k,72+k,255)
for i,(n,a) in enumerate(P):
    p=patch(**a);bb=p.getbbox();x=i%2*CW+(CW-(bb[2]-bb[0]))//2-bb[0];y=i//2*CH+(CH-(bb[3]-bb[1]))//2-bb[1];o.alpha_composite(p.crop(bb),(x+bb[0],y+bb[1]));print(n,bb)
o.convert('RGB').resize((o.width*3,o.height*3),0).save('names2.png')
