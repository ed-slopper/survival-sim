import shutil,time,glob,os
from PIL import Image
S='/home/user/game-plan/one-plant-styles/ink/pieces/'
for f in glob.glob(S+'*.png'):
  for t in range(20):
    try:
      shutil.copy(f,'pc/');Image.open('pc/'+os.path.basename(f)).load();break
    except Exception as e:time.sleep(1)
