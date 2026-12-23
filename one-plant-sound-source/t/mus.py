import json,sys;sys.path.insert(0,'/tmp/claude-0/s/948338513693/scratchpad/SOUND/t');import score
S='/tmp/claude-0/s/948338513693/scratchpad/SOUND'
W=', warm analog tape, intimate close recording, acoustic, cinematic game soundtrack, instrumental, high quality'
P=dict(
title='Felt piano and nylon guitar with soft low strings, tender, hopeful, slow, wide',
dust='Sparse lonely felt piano, distant nylon guitar, one low cello, empty, dry, quiet, melancholic, slow',
morning='Bright gentle nylon guitar picking, felt piano, kalimba, light wooden percussion, sunny morning, cozy, happy',
evening='Solo nylon guitar fingerpicking by a campfire, soft low strings, calm, nostalgic, cozy',
night='Quiet kalimba lullaby, soft felt piano, warm pad of strings, distant choir, night, peaceful, very soft',
frost='Icy kalimba and music box arpeggio, felt piano, cold soft strings, winter, fragile, still',
salt='Nylon guitar and felt piano, wide open low strings, distant choir, bright white desert, dreamy, slow',
orchard='Dark nylon guitar, muted felt piano, uneasy low strings, distant dark choir, wooden knocks, mysterious forest, slow',
temple='Deep low strings drone, distant echoing choir, frame drum, wooden percussion, ancient underground temple, mysterious, vast, slow',
mall='Old easy listening bossa nova muzak, nylon guitar, vibraphone, piano, shaker, faded worn tape, nostalgic, quiet shopping mall music',
hunt='Tense hunting music, frame drum, wooden percussion, shaker, muted nylon guitar pulse, low strings, focused, primal, driving',
love='Romantic felt piano theme, nylon guitar, warm strings swelling gently, tender, intimate, loving',
birth='Joyful gentle kalimba and felt piano, soft choir, warm strings, wonder, new life, tender',
goodbye='Slow sad felt piano, then solo cello and warm strings, farewell, grief turning to peace, tender',
green='Uplifting acoustic theme, nylon guitar, felt piano, warm strings, choir, wooden percussion, frame drum, triumphant and warm, full of life')
KEY=dict(title='D major',dust='B minor',morning='G major',evening='D major',night='D major',frost='E minor',salt='A major',orchard='B minor',temple='B minor',mall='D major',hunt='B minor',love='G major',birth='D major',goodbye='D major',green='D major')
def meta(id):
  bpm,bars,_=score.piece(id);b=60/bpm;return bpm,bars*4*b,8*b
if __name__=='__main__':
  j=[]
  for q,(sg,sd) in enumerate(((.88,21),(.82,22),(.92,23))):
    for id in P:
      bpm,L,pre=meta(id);j.append(dict(out=f'{S}/raw/{id}_{int(sg*100)}.wav',prompt=f'{P[id]}{W}, {KEY[id]}, {bpm} BPM',sec=round(L+2*pre,2),csec=120,seed=sd,model='sm-music',init=f'{S}/guide/{id}.wav',sigma=sg))
  for q in range(3):json.dump(j[q*15:q*15+15],open(f'{S}/t/jm{q}.json','w'))
