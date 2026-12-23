import sys
from PIL import Image
i=Image.open(sys.argv[1]).convert('RGB');w=int(sys.argv[3]);i.resize((w,i.height*w//i.width),1).save(sys.argv[2],quality=int(sys.argv[4]),optimize=True)
