# raw models.bin -> small one. pack.py in out
import sys,json,struct,zlib,gzip,numpy as np
b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[:4])[0];J=json.loads(b[4:4+n]);d=bytearray(b[4+n:])
def d16(a):
    e=np.diff(a.astype(np.int32),prepend=0);e=((e+32768)%65536-32768);z=((e<<1)^(e>>31)).astype(np.uint16);return (z&255).astype(np.uint8).tobytes()+(z>>8).astype(np.uint8).tobytes()
def d8(a):return np.diff(a.astype(np.int16),prepend=0).astype(np.uint8).tobytes()
for m in J['models'].values():
    nv=m['nv'];v=np.frombuffer(bytes(d[m['v']:m['v']+nv*20]),np.uint8).reshape(nv,20);h=v.copy().view('<u2').reshape(nv,10);out=b''.join([d16(h[:,c]) for c in(0,1,2,6,7)]+[d8(v[:,c]) for c in(6,7,8,9,10,11,16,17,18,19)])
    assert len(out)==nv*20;d[m['v']:m['v']+nv*20]=out
    ni=max(m[k][0]+m[k][1] for k in('solid','cards') if m.get(k));i=np.frombuffer(bytes(d[m['i']:m['i']+ni*2]),'<u2');d[m['i']:m['i']+ni*2]=d16(i)
J['packed']=1;j=json.dumps(J,separators=(',',':')).encode();j+=b' '*((-4-len(j))%4)
import subprocess
z=gzip.compress(struct.pack('<I',len(j))+j+bytes(d),9,mtime=0);open(sys.argv[2],'wb').write(z);print(len(b),len(gzip.compress(b,9)),len(z))
