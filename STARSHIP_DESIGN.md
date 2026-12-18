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

The viewscreen uses a **procedural painter** by default: starfield, nebula, planet, or the vessel's silhouette drawn on a canvas. If a local image server is running, the game asks it for a real picture and puts it on the screen instead, falling back cleanly when it isn't.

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

### How to enable it (nothing is downloaded automatically)

1. Download `sd-master-…-bin-win-vulkan-x64.zip` from the stable-diffusion.cpp releases page and unzip it into `launcher\imagegen\`.
2. Put one model file into `launcher\imagegen\models\`.
   - Split models (FLUX-family: diffusion model + text encoder + VAE) need their flags in `launcher\imagegen\args.txt`, e.g. `--diffusion-model models\x.gguf --llm models\y.gguf --vae models\z.safetensors --offload-to-cpu`.
3. Restart `start.bat`. The launcher starts `sd-server` on port 8767 and the games reach it through `/sd/`.

## Audio

- **Voices:** `speechSynthesis` uses the voices installed in Windows, so it works offline at zero cost. A local neural TTS (e.g. Piper) could replace it later behind the same `speak()` function.
- **Music:** a WebAudio ambient drone plus an alert klaxon, generated in code. Local AI music generation is heavy (multi-GB models) and is left as a future option.
- **Voice input:** hold V, using the same browser speech recognition as Adrift.

## Next steps

- Item icons from the image server, with a cache by name in `localStorage`, for both games.
- More episode kinds: power failure, saboteur, time-loop anomaly. Each needs a small piece of real simulation code first, then the AI flavour on top.
- Away missions and a shuttle.
- Crew relationships and morale that change obedience.
