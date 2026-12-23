# longest run of the same bar pattern in the written notes of one part (pitches and places in the bar, to an eighth)
import json,sys,collections
for p in sys.argv[1:]:
  q=60/(100 if 'title' in p else 88);off=.4 if 'title' in p else .3;P=collections.defaultdict(lambda:collections.defaultdict(set))
  for a,t,d,m,v in json.load(open(p)):b=(t-off)/q+.1;P[a][int(b//4)].add((round((b%4)*2)/2,int(m)))
  for a,B in P.items():
    best=(1,1)
    for L in(1,2,4):
      for s in range(max(B)+1):
        n=1
        while all(B.get(s+i) and len(B[s+i]&B.get(s+n*L+i,set()))>=.8*max(len(B[s+i]),len(B.get(s+n*L+i,())) ) for i in range(L)):n+=1
        best=max(best,(n,L))
    print(p.split('/')[-1],a,'same cell in a row at most',best[0],'times (cell of',best[1],'bars)')
