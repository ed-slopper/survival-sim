from PIL import Image
n=['trail','gate0','way1','wall1','go','b0','b1','b2','fill','lift','heave','up0','up','later'];W=Image.new('RGB',(1800,1575))
for i,k in enumerate(n):
    try:W.paste(Image.open('pic/v_%s.jpg'%k).crop((340,150,940,465)),(i%3*600,i//3*315))
    except Exception as e:print(k,e)
W.save('pic/v8.jpg',quality=85)
