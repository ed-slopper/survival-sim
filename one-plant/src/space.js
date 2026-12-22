'use strict';
// ---------- places you walk into: a home, a vault under the steps. The world dims, you keep walking, the new place lights up around you.
class Space{
 constructor(o){const W=this.W=o.w,H=this.H=o.h,N=this.N=W*H;Object.assign(this,{kind:o.kind||'vault',name:o.name||'',deep:o.depth||1,L:LANDS[4],door:o.door||[W>>1,H-3]});
  this.pal={dirt:P5(o.dirt||['#3a2a3c','#533c4a','#6d5257','#8a6c66','#a98d7c']),grass:P5(o.grass||LANDS[2].grass),cold:COLD,salt:SALT,dark:DARK};
  this.need=[0,1,2,3,4].map(()=>new Float32Array(N));for(const k of['can','floor','water','age','root','worn','keep','busy','till'])this[k]=new Uint8Array(N);this.solid=new Uint8Array(N).fill(1);this.can.fill(1);this.live=new Uint16Array(N);this.wet=new Float32Array(N);this.soil=new Float32Array(N);this.green=new Float32Array(N);
  Object.assign(this,{props:[],plots:new Map(),parts:new Map(),finds:[],beasts:[],clays:[],foes:[],faces:[],relics:[],helpers:[],part:0,pop:0,home:this.door,light:o.light||null,lamp:o.lamp})}
 // open a rectangle of floor. paved=1 draws paving, 0 bare ground
 open(x,y,w,h,paved=1){for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(this.in(x+a,y+b)){const i=this.I(x+a,y+b);this.can[i]=0;this.solid[i]=0;this.floor[i]=paved}return this}
 I(x,y){return(y|0)*this.W+(x|0)}in(x,y){return x>=1&&y>=1&&x<this.W-1&&y<this.H-1}
 ctx(){return{need:[0,0,0,.9,0],hard:.9,edge:false,cold:0,dark:1}}has(){return false}step(){}count(){}flow(){}miss(){return 9}eff(){return 0}canGrow(){return false}upload(){return Land.prototype.upload.call(this)}
 // ---- moving between places
 static dim=0;static to=null;static stack=[];
 static enter(s,x,y){if(this.to)return;this.to={s,x:x===undefined?s.door[0]+.5:x,y:y===undefined?s.door[1]+.5:y}}
 static leave(){if(this.to)return;const b=this.stack[this.stack.length-1];if(b)this.to={back:b,x:b.x,y:b.y}}
 static tick(dt){if(this.to){this.dim=Math.min(1,this.dim+dt/.42);if(this.dim>=1){const t=this.to,m=G.me,dx=t.x-m.x,dy=t.y-m.y;if(t.back){this.stack.pop();G.deep=t.back.in}else{this.stack.push({in:G.deep||null,x:m.x,y:m.y+.55});G.deep=t.s}
    // shift the camera by the same amount, so you stay on the same spot of the screen
    m.x=t.x;m.y=t.y;m.go=null;if(Game.cam){Game.cam[0]+=dx*TS;Game.cam[1]+=dy*TS}Foes.list=[];Foes.shots=[];Drops.list=[];GL.land=null;L().dirty=true;if(!t.back)for(const f of t.s.foes||[])Foes.spawn(f[0],f[1],f[2],f[3]||0);UI.sig='';UI.hearts();UI.help();this.to=null;if(t.back){t.back.cb&&t.back.cb()}else t.s.arrive&&t.s.arrive()}}
  else if(this.dim>0)this.dim=Math.max(0,this.dim-dt/.55)}
}
