import sys
g=sys.argv[1]+'/src/'
def ed(f,rs):
    s=open(g+f,encoding='utf8',newline='').read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(g+f,'w',encoding='utf8',newline='').write(s)
old="\n if(l.n===2&&l.mouth&&l.vaults){const m=l.vaults.find(v=>v.th==='museum');if(m&&(x.rv||!x.sk.length&&!l.vaults.some(v=>v.dig||v.seen||v.done))){x.rv=1;l.mouthV=m.id}}"
ed('start.js',[(old,"first3(l);"),
("function sync(l){if(!v3(l))return;","// the first cave of the third land leads to the room with the radio, as the first one at home leads to the picture house. A cave somebody has already been down keeps its place\nfunction first3(l){if(l.n!==2||l.mouthV!==undefined||!v3(l)||!l.mouth||!l.vaults||!l.vaults.length)return;const x=st(l),m=l.vaults.find(v=>v.th==='museum');if(m&&(x.rv||!(x.sk||[]).length&&!l.vaults.some(v=>v.dig||v.seen||v.done))){x.rv=1;l.mouthV=m.id}}\nfunction sync(l){if(!v3(l))return;"),
("if(l.vaults&&l.vaults.length){x.sk=x.sk||[];const k=x.sk.length,","if(l.vaults&&l.vaults.length){first3(l);x.sk=x.sk||[];const k=x.sk.length,"),
("const S={I_:{ease,","const S={first3,I_:{ease,")])
ed('cave.js',[("mouthV=l=>!v3(l)||!l.mouth?null:l.mouthV!==undefined","mouthV=l=>!v3(l)||!l.mouth?null:(Start.first3(l),l.mouthV!==undefined)")])
