 // Big shapes: flat colour, one hard shadow edge, one lit edge. Balls get a round shadow.
 cel(k,m,o={}){this.paint(k,m,{c:0,cast:1.5,...o});const{w,h}=this,T=o.t===undefined?3:o.t,sh=o.sh===undefined?.64:o.sh;for(let y=0;y<h;y++){let x=0;while(x<w){if(!k[y*w+x]){x++;continue}let r=x;while(r+1<w&&k[y*w+r+1])r++;const n=r-x+1;for(let q=x;q<=r;q++){const i=y*w+q,u=(q-x+.5)/n;this.nx[i]=(u*2-1)*.5;if(o.ball)continue;let v=T;if(n>1&&u>sh)v-=1;if(n>7&&u>.93)v-=.6;if(n>2&&(q===x||y&&!k[i-w]&&u<sh))v+=1;if(o.dark&&y+1<h&&!k[i+w])v-=1;this.t[i]=v}x=r+1}}this.last=k;return k}
 // The line round the figure takes the colour of what it holds: deep on the shadow side, thin and warm on the lit side.
 done(){const{w,h}=this,q=this.clean(),M=(x,y)=>x>=0&&y>=0&&x<w&&y<h?this.m[y*w+x]:null;let b=0,a=h,l=w,r=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(M(x,y)){b=Math.max(b,y);a=Math.min(a,y);l=Math.min(l,x);r=Math.max(r,x)}a=Math.max(0,a-1);b=Math.min(h-1,b+1);l=Math.max(0,l-1);r=Math.min(w-1,r+1);
  const cx=this.cx||w>>1,hw=Math.max(cx-l,r-cx)+1,W=hw*2,H=b-a+1,c=new ImageData(W,H),n=new ImageData(W,H);
  for(let y=a;y<=b;y++)for(let x=l;x<=r;x++){const i=y*w+x,k=((y-a)*W+x-cx+hw)*4;let v;if(this.m[i])v=this.m[i][clamp(q[i],0,5)];else{const up=M(x,y-1),lf=M(x-1,y),rt=M(x+1,y),dn=M(x,y+1);if(up||lf)v=mix((up||lf)[0],'#12081c',.45);else if(rt||dn){const m=rt||dn;v=mix(m[1],m[0],.45)}else continue}
   c.data.set([...hex(v),255],k);n.data.set([(this.nx[i]*.45+.5)*255,.46*255,0,255],k)}
  return{w:W,h:H,c,n}}
}
