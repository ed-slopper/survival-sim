#!/bin/bash
# writes index.html from the order of scripts in game/index.html
cd "$(dirname "$0")"; cp -u ../puppet-game-plants/flora3.js . 2>/dev/null; python3 - <<'P'
import re,os
g=open('game/index.html').read();css=re.findall(r'href=([\w/.-]+\.css)',g);js=re.findall(r'src=([\w/.-]+\.js)',g)
out=['game/'+j for j in js if '/pace.js' not in j and os.path.exists('game/'+j)];k=out.index('game/src/main.js');out[k:k]=['quiet.js','soundmap.js','quiet2.js'];out+=(['flora3.js'] if os.path.exists('flora3.js') else [])+['folk.js','crew.js','solid.js','stage.js','hand.js','touch.js']
open('index.html','w').write('''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>One Plant</title><meta name="apple-mobile-web-app-capable" content="yes">
'''+''.join(f'<link rel="stylesheet" href="game/{c}">' for c in css)+'''<link rel="stylesheet" href="phone.css"><link rel="stylesheet" href="felt.css"></head><body>
<canvas id="c"></canvas><canvas id="g"></canvas><div id="fd"></div><div id="st"><i></i></div><div id="boot">Setting the stage<i><b></b></i><p></p></div>
'''+''.join(f'<script src="{j}"></script>' for j in out)+'</body></html>\n')
P
