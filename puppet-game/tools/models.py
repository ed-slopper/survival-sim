# raw models.bin -> small one. pack.py in out
import sys,json,struct,zlib,gzip,numpy as np
b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[:4])[0];J=json.loads(b[4:4+n]);d=bytearray(b[4+n:])
def d16(a):
    e=np.diff(a.astype(np.int32),prepend=0);e=((e+32768)%65536-32768);z=((e<<1)^(e>>31)).astype(np.uint16);return (z&255).astype(np.uint8).tobytes()+(z>>8).astype(np.uint8).tobytes()
def d8(a):return np.diff(a.astype(np.int16),prepend=0).astype(np.uint8).tobytes()
for m in J['models'].values():
    nv=m['nv'];v=np.frombuffer(bytes(d[m['v']:m['v']+nv*20]),np.uint8).reshape(nv,20);h=v.copy().view('<u2').reshape(nv,10);out=b''.join([d16(h[:,c]) for c in(0,1,2,6,7)]+[d8(v[:,c]) for c in(6,7,8,9,10,11,16,17,18,19)])
    assert len(out)==nv*20;d[m['v']:m['v']+nv*20]=out
    ni=max([m[k][0]+m[k][1] for k in('solid','cards') if m.get(k)]+[e[0]+e[1] for g in m.get('parts',{}).values() for e in g.values()]);i=np.frombuffer(bytes(d[m['i']:m['i']+ni*2]),'<u2');d[m['i']:m['i']+ni*2]=d16(i)
import copy
def out(J,d,f):
    J['packed']=1;j=json.dumps(J,separators=(',',':')).encode();j+=b' '*((-4-len(j))%4)
    z=gzip.compress(struct.pack('<I',len(j))+j+bytes(d),9,mtime=0);open(f,'wb').write(z);print(f,len(z))
# apart: what comes later, one file for each group. usage: pack.py raw outdir
G={'people':['folk'],
'more':'goat hen bee bird cow dog donkey fox frog hare horse owl pig rabbit hut door room table bench stool stoolhigh bowl plate cup jug jar loaf candle potfire hearth bed basket0 basket1 spoon ladle stick'.split(),
'ruins':'seat0 seat1 seat2 seat3 crate chest worktable cupboard cable ceilinglamp drape counter pictureframe screen lintel carpet roots drip post'.split()}
SKIP='heart heart2 seedpod front0 front1 well ladder'.split()
def sub(names,f,tex):
    R={'tex':tex,'models':{}};e=bytearray()
    for k in names:
        if k not in J['models']:print('no',k);continue
        m=copy.deepcopy(J['models'][k]);l=m['nv']*20;ni=max([m[a][0]+m[a][1] for a in('solid','cards') if m.get(a)]+[x[0]+x[1] for g in m.get('parts',{}).values() for x in g.values()])
        def put(a,n):
            while len(e)%4:e.append(0)
            p=len(e);e.extend(d[a:a+n]);return p
        m['v']=put(m['v'],l);m['i']=put(m['i'],ni*2);nb=len(m.get('bones',[]))
        if k=='folk':m['tex']=0;m['moves']={}
        for v in m.get('moves',{}).values():
            v['q']=put(v['q'],v['keys']*nb*8)
            if v.get('root') is not None:v['root']=put(v['root'],v['keys']*6)
        R['models'][k]=m
    out(R,e+bytes(4),sys.argv[2]+'/'+f+'.bin')
late=sum(G.values(),[])
sub([k for k in J['models'] if k not in late and k not in SKIP],'models',J['tex'][:2])
sub(G['people'],'people',J['tex'][2:]);sub(G['more'],'more',[]);sub(G['ruins'],'ruins',[])
