import json,urllib.request,time,random
exec(open("evo.py").read().split("SC=")[0])
R=random.Random(11)
GENES=["the gene for curling around things","the gene for sticky sap","the gene for storing water","the gene for opening at dawn","the gene for making thorns","the gene for woolly hairs","the gene for glowing"]
PART=["roots","seed pods","leaf tips","stem","flowers","bark"]
ACC=["{g} was copied, so it now works twice as strongly in the {p}","{g} got switched on in the {p}, where it never worked before","{g} broke, so the {p} grow without it","{g} now switches on at the wrong time in the {p}"]
def ask(sy,us,sc,n,temp):
    b={"temperature":temp,"seed":3,"max_tokens":n,"chat_template_kwargs":{"enable_thinking":False},"response_format":{"type":"json_schema","json_schema":{"name":"m","schema":sc}},"messages":[{"role":"system","content":sy},{"role":"user","content":us}]}
    r=json.load(urllib.request.urlopen(urllib.request.Request("http://localhost:8124/v1/chat/completions",json.dumps(b).encode(),{"Content-Type":"application/json"}),timeout=200)); return json.loads(r["choices"][0]["message"]["content"])
S=lambda **k:{"type":"object","properties":k,"required":list(k)}
st=lambda n:{"type":"string","maxLength":n}; en=lambda l:{"type":"string","enum":l}
for _ in range(60):
    try: urllib.request.urlopen("http://localhost:8124/health",timeout=5); break
    except Exception: time.sleep(1)
for i in range(6):
    w,d,o,p=R.choice(WH),R.choice(DO),R.choice(WT),R.choice(PART); par=R.choice(["a creeping vine","a round gourd plant","a low woolly shrub"]); t=time.time()
    try:
        m=ask("You explain genetic mutations in plants. You get the parent plant and exactly what the mutation does. In one plain sentence of at most 22 words, say what the changed part looks like and what you would see it do. Keep exactly to the mutation. Say if it is physically possible for a living plant. Then give a short common name.",f"Parent: {par}. Mutation: {'when '+w if w!='always' else 'all the time'}, its {p} {d} {o}.",S(body=st(170),possible=en(["yes","strange but possible","no"]),name=st(24)),85,.7)
        print(f"{time.time()-t:.0f}s ROLLED: {par}; {w}: {p} {d} {o}\n    AI ({m['possible']}): {m['name']}: {m['body']}",flush=True)
    except Exception as e: print("FAILED",repr(e)[:90],flush=True)
print("DONE")
