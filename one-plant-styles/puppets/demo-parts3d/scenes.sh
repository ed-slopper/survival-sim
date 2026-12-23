#!/bin/bash
# two pictures: the household before the home, and at the table in the room
cd $(dirname $0);Z=/tmp/claude-0/s/948338513693/scratchpad/P3D
if [ "$1" != 2 ];then GROUND='#7f9a48' BOX=-3.75,3.75,-.78,3.7 PPU=${PPU:-200} EL=8 T=900 bash looks.sh game/hut:-:0:0:0:0 game/door:-:0:-70:-1.38:0@-1.66 \
 crew#partner:wave:.4:8:-1.25:0@-3.3 game/player:stand:0:-6:.05:0@-3.5 crew#old8:oldstand:0:-10:2.55:0@-3.2:game/stick crew#kid13:stand:0:14:-2.3:0@-3.2 crew#kid8b:wave:.5:0:1.0:0@-3.8 crew#kid4:stand:0:-14:1.68:0@-3.8 2>&1|grep -v tri;cp $Z/z.png $Z/s1.png;fi
if [ "$1" != 1 ];then BOX=-3.3,3.3,-.15,3.0 PPU=${PPU:-200} EL=8 T=900 bash looks.sh game/room:-:0:0:0:0 game/table:-:0:0:0:0@-.75 game/bench:-:0:0:0:0@-.05 crew#partner:eat:.3:0:-.45:0@-.05:game/spoon game/player:eat:.6:0:.45:0@-.05:game/spoon \
 game/stoolhigh:-:0:0:-1.45:0@-.75 crew#kid8b:eat:.6:90:-1.45:.30@-.75 game/stool:-:0:0:1.5:0@-.75 crew#old8:eat:0:-90:1.5:0@-.75 crew#kid13:stir:.2:-150:2.25:0@.3 game/potfire:-:0:0:-2.4:0@-1.1 crew#kid4:toddle:.3:-40:2.4:0@-1.5 \
 game/plate:-:0:0:-.45:.57@-.95 game/bowl:-:0:0:.45:.57@-.95 game/bowl:-:0:0:-.95:.57@-.72 game/bowl:-:0:0:.95:.57@-.72 game/jug:-:0:20:.1:.57@-.72 game/loaf:-:0:30:-.1:.57@-1.0 game/candle:-:0:0:-.2:.57@-.62 game/jar:-:0:0:.68:.57@-.62 2>&1|grep -v tri;cp $Z/z.png $Z/s2.png;fi
