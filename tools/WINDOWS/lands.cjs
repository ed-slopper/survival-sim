// go on to land 2 and 3 the game's own way; when does somebody turn up?
module.exports=async({p,log})=>{const S=()=>log(()=>['land',G.land.n,G.land.name,'day',G.day,'pass',G.land.pass||0,'gate',G.land.gate||0,'awake',G.land.awake||0,'v3',!!G.land.v3,'lands',G.lands.length,'others',G.people.filter(q=>q.id!==G.self).map(q=>q.name+' land '+q.land)]);
await p.evaluate(()=>{fast(1);calm();window.nt=()=>{G.hour=21;Game.busy=false;const D=Game.draw;Game.draw=()=>{};Game.sleep();run(5);calm();Game.draw=D;G.hour=9}});await S();
for(let k=0;k<2;k++){await p.evaluate(()=>{Game.busy=false;Game.travel(null,SP(G.land.live[G.land.homeI])||SP(1));fast(5);calm()});await S()}
await log(()=>{const D=G.day;let f=0;for(let i=0;i<30&&!f;i++){nt();if(G.people.some(q=>q.id!==G.self))f=G.day-D}return['somebody after days in land 3',f,'people by land',G.people.filter(q=>q.id!==G.self).map(q=>q.land)]});await S()}
