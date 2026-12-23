import json,urllib.request,time,random
exec(open("evo.py").read().split("SC=")[0])
R=random.Random(11)
GENES=["the gene for curling around things","the gene for sticky sap","the gene for storing water","the gene for opening at dawn","the gene for making thorns","the gene for woolly hairs","the gene for glowing"]
PART=["roots","seed pods","leaf tips","stem","flowers","bark"]
ACC=["{g} was copied, so it now works twice as strongly in the {p}","{g} got switched on in the {p}, where it never worked before","{g} broke, so the {p} grow without it","{g} now switches on at the wrong time in the {p}"]
def ask(sy,us,sc,n,temp):
    b={"temperature":temp,"seed":3,"max_tokens":n,"chat_template_kwargs":{"enable_thinking":False},"response_format":{"type":"json_schema","json_schema":{"name":"m","schema":sc}},"messages":[{"role":"system","content":sy},{"role":"user","content":us}]}
    r=json.load(urllib.request.urlopen(urllib.request.Request("http://localhost:8123/v1/chat/completions",json.dumps(b).encode(),{"Content-Type":"application/json"}),timeout=200)); return json.loads(r["choices"][0]["message"]["content"])
S=lambda **k:{"type":"object","properties":k,"required":list(k)}
st=lambda n:{"type":"string","maxLength":n}; en=lambda l:{"type":"string","enum":l}
for _ in range(60):
    try: urllib.request.urlopen("http://localhost:8123/health",timeout=5); break
    except Exception: time.sleep(1)
for i in range(6):
    a=R.choice(ACC).format(g=R.choice(GENES),p=R.choice(PART)); t=time.time()
    try:
        m=ask("A plant was born with a random genetic mutation. Say what its body now physically does, in one short plain sentence of at most 18 words. Be concrete. It must follow from the mutation. Then give a short common name.",f"Mutation: {a}.",S(body=st(150),name=st(24)),70,.7)
        r=ask("Turn the plant behaviour into one rule: WHEN something happens, the plant DOES something TO something. Pick the closest match to the sentence.",f"Behaviour: {m['body']}",S(when=en(WH),does=en(DO),to=en(WT)),40,0)
        print(f"{time.time()-t:.0f}s DICE: {a}\n    AI: {m['name']}: {m['body']}\n    RULE: when {r['when']}, {r['does']} {r['to']}",flush=True)
    except Exception as e: print("FAILED",a,repr(e)[:90],flush=True)
print("DONE")
