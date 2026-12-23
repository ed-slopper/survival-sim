// Squeezes text far smaller than zip. The same sums run both ways: guess the next bit from what followed the last one to six letters, from the word
// and from the longest earlier repeat, weigh the guesses, learn. Own tables instead of the browser's exp and log, so every machine gets the same numbers.
@inline const B:u32=21;@inline const N:i32=10;@inline const NX:i32=24; // N contexts, two inputs each, two for the repeat, two spare so that four go at once
const SZ:u32=1<<B,MK:u32=SZ-1;
function take(n:usize):usize{const q=base;base=(base+n+15)&~15;return q}
let base:usize=0,T:usize=0,C:usize=0,ST:usize=0,SQ:usize=0,W1:usize=0,W2:usize=0,HT:usize=0,MM:usize=0,A1:usize=0,A2:usize=0,X:usize=0,H:usize=0,J:usize=0,S:usize=0,RT:usize=0;
export function room(bytes:u32):usize{ // where the input goes; everything else lies behind it
 const at:usize=1024;let p:usize=(at+bytes+64+15)&~15;base=p;
 T=take(<usize>SZ*2*N);C=take(<usize>SZ*N);ST=take(4096*4);SQ=take(4097*4);W1=take(256*3*NX*4);W2=take(2048*NX*4);HT=take((1<<20)*4);MM=take(256);A1=take(65536*33*2);A2=take(65536*33*2);X=take(NX*4+16);H=take(64);J=take(64);S=take(64);RT=take(1024);
 const need=<i32>((base+65535)>>16)-memory.size();if(need>0)memory.grow(need);memory.fill(X,0,NX*4+16);return at}
@inline function hh(a:u32,b:u32):u32{return(a^(b*0x9E3779B1))*0x2545F491}
@inline function sq(x:f32):f32{let v:f32=(x+12)*(4096.0/24.0);if(v<0)v=0;if(v>4095.99)v=4095.99;const i=<i32>v,f:f32=v-<f32>i,p=SQ+(<usize>i<<2);return load<f32>(p)*(1-f)+load<f32>(p,4)*f}
function ex(x:f64):f64{let n:f64=1,s:f64=1;const y=x/64;for(let i=1;i<14;i++){n=n*y/<f64>i;s+=n}for(let i=0;i<6;i++)s*=s;return s}
export function run(inp:usize,inLen:u32,out:usize,n:u32,enc:i32):u32{
 for(let i=0;i<4097;i++)store<f32>(SQ+(<usize>i<<2),<f32>(1/(1+ex(-(<f64>i*24/4096-12)))));
 for(let i=0,k=0;i<4096;i++){const v:f64=(<f64>i+.5)/4096;let a:f64=-12,b:f64=12;for(k=0;k<30;k++){const m=(a+b)/2;if(1/(1+ex(-m))<v)a=m;else b=m}store<f32>(ST+(<usize>i<<2),<f32>a)}
 for(let i:usize=0;i<(<usize>SZ*N);i++)store<u16>(T+i*2,32768);memory.fill(C,0,<usize>SZ*N);
 for(let i=0;i<256*3*NX;i++)store<f32>(W1+(<usize>i<<2),.15);for(let i=0;i<2048*NX;i++)store<f32>(W2+(<usize>i<<2),.15);
 memory.fill(HT,255,(1<<20)*4);for(let i:usize=0;i<128;i++)store<u16>(MM+i*2,49152);for(let i=0;i<256;i++){const v:f32=1/(<f32>i+1.6);store<f32>(RT+(<usize>i<<2),v>.016?v:.016)}
 for(let j=0;j<33;j++){const v=<u16>(65535*load<f32>(SQ+(<usize>(<i32>((<f64>(j-16)/2+12)*4096/24))<<2)));for(let i=0;i<65536;i++){store<u16>(A1+<usize>(i*33+j)*2,v);store<u16>(A2+<usize>(i*33+j)*2,v)}}
 let lo:u32=0,hi:u32=0xffffffff,x:u32=0,p:u32=0,c4:u32=0,c8:u32=0,w:u32=0,w1:u32=0,mp:i32=-1,ml:i32=0;const D=enc?inp:out;
 if(!enc)for(let i=0;i<4;i++)x=x<<8|<u32>load<u8>(inp+(p++));
 for(let i:u32=0;i<n;i++){let c0:u32=1;const c1=c4&255;
  store<u32>(H,0);store<u32>(H,hh(c1,1),4);store<u32>(H,hh(c4&0xffff,2),8);store<u32>(H,hh(c4&0xffffff,3),12);store<u32>(H,hh(c4,4),16);store<u32>(H,hh(c4^((c8&255)*0x3D4D51CB),5),20);store<u32>(H,hh(c4^((c8&0xffff)*0x3D4D51CB),6),24);store<u32>(H,hh(w^(c1*77),7),28);store<u32>(H,hh(w^(w1*0x1F35),8),32);store<u32>(H,hh(c4&0x00ffff00,9),36);
  if(ml&&i&&load<u8>(D+mp)==c1){mp++;if(ml<63)ml++}else ml=0;
  if(i>5){const k=<usize>(hh(c4^((c8&255)*0x6F4F2A35),19)>>>12)<<2;if(!ml){mp=load<i32>(HT+k);if(mp>=0){let q=0;while(q<40&&mp-1-q>=0&&load<u8>(D+mp-1-q)==load<u8>(D+i-1-q))q++;ml=q<5?0:q}}store<i32>(HT+k,i)}
  const sym:u32=enc?load<u8>(inp+i):0,s1=c1<<8,mb:u32=ml?load<u8>(D+mp):0;let ok=ml>0;const mcl=ml<16?ml:ml<32?16+((ml-16)>>1):24+((ml-32)>>3);
  for(let b=7;b>=0;b--){let k=X;
   // each context keeps the sixteen counts of half a letter side by side, so they are fetched from memory together
   if(b==7||b==3)for(let q=0;q<N;q++){let a=load<u32>(H+(<usize>q<<2))+(b==7?0:c0*0x9E3779B1);if(q>1||b==3){a=(a^a>>>15)*0x2C1B3C6D;a^=a>>>13}store<u32>(S+(<usize>q<<2),<u32>q*SZ+((a>>>(32-B))&~15))}
   const nb=b>3?c0:(1<<(3-b))|(c0&((1<<(3-b))-1));
   for(let q=0;q<N;q++){const at=<usize>(load<u32>(S+(<usize>q<<2))+nb);store<u32>(J+(<usize>q<<2),<u32>at);const v=load<u16>(T+(at<<1)),cn=load<u8>(C+at);store<f32>(k,load<f32>(ST+(<usize>(v>>4)<<2)));store<f32>(k,cn==0?0:(<f32>(<i32>v-32768))*(cn>30?3.0/32768:1.6/32768),4);k+=8}
   let mbit:u32=0,mi:usize=0;if(ok){mbit=mb>>>b&1;mi=<usize>mcl<<1;const v=load<f32>(ST+(<usize>(load<u16>(MM+mi)>>4)<<2)),l=<f32>ml/32;store<f32>(k,mbit?v:-v);store<f32>(k,mbit?l:-l,4)}else{store<f32>(k,0);store<f32>(k,0,4)}
   const o1=W1+<usize>((ok?(mcl>15?512:256):0)+c0)*NX*4,o2=W2+<usize>((c1>>5<<8)|c0)*NX*4;let s1v=f32x4.splat(0),s2v=f32x4.splat(0);
   for(let q:usize=0;q<(<usize>NX*4);q+=16){const v=v128.load(X+q);s1v=f32x4.add(s1v,f32x4.mul(v,v128.load(o1+q)));s2v=f32x4.add(s2v,f32x4.mul(v,v128.load(o2+q)))}
   const d1:f32=f32x4.extract_lane(s1v,0)+f32x4.extract_lane(s1v,1)+f32x4.extract_lane(s1v,2)+f32x4.extract_lane(s1v,3),d2:f32=f32x4.extract_lane(s2v,0)+f32x4.extract_lane(s2v,1)+f32x4.extract_lane(s2v,2)+f32x4.extract_lane(s2v,3);
   const e=(d1+d2)*.5,p1=sq(d1),p2=sq(d2),pm=sq(e),u:f32=(e>7.99?7.99:e<-7.99?-7.99:e)*2+16,ui=<i32>u,uf:f32=u-<f32>ui;
   const a1=A1+<usize>((s1+c0)*33+ui)*2,a2=A2+<usize>((((c4&0xffffff)*0x9E3779B1>>>16)^(c0*193&65535))*33+ui)*2;
   const P:f32=(pm*2+((<f32>load<u16>(a1)*(1-uf)+<f32>load<u16>(a1,2)*uf)+(<f32>load<u16>(a2)*(1-uf)+<f32>load<u16>(a2,2)*uf))/65536)/4;
   let P16:u32=<u32>(P*65536);if(P16<24)P16=24;if(P16>65512)P16=65512;const r=hi-lo,mid=lo+(r>>>16)*P16+((r&65535)*P16>>>16);
   const y:u32=enc?sym>>>b&1:x<=mid?1:0;if(y)hi=mid;else lo=mid+1;
   while(((lo^hi)&0xff000000)==0){if(enc)store<u8>(out+(p++),hi>>>24);else{x=x<<8|(p<inLen?<u32>load<u8>(inp+p):0);p++}lo<<=8;hi=hi<<8|255}
   const g1:f32=(<f32>y-p1)*.014,g2:f32=(<f32>y-p2)*.014;const G1=f32x4.splat(g1),G2=f32x4.splat(g2);for(let q:usize=0;q<(<usize>NX*4);q+=16){const v=v128.load(X+q);v128.store(o1+q,f32x4.add(v128.load(o1+q),f32x4.mul(v,G1)));v128.store(o2+q,f32x4.add(v128.load(o2+q),f32x4.mul(v,G2)))}
   const z:f32=y?65535:0;for(let q=0;q<N;q++){const at=<usize>load<u32>(J+(<usize>q<<2)),cn=load<u8>(C+at),t=<f32>load<u16>(T+(at<<1));store<u16>(T+(at<<1),<u16>(t+(z-t)*load<f32>(RT+(<usize>cn<<2))));if(cn<255)store<u8>(C+at,cn+1)}
   if(ok){const v=<f32>load<u16>(MM+mi);store<u16>(MM+mi,<u16>(v+((mbit==y?<f32>65535:<f32>0)-v)*.02));if(mbit!=y){ok=false;ml=0}}
   const au:usize=uf>.5?2:0,b1=a1+au,b2=a2+au,v1=<f32>load<u16>(b1),v2=<f32>load<u16>(b2);store<u16>(b1,<u16>(v1+(z-v1)*.02));store<u16>(b2,<u16>(v2+(z-v2)*.02));c0=c0<<1|y}
  const c=c0&255;if(!enc)store<u8>(out+i,c);c8=c8<<8|c4>>>24;c4=c4<<8|c;
  if((c>=65&&c<=90)||(c>=97&&c<=122)||(c>=48&&c<=57)||c==95||c==36||c>127)w=(w+c)*0x2F0B4C47;else if(w){w1=w;w=0}}
 if(enc){for(let i=0;i<4;i++){store<u8>(out+(p++),hi>>>24);hi<<=8}}return p}
