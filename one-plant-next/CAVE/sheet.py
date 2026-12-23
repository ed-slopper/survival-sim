# the picture for the owner
from PIL import Image
N=['n_mouth','f_grow','n_pool','f_two','n_stuck','f_odd','f_on1','f_land']
W,H=640,400;o=Image.new('RGB',(W*2+12*3,H*4+12*5),(18,14,20))
for i,n in enumerate(N):
    im=Image.open(f'pic/{n}.png').convert('RGB').crop((320,130,960,530)); o.paste(im,(12+(i%2)*(W+12),12+(i//2)*(H+12)))
o.save('/home/user/game-plan/pictures/one-plant/the way down.png')
