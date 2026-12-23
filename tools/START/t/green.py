from PIL import Image
for n in range(9):
    im=Image.open(f'/tmp/claude-0/s/948338513693/scratchpad/START/pic/G{n}.png').convert('RGB').resize((640,360),0)
    c=[(x,y) for x in range(640) for y in range(360) if (lambda p:p[1]>p[0]*1.35 and p[1]>p[2]*2.2 and p[1]>90)(im.getpixel((x,y))) and not(290<x<350 and 140<y<215)]
    print(n,len(c),c[len(c)//2] if c else '')
