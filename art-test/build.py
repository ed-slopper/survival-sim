# makes index.html of the drawing test out of the live game's own page, so it is always the newest game
import re,os
h=os.path.dirname(os.path.abspath(__file__));t=open(os.path.join(h,'..','one-plant','index.html'),encoding='utf8').read()
t=t.replace('<title>One Plant</title>','<base href="../one-plant/"><title>One Plant, drawn</title><link rel=stylesheet href="../art-test/paper.css"><script src="../art-test/keep-apart.js"></script>',1)
assert 'keep-apart' in t and 'src/dev.js' in t
i=t.rindex('</html>') if '</html>' in t else len(t);t=t[:i]+'<script src="../art-test/cartoon.js"></script>'+t[i:]
open(os.path.join(h,'index.html'),'w',encoding='utf8',newline='\n').write(t)
