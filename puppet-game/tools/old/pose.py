import re,sys
NEW='''const pose=(a,mv,ph,t,lay,yw)=>{const m=M[a.name];if(!m||!m.skin)return;const n=m.bones.length,N=n*4+3,v=m.moves[mv]||m.moves.stand||Object.values(m.moves)[0],go=v.dist&&v.loop,tk=Math.floor(t*STEP),key=mv+'|'+(lay||'');
 if(!a.A){for(const k of['A','B','S','C'])a[k]=new Float32Array(N);sample(m,v,ph,a.B);a.A.set(a.B);a.C.set(a.B);a.mv=key;a.t=t}
 if(key!==a.mv){a.mv=key;a.S.set(a.C);a.k=0;if(!go){sample(m,v,ph,a.B);a.A.set(a.B);a.tk=tk}}a.k=Math.min(1,a.k+Math.min(.1,Math.max(0,t-a.t))/.2);a.t=t;
 // what walks follows the way covered in every picture, what acts goes from hold to hold
 if(go)sample(m,v,ph,TC);else{if(tk!==a.tk){a.tk=tk;a.A.set(a.B);sample(m,v,ph,a.B)}const e=Math.min(1,(t*STEP-tk)/.7);nlerp(TC,a.A,a.B,e*e*(3-2*e),n)}
 const w=lay&&m.moves[lay];if(w&&w.mask){if(!w.ix){w.ix=w.mask.map(q=>m.bones.findIndex(b=>b.n===q));w.F=Float32Array.from(w.Q.subarray(0,n*4),q=>q/32767)}for(const i of w.ix)for(let k=i*4;k<i*4+4;k++)TC[k]=w.F[k]}
 const U=a.U,C=a.C;if(a.k<1)nlerp(C,a.S,TC,a.k*a.k*(3-2*a.k),n);else C.set(TC.subarray(0,N));
 // the head looks first where one is going to turn, the chest a little
 if(yw){if(!m.hd)m.hd=['head','chest'].map(q=>m.bones.findIndex(b=>b.n===q));m.hd.forEach((i,j)=>{if(i<0)return;const h=yw*(j?.09:.24);qm([0,0,Math.sin(h),Math.cos(h)],[C[i*4],C[i*4+1],C[i*4+2],C[i*4+3]],TQ,0);C.set(TQ,i*4)})}
'''
for f in sys.argv[1:]:
    s=open(f).read()
    a=s.index("const pose=(a,mv,ph,t)=>{");b=s.index(" for(let i=0;i<n;i++){const b=m.bones[i],o=i*8",a)
    s=s[:a]+NEW+s[b:]
    s=s.replace("const TA=new Float32Array(131),TB=new Float32Array(131),TC=new Float32Array(131);","const TA=new Float32Array(163),TB=new Float32Array(163),TC=new Float32Array(163),TQ=new Float32Array(4);")
    s=s.replace("uQ[56]","uQ[80]").replace("56*4","80*4").replace("Float32Array(224)","Float32Array(320)").replace("i<224","i<320")
    s=re.sub(r"const STEP=\d+;","const STEP=12;",s)
    assert '224' not in s and '131' not in s.split('GLSL')[0][:0]
    open(f,'w').write(s)
