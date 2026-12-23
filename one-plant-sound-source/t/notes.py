# from the written notes: does the tune rub against the chords (a held semitone or a flat ninth), and is it loud enough to follow
import json,sys,numpy as np
for p in sys.argv[1:]:
  E=[tuple(e) for e in json.load(open(p)) if e[0]!='drum'];bad={}
  for i,(a,t,d,m,v) in enumerate(E):
    for b,t2,d2,m2,v2 in E:
      ov=min(t+d,t2+d2)-max(t,t2)
      if m>m2 and (m-m2)%12==1 and m-m2<26 and ov>.45 and not(a==b=='piano' and ov<1.2):bad.setdefault((a,b,round(t/2.4 if 'title' in p else t/2.727 if 'green' in p else t,1),int(m),int(m2)),ov)
  print(p.split('/')[-1],len(E),'notes; rubs:',len(bad));[print('  ',k,round(o,1)) for k,o in sorted(bad.items(),key=lambda z:z[0][2])[:40]]
