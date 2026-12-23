# takes the written words off everything in the buried places: python3 nosigns.py <game folder>
# Every word there is drawn by one of two small functions (tx, TB) in vaults.js. They no longer draw letters. Digits stay:
# clocks, board locks, meters and hall numbers need them. DAY and a number stays too, under the family's own photographs.
import sys
f=sys.argv[1]+'/src/vaults.js';s=open(f).read()
for o in ["tx(p,58,55,'SOON','#8a2434');tx(p,58,44,'BACK','#8a2434');","TB(p,14,58,'SOON',C.char[0],2,0);","tx(p,15,16,'COMING','#fff0c0',.7)"]:
    n=s.count(o);assert n<2,(o,n);s=s.replace(o,'')
if 'const wordy=' not in s:
    for o,q in [("const tx=(p,x,y,s,c,e=0)=>{","const wordy=s=>/[A-Z?]/.test(s)&&!/^DAY \\d/.test(s);\nconst tx=(p,x,y,s,c,e=0)=>{if(wordy(s))return;"),
                ("const TB=(p,x,y,s,c,k=2,e=1)=>{","const TB=(p,x,y,s,c,k=2,e=1)=>{if(wordy(s))return;"),
                ("let X=x;for(const ch of s){const g=FONT[ch];if(g!==undefined)String(g)","let X=x;for(const ch of wordy(s)?'':s){const g=FONT[ch];if(g!==undefined)String(g)")]:
        n=s.count(o);assert n==1,(o,n);s=s.replace(o,q)
open(f,'w').write(s);print('signs out')
