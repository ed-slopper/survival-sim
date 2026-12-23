import sys;sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t');import an,numpy as np
P=['old/title.ogg','new/title.wav','old/green.ogg','new/green.wav','old/dust.ogg','new/dust.wav']
T=['a phone alarm clock ringtone','soothing alarm chime','kalimba or music box','medieval folk music with lute','soft felt piano ambient music','warm analog synth pads and piano, minecraft ambient music','cozy farming game soundtrack with flute, electric piano and light drums','lo-fi electric piano music','a cheap midi keyboard','noise']
c=an.clap(P,T);print(' '*16,*[t[:15].rjust(16) for t in T]);[print(p.ljust(16),*['%16.2f'%x for x in r]) for p,r in zip(P,c)]
an.png(P,'t/m.png',2)
