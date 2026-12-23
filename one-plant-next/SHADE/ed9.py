s=open('shade.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
r("w=d>2.5?1.2:1.+step(3.5,r)+step(11.5,r);zz=","w=d>2.5?.25:(4.+min(13.,4.+r*.7))/16.;if(e>=w){kd=0;return vec3(t.x,t.y+q.r,q.r);}zz=")
a=s.index("// the plan is made of square tiles"); b=s.index("function read(l)")
s=s[:a]+"""// the plan is made of square tiles, walls are not: at twice the size each spot takes the middle height of its surroundings, which rounds every corner just as the drawing of the edges does (start.js, line)
function worn(Z,W,H){const w=W*2,h=H*2,o=new Uint8Array(w*h),v=new Uint8Array(16),g=new Float32Array(16),T4=u=>[(1-u)/4,(2-u)/4,(1+u)/4,u/4],cx=(x,m)=>x<0?0:x>=m?m-1:x;
 for(let j=0;j<h;j++){const y=j/2-.25,Y=Math.floor(y);for(let i=0;i<w;i++){const x=i/2-.25,X=Math.floor(x),a=Z[cx(Y,H)*W+cx(X,W)];let n=0,same=1;for(let q=-1;q<3;q++){const row=cx(Y+q,H)*W;for(let p=-1;p<3;p++)if((v[n++]=Z[row+cx(X+p,W)])!==a)same=0}if(same){o[j*w+i]=a;continue}
  const jx=x+(vnoise(i/3.4,j/3.4)-.5)*.3,jy=y+(vnoise(i/3.4+50,j/3.4)-.5)*.3,A=T4(clamp(jx-X)),B=T4(clamp(jy-Y));for(let k=0;k<16;k++)g[k]=A[k&3]*B[k>>2];let left=.5,b=0;while(left>0){let m=-1;for(let k=0;k<16;k++)if(g[k]>0&&v[k]>m)m=v[k];if(m<0)break;b=m;for(let k=0;k<16;k++)if(v[k]===m){left-=g[k];g[k]=0}}o[j*w+i]=b}}return o}
"""+s[b:]
r("function map(e){const q=GL.q,","function map(e){const q=GL.q<1?0:typeof Pace!=='undefined'&&Pace.v&&Pace.v.map!==undefined?Pace.v.map:GL.q,")
r("turn<40&&now-M.at<110)","turn<40&&now-M.at<(q?110:250))")
open('shade.js','w').write(s)
