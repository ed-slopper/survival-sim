import json,glob,sys
for f in sorted(glob.glob('sv/'+(sys.argv[1] if len(sys.argv)>1 else 'b1')+'*.log')):
  R=[json.loads(l) for l in open(f)];o=R[-1]['out'];g=[r['day'] for r in R if r.get('guns')]
  print(f[3:-4],'last',R[-1]['day'],'out',o,'fail%',round(100*o[2]/max(1,sum(o))),'shooter',g[:1],'hp',''.join(str(int(r['hp'])) for r in R),'hits',sorted({r['hits'] for r in R}),'guns',[r['guns'] for r in R][-1],'kinds13',[r['kinds'] for r in R if r['day']==13],'half',[r['day'] for r in R if r['green']>=50][:1],'kinds',R[-1]['kinds'],'size',R[-1]['size'])
  print('   green',[(r['day'],r['green'],r['pop'],r.get('sea')) for r in R if r['day']%4==0],'warn',sorted({w for r in R for w in r.get('warn',[])}),R[-1].get('atk'))
  tot={};prev={}
  for r in R:
    a=r.get('atk') or {}
    for k,v in a.items():
      tot[k]=tot.get(k,0)+(v-prev.get(k,0) if v>=prev.get(k,0) and prev else v)
    prev=dict(a)
  z=R[-1];print('   totals',tot,'drifted kinds',z.get('dr'),'grew',z.get('grew'),'unexplained',z.get('unk'));print('   did',len(z.get('did',[])),'kinds; first day',next((r['day'] for r in R if r.get('did')),None),z.get('did',[])[:5])
  print('   gens by day',[(r['day'],r.get('live'),len(r.get('did',[])),r.get('stray')) for r in R if r['day']%5==0],'gone',z.get('gone'))
  print('   drifted % of plants',[(r['day'],r.get('drift_share')) for r in R if r['day']%5==0],'top',z.get('top'))
