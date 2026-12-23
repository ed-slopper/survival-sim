cd $(dirname $0); A="$1"; i=0; L=""; x=0
for n in $A; do L="$L game/$n:stand:.02:35:$x:0 game/$n:walk:.2:90:$x:2.7 game/$n:stand:.02:0:$x:5.4 game/$n:eat:.1:80:$x:8.1"; x=$(echo "$x+2.6"|bc); done
BOX=-1.3,$(echo "$x-1.2"|bc),-.3,10.6 PPU=${PPU:-105} EL=8 bash looks.sh $L
