s=open('shade.js').read()
a=s.index("function worn("); b=s.index("function read(l)")
s=s[:a]+"""function worn(Z,W,H){const w=W*2,h=H*2,o=new Uint8Array(w*h),v=new Uint8Array(16),g=new Float32Array(16),T4=u=>[(1-u)/4,(2-u)/4,(1+u)/4,u/4],cx=(x,m)=>x<0?0:x>=m?m-1:x;
 for(let Y=-1;Y<H;Y++)for(let X=-1;X<W;X++){const a=Z[cx(Y,H)*W+cx(X,W)];let n=0,same=1;for(let q=-1;q<3;q++){const row=cx(Y+q,H)*W;for(let p=-1;p<3;p++)if((v[n++]=Z[row+cx(X+p,W)])!==a)same=0}
  for(let c=0;c<4;c++){const i=X*2+1+(c&1),j=Y*2+1+(c>>1);if(i<0||j<0||i>=w||j>=h)continue;if(same){o[j*w+i]=a;continue}
  const A=T4(clamp((c&1?.75:.25)+(vnoise(i/3.4,j/3.4)-.5)*.3)),B=T4(clamp((c>1?.75:.25)+(vnoise(i/3.4+50,j/3.4)-.5)*.3));for(let k=0;k<16;k++)g[k]=A[k&3]*B[k>>2];let left=.5,b=0;while(left>0){let m=-1;for(let k=0;k<16;k++)if(g[k]>0&&v[k]>m)m=v[k];if(m<0)break;b=m;for(let k=0;k<16;k++)if(v[k]===m){left-=g[k];g[k]=0}}o[j*w+i]=b}}return o}
"""+s[b:]
open('shade.js','w').write(s)
p=open('patch.py').read()
A="# glow switched off costs nothing\n";i=p.index(A);j=p.index("sub('src/ui.js'")
blk=p[i+len(A):j]
p=p[:i]+"# glow switched off costs nothing (SPEED's engine does that by itself)\nif 'pv.glow===0' not in open(g+'/src/gl.js').read():\n"+''.join('    '+l+'\n' for l in blk.strip().split('\n'))+p[j:]
open('patch.py','w').write(p)
