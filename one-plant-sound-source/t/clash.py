import sys;sys.path.insert(0,'t');import score
# chord tones per bar (accompaniment) against every longer melody note: a semitone above a chord tone sounds wrong
for id in score.IDS:
  bpm,bars,ev=score.piece(id);bad=[]
  bars_=[set() for _ in range(bars)];mel=[]
  import collections
  acc=collections.defaultdict(list)
  for i,t,d,m,v,p in ev:
    if i in('wood','frame','shaker'):continue
    acc[(int(t//4))].append((t,d,m,i))
  for b,L in acc.items():
    for t,d,m,i in L:
      if d<.9:continue
      for t2,d2,m2,i2 in L:
        if m2<m and (m-m2)%12==1 and min(t+d,t2+d2)-max(t,t2)>=.9:bad.append((b+1,i,m,i2,m2,round(min(t+d,t2+d2)-max(t,t2),1)))
  print(id,len(bad),sorted(set((x[0],x[1],x[2],x[3],x[4]) for x in bad))[:9])
