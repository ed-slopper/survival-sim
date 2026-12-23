import sys,os
from PIL import Image
o=Image.new('RGB',(1600,1080))
for j,k in enumerate(['horse','donkey','cow','goat']):
  for i in range(4):
    f=f'r_{k}{i}.png'
    if os.path.exists(f):o.paste(Image.open(f).crop((100,60,500,330)),(i*400,j*270))
o.save('r.png')
