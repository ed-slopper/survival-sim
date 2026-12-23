p='/tmp/claude-0/s/948338513693/scratchpad/ROLL/m/src/genes.js'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
r("if(p)v+=p*(1+.5*(q.n-1))*WHENF(q.when,c)}return v};","if(p)v+=p*(1+.5*(q.n-1))*WHENF(q.when,c)}if(s.tr&&s.tr.need)v+=s.tr.need[k]||0;return v};")
r("(1+.4*(q.n-1)),0);","(1+.4*(q.n-1)),0)+(s.tr&&s.tr[f]||0);")
r("L.gen=(parent.look.gen||0)+1;","L.gen=(parent.look.gen||0)+1;delete L.odd;")
r("gene:q,parent:parent.id","parent:parent.id")
r("const seedRamp=","""// everything a species does, one plain sentence each: what was invented first, then what it copes with
const TRT=['dry ground','salt','cold','shade','rubble and wind'];
const trText=t=>{const o=[];if(t&&t.need){const k=t.need.map((v,i)=>[v,i]).filter(q=>q[0]>.08).sort((a,b)=>b[0]-a[0]).slice(0,2);if(k.length)o.push('Has got used to '+k.map(q=>TRT[q[1]]).join(' and ')+'.')}if(t&&t.spread>.1)o.push('Spreads faster than most.');if(t&&t.spread<-.3)o.push('Spreads slowly.');if(t&&t.seeds>.3)o.push('Bears more seed than most.');return o};
const habText=s=>typeof Habit!=='undefined'&&Habit.say?(s.hab||[]).map((h,k)=>{if(s.unk&&!k){if(Habit.veil)return Habit.veil(h);const w=Habit.ON&&Habit.ON[h.on]||'';return'It does something'+(w?' '+w[0].toLowerCase()+w.slice(1):'')+'. Nobody has seen what.'}return Habit.say(h)}).filter(Boolean):[];
const rulesOf=s=>[...habText(s),...s.genes.map(ruleText),...trText(s.tr)];
const seedRamp=""")
open(p,'w').write(s)
