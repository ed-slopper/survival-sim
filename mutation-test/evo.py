import json,urllib.request,time,sys
WH=["touched","shaded","sunlit","night","windy","wet","dry","cold","crowded","near metal","near its own kind","always"]
DO=["move","grab","store","release","harden","soften","heat","cool","glow","make sound","dissolve","float","stick","lift","open","close","copy shape","share"]
WT=["water","light","heat","seeds","roots","leaves","metal","stone","air","neighbor plants","small animals","itself"]
SC={"type":"object","properties":{"pressure":{"type":"string","maxLength":110},"new_part":{"type":"string","maxLength":120},"when":{"type":"string","enum":WH},"does":{"type":"string","enum":DO},"to":{"type":"string","enum":WT},"cost":{"type":"string","maxLength":80},"name":{"type":"string","maxLength":28}},"required":["pressure","new_part","when","does","to","cost","name"]}
SY="You are evolution in a realistic plant simulation on a dead planet. A plant has survived in one place for many generations. Invent ONE surprising but physically believable change to its body, growing out of a part it already has. First say what problem or opportunity the place gives. Then describe the changed part in plain words. Then say when it works, what it does, and to what. Every change has a cost. Avoid the obvious answer, such as thicker leaves or deeper roots."
C=[("rusted car yard, windy, dry","long strappy leaves"),("rusted car yard, windy, dry","hollow gourds"),("bell tower, strong gusts, no soil","climbing vine with curled tips"),("flooded stairwell, dark, still water","pale floating leaves"),("salt flat, burning days, freezing nights","round waxy leaves"),("collapsed library, damp paper, dim light","climbing vine with curled tips"),("frozen tower, one hour of sun a day","woolly leaves")]
time.sleep(1)
for _ in range(40):
    try: urllib.request.urlopen("http://localhost:8123/health",timeout=5); break
    except Exception: time.sleep(1)
for pl,pa in C:
    t=time.time(); b={"temperature":.9,"seed":7,"max_tokens":190,"chat_template_kwargs":{"enable_thinking":False},"response_format":{"type":"json_schema","json_schema":{"name":"m","schema":SC}},"messages":[{"role":"system","content":SY},{"role":"user","content":f"Place: {pl}. Parent plant: {pa}."}]}
    r=json.load(urllib.request.urlopen(urllib.request.Request("http://localhost:8123/v1/chat/completions",json.dumps(b).encode(),{"Content-Type":"application/json"}),timeout=200))
    print(f"[{pl} | {pa}] {time.time()-t:.0f}s\n  ",r["choices"][0]["message"]["content"].replace("\n"," "),flush=True)
print("DONE")
