import sys,numpy as np
from PIL import Image,ImageFilter
i=Image.open(sys.argv[1]).convert('RGB');w,h=i.size;i=i.filter(ImageFilter.GaussianBlur(w/1900));a=np.asarray(i,float)/255
g=np.asarray(i.filter(ImageFilter.GaussianBlur(w/110)),float)/255;hi=np.clip(g-.62,0,1);a=1-(1-a)*(1-hi*0) # halo round bright spots
l=a.mean(2,keepdims=True);a=l+(a-l)*1.14;a=a*np.array([1.0,1.0,1.0])+np.array([.008,.008,.012])*(1-l) # old colour stock
y,x=np.mgrid[0:h,0:w];d=((x/w-.5)**2*1.1+(y/h-.5)**2*1.3);a*=(1-.2*d)[...,None]
r=np.random.default_rng(1);n=r.normal(0,1,(h,w,1))+.45*r.normal(0,1,(h,w,3));n=np.asarray(Image.fromarray(np.clip(n*40+128,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7*w/1920)),float)/40-3.2;a+=n*.017*(1.15-l)
Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(sys.argv[2],quality=93)
