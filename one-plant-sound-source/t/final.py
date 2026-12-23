import sys,json,re;sys.path.insert(0,'t')
import master
for l in open('t/msall.log'):
  if l.startswith('{'):
    d=json.loads(l);r=master.make(d['id'],'raw/'+d['take']);print(json.dumps({k:r[k] for k in('id','take','sec','lufs','peak','seam','key','bpm','kb')}),flush=True)
