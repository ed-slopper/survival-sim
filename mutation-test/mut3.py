import json,urllib.request,time,random
exec(open("evo.py").read().split("SC=")[0])
R=random.Random(11)
GENES=["the gene for curling around things","the gene for sticky sap","the gene for storing water","the gene for opening at dawn","the gene for making thorns","the gene for woolly hairs","the gene for glowing"]
PART=["roots","seed pods","leaf tips","stem","flowers","bark"]
ACC=["{g} was copied, so it now works twice as strongly in the {p}","{g} got switched on in the {p}, where it never worked before","{g} broke, so the {p} grow without it","{g} now switches on at the wrong time in the {p}"]
def ask(sy,us,sc,n,temp):
    b={"temperature":temp,"seed":3,"max_tokens":n,"chat_template_kwargs":{"enable_thinking":False},"response_format":{"type":"json_schema","json_schema":{"name":"m","schema":sc}},"messages":[{"role":"system","content":sy},{"role":"user","content":us}]}
    r=json.load(urllib.request.urlopen(urllib.request.Request("http://localhost:8125/v1/chat/completions",json.dumps(b).encode(),{"Content-Type":"application/json"}),timeout=200)); return json.loads(r["choices"][0]["message"]["content"])
S=lambda **k:{"type":"object","properties":k,"required":list(k)}
st=lambda n:{"type":"string","maxLength":n}; en=lambda l:{"type":"string","enum":l}
for _ in range(60):
    try: urllib.request.urlopen("http://localhost:8125/health",timeout=5); break
    except Exception: time.sleep(1)
GD={"curling":("touched","grab","whatever touches it"),"sticky sap":("always","stick to","anything near"),"water storing":("wet","store","water"),"dawn opening":("dawn","open","itself"),"thorn":("always","stab","animals"),"woolly hair":("always","trap","warm air"),"glow":("night","give off","light"),"seed popping":("dry","throw","seeds")}
SW=["touched","midday sun","night","strong wind","rain","frost"]
for i in range(6):
    g=R.choice(list(GD)); p=R.choice(PART); w,d,o=GD[g]; k=R.choice(["copied","moved","moved","timing","broken"]); t=time.time()
    if k=="timing": w=R.choice([x for x in SW if x!=w])
    say={"copied":f"the {g} gene was copied, so its {p} do this far more strongly than normal","moved":f"the {g} gene got switched on in the {p}, where it never worked before","timing":f"the {g} gene in the {p} now switches on at the wrong time","broken":f"the {g} gene broke, so the {p} have lost it"}[k]
    rule=f"{'always' if w=='always' else 'when '+w}, {p} {d} {o}" if k!="broken" else f"{p} no longer {d} {o}"
    try:
        m=ask("You describe plants born with a genetic mutation in a game about evolution. In one plain sentence of at most 20 words, say what the changed part looks like and what you would see it do. Be concrete and visual. Keep to the mutation. Then give a short common name.",f"Mutation: {say}. Effect: {rule}.",S(body=st(170),name=st(24)),75,.7)
        print(f"{time.time()-t:.0f}s ROLLED: {say}\n    RULE: {rule}\n    AI: {m['name']}: {m['body']}",flush=True)
    except Exception as e: print("FAILED",repr(e)[:90],flush=True)
print("DONE")
