s=open('shade.js').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
r("TILT=60*","TILT=75*"); r("CEIL=26.5","CEIL=28.5")
r(" if(q.g>.5){kd=1;"," if(q.b>254.){kd=-1;return vec3(t,0.);}\n if(q.g>.5){kd=1;")
r("kd 0 open ground,","kd -1 painted distance, no ground at all, 0 open ground,")
r("const i=y*W+x,o=i*4;A[o]=w[i];","const i=y*W+x,o=i*4;if(y<far){A[o+2]=255;continue}A[o]=w[i];")
r("got=new Uint8Array(W*h2);","got=new Uint8Array(W*h2),far=l.hz===undefined?l.v3&&H>350?14:0:l.hz;")
r("vec3 S=normalize(hD);\n","vec3 S=normalize(hD);if(k<0){h.sun=h.sky=1.;}else{\n")
r("h.deep=max(0.,hE.z-P.z);}","h.deep=max(0.,hE.z-P.z);}}")
r("T.Z=A;","T.A=A;T.Z=Z;T.h2=h2;"); r("z=T.Z[o]+T.Z[o+1]","z=T.A[o]+T.A[o+1]")
r("Object.assign(me,{sunAt:sun,","""// for the rest of the game: does the sun reach the ground at this tile now? true or false, true where there are no heights
const lit=(x,y)=>{const l=has();if(!l||!T||T.l!==l)return true;const i=(clamp(y|0,0,T.R-1)*T.W+clamp(x|0,0,T.W-1))*4,z0=T.A[i]+T.A[i+1],S=me.S;for(let t=.4,a=x,b=y+z0;t<140;t+=.5+t*.04){const z=z0+.2+t*S[2];if(z>CEIL)break;const X=(a+S[0]*t)|0,Y=(b+S[1]*t)|0;if(X<0||Y<0||X>=T.W||Y>=T.h2)break;if(T.Z[Y*T.W+X]>z)return false}return true};
Object.assign(me,{lit,sunAt:sun,""")
open('shade.js','w').write(s)
v=open('t/view.cjs').read()
a=v.index(" const C=[];"); b=v.index(" window.see=")
v=v[:a]+""" const C=[];for(let x=40;x<W-40;x++)for(let y=30;y<190;y++){const i=y*W+x,h=w[i];if(h<10||F[i+W]!==h||l.solid[i-2*W]||w[i-2*W]!==h)continue;let lo=y,hi=y,bad=0;for(let a=-20;a<=20;a++){let b=y-10;while(b<y+12&&!(w[b*W+x+a]>=8&&F[(b+1)*W+x+a]))b++;if(b>=y+12){bad+=1;continue}lo=Math.min(lo,b);hi=Math.max(hi,b)}for(let a=-34;a<=14;a++)for(let k=h+2;k<h+18;k++)if(w[(y+k)*W+x+a]||F[(y+k)*W+x+a])bad+=.1;C.push([Math.abs(hi-lo-8)+bad+Math.abs(h-10)*.3,x,y,hi-lo,bad,h])}
 C.sort((a,b)=>a[0]-b[0]);const o=[];for(const q of C)if(!o.some(z=>Math.abs(z[1]-q[1])<30)&&o.length<3)o.push(q);
"""+v[b:]
v=v.replace("Game.shot=[cx*16-GL.w/2,cy*16-GL.h/2]","Game.shot=[cx,cy]")
v=v.replace("window.see=(","window.line=(x,y,h)=>{Game.shot=[x,y];G.hour=h;Game.cam=null;G.me.x=x;G.me.y=y;Game.frame(1/60);let k=y;while(k<y+60&&!Shade.lit(x,k))k++;return k};window.see=(")
v=v.replace("""c.o.map((q,i)=>['v'+i,q[1]+.5,q[2]-.3,q[1],q[2]+11,9]);
 for(const s of S){""","""c.o.flatMap((q,i)=>[['v'+i,q[1]+.5,q[2]-.3,q[1]-3,q[2]+11,9.5],['w'+i,q[1]-12.5,'L'+(q[2]+q[5]+2),q[1]-10,0,9.5]]);
 for(const s of S){if(typeof s[2]==='string'){s[2]=await p.evaluate(a=>line(...a),[s[1],+s[2].slice(1),s[5]])+.3;s[4]=s[2]-7}""")
open('t/view.cjs','w').write(v)
