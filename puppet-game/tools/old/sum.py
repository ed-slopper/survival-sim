import json,sys,glob
for f in sys.argv[1:]:
  R=[json.loads(l) for l in open(f)]
  first=lambda k:next((r['day'] for r in R if any(x.startswith(k) for x in r['fresh'])),None)
  print(f,'new',first('new'),'wild',first('wild'))
  for r in R:
    if r['day']in(3,5,7,10,13,16,20,24,28,31) or r is R[-1]:print('  d',r['day'],'kinds',r['kinds'],'fam',r['fams'],'green',r['green'],'out',r['out'],'dud',r['dud'],'gone',r['gone'],'size',r['size']//1000,'min',r['min'])
