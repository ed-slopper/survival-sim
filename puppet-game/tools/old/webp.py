from PIL import Image
import os,sys
O='out/'
def s(n,q,crop=None,size=None,**k):
  i=Image.open(n+'.png')
  if size:i=i.resize(size,Image.LANCZOS)
  i.save(O+n+'.webp',quality=q,method=6,**k)
s('ground',62);s('detail',55)
Image.open('sky.png').convert('RGB').save(O+'sky.webp',quality=80,method=6)
s('hills',75,alpha_quality=80);s('big',78,alpha_quality=85);s('small',82,alpha_quality=88);s('folk',82,alpha_quality=88)
for k in('sprout','can','star'):s('i_'+k,85)
for f in sorted(os.listdir(O)):print(f,os.path.getsize(O+f)//1024)
