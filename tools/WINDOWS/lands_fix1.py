import sys
g=sys.argv[1]+'/src/'
def ed(f,rs):
    s=open(g+f,encoding='utf8',newline='').read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(g+f,'w',encoding='utf8',newline='').write(s)
# the first voice anywhere is the mended radio in the third land. Until then nobody sits, walks in or wakes. A garden that already has people keeps them
ed('lore.js',[("return{\n at,land,radio,","const mute=()=>!!(G.lands&&G.lands[0]&&G.lands[0].v3)&&!seen('radio-on')&&!(G.people||[]).some(p=>p.id!==G.self&&!p.dead);\nreturn{\n mute,at,land,radio,")] if "return{\n at,land,radio," in open(g+'lore.js',encoding='utf8',newline='').read() else [("return{at,land,radio,","const mute=()=>!!(G.lands&&G.lands[0]&&G.lands[0].v3)&&!seen('radio-on')&&!(G.people||[]).some(p=>p.id!==G.self&&!p.dead);\nreturn{mute,at,land,radio,")] if "return{at,land,radio," in open(g+'lore.js',encoding='utf8',newline='').read() else [(" at,land,radio,"," mute:()=>!!(G.lands&&G.lands[0]&&G.lands[0].v3)&&!seen('radio-on')&&!(G.people||[]).some(p=>p.id!==G.self&&!p.dead),at,land,radio,")])
ed('sitters.js',[("if(!p||p.dead){const r=Family.r;Family.r=new Rng(d.seed)","if(!p||p.dead){if(Lore.mute())continue;const r=Family.r;Family.r=new Rng(d.seed)"),
 ("if(!k||!l.home||l.v3&&!Start.begun())return null;const s=g();let a=s.at[k];if(!a||a[2]!==l.n){","if(!k||!l.home||l.v3&&!Start.begun()||!g().who[k])return null;const s=g();let a=s.at[k];/* a place worked out while no fire was lit yet lay outside the land */if(!a||a[2]!==l.n||!l.in(a[0],a[1])){")])
ed('village.js',[("const slow=(was,by,lonely)=>{","const slow=(was,by,lonely)=>{if(typeof Lore!=='undefined'&&Lore.mute&&Lore.mute())return;")])
ed('vaults.js',[("if(capReady()){","if(capReady()&&!(typeof Lore!=='undefined'&&Lore.mute&&Lore.mute())){"),
 ("Three switches, all off.';UI.talk(","Three switches, all off.';UI.talk(")])
# the first cave of the third land leads to the room with the radio, as the first one at home leads to the picture house
ed('start.js',[("(l.vaults.find(v=>v.th==='cinema')||l.vaults[0]).id; x.sk=x.sk||[];","(l.vaults.find(v=>v.th==='cinema')||l.vaults[0]).id; x.sk=x.sk||[];\n if(l.n===2&&l.mouth&&l.vaults){const m=l.vaults.find(v=>v.th==='museum');if(m&&(x.rv||!x.sk.length&&!l.vaults.some(v=>v.dig||v.seen||v.done))){x.rv=1;l.mouthV=m.id}}")])
