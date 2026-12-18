# Halcyon Watch: a starship captain sim (design + handoff)

A second game in the same repo. It reuses Adrift's launcher, the local Ollama model and its main rule: **the AI proposes, the simulation decides**.
You command the starship ISV *Halcyon*, an original ship with an original crew. There is no Star Trek name, character, art or model here: genre yes, copying no.
Run `start.bat`, then open **http://localhost:8765/starship/**.

## What it is

- **Ship interior in 3D.** Bridge (with a big viewscreen), corridor, medbay, engineering, cargo bay, mess, airlock. Walls, doors, room lighting. Red alert tints everything.
- **Crew with AI-written backgrounds.** On a new game the model writes 5 crew members: name, background, personality and quirk, each for a fixed role (helm, science, engineer, doctor, security). They walk between stations and remember what you said to them. They answer in character and speak out loud with the browser's built-in, offline speech voices, each with a different voice and pitch.
- **Episodes.** Each has a hidden truth and plays out in real time. The model writes only the flavour (title, alien captain, names). The mechanics are fixed code:
  - **Contagion:** infection spreads between people in the same room, by distance and time. There are symptoms, collapse and death. The doctor researches a cure in the medbay, but only while healthy and actually there. You can quarantine rooms, and finished cure doses appear as hyposprays.
  - **Infestation:** small creatures breed in cargo while there is food. They spread through open doors and bite whoever is near them, you included. You can stun them, kill them, seal them in, or vent the room to space, which kills anyone inside too.
  - **Unknown vessel:** a ship appears on the viewscreen. You can hail it and talk to its captain (played by the AI, who knows the hidden truth: desperate, bluffing pirates, or a plague ship). The vessel can fire on you, beg, or send people over. Beaming aboard the plague ship's survivors starts a contagion: things chain.
- **Real items, not narration.**
  - Phaser, on F: charge, stun or kill mode (X), a ray-cast beam, real hits on creatures and crew. Shooting crew has consequences, and recharging happens in engineering.
  - Communicator: start a line with `comm <name>, …` (or just their name) and you reach anyone anywhere. Without it you only talk to the person in front of you.
  - Hypospray: E to pick it up, F on a person to inject.
- **Orders go through the referee.**
  - The model turns your words into one order from a fixed list: alert levels, shields, hail, scan, evasive course, quarantine or lift it, vent a room, intercom, fire, synthesize cure, a crew member going somewhere.
  - The simulation then checks it and can refuse: you can't vent the cargo bay while someone is inside without saying "override", there are no shields with no power, the cure isn't ready yet. Nothing happens that the code didn't allow.
- **F3** shows exactly what the AI was told and what it answered, as in Adrift.
- **Failure is allowed.** Crew die, you die, the episode can end badly. The ship's log records it.

## Files

| file | what |
|---|---|
| `game/starship/index.html` | page, HUD, panels |
| `game/starship/js/ship.js` | world state, rooms/doors, crew movement, infection, creatures, vessel, orders (the referee) |
| `game/starship/js/brain.js` | Ollama calls: crew generation, episode flavour, order/dialogue interpretation (JSON schema) |
| `game/starship/js/main.js` | Three.js scene, controls, phaser, viewscreen, voice in/out, F3 |

## Images: viewscreen and item icons

The viewscreen uses a **procedural painter** until local image generation is set up: starfield, nebula, planet, or the vessel's silhouette drawn on a canvas. If a local image server is running, the game asks it for a real picture and puts it on the screen instead, falling back cleanly when it isn't.

### What to run locally on this PC (GTX 1660 SUPER, 6 GB)

Research summary (Dec 2026):

- **Runtime: [stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp).** It's a single exe with no Python and has prebuilt Windows builds: `win-vulkan-x64` (~31 MB) and `win-cuda12-x64` (~423 MB). `sd-server.exe` serves an AUTOMATIC1111-style API (`POST /sdapi/v1/txt2img` → base64 PNGs), and it takes `--listen-ip`, `--listen-port`, `--model` / `--diffusion-model` and `--offload-to-cpu`.
  - It fits this launcher: no installs, just a folder.
  - The PyTorch route is a poor fit on GTX 16xx cards, which give black/NaN images in fp16 unless forced to fp32 (slower). Use the Vulkan build first.
- **Model for item icons** (small, fast; speed beats beauty): **FLUX.2 [klein] 4B** as a **Q4 GGUF** (~2.6 GB, Apache 2.0, 4 steps).
  - It's the current small, fast, openly licensed pick, and it fits in 6 GB at Q4.
  - Generate at 256–512 px on a plain white background, then cut the background out in the browser with a flood fill. That's the cheapest way to get "emoji-like" cut-out icons with no extra model.
  - Older and lighter option: an SD-1.5-class model with LCM, 4 steps. It's faster on old GPUs, but the quality is lower.
- **Model for big viewscreen images:** the same model at 1024×512 or 1024×576. Expect tens of seconds per image on this card, so generate when the scene changes, not every frame.
  - Bigger models (Z-Image-Turbo, HiDream-O1 8B, Qwen-Image, FLUX.2 klein 9B) want 8 GB or more. Some have non-commercial licences (Qwen-Image 2.1; klein 9B's licence is disputed between sources).
- **Not verified on this exact card:** no source I found has timings for a 1660 Super or confirms klein 4B in sd.cpp. Time one 512 px image before relying on it.

### Automatic setup (launcher)

`start.bat` handles image generation by itself:

1. It picks an image tier from `launcher/models.json` (`imageTiers`) for this PC:
   - **sdxs** (default): SDXS-512, 842 MB, one step, about 1 GB of graphics memory. It fits next to the chat model on a 6 GB card.
   - **zimage** (picked automatically on 12 GB+ cards): Z-Image-Turbo Q3_K, Qwen3-4B Q4_K_M and the VAE, about 5.7 GB.
   - To choose a tier yourself, use `start.bat -ImageModel zimage`.
2. It asks **once**. If you agree, it downloads the stable-diffusion.cpp Windows build: Vulkan if there's a GPU, CPU otherwise. Then it downloads the model files into `launcher\imagegen\`.
   - Downloads use `curl.exe`, so they resume if interrupted.
   - If you say no, it creates `.declined` and won't ask again.
3. Each start, it runs `sd-server` hidden on port 8767 (log: `launcher\imagegen\server.log*`). `/api/status` reports `imagegen` and the tier's steps and sizes.

In the browser, `game/js/imagegen.js` handles all requests:

- **One request at a time.** Icons go first, scene pictures after.
- **Same seed per item name**, so an item always gets the same picture.
- **Icons are cut out:** the plain background is flood-filled away, then cropped to a 128 px PNG.
- **Icons are cached in IndexedDB**, so each item is generated only once.
- **Black pictures are caught.** If the model returns a black or blank picture (the known GTX 16xx fp16 problem), it switches itself off for the session, and the games keep their emoji.
- **Where pictures are used:**
  - **Adrift:** items in the boat and water, items in your hands, and the inventory list.
  - **Halcyon:** the viewscreen shows the other ship.

## Audio (automatic, all local)

| what | how | download |
|---|---|---|
| **Character voices** | `game/js/voice.js`: **Kokoro-82M** neural voices (Apache-2.0) in the browser via `kokoro-js` (WebGPU, WASM fallback). Each crew member gets a voice by gender and index, and communicator lines sound like a radio. The fallback is Windows' built-in voices. | ~90 MB once from huggingface.co, only after the player picks "AI voices" and confirms |
| **Sound effects** | `game/js/sound.js`, synthesised in WebAudio: splash, gulp, crunch, rip, thud, phaser, creature squeaks, communicator chirp, hull hit | none |
| **Ambience** | surf (sea) and engine hum (ship), synthesised | none |
| **Music** | Music follows the mood: calm, tense, danger, sad, hope. Drop your own tracks into `game/music/<sea\|ship>/` named by mood (`tense1.mp3`, `danger-boss.ogg`...) and they play instead of the generated score. | none |

**Models researched (Dec 2026) for this PC** (GTX 1660 SUPER 6 GB, with about 2 GB free beside the chat model):

- **Voices:** Kokoro is chosen.
  - Pocket TTS (Kyutai) is good and has a Windows exe, but its weights need a Hugging Face login.
  - Breeze TTS 2 needs about 8 GB of VRAM and is non-commercial.
- **Music:** ACE-Step 1.5 (MIT) runs at 4–6 GB without its language model, so it's feasible offline once the chat model is unloaded. Not automated yet:
  - `acestep.cpp`'s Windows binaries are hosted only on a personal site.
  - `audio.cpp` (GitHub, Dec 2026) is very new.
  - YuE / YuE2 needs 10–24 GB and is non-commercial.
  - **Next step:** a "make music" launcher command that unloads Ollama, generates a few tracks per mood with ACE-Step or Stable Audio 3 Small-Music, and saves them into `game/music/`.
- **Sound effects:** Stable Audio 3 Small-SFX is the best small model, but it's gated (needs a Hugging Face login) and has a revenue-limited licence. The synthesised effects cover the current needs.

## Next steps

- Item icons from the image server, with a cache by name in `localStorage`, for both games.
- More episode kinds: power failure, saboteur, time-loop anomaly. Each needs a small piece of real simulation code first, then the AI flavour on top.
- Away missions and a shuttle.
- Crew relationships and morale that change obedience.
