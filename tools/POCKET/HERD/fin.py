from PIL import Image
D='/home/user/game-plan/pictures/one-plant/'
o=Image.new('RGB',(1620,1090),(24,18,32))
for i in range(4):
  im=Image.open('q%d.png'%i).crop((734-200,320-110,734+200,320+160)).resize((800,540),0);o.paste(im,(5+(i%2)*810,5+(i//2)*545))
o.save(D+'riding.png')
im=Image.open('p1.png').crop((300,60,1310,530));im.resize((2020,940),0).save(D+'animals.png')
Image.open('p26.png').crop((570,190,970,390)).resize((1600,800),0).save(D+'dog kicking dirt.png')
