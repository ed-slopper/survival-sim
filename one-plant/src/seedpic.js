'use strict';
// ---------- what seeds look like. Pips, kernels, beans, husks, wings, burrs: a seed is a seed and never a picture of the plant in it.
// The family of a plant decides the shape, the plant itself the colour and the marks, so strains lie together and still differ
const SeedPic=(()=>{
const COL=['#6b3f28','#c99a5c','#e6d3a2','#3f2c2a','#9a5a34','#b9a98a','#7a6a48','#d8b45a','#8a3f34','#5a4a56'];
// each shape: (u,v) inside from -1 to 1, v down. Below 1 it is seed; a second number paints: 1 dark, 2 pale, 3 thin and light like paper
const H=Math.hypot,A=Math.abs,SHAPE=[
 // pip, pointed at the top
 (u,v)=>[H(u/(.66*(v<0?1+v*.62:1)),v*.96)],
 // kernel: broad and flat above, narrow below where it sat
 (u,v)=>[Math.max(A(u)/(.76-.3*(v+1)/2),A(v)/.86)*.62+H(u/.8,v/.95)*.42,v>.5?2:0],
 // bean, bent, with its little scar
 (u,v)=>{const x=u-.42*v*v+.2;return[H(x/.56,v),x<-.26&&A(v)<.2?1:0]},
 // lentil with a rim
 (u,v)=>{const r=H(u/.94,v/.88);return[r,r>.78?2:0]},
 // husk with stripes, pointed at one end
 (u,v)=>{const w=.62*(v<.2?1-Math.pow((.2-v)/1.2,1.7):1);return[Math.max(H(u/.64,(v-.2)/.8)*(v>.2?1:0),v<=.2?A(u)/Math.max(.02,w):0),A(((u/w+3)*2.1)%1-.5)<.2?2:0]},
 // grain with a furrow and a beard
 (u,v)=>v<-.5&&A(u-(v+.5)*.35)<.09?[.5,2]:[H(u/.4,(v-.22)/.76),A(u)<.09?1:0],
 // one that flies: a small seed, a thread, and a fan of hairs
 (u,v)=>{const s=H(u/.24,(v-.7)/.28);if(s<1)return[s];if(v>-.1&&v<.5&&A(u)<.07)return[.5,2];const r=H(u,v+.02),a=Math.atan2(-v-.02,u);return[v<-.02&&r<.98&&(r>.8||A(((a/3.1416*6)%1)-.5)<.2)?.4:9,3]},
 // burr
 (u,v)=>{const r=H(u,v),a=Math.atan2(v,u),k=A(((a/6.2832*11+11)%1)-.5)<.17;return[r<.62?r/.64:k?r/.98:9,r>.62?1:0]},
 // flat and pale, dark along the edge
 (u,v)=>{const r=H(u/(.68*(v<0?1+v*.4:1)),v);return[r,r>.74?1:r<.45?2:0]},
 // three-cornered
 (u,v)=>[Math.max(v/.78,1+A(u)/.86-(v+1)/1.78),A(u)<.09&&v<.5?2:0],
 // round, wrinkled like a dried pea
 (u,v)=>[H(u/.86,v/.84),Math.sin(u*7+v*4)*Math.sin(v*8-u*3)>.45?1:0]];
const ramp5=c=>[.42,.68,1,1.22,1.5].map(k=>k<=1?mix('#1e1216',c,k):mix(c,'#fff6dc',(k-1)*.9));
const info=s=>{const f=s.fam&&SP(s.fam)?s.fam:s.id,k=s.look&&s.look.seed||0,h=n=>hash2(s.id*3+n,k+n*7);
 return{sh:(f*4+7)%SHAPE.length,col:ramp5(mix(COL[(s.id*3+f+(h(1)*3|0))%COL.length],hex6(s),.16)),mark:s.id===f?h(2)<.5?0:1:1+(h(2)*3|0),tilt:(h(3)-.5)*.7,id:s.id}};
const hex6=s=>{const c=hsl((s.look&&s.look.bloom||40),.5,.5);return Array.isArray(c)?'#'+c.map(q=>Math.round(q).toString(16).padStart(2,'0')).join(''):c};
// one seed, r half its length, a how it lies
const one=(p,q,cx,cy,r,a,z)=>{const c=Math.cos(a),s=Math.sin(a),F=SHAPE[q.sh];for(let y=Math.floor(cy-r-2);y<=cy+r+2;y++)for(let x=Math.floor(cx-r-2);x<=cx+r+2;x++){const X=(x+.5-cx)/r,Y=(y+.5-cy)/r,u=X*c+Y*s,v=-X*s+Y*c,[d,m]=F(u,v);if(!(d<1))continue;
 let l=2.35-X*1.25-Y*1.5-(d>.8?.5:0);if(m===1)l-=1.3;if(m===2)l+=1.1;if(m===1.5)l+=.5;if(m===3)l+=1.5;
 if(!m&&r>4){const n=hash2(x*3+q.id,y*5+q.sh);if(q.mark===1&&n>.86)l-=1.4;if(q.mark===2&&A(((v*3.2+9)%1)-.5)<.17)l-=1.1;if(q.mark===3&&A(u)<.12)l+=1.1}
 p.set(x,y,z,X*.4,Y*.4,q.col[clamp(Math.round(l),0,4)],0,0,1)}};
const key=s=>s.id+'_'+(s.fam||0)+'_'+(s.look&&s.look.seed||0);
// for the belt, the pouch and the bag: one big one, lying a little askew
const pic=s=>Atlas.get('sdp'+key(s),()=>mk(22,22,p=>{const q=info(s);one(p,q,11,11,9.3,q.tilt+.3,3)},s.id+3));
// lying on the ground
const small=s=>Atlas.get('sdg'+key(s),()=>mk(9,9,p=>{const q=info(s);one(p,q,4.5,4.5,3.7,q.tilt+.5,2)},s.id+3));
// the strange one: nobody has seen its like. It is coiled, and something in it glows
const ODD=['#241a3a','#4a3570','#7a5aa8','#b48ad0','#ffe9b0'];
const strange=n=>Atlas.get('sdx'+(n?1:0),()=>{const S=n?9:22,c=S/2;return mk(S,S,p=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++){const X=(x+.5-c)/(c-1),Y=(y+.5-c)/(c-1),r=H(X*(1+.18*Y),Y*.96),a=Math.atan2(Y,X);if(r>=.96)continue;const w=((r*2.1-a/6.2832+4)%1),k=n?.3:.17,g=w<k&&r>.12&&r<.82;p.set(x,y,3,X*.4,Y*.4,g?ODD[4]:ODD[clamp(Math.round(1.9-X*1.1-Y*1.3),0,3)],0,g?.7:0,1)}},5)});
return{pic,small,strange,info,SHAPE}})();
