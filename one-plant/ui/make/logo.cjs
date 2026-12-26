const fs=require('fs');
module.exports=async({p})=>{const P=process.env.PIC;await p.waitForTimeout(400);
const R=await p.evaluate(async()=>{await document.fonts.load('48px "Covered By Your Grace"');const im=new Image();im.src='ui/mix/title.png';await im.decode();const W=im.width,H=im.height,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
const c0=mk(),x0=c0.getContext('2d');x0.drawImage(im,0,0);const src=x0.getImageData(0,0,W,H),d=src.data,at=(x,y)=>(y*W+x)*4;
// the stitched letters: everything bluish; what is left of them is filled with cloth from a few threads further on
const let_=new Uint8Array(W*H);for(let i=0;i<W*H;i++){const k=i*4;if(d[k+3]===255&&d[k+2]>=d[k]-2&&d[k]<150&&!(d[k+1]>d[k]))let_[i]=1}
const bad=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(let_[y*W+x])for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<W&&Y<H)bad[Y*W+X]=1}
const cloth=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return false;const k=at(x,y);return d[k+3]===255&&d[k]>170&&d[k]>d[k+2]+25&&!bad[y*W+x]};
const base=new ImageData(new Uint8ClampedArray(d),W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!bad[i])continue;const k=i*4;if(d[k+3]!==255||(!let_[i]&&d[k]<120))continue;let f=0;for(let r=1;r<16&&!f;r++)for(const[a,b]of[[r*4,0],[-r*4,0],[r*4,-r*4],[0,r*4],[0,-r*4]])if(cloth(x+a,y+b)){const q=at(x+a,y+b);for(let n=0;n<3;n++)base.data[k+n]=d[q+n];f=1;break}}
for(let y=48;y<104;y++)for(let x=78;x<128;x++){const k=at(x,y),e=base.data;if(e[k]+e[k+1]+e[k+2]<360&&(y>60||x>108||x<86))for(let r=1;r<9;r++)if(cloth(x+r*4,y)){const q=at(x+r*4,y);for(let n=0;n<3;n++)e[k+n]=d[q+n];break}}
const cnt={};for(let i=0;i<W*H;i++)if(let_[i]){const h=[0,1,2].map(n=>d[i*4+n].toString(16).padStart(2,'0')).join('');cnt[h]=(cnt[h]||0)+1}const pal=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,6);
// rows of the first letter, to see the stitch
const rgb=h=>[0,2,4].map(n=>parseInt(h.slice(n,n+2),16)),lum=h=>rgb(h).reduce((a,b)=>a+b),cols=pal.slice(0,4).map(q=>q[0]).sort((a,b)=>lum(a)-lum(b)).map(rgb);
const mask=(t,size,x,y,wd)=>{const S=6,c=document.createElement('canvas');c.width=W*S;c.height=H*S;const g=c.getContext('2d');g.scale(S,S);g.font=size+'px "Covered By Your Grace"';g.lineWidth=1.1;g.lineJoin='round';let k=1;const w=g.measureText(t).width;if(w>wd)k=wd/w;g.translate(x,y);g.scale(k,1);g.fillText(t,0,0);g.strokeText(t,0,0);const q=g.getImageData(0,0,W*S,H*S).data,o=new Uint8Array(W*H);for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){let n=0;for(let b=0;b<S;b++)for(let a=0;a<S;a++)n+=q[((Y*S+b)*W*S+X*S+a)*4+3]>128;if(n>S*S*.5)o[Y*W+X]=1}return o};
const out=[];for(const a of['Plant','Garden','Forest','Couple','Child','Town','Nation']){const im2=new ImageData(new Uint8ClampedArray(base.data),W,H),e=im2.data,m=new Uint8Array(W*H);for(const M of[mask('Last',40,8,43,56),mask(a,54,20,92,114)])for(let i=0;i<m.length;i++)m[i]|=M[i];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!m[i]){if(y&&x&&m[i-W-1]&&e[i*4+3]===255&&d[i*4]>150)for(let n=0;n<3;n++)e[i*4+n]*=.78;continue}if(e[i*4+3]!==255)continue;const k=i*4;if(d[k+1]>d[k]+8)continue;const L=!m[i-1],s=(y%2===0)?((x%2)?3:2):((x%2)?1:2),q=cols[Math.max(0,s-(m[i+1]?0:1)-(m[i+W]?0:1)+(L?0:0))];for(let n=0;n<3;n++)e[k+n]=q[n]}
 const c=mk();c.getContext('2d').putImageData(im2,0,0);out.push(c.toDataURL())}return{pal,out}});
console.log(JSON.stringify(R.pal));R.out.forEach((u,i)=>fs.writeFileSync(P+'/title_'+i+'.png',Buffer.from(u.split(',')[1],'base64')))}
