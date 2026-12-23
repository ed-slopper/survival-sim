from PIL import Image
Image.open('ground.png').convert('RGB').resize((1400,1400)).save('g_s.png')
b=Image.new('RGB',(2048,3100),(207,199,154))
for n,y in(('big',0),('small',2060)):
  i=Image.open(n+'.png');b.paste(i,(0,y),i)
b.resize((1024,1550)).save('s_s.png')
