from PIL import Image
d='/tmp/claude-0/s/948338513693/scratchpad/VILLAGE/t/'
fs=['gift','pick','carry','make','copy','supper','trade','bend','bowls']
W=Image.new('RGB',(1600,1200))
import os
fs=[f for f in fs if os.path.exists(d+'f_'+f+'.png')]
for i,f in enumerate(fs):
    im=Image.open(d+'f_'+f+'.png').convert('RGB').crop((440,220,840,520)).resize((533,400),0);W.paste(im,((i%3)*533,(i//3)*400))
W.save(d+'fs.png')
