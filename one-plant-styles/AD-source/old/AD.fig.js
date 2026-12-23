 // Soft drawn line. Shadow side: the deepest colour of what it holds. Lit side: thinner, warmer, and it breaks where light eats it.
 done(){const{w,h}=this,q=this.clean(),M=(x,y)=>x>=0&&y>=0&&x<w&&y<h?this.m[y*w+x]:null;let b=0,a=h,l=w,r=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(M(x,y)){b=Math.max(b,y);a=Math.min(a,y);l=Math.min(l,x);r=Math.max(r,x)}a=Math.max(0,a-1);b=Math.min(h-1,b+1);l=Math.max(0,l-1);r=Math.min(w-1,r+1);
  const cx=this.cx,hw=Math.max(cx-l,r-cx)+1,W=hw*2,H=b-a+1,c=new ImageData(W,H),n=new ImageData(W,H);
  for(let y=a;y<=b;y++)for(let x=l;x<=r;x++){const i=y*w+x,k=((y-a)*W+x-cx+hw)*4;let v;if(this.m[i])v=this.m[i][clamp(q[i],0,5)];else{const up=M(x,y-1),lf=M(x-1,y),rt=M(x+1,y),dn=M(x,y+1);if(up||lf)v=mix((up||lf)[0],(up||lf)[1],.12);else if(rt||dn){if(vnoise(x/3.3+9,y/3.3+4)>.66)continue;v=mix((rt||dn)[1],(rt||dn)[0],.25)}else continue}
   c.data.set([...hex(v),255],k);n.data.set([(this.nx[i]*.45+.5)*255,.46*255,0,255],k)}
  return{w:W,h:H,c,n}}
 // a pen stroke on what is already there: one pixel wide, sets a dark tone
 pen(s,t=1,clip){const l=this.line(s,1.1);for(let i=0;i<l.length;i++)if(l[i]&&this.m[i]&&(!clip||clip[i])){this.t[i]=Math.min(this.t[i],t);this.keep[i]=1}return this}
}
