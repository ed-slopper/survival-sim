import json,numpy as np
from PIL import Image
d=json.load(open('land.json'));W,H=d['W'],d['H'];w=np.array(d['wall']).reshape(H,W);f=np.array(d['face']).reshape(H,W)
im=np.zeros((H,W,3),np.uint8);im[...,0]=w*9+30;im[...,1]=f*18;im[...,2]=60
hx,hy=d['home'];im[hy-2:hy+3,hx-2:hx+3]=255;x,y=d['mouth'];im[y-2:y+2,x-2:x+3]=[0,255,255]
Image.fromarray(im[0:170]).resize((1600,680),0).save('pic/map.png');print(d['home'],d['mouth'])
