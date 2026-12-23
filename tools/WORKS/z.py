import sys;from PIL import Image
f,x,y,w,h,k,o=sys.argv[1:];x,y,w,h,k=map(int,(x,y,w,h,k));Image.open(f).crop((x,y,x+w,y+h)).resize((w*k,h*k),0).convert('RGB').save(o)
