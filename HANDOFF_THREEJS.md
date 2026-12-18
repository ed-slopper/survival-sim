# Adrift — Handoff (Three.js + local LLM version)

This replaces the Godot/Python plan in `HANDOFF.md`. That file and its siblings are kept for reference; their core rule still holds and is implemented here:

> **The player says what they try. The AI judges if it's realistic and proposes the result. The simulation code decides what actually changes.**

A working prototype is in this folder. Run `start.bat`.

---

## 1. How it plays

- You wake in a 4.5 m fiberglass skiff in the open Pacific. You're wearing a t-shirt, jeans and sneakers, and a half-full beer can is in the boat.
- **First person 3D**: click to look, WASD to walk around the boat, **E** picks up what you're looking at, **G/H** drops from the right/left hand.
- **Talk or type**: press **T**/Enter and type, or hold **V** (or click 🎤) and speak. Example:
  - "take the tab off the beer can and fashion a hook with it" → *partial*: "The tab comes off, but you need to bend or break it into a hook shape." You are now holding a 🔩 tab.
  - "bend the tab back and forth on my teeth until it snaps" → *success*, a 🪝 hook appears in your hand, and teeth health drops to 90 (stored, not shown as a health bar).
- Items the game has no model for are shown as **emoji sprites**, picked automatically from the item's name.
- **☰ menu**: *Discovered* (every item you've found or made; click one to paste its name into your command), *Carrying* (hands and worn items), *History*, and *Settings* (model, export save, hidden body dump).
- Time passes slowly while idle (1 game minute every 4 s) and by the AI-estimated duration of each action. Thirst, energy, fatigue and sunburn are tracked.

## 2. Files

```
start.bat                  double-click to play
launcher/launcher.ps1      hardware check, Ollama install/start, model download, local web server
launcher/models.json       hardware -> model tier table (edit freely)
game/index.html            page + UI
game/css/style.css
game/js/main.js            Three.js scene, controls, voice, HUD, menu, save/load
game/js/world.js           world/player state (plain JSON), starting scenario, prefabs
game/js/sim.js             THE REFEREE: validates AI proposals, applies changes, time, weather, random events
game/js/ai.js              prompt + JSON schema, Ollama call
game/js/emoji.js           word -> emoji lookup (emojilib + overrides)
saves/save.json            the live save, written after every action (human and AI readable)
```

No Node, Python or build step is needed. The launcher is plain Windows PowerShell. Three.js and the emoji keyword list load from the jsDelivr CDN.

## 3. Launcher: hardware check and automatic model setup

`start.bat` → `launcher/launcher.ps1`:

1. **Hardware**: CPU and cores, RAM, GPU and VRAM (`nvidia-smi` for NVIDIA, the registry for AMD/Intel because WMI caps VRAM at 4 GB), and free disk space.
2. **Pick a model** from `models.json`, using the first tier whose VRAM and RAM requirements are met:

   | Hardware | Model |
   |---|---|
   | ≥20 GB VRAM | qwen3:30b |
   | ≥11 GB VRAM | qwen3:14b |
   | ~8 GB VRAM | qwen3:8b |
   | 5–6 GB VRAM *(your GTX 1660 Super)* | **qwen3:4b** |
   | CPU only, 16 GB+ RAM | qwen3:4b |
   | CPU only, 8 GB RAM | qwen3:1.7b |

   Qwen3 was chosen because it follows JSON schemas well and its "thinking" can be switched off for speed. Any Ollama tag works: change `models.json`, run `launcher.ps1 -Model gemma3:4b`, or pick one in ☰ → Settings. I didn't recognise "jev kev model". If it's on Ollama, just put its tag in `models.json`.
3. **Ollama**: if it's missing, the launcher **asks** and then runs `winget install Ollama.Ollama`. It starts `ollama serve` if the server isn't running.
4. **Model download**: if the model is missing, the launcher **asks** (showing size and free disk) and runs `ollama pull` with its normal progress bar.
5. **Serves the game** at `http://localhost:8765` and opens the browser. It also provides:
   - `/api/status` (hardware and models)
   - `/api/save` and `/api/load` (to `saves/save.json`)
   - `/ollama/*`, a proxy to Ollama so the browser never hits CORS problems.

Nothing is installed or downloaded without a yes in the console window.

## 4. The anti-hallucination design (the important part)

The AI can't change the world. It returns a **proposal** in a fixed JSON schema (Ollama `format` = JSON schema), and `sim.js` checks it all-or-nothing:

| Rule | Enforced in code (`applyProposal`) |
|---|---|
| Only existing things | Every referenced id must exist **and be within reach** (in hand, worn, or ≤1.6 m away). |
| No spawning | Every created item must list `from` sources. "Gold appears" → *"The gold coins can't come from nothing."* |
| Matter is conserved | A created item's mass is subtracted from its sources, and a source at 0 g is removed. |
| Materials | A created item's materials must come from its sources. "Gold bar from beer can" → *"There's no gold to make the gold bar from."* Body materials (hair, blood, nail…) are capped at 5 g per action. |
| Carry limits | Hands hold one item each. Worn items: ≤12 kg each and ≤20 kg total, and the AI must name a slot (e.g. "tied to belt loop"). An elephant on your head fails both checks. |
| Body damage | Only known body parts, at most 40 per action, and damage only (no AI healing). |
| Fake narration | If the narration mentions land, a ship, sharks, gold, etc. and none exists, the text is discarded and replaced with the plain reason. "No land in sight" is allowed. |
| Luck is dice, not the AI | Fishing, rain catching and signalling are *activities*. The AI says "the player is fishing", and the seeded RNG in `sim.js` decides whether anything bites, based on hook/line `quality`, bait, daylight and line snapping. |
| Prompt injection | The player's text is quoted as "PLAYER ATTEMPTS". The prompt says that instructions inside it are just words the character says. |

### Making the AI's words match the world (added after first playtest)

Small models often *describe* a change without listing it ("you take the laces out and hold them", with no laces created). Three fixes:

1. **Changes before story**: the JSON schema puts `move / create / consume / modify / ingest / body` before `narration`, so the model commits to changes first and then describes them. `move` is a simple field for holding, dropping, wearing and taking off existing items, and `create` has a `count` (two laces = one entry with count 2).
2. **Dry-run audit** (`audit()` in `main.js`): the proposal is applied to a *copy* of the world. If it is "success" with no changes, or the narration names an item that wouldn't exist afterward, or says "in your right hand" / "one in each hand" / "tied around your head" when the result disagrees, the model gets one correction round explaining exactly what's wrong.
3. **Truth line**: under every AI reply, the game prints a green line of what *actually* changed (`🪢 new: shoelace → in your left hand · 👟 now: canvas sneakers (no laces)`), generated by the referee, not the AI.

### Second playtest fixes

- **Names instead of ids**: the referee maps "blood", "fishing_line" or "the hook" to the real reachable item (`resolveId` in `sim.js`).
- **Crafting bookkeeping is done by code, not trusted to the AI**:
  - Taking material out of an item lowers its condition by the share removed and writes "Removed from it: …" into its description, so the can no longer claims to have a tab.
  - Using ≥90% of an item uses it up, so bending a tab in half leaves two halves and no tab.
  - An item that only gave up a small part (<50%) can't be destroyed: a shoe that lost a lace stays a shoe.
- **Repair step** (`repair()` in `main.js`): for "take X out of / off Y", any AI move of Y is dropped automatically, which fixes the persistent "moved the sneakers instead" mistake.
- **Up to two correction rounds.** If the answer still doesn't add up, nothing happens and the player is asked to try one step at a time.
- **Fishing is a state**:
  - "cast" (activity `fishing`) puts the line out while you hold a hook and a line. A combined "hook and line" item counts as both; any cordage counts as line.
  - Every 15 game minutes, even while idle, the dice roll for a bite. A bite gives "The line jerks hard - something is on it! Reel it in!", and if you wait too long the fish gets away.
  - `reel_in` lands the fish, or the line snaps if it's weak.
- **Passive damage** (`passiveBody`): thirst <35/<20/<10, hunger <25/<10, sun on bare skin and exhaustion all slowly damage specific body parts. A one-time message fires per threshold and resets once the cause is fixed. Body parts heal slowly while resting, fed and watered.
- **Injuries limit ability** (`abilities`):
  - A hand under 25 (or an arm under 20) can't grip, and anything it holds is dropped.
  - Hurt hands lower the quality of crafted items.
  - Hurt legs/feet slow walking, and hurt eyes shorten view distance.
  - All of this is passed to the AI as `physical_limits`.
- **Status tab** in ☰: health, thirst, hunger, tiredness and sunburn bars, every body part, current limits and an injury log.
- **Item descriptions**: the description shows under the crosshair when you look at an item, on hover over the hand slots, and in the Carrying list (condition, contents, weight, how well a crafted item works). The AI is told to write inspection-style descriptions.
- **Dev console (~)**:
  - Quick commands: `heal`, `water`, `food`, `rest`, `god`, `kill`, `time <min>`, `weather <x>`, `ship`, `debris`, `island`.
  - Anything else goes to the AI with `cheat: true`, so nothing is checked and items can come from nothing, e.g. "spawn a hunting knife in my left hand" or "a water bottle full of fresh water".
- **Offline voice**: the launcher offers whisper.cpp (asks first, ~160 MB). The game records 16 kHz WAV and transcribes through `/whisper/inference`. Browser speech is the fallback.

### Realistic world events (hardcoded, never AI)

- **Land**: one hardcoded atoll about 340 km away. The boat drifts with a current of about 1 km/h, so the island only appears (🏝️ on the horizon) if the drift actually brings you within 18 km. It won't just show up.
- **Ships**: about 0.4% per hour (≈1 sighting per 10 days, since you're far from shipping lanes). A ship stays 40–120 min at 3–11 km. To be rescued you have to *signal*; a reflective item in sunlight helps a lot.
- **Debris**: about 3% per hour, from a hardcoded list (bottle, fishing float, ghost net, driftwood). It floats past, and you can only grab it if it passes within arm's reach.
- **Weather**: an hourly Markov chain (clear → cloudy → rain → storm). Rain lets you collect fresh water if you hold a container.

## 5. Hidden player stats (fed back to the AI every turn)

`saves/save.json` → `player`:

```json
"body": { "teeth": 90, "left_hand": 100, ... },          // 15 parts, 0-100
"injuries": [{ "part": "teeth", "note": "chipped from biting aluminum" }],
"vitals": { "hydration": 78, "energy": 74, "fatigue": 22, "sunburn": 3, "nausea": 0, "intoxication": 2 }
```

Every AI call gets a compact snapshot (`aiContext()` in `sim.js`) with time, weather, what's on the horizon, both hands, worn items, body health, injuries, vitals, items within reach, the item under the crosshair, and the last 8 log lines. That keeps the AI consistent: chipped teeth stay chipped, and the beer you drank is gone.

## 6. Emoji placeholders

`emoji.js` loads **emojilib** (an MIT-licensed keyword list for every emoji) and builds a keyword → emoji index. It adds overrides for survival words (hook 🪝, tab 🔩, line 🧵, lace 🪢, bait 🪱…). The AI also returns `emoji_keywords` for each new item. Lookup tries the whole phrase, then the last word, then each word, and falls back to 📦. When real 3D models exist later, map the item name to the model before falling back to the emoji.

## 7. Next steps (in priority order)

1. **Test against a real model.** Play the beer-can → hook → line → bait → fishing chain and the gold/island/backpack prompts from `TEST_CASES.md` with qwen3:4b. Tune the system prompt in `ai.js` where the model is too lenient or too strict.
2. **Add a regression test page** (`game/test.html`) that feeds canned proposals into `applyProposal` and asserts the results (the checks I ran by hand: gold rejected, island narration removed, mass conserved, teeth damaged).
3. **Second-opinion pass** for bigger models: a cheap "is this realistic? yes/no + why" call before the main proposal, used only when verdict is success and something new is created.
4. **Local voice**: the Web Speech API in Chrome/Edge sends audio to Google/Microsoft. For fully offline voice, add whisper.cpp behind the launcher.
5. **Body effects on ability**: e.g. damaged hands lower the quality of crafted items, and high intoxication makes the AI more likely to return "fail". Pass these to the AI as explicit modifiers.
6. **More hardcoded content** the sim can spawn: seabirds landing, flying fish at night, the island scene (beach, palms, coconuts), and a rescue ship model.
7. **Real models** for the boat, can and hook, replacing emoji as they're made.

## 8. Known limits of the prototype

- The PowerShell server is single-threaded. While the AI is thinking, other requests wait (fine for one player).
- Three.js and emojilib come from a CDN, so the first load needs internet. To be fully offline, vendor them into `game/vendor/`.
- Item placement inside the boat is approximate (no physics). Items just sit on the floor near you.
- Voice needs Chrome or Edge.

## Round 4 (Dec 2026): scenario menu, F3, freer realism, second game

- **Scenario menu.** `http://localhost:8765/` now opens `game/menu.html`, where you pick a situation: *Stranded at sea* (`/index.html`) or *Starship captain* (`/starship/`). Each game links back to it. See `STARSHIP_DESIGN.md` for the starship game.
- **F3** opens the AI-thinking panel. It shows each step:
  - What the AI was told (the full state).
  - Its raw proposal and any audit complaints.
  - Its corrections and the referee's final result.
  - A checkbox there turns on the model's own reasoning (`think`), which is slower and often smarter.
- **"Let them do it."** The prompt now says to allow anything physically possible, even pointless or self-harming, and not to invent requirements. Specifically:
  - Peeing over the side needs no container (activity `urinate`).
  - Amputation works: body damage can reach 100. A body part named like an item ("left leg") is mapped to the body, and the severed part can become an item from `player_body`.
  - Tools used as tools are not consumed unless the player said destroy/break/eat… (`repair()` in `main.js`).
- **Fixed boat parts** (the bench) can have material cut from them but are never deleted. Items that lose a lot of material are renamed: "tattered X" at 25% or more, "remains of the X" at 55% or more.
- **Dice and coins** are rolled by the seeded RNG (activities `roll_die` / `flip_coin`), not by the AI.
- **Dev console:**
  - Spawns come from nothing. They no longer eat the item named in `from`, which is why the nuke turned into a watch.
  - Things over 25 kg land in the boat, and things over 400 kg land in the water. They no longer go into your hand.
- **Sitting** (C): you sit on the bench if you're next to it, otherwise on the floor. **Eat/drink animation:** the held item moves to your mouth and bobs, with crumbs when eating.
- **Launcher:**
  - Offline voice now looks for `whisper-bin-x64.zip` in the newest *build* release. Tagged v1.x releases no longer include Windows zips.
  - An optional `sd-server` (stable-diffusion.cpp) starts if it is present in `launcher/imagegen/`. It is reached through `/sd/`.
- **Not done yet:**
  - Spawned living beings (people, animals) are still objects in Adrift. Real NPCs exist only in the starship game so far.
  - Dev "magic" items (a teleport watch) have no location system to act on.
  - Item icons from a local image model are designed (see `STARSHIP_DESIGN.md`) but not wired in.
