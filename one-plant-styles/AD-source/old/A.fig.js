 // Natural has no outline. The lit side ends in light, the far side ends in its own deepest colour.
 done(){const{w,h}=this,q=this.clean(),on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&this.m[y*w+x];let b=0,a=h,l=w,r=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(on(x,y)){b=Math.max(b,y);a=Math.min(a,y);l=Math.min(l,x);r=Math.max(r,x)}
  const cx=this.cx||w>>1,hw=Math.max(cx-l,r-cx)+1,W=hw*2,H=b-a+1,c=new ImageData(W,H),n=new ImageData(W,H);
  for(let y=a;y<=b;y++)for(let x=l;x<=r;x++){const i=y*w+x;if(!this.m[i])continue;let t=q[i];const e=!on(x+1,y),d=!on(x,y+1);if((e||d)&&t>1&&!this.raw)t--;const v=hex(this.m[i][clamp(t,0,5)]),k=((y-a)*W+x-cx+hw)*4;c.data.set([...v,255],k);n.data.set([(this.nx[i]*.45+.5)*255,.46*255,0,255],k)}
  return{w:W,h:H,c,n}}
}
