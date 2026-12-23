# puts the new page source together from the roller page and the new parts
s=open('/home/user/game-plan/roll/game.js').read()
def cut(a,b,inc=0):
  i=s.index(a);j=s.index(b,i);return s[i:j+(len(b) if inc else 0)]
head=cut("'use strict';","const W=World").replace("roll.view","book.view")
com=cut("const COM=","const GV=");gv=cut("const GV=","const SKY=");sky=cut("const SKY=","const GF=")
sky=sky.replace("texture(tH,vec2(h1.x,.47","texture(tH,vec2(h1.x,.47")
open('/tmp/claude-0/s/948338513693/scratchpad/ROLL/head.js','w').write(head+"const W=World,H1='#version 300 es\\nprecision highp float;precision highp int;\\n';\n"+com+gv+sky)
E=0
